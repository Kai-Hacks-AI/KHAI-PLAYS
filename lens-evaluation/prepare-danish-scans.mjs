#!/usr/bin/env node
// Prepares downloaded Danish Royal Library PDFs for #473 reader-check verification.
// Offline only, no model called, zero PDF text ever printed to stdout/stderr/manifest.
//
// Usage:
//   node prepare-danish-scans.mjs --in-dir <pdfs> --out-dir <out> [options]
//
// Options:
//   --backend auto|poppler|mutool|pymupdf   PDF engine (default: auto)
//   --tools-dir <dir>                       Extra directory to search for backend binaries
//   --target-px <N>                         Target long-edge PNG size in px (default: 1400)
//   --offset <key>=<int>                    Manual offset (pdfPage = printedPage + offset);
//                                           key is <slot>, <pdf>#<booklet>, or <pdf> (repeatable)
//   --range <slot>=<pdfStart>-<pdfEnd>      Explicit 1-based inclusive PDF page range (repeatable)
//   --only <slot>[,<slot>...]               Process only listed slots
//   --skip-missing                          Skip slots whose PDF is absent in --in-dir
//   --manifest <file.json>                  Override built-in 5-PDF / 8-slot manifest
//   --dry-run                               Resolve page ranges and print JSON without writing files
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const WORD_RE = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu;
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const UTF8_DECODER = new TextDecoder('utf-8', { fatal: false });

// Built-in neutral manifest matching lens-evaluation/reader-check-texts.md (no tale titles).
export const DEFAULT_MANIFEST = Object.freeze([
  { slot: 'da-1a', pdf: '130014824392.pdf', booklet: 1, printedStart: 17, printedEnd: 42, trimBeforeNextTale: true },
  { slot: 'da-1b', pdf: '130014824392.pdf', booklet: 1, printedStart: 45, printedEnd: 61, trimBeforeNextTale: false },
  { slot: 'da-1c', pdf: '130020705702.pdf', booklet: 1, printedStart: 213, printedEnd: 235, trimBeforeNextTale: false },
  { slot: 'da-1d', pdf: '130019427251.pdf', booklet: 1, printedStart: 1, printedEnd: 12, trimBeforeNextTale: false },
  { slot: 'da-2a', pdf: '130014824392.pdf', booklet: 2, printedStart: 5, printedEnd: 28, trimBeforeNextTale: false },
  { slot: 'da-2b', pdf: '130014824392.pdf', booklet: 2, printedStart: 34, printedEnd: 76, trimBeforeNextTale: false },
  { slot: 'da-2c', pdf: '130020705699.pdf', booklet: 1, printedStart: 85, printedEnd: 116, trimBeforeNextTale: false },
  { slot: 'da-2d', pdf: '130022039459-bw.pdf', booklet: 1, printedStart: 86, printedEnd: 87, trimBeforeNextTale: false },
]);

const PYMUPDF_SCRIPT = `
import json, sys
import fitz

mode = sys.argv[1]
pdf_path = sys.argv[2]
doc = fitz.open(pdf_path)
try:
    if mode == "count":
        print(json.dumps({"pages": doc.page_count}))
    elif mode == "text":
        page_num = int(sys.argv[3])
        page = doc[page_num - 1]
        sys.stdout.buffer.write(page.get_text("text").encode("utf-8", errors="replace"))
    elif mode == "png":
        page_num = int(sys.argv[3])
        target_px = int(sys.argv[4])
        out_path = sys.argv[5]
        page = doc[page_num - 1]
        rect = page.rect
        long_edge = max(rect.width, rect.height, 1.0)
        scale = float(target_px) / float(long_edge)
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
        pix.save(out_path)
    else:
        sys.exit(2)
finally:
    doc.close()
`;

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function sha256Bytes(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function cleanText(raw) {
  const str = typeof raw === 'string' ? raw : UTF8_DECODER.decode(raw);
  return str.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\f/g, '').normalize('NFC');
}

function countWords(text) {
  return (text.match(WORD_RE) ?? []).length;
}

function pad4(n) {
  return String(n).padStart(4, '0');
}

export function readPngDimensions(pngPathOrBuffer) {
  const buf = Buffer.isBuffer(pngPathOrBuffer) ? pngPathOrBuffer : readFileSync(pngPathOrBuffer);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error('output image is not a valid PNG');
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

/**
 * Extracts a likely printed page number (1..999) from the top 3 or bottom 3 non-empty lines.
 * Excludes 4-digit years and prose numbers. Returns integer or null.
 */
export function extractPrintedPageNumber(pageText) {
  const lines = cleanText(pageText)
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);
  if (lines.length === 0) return null;

  const top = lines.slice(0, 3);
  const bottom = lines.slice(Math.max(0, lines.length - 3));
  const candidates = [...top, ...bottom];

  const parseNum = s => {
    if (!/^\d{1,3}$/.test(s)) return null;
    const n = Number(s);
    return Number.isInteger(n) && n >= 1 && n <= 999 ? n : null;
  };

  // Pass 1: standalone or symmetrically decorated 1-3 digit number in top/bottom 3 lines.
  const standaloneRe = /^[\s—–\-·•\[\]().,:;*|~_=+]*(\d{1,3})[\s—–\-·•\[\]().,:;*|~_=+]*$/;
  for (const line of candidates) {
    const m = line.match(standaloneRe);
    if (m) {
      const n = parseNum(m[1]);
      if (n !== null) return n;
    }
  }

  // Pass 2: explicit "p. 17" / "s. 17" / "S. 17" style standalone line in top/bottom 3 lines.
  const labelRe = /^(?:p|pp|s|side|pag|nr)\.?\s*(\d{1,3})\.?$/i;
  for (const line of candidates) {
    const m = line.match(labelRe);
    if (m) {
      const n = parseNum(m[1]);
      if (n !== null) return n;
    }
  }

  // Pass 3: leading or trailing standalone 1-3 digit token on very first or very last non-empty line.
  const edgeLines = lines.length === 1 ? [lines[0]] : [lines[0], lines[lines.length - 1]];
  for (const line of edgeLines) {
    const tokens = line.split(/\s+/);
    if (tokens.length < 2) continue;
    for (const rawTok of [tokens[0], tokens[tokens.length - 1]]) {
      const tok = rawTok.replace(/^[\[\]()—–\-·•.,:;*|~_]+|[\[\]()—–\-·•.,:;*|~_]+$/g, '');
      const n = parseNum(tok);
      if (n !== null) return n;
    }
  }

  return null;
}

/**
 * Segments 0-based detected printed page numbers into monotonic booklet runs.
 * Each run has constant offset = pdfPage - printedPage (1-based pdfPage = idx + 1).
 * Returns { runs, candidates, minSupport } sorted by firstPdfPage ascending.
 */
export function detectBookletRuns(pageNumbers) {
  const totalPages = pageNumbers.length;
  const minSupport = totalPages >= 20 ? 3 : 2;
  const maxGap = 12;

  const byOffset = new Map();
  for (let i = 0; i < totalPages; i++) {
    const printed = pageNumbers[i];
    if (printed === null || printed === undefined) continue;
    const pdfPage = i + 1;
    const offset = pdfPage - printed;
    let list = byOffset.get(offset);
    if (!list) {
      list = [];
      byOffset.set(offset, list);
    }
    list.push({ pdfPage, printed });
  }

  const countBetween = (offset, fromPage, toPage) => {
    let count = 0;
    for (let p = fromPage + 1; p < toPage; p++) {
      const pr = pageNumbers[p - 1];
      if (pr !== null && pr !== undefined && p - pr !== offset) count++;
    }
    return count;
  };

  const rawRuns = [];
  for (const [offset, obs] of byOffset.entries()) {
    obs.sort((a, b) => a.pdfPage - b.pdfPage);
    let current = [obs[0]];
    const flush = () => {
      if (current.length >= minSupport) {
        const first = current[0];
        const last = current[current.length - 1];
        rawRuns.push({
          offset,
          support: current.length,
          firstPdfPage: first.pdfPage,
          lastPdfPage: last.pdfPage,
          firstPrinted: first.printed,
          lastPrinted: last.printed,
          span: last.pdfPage - first.pdfPage + 1,
          pages: current.map(o => o.pdfPage),
        });
      }
    };
    for (let k = 1; k < obs.length; k++) {
      const prev = current[current.length - 1];
      const next = obs[k];
      const gap = next.pdfPage - prev.pdfPage;
      const competing = gap > 1 ? countBetween(offset, prev.pdfPage, next.pdfPage) : 0;
      if (gap <= maxGap && competing < 2) {
        current.push(next);
      } else {
        flush();
        current = [next];
      }
    }
    flush();
  }

  // Greedy non-overlapping selection favoring higher support, then wider span, then earlier start.
  const ranked = [...rawRuns].sort((a, b) => {
    if (b.support !== a.support) return b.support - a.support;
    if (b.span !== a.span) return b.span - a.span;
    return a.firstPdfPage - b.firstPdfPage;
  });

  const kept = [];
  for (const cand of ranked) {
    const overlaps = kept.some(k => {
      const start = Math.max(k.firstPdfPage, cand.firstPdfPage);
      const end = Math.min(k.lastPdfPage, cand.lastPdfPage);
      return end - start + 1 > 1;
    });
    if (!overlaps) kept.push(cand);
  }

  kept.sort((a, b) => a.firstPdfPage - b.firstPdfPage);
  // Two runs with one offset are the two halves of one booklet, parted by pages whose number is unreadable.
  for (let i = kept.length - 1; i > 0; i--) {
    const [a, b] = [kept[i - 1], kept[i]];
    if (a.offset !== b.offset) continue;
    kept.splice(i - 1, 2, {
      ...a,
      support: a.support + b.support,
      lastPdfPage: b.lastPdfPage,
      lastPrinted: b.lastPrinted,
      span: b.lastPdfPage - a.firstPdfPage + 1,
      pages: [...a.pages, ...b.pages],
    });
  }
  const candidates = ranked.slice(0, 8).map(r => ({
    offset: r.offset,
    support: r.support,
    firstPdfPage: r.firstPdfPage,
    lastPdfPage: r.lastPdfPage,
  }));
  return { runs: kept, candidates, minSupport };
}

// Cover, title and contents of a booklet, and its last pages without a readable number, stay below this.
const MAX_UNNUMBERED_PAGES = 40;

function describeRuns(runs) {
  return runs.map((r, i) => `booklet ${i + 1}: offset=${r.offset}, printed ${r.firstPrinted}-${r.lastPrinted}, pdf ${r.firstPdfPage}-${r.lastPdfPage}, ${r.support} numbers read`).join('; ') || 'none';
}

/**
 * Resolves 1-based inclusive PDF page range for one slot.
 * Precedence: --range <slot> > --offset <slot> > --offset <pdf>#<booklet> > --offset <pdf> > auto.
 */
export function resolveSlotRange(slot, pageNumbers, totalPages, overrides = { offsets: new Map(), ranges: new Map() }) {
  const offsets = overrides.offsets ?? new Map();
  const ranges = overrides.ranges ?? new Map();
  const { runs, candidates, minSupport } = detectBookletRuns(pageNumbers);

  let mode = 'auto';
  let offset = null;
  let pdfStart = null;
  let pdfEnd = null;
  let matchedPagesInBooklet = 0;

  if (ranges.has(slot.slot)) {
    const [rStart, rEnd] = ranges.get(slot.slot);
    mode = 'manual-range';
    pdfStart = rStart;
    pdfEnd = rEnd;
    offset = pdfStart - slot.printedStart;
  } else if (offsets.has(slot.slot)) {
    mode = 'manual-offset-slot';
    offset = offsets.get(slot.slot);
  } else if (offsets.has(`${slot.pdf}#${slot.booklet}`)) {
    mode = 'manual-offset-booklet';
    offset = offsets.get(`${slot.pdf}#${slot.booklet}`);
  } else if (offsets.has(slot.pdf)) {
    mode = 'manual-offset-pdf';
    offset = offsets.get(slot.pdf);
  } else {
    const run = runs[slot.booklet - 1];
    if (!run) {
      const candNote = candidates.length
        ? candidates.map(c => `offset=${c.offset}(support=${c.support},pdf=${c.firstPdfPage}-${c.lastPdfPage})`).join(', ')
        : 'none';
      throw new Error(
        `cannot resolve slot ${slot.slot} (${slot.pdf}, booklet ${slot.booklet}, total_pages=${totalPages}): ` +
        `detected ${runs.length} booklet run(s) (min_support=${minSupport}, candidates: ${candNote}). ` +
        `Pass --offset ${slot.slot}=<N> or --range ${slot.slot}=<start>-<end>.`
      );
    }
    offset = run.offset;
    matchedPagesInBooklet = run.support;

    // A booklet that was not found, or a false one, would shift the count and give the wrong text.
    const before = runs.slice(0, slot.booklet);
    before.forEach((r, i) => {
      const unexplained = r.offset - (i ? before[i - 1].lastPdfPage : 0);
      if (unexplained < 0 || unexplained > MAX_UNNUMBERED_PAGES) {
        throw new Error(
          `booklet count is not certain for slot ${slot.slot} (${slot.pdf}): ${unexplained} pages before page 1 of booklet ${i + 1}. ` +
          `Found: ${describeRuns(runs)}. Pass --offset ${slot.slot}=<N> or --range ${slot.slot}=<start>-<end>.`
        );
      }
    });
  }

  if (mode !== 'manual-range') {
    pdfStart = slot.printedStart + offset;
    pdfEnd = slot.printedEnd + offset;
    matchedPagesInBooklet = matchedPagesInBooklet || countOffsetMatches(pageNumbers, offset, 1, totalPages);
  } else {
    matchedPagesInBooklet = countOffsetMatches(pageNumbers, offset, pdfStart, pdfEnd);
  }

  if (!Number.isInteger(pdfStart) || !Number.isInteger(pdfEnd) || pdfStart < 1 || pdfEnd < pdfStart || pdfEnd > totalPages) {
    throw new Error(
      `resolved range out of bounds for slot ${slot.slot} (${slot.pdf}, total_pages=${totalPages}): ` +
      `printed=${slot.printedStart}-${slot.printedEnd}, offset=${offset}, pdf=${pdfStart}-${pdfEnd}, mode=${mode}. ` +
      `Pass --offset ${slot.slot}=<N> or --range ${slot.slot}=<start>-<end>.`
    );
  }

  const matchedPagesInRange = countOffsetMatches(pageNumbers, offset, pdfStart, pdfEnd);
  if (mode === 'auto' && matchedPagesInRange * 2 < pdfEnd - pdfStart + 1) {
    throw new Error(
      `only ${matchedPagesInRange} of ${pdfEnd - pdfStart + 1} page numbers fit for slot ${slot.slot} (${slot.pdf}). ` +
      `Found: ${describeRuns(runs)}. Pass --offset ${slot.slot}=<N> or --range ${slot.slot}=<start>-<end>.`
    );
  }
  return {
    mode,
    offset,
    pdfStart,
    pdfEnd,
    pageCount: pdfEnd - pdfStart + 1,
    matchedPagesInBooklet,
    matchedPagesInRange,
    detectedBookletRuns: runs.length,
    booklets: describeRuns(runs),
  };
}

function countOffsetMatches(pageNumbers, offset, pdfStart, pdfEnd) {
  let count = 0;
  for (let p = Math.max(1, pdfStart); p <= Math.min(pageNumbers.length, pdfEnd); p++) {
    const pr = pageNumbers[p - 1];
    if (pr !== null && pr !== undefined && p - pr === offset) count++;
  }
  return count;
}

function execBinary(cmd, args, opts = {}) {
  // Never forward raw child stdout/stderr on failure so PDF text cannot leak.
  const res = spawnSync(cmd, args, {
    encoding: opts.buffer ? undefined : 'buffer',
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
    timeout: opts.timeout ?? 120000,
  });
  return res;
}

function findExe(name, toolsDir) {
  const candidates = [];
  if (toolsDir) {
    candidates.push(join(toolsDir, name));
    if (process.platform === 'win32') candidates.push(join(toolsDir, `${name}.exe`));
  }
  candidates.push(name);
  for (const cand of candidates) {
    const res = execBinary(cand, ['-h'], { timeout: 5000 });
    if (!res.error || res.error.code !== 'ENOENT') return cand;
  }
  return null;
}

function probePoppler(toolsDir) {
  const pdfinfo = findExe('pdfinfo', toolsDir);
  const pdftotext = findExe('pdftotext', toolsDir);
  const pdftoppm = findExe('pdftoppm', toolsDir);
  if (!pdfinfo || !pdftotext || !pdftoppm) return null;
  const r1 = execBinary(pdfinfo, ['-v'], { timeout: 5000 });
  const r2 = execBinary(pdftotext, ['-v'], { timeout: 5000 });
  const r3 = execBinary(pdftoppm, ['-v'], { timeout: 5000 });
  if (r1.error || r2.error || r3.error) return null;
  return {
    name: 'poppler',
    pageInfo(pdfPath) {
      const r = execBinary(pdfinfo, [pdfPath]);
      if (r.error || r.status !== 0) throw new Error(`poppler pdfinfo failed (exit=${r.status ?? 'error'})`);
      const text = UTF8_DECODER.decode(r.stdout ?? Buffer.alloc(0));
      const m = text.match(/^Pages:\s*(\d+)/m);
      if (!m) throw new Error('poppler pdfinfo did not report page count');
      return { pageCount: Number(m[1]), sizes: null };
    },
    extractText(pdfPath, pageNum) {
      const r = execBinary(pdftotext, ['-f', String(pageNum), '-l', String(pageNum), '-enc', 'UTF-8', pdfPath, '-']);
      if (r.error || r.status !== 0) throw new Error(`poppler pdftotext failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      return cleanText(r.stdout ?? Buffer.alloc(0));
    },
    renderPng(pdfPath, pageNum, targetPx, outPngPath) {
      const prefix = outPngPath.replace(/\.png$/i, '');
      const r = execBinary(pdftoppm, [
        '-png', '-f', String(pageNum), '-l', String(pageNum),
        '-singlefile', '-scale-to', String(targetPx), pdfPath, prefix,
      ]);
      if (r.error || r.status !== 0) throw new Error(`poppler pdftoppm failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      if (!existsSync(outPngPath)) throw new Error(`poppler pdftoppm did not write image for pdf page ${pageNum}`);
      return readPngDimensions(outPngPath);
    },
  };
}

function probeMutool(toolsDir) {
  const mutool = findExe('mutool', toolsDir);
  if (!mutool) return null;
  const check = execBinary(mutool, ['-v'], { timeout: 5000 });
  if (check.error) return null;
  return {
    name: 'mutool',
    pageInfo(pdfPath) {
      const r = execBinary(mutool, ['pages', pdfPath]);
      if (r.error || r.status !== 0) throw new Error(`mutool pages failed (exit=${r.status ?? 'error'})`);
      const text = UTF8_DECODER.decode(r.stdout ?? Buffer.alloc(0));
      const sizes = new Map();
      let currentPage = null;
      for (const line of text.split('\n')) {
        const pm = line.match(/<page\s+pagenum="(\d+)"/i);
        if (pm) {
          currentPage = Number(pm[1]);
          continue;
        }
        if (currentPage !== null && /<(?:CropBox|MediaBox)\b/i.test(line)) {
          const bm = line.match(/\bl="([-\d.]+)"\s+b="([-\d.]+)"\s+r="([-\d.]+)"\s+t="([-\d.]+)"/i);
          if (bm) {
            const w = Math.abs(Number(bm[3]) - Number(bm[1]));
            const h = Math.abs(Number(bm[4]) - Number(bm[2]));
            if (!sizes.has(currentPage) || /CropBox/i.test(line)) {
              sizes.set(currentPage, { w: Math.max(w, 1), h: Math.max(h, 1) });
            }
          }
        }
      }
      if (sizes.size === 0) throw new Error('mutool pages did not report page count');
      return { pageCount: sizes.size, sizes };
    },
    extractText(pdfPath, pageNum) {
      const r = execBinary(mutool, ['draw', '-q', '-F', 'txt', '-o', '-', pdfPath, String(pageNum)]);
      if (r.error || r.status !== 0) throw new Error(`mutool draw txt failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      return cleanText(r.stdout ?? Buffer.alloc(0));
    },
    renderPng(pdfPath, pageNum, targetPx, outPngPath, info) {
      const sz = info?.sizes?.get(pageNum) ?? { w: 612, h: 792 };
      const dpi = Math.max(36, Math.round((72 * targetPx) / Math.max(sz.w, sz.h)));
      const r = execBinary(mutool, ['draw', '-q', '-F', 'png', '-r', String(dpi), '-o', outPngPath, pdfPath, String(pageNum)]);
      if (r.error || r.status !== 0) throw new Error(`mutool draw png failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      if (!existsSync(outPngPath)) throw new Error(`mutool draw png did not write image for pdf page ${pageNum}`);
      return readPngDimensions(outPngPath);
    },
  };
}

function probePyMuPdf(toolsDir) {
  const candidates = [];
  if (toolsDir) {
    candidates.push([join(toolsDir, process.platform === 'win32' ? 'python.exe' : 'python3'), []]);
  }
  if (process.platform === 'win32') {
    candidates.push(['py', ['-3']], ['python', []], ['python3', []]);
  } else {
    candidates.push(['python3', []], ['python', []], ['/usr/bin/python3', []]);
  }
  let chosen = null;
  for (const [cmd, prefix] of candidates) {
    const r = execBinary(cmd, [...prefix, '-c', 'import fitz; print(1)'], { timeout: 10000 });
    if (!r.error && r.status === 0 && UTF8_DECODER.decode(r.stdout ?? Buffer.alloc(0)).trim() === '1') {
      chosen = { cmd, prefix };
      break;
    }
  }
  if (!chosen) return null;
  return {
    name: 'pymupdf',
    pageInfo(pdfPath) {
      const r = execBinary(chosen.cmd, [...chosen.prefix, '-c', PYMUPDF_SCRIPT, 'count', pdfPath]);
      if (r.error || r.status !== 0) throw new Error(`pymupdf count failed (exit=${r.status ?? 'error'})`);
      const parsed = JSON.parse(UTF8_DECODER.decode(r.stdout ?? Buffer.alloc(0)));
      return { pageCount: Number(parsed.pages), sizes: null };
    },
    extractText(pdfPath, pageNum) {
      const r = execBinary(chosen.cmd, [...chosen.prefix, '-c', PYMUPDF_SCRIPT, 'text', pdfPath, String(pageNum)]);
      if (r.error || r.status !== 0) throw new Error(`pymupdf text failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      return cleanText(r.stdout ?? Buffer.alloc(0));
    },
    renderPng(pdfPath, pageNum, targetPx, outPngPath) {
      const r = execBinary(chosen.cmd, [...chosen.prefix, '-c', PYMUPDF_SCRIPT, 'png', pdfPath, String(pageNum), String(targetPx), outPngPath]);
      if (r.error || r.status !== 0) throw new Error(`pymupdf png failed on pdf page ${pageNum} (exit=${r.status ?? 'error'})`);
      if (!existsSync(outPngPath)) throw new Error(`pymupdf png did not write image for pdf page ${pageNum}`);
      return readPngDimensions(outPngPath);
    },
  };
}

export function selectBackend(requested, toolsDir) {
  const probes = { poppler: () => probePoppler(toolsDir), mutool: () => probeMutool(toolsDir), pymupdf: () => probePyMuPdf(toolsDir) };
  if (requested === 'auto') {
    for (const name of ['poppler', 'mutool', 'pymupdf']) {
      const b = probes[name]();
      if (b) return b;
    }
    throw new Error('no PDF backend found (tried poppler, mutool, pymupdf). Install Poppler, MuPDF, or PyMuPDF.');
  }
  if (!Object.hasOwn(probes, requested)) {
    throw new Error(`unknown backend: ${requested} (expected auto, poppler, mutool, or pymupdf)`);
  }
  const b = probes[requested]();
  if (!b) throw new Error(`requested backend "${requested}" is not available on this machine`);
  return b;
}

function parseArgs(argv) {
  const opts = {
    inDir: null,
    outDir: null,
    backend: 'auto',
    toolsDir: null,
    targetPx: 1400,
    offsets: new Map(),
    ranges: new Map(),
    only: null,
    skipMissing: false,
    manifestPath: null,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === '--in-dir') opts.inDir = next();
    else if (arg === '--out-dir') opts.outDir = next();
    else if (arg === '--backend') opts.backend = next();
    else if (arg === '--tools-dir') opts.toolsDir = next();
    else if (arg === '--target-px') {
      const n = Number(next());
      if (!Number.isInteger(n) || n < 200 || n > 6000) throw new Error('--target-px must be an integer between 200 and 6000');
      opts.targetPx = n;
    } else if (arg === '--offset') {
      const raw = next();
      const eq = raw.lastIndexOf('=');
      if (eq <= 0) throw new Error(`invalid --offset value "${raw}" (expected <key>=<int>)`);
      const key = raw.slice(0, eq);
      const val = Number(raw.slice(eq + 1));
      if (!Number.isInteger(val)) throw new Error(`invalid --offset integer for "${key}"`);
      opts.offsets.set(key, val);
    } else if (arg === '--range') {
      const raw = next();
      const m = raw.match(/^([^=]+)=(\d+)-(\d+)$/);
      if (!m) throw new Error(`invalid --range value "${raw}" (expected <slot>=<start>-<end>)`);
      const start = Number(m[2]);
      const end = Number(m[3]);
      if (start < 1 || end < start) throw new Error(`invalid --range bounds for "${m[1]}"`);
      opts.ranges.set(m[1], [start, end]);
    } else if (arg === '--only') {
      opts.only = new Set(next().split(',').map(s => s.trim()).filter(Boolean));
    } else if (arg === '--skip-missing') opts.skipMissing = true;
    else if (arg === '--manifest') opts.manifestPath = next();
    else if (arg === '--dry-run') opts.dryRun = true;
    else throw new Error(`unknown option: ${arg}`);
  }
  if (!opts.inDir || !opts.outDir) {
    throw new Error('usage: node prepare-danish-scans.mjs --in-dir <pdfs> --out-dir <out> [options]');
  }
  return opts;
}

function loadManifest(manifestPath) {
  if (!manifestPath) return DEFAULT_MANIFEST;
  const raw = JSON.parse(readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(raw) || raw.length === 0) throw new Error('manifest must be a non-empty JSON array');
  for (const item of raw) {
    if (!item || typeof item.slot !== 'string' || !/^[a-z0-9-]+$/i.test(item.slot)) {
      throw new Error('manifest slot must match /^[a-z0-9-]+$/i');
    }
    if (typeof item.pdf !== 'string' || !item.pdf.toLowerCase().endsWith('.pdf')) {
      throw new Error(`manifest slot ${item.slot} has invalid pdf filename`);
    }
    if (!Number.isInteger(item.booklet) || item.booklet < 1) {
      throw new Error(`manifest slot ${item.slot} booklet must be a positive integer`);
    }
    if (!Number.isInteger(item.printedStart) || !Number.isInteger(item.printedEnd) || item.printedEnd < item.printedStart) {
      throw new Error(`manifest slot ${item.slot} has invalid printed page range`);
    }
  }
  return raw;
}

export function run(argv) {
  const opts = parseArgs(argv);
  const inDir = resolve(opts.inDir);
  const outDir = resolve(opts.outDir);
  const manifest = loadManifest(opts.manifestPath);
  const selected = opts.only ? manifest.filter(s => opts.only.has(s.slot)) : manifest;
  if (selected.length === 0) throw new Error('no slots selected');

  const keys = new Set(selected.flatMap(s => [s.slot, s.pdf, `${s.pdf}#${s.booklet}`]));
  for (const key of [...opts.offsets.keys(), ...opts.ranges.keys()]) {
    if (!keys.has(key)) throw new Error(`"${key}" names no selected slot, PDF or booklet`);
  }
  if (!opts.dryRun) {
    for (const slot of selected) {
      if (existsSync(join(outDir, slot.slot))) throw new Error(`the folder for slot ${slot.slot} exists already. Remove it so that no page of an earlier run stays in it, or choose the other slots with --only`);
    }
  }

  const backend = selectBackend(opts.backend, opts.toolsDir ? resolve(opts.toolsDir) : null);
  const pdfCache = new Map();
  const results = [];
  const skipped = [];

  for (const slot of selected) {
    const pdfPath = join(inDir, slot.pdf);
    if (!existsSync(pdfPath)) {
      if (opts.skipMissing) {
        skipped.push({ slot: slot.slot, pdf: slot.pdf, reason: 'pdf_missing' });
        continue;
      }
      throw new Error(`missing PDF "${slot.pdf}" for slot ${slot.slot}`);
    }

    let cached = pdfCache.get(slot.pdf);
    if (!cached) {
      const info = backend.pageInfo(pdfPath);
      const pdfSha = sha256File(pdfPath);
      const pageTexts = [];
      const pageNumbers = [];
      for (let p = 1; p <= info.pageCount; p++) {
        const txt = backend.extractText(pdfPath, p);
        pageTexts.push(txt);
        pageNumbers.push(extractPrintedPageNumber(txt));
      }
      cached = { info, pdfSha, pageTexts, pageNumbers };
      pdfCache.set(slot.pdf, cached);
    }

    const resolvedRange = resolveSlotRange(slot, cached.pageNumbers, cached.info.pageCount, {
      offsets: opts.offsets,
      ranges: opts.ranges,
    });

    let sourceSha = null;
    let sourceWords = 0;
    let sourceBytes = 0;
    let minW = null;
    let maxW = null;
    let minH = null;
    let maxH = null;
    let writtenFiles = 0;

    if (!opts.dryRun) {
      const slotDir = join(outDir, slot.slot);
      const pagesDir = join(slotDir, 'pages');
      mkdirSync(pagesDir, { recursive: true });

      const joinedParts = [];
      for (let pdfPage = resolvedRange.pdfStart; pdfPage <= resolvedRange.pdfEnd; pdfPage++) {
        const printedPage = pdfPage - resolvedRange.offset;
        const baseName = `p${pad4(Math.max(0, printedPage))}-pdf${pad4(pdfPage)}`;
        const txtPath = join(pagesDir, `${baseName}.txt`);
        const pngPath = join(pagesDir, `${baseName}.png`);
        const pageText = cached.pageTexts[pdfPage - 1];
        writeFileSync(txtPath, pageText, 'utf8');
        const dims = backend.renderPng(pdfPath, pdfPage, opts.targetPx, pngPath, cached.info);
        minW = minW === null ? dims.width : Math.min(minW, dims.width);
        maxW = maxW === null ? dims.width : Math.max(maxW, dims.width);
        minH = minH === null ? dims.height : Math.min(minH, dims.height);
        maxH = maxH === null ? dims.height : Math.max(maxH, dims.height);
        joinedParts.push(pageText);
        writtenFiles += 2;
      }

      const sourceText = `${joinedParts.join('\n\n')}\n`;
      const sourceBuf = Buffer.from(sourceText, 'utf8');
      const sourcePath = join(slotDir, 'source.txt');
      writeFileSync(sourcePath, sourceBuf);
      sourceSha = sha256Bytes(sourceBuf);
      sourceBytes = sourceBuf.length;
      sourceWords = countWords(sourceText);
      writtenFiles += 1;

      const manifestRecord = {
        slot: slot.slot,
        pdf: slot.pdf,
        pdf_sha256: cached.pdfSha,
        booklet: slot.booklet,
        printed_start: slot.printedStart,
        printed_end: slot.printedEnd,
        pdf_start: resolvedRange.pdfStart,
        pdf_end: resolvedRange.pdfEnd,
        offset: resolvedRange.offset,
        resolution_mode: resolvedRange.mode,
        matched_pages_in_booklet: resolvedRange.matchedPagesInBooklet,
        matched_pages_in_range: resolvedRange.matchedPagesInRange,
        page_count: resolvedRange.pageCount,
        trim_before_next_tale: Boolean(slot.trimBeforeNextTale),
        backend: backend.name,
        target_px: opts.targetPx,
        png_width_range: [minW, maxW],
        png_height_range: [minH, maxH],
        source_txt_sha256: sourceSha,
        source_txt_bytes: sourceBytes,
        source_txt_words: sourceWords,
        files_written: writtenFiles + 1,
      };
      writeFileSync(join(slotDir, 'manifest.json'), `${JSON.stringify(manifestRecord, null, 2)}\n`, 'utf8');
      writtenFiles += 1;
    } else {
      const joinedParts = [];
      for (let pdfPage = resolvedRange.pdfStart; pdfPage <= resolvedRange.pdfEnd; pdfPage++) {
        joinedParts.push(cached.pageTexts[pdfPage - 1]);
      }
      const sourceText = `${joinedParts.join('\n\n')}\n`;
      const sourceBuf = Buffer.from(sourceText, 'utf8');
      sourceSha = sha256Bytes(sourceBuf);
      sourceBytes = sourceBuf.length;
      sourceWords = countWords(sourceText);
    }

    results.push({
      slot: slot.slot,
      pdf: slot.pdf,
      booklet: slot.booklet,
      total_pdf_pages: cached.info.pageCount,
      printed_start: slot.printedStart,
      printed_end: slot.printedEnd,
      pdf_start: resolvedRange.pdfStart,
      pdf_end: resolvedRange.pdfEnd,
      offset: resolvedRange.offset,
      resolution_mode: resolvedRange.mode,
      matched_pages_in_booklet: resolvedRange.matchedPagesInBooklet,
      matched_pages_in_range: resolvedRange.matchedPagesInRange,
      page_count: resolvedRange.pageCount,
      booklets_found: resolvedRange.booklets,
      trim_before_next_tale: Boolean(slot.trimBeforeNextTale),
      png_width_range: opts.dryRun ? null : [minW, maxW],
      png_height_range: opts.dryRun ? null : [minH, maxH],
      source_txt_sha256: sourceSha,
      source_txt_bytes: sourceBytes,
      source_txt_words: sourceWords,
      files_written: writtenFiles,
    });
  }

  return {
    backend: backend.name,
    dry_run: opts.dryRun,
    target_px: opts.targetPx,
    pdfs_inspected: pdfCache.size,
    slots_processed: results.length,
    slots_skipped: skipped.length,
    results,
    skipped,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const summary = run(process.argv.slice(2));
    console.log(JSON.stringify(summary, null, 2));
  } catch (err) {
    console.error(`STOP: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
