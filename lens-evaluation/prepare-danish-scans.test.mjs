// Tests for prepare-danish-scans.mjs using pure-Node synthetic PDFs and real PDF backends.
//   node --test prepare-danish-scans.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_MANIFEST,
  detectBookletRuns,
  extractPrintedPageNumber,
  readPngDimensions,
  resolveSlotRange,
  selectBackend,
} from './prepare-danish-scans.mjs';
import { cut } from './cut-text.mjs';
import { verify } from './verify-copy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'prepare-danish-scans.mjs');

const CANARIES = [
  'CANARY_DANISH_PROSE_771',
  'CANARY_HEADER_882',
  'CANARY_FOOTER_993',
  'CANARY_OUTSIDE_444',
  'VINTERSKYGGEN',
  'MØLLEBÆKKEN',
  'ÅRSELTING',
];

function pdfEscapeWinAnsi(str) {
  let out = '';
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    if (ch === '\\' || ch === '(' || ch === ')') {
      out += `\\${ch}`;
    } else if (cp === 0x2013) {
      out += '\\226';
    } else if (cp === 0x2014) {
      out += '\\227';
    } else if (cp >= 32 && cp <= 126) {
      out += ch;
    } else if (cp >= 128 && cp <= 255) {
      out += `\\${cp.toString(8).padStart(3, '0')}`;
    } else {
      out += '?';
    }
  }
  return out;
}

/**
 * Pure-Node PDF 1.4 writer with Helvetica (WinAnsiEncoding), vector borders, and positioned text lines.
 * Each page is { lines: Array<{ x, y, size?, text }> }. MediaBox: [0 0 420 640].
 */
function buildSyntheticPdf(pages) {
  const objects = [];
  const addObj = body => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // placeholder 1
  const pagesId = addObj('');   // placeholder 2
  const fontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');

  const pageIds = [];
  for (const page of pages) {
    const cmds = [
      '0.98 0.98 0.96 rg 0 0 540 640 re f',
      '0.15 0.15 0.15 RG 1 w 24 24 492 592 re S',
      '0 0 0 rg',
    ];
    for (const ln of page.lines) {
      const sz = ln.size ?? 11;
      cmds.push(`BT /F1 ${sz} Tf 1 0 0 1 ${ln.x} ${ln.y} Tm (${pdfEscapeWinAnsi(ln.text)}) Tj ET`);
    }
    const stream = `${cmds.join('\n')}\n`;
    const streamBuf = Buffer.from(stream, 'latin1');
    const contentId = addObj(`<< /Length ${streamBuf.length} >>\nstream\n${stream}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 540 640] ` +
      `/Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  const chunks = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
  const offsets = [0];
  let pos = chunks[0].length;
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pos);
    const chunk = Buffer.from(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`, 'latin1');
    chunks.push(chunk);
    pos += chunk.length;
  }
  const xrefStart = pos;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(chunks);
}

function makeBookletPage(printed, options = {}) {
  const { omitNumber = false, garbleNumber = false, tag = 'B1' } = options;
  const lines = [];
  if (!omitNumber) {
    lines.push({ x: 195, y: 590, size: 10, text: garbleNumber ? '1835' : `— ${printed} —` });
  }
  lines.push({ x: 42, y: 540, size: 11, text: `CANARY_HEADER_882 ${tag}` });
  lines.push({ x: 42, y: 500, size: 11, text: `CANARY_DANISH_PROSE_771 ${tag} side ${printed} ved MØLLEBÆKKEN og ÅRSELTING.` });
  lines.push({ x: 42, y: 475, size: 11, text: `Her står et lille hus nær VINTERSKYGGEN med tre gamle træer og en brønd.` });
  lines.push({ x: 42, y: 450, size: 11, text: `Det var stille aften på vejen mellem de små gårde i dalen.` });
  lines.push({ x: 42, y: 60, size: 10, text: `CANARY_FOOTER_993 ${tag}` });
  return { lines };
}

function assertNoCanaries(label, text) {
  for (const canary of CANARIES) {
    assert.equal(text.includes(canary), false, `${label} leaked canary "${canary}"`);
  }
}

function buildFixtures(dir) {
  // 1. synth-multi.pdf: 26 pages mirroring 130014824392.pdf
  //    PDF 1..3: unnumbered front matter
  //    PDF 4..13: Booklet 1 printed 1..10 (offset 3), with PDF 6 (p.3) omitted and PDF 9 (p.6) garbled as 1835
  //    PDF 14..16: unnumbered divider/title leaves
  //    PDF 17..26: Booklet 2 printed 1..10 (offset 16)
  const multiPages = [];
  for (let i = 1; i <= 3; i++) {
    multiPages.push({ lines: [{ x: 42, y: 500, text: `CANARY_OUTSIDE_444 front ${i} 1835` }] });
  }
  for (let p = 1; p <= 10; p++) {
    multiPages.push(makeBookletPage(p, { tag: 'B1', omitNumber: p === 3, garbleNumber: p === 6 }));
  }
  for (let i = 1; i <= 3; i++) {
    multiPages.push({ lines: [{ x: 42, y: 500, text: `CANARY_OUTSIDE_444 divider ${i} 1837` }] });
  }
  for (let p = 1; p <= 10; p++) {
    multiPages.push(makeBookletPage(p, { tag: 'B2' }));
  }
  writeFileSync(join(dir, 'synth-multi.pdf'), buildSyntheticPdf(multiPages));

  // 2. synth-no-nums.pdf: 8 pages without printed page numbers
  const noNumPages = [];
  for (let i = 1; i <= 8; i++) {
    noNumPages.push({
      lines: [
        { x: 42, y: 520, text: `CANARY_DANISH_PROSE_771 unnumbered leaf near MØLLEBÆKKEN og ÅRSELTING.` },
        { x: 42, y: 495, text: `En gammel mand gik langs søen under VINTERSKYGGEN uden noget tal.` },
      ],
    });
  }
  writeFileSync(join(dir, 'synth-no-nums.pdf'), buildSyntheticPdf(noNumPages));

  const manifest = [
    { slot: 'b1', pdf: 'synth-multi.pdf', booklet: 1, printedStart: 2, printedEnd: 5, trimBeforeNextTale: true },
    { slot: 'b2', pdf: 'synth-multi.pdf', booklet: 2, printedStart: 2, printedEnd: 5, trimBeforeNextTale: false },
  ];
  const manifestPath = join(dir, 'manifest-multi.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const noNumManifest = [
    { slot: 'no1', pdf: 'synth-no-nums.pdf', booklet: 1, printedStart: 1, printedEnd: 4, trimBeforeNextTale: false },
  ];
  const noNumManifestPath = join(dir, 'manifest-nonum.json');
  writeFileSync(noNumManifestPath, JSON.stringify(noNumManifest, null, 2));

  return { manifestPath, noNumManifestPath };
}

test('DEFAULT_MANIFEST covers all 5 PDFs and 8 Danish slots without titles', () => {
  assert.equal(DEFAULT_MANIFEST.length, 8);
  const pdfs = new Set(DEFAULT_MANIFEST.map(s => s.pdf));
  assert.deepEqual([...pdfs].sort(), [
    '130014824392.pdf',
    '130019427251.pdf',
    '130020705699.pdf',
    '130020705702.pdf',
    '130022039459-bw.pdf',
  ]);
  const serialized = JSON.stringify(DEFAULT_MANIFEST).toLowerCase();
  for (const forbidden of ['claus', 'ida', 'hosekr', 'skriftestolen', 'tommelise', 'reisekammeraten', 'sildig', 'jung']) {
    assert.equal(serialized.includes(forbidden), false, `DEFAULT_MANIFEST must not contain "${forbidden}"`);
  }
  const bySlot = Object.fromEntries(DEFAULT_MANIFEST.map(s => [s.slot, s]));
  assert.equal(bySlot['da-1a'].printedStart, 17);
  assert.equal(bySlot['da-1a'].printedEnd, 42);
  assert.equal(bySlot['da-1a'].trimBeforeNextTale, true);
  assert.equal(bySlot['da-2a'].booklet, 2);
  assert.equal(bySlot['da-2b'].booklet, 2);
  assert.equal(bySlot['da-2d'].printedStart, 86);
  assert.equal(bySlot['da-2d'].printedEnd, 87);
});

test('extractPrintedPageNumber handles decorated numbers, rejects 4-digit years, reads edge lines', () => {
  assert.equal(extractPrintedPageNumber('— 17 —\nSome prose line\nFooter'), 17);
  assert.equal(extractPrintedPageNumber('Header\nBody\n[ 42 ]'), 42);
  assert.equal(extractPrintedPageNumber('s. 86\nBody'), 86);
  assert.equal(extractPrintedPageNumber('1835\nTitle page\nKjøbenhavn'), null);
  assert.equal(extractPrintedPageNumber('Title 23\nBody line 1\nBody line 2\nBody line 3\nBody line 4'), 23);
  assert.equal(extractPrintedPageNumber('No digits here\nJust 12 apples in middle\nA\nB\nC\nD'), null);
});

test('detectBookletRuns separates two booklets in one PDF and ignores noise/gaps', () => {
  // Mirror 26-page synthetic layout
  const nums = [
    null, null, null,
    1, 2, null, 4, 5, null, 7, 8, 9, 10,
    null, null, null,
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  ];
  const { runs } = detectBookletRuns(nums);
  assert.equal(runs.length, 2);
  assert.equal(runs[0].offset, 3);
  assert.equal(runs[0].support, 8);
  assert.equal(runs[1].offset, 16);
  assert.equal(runs[1].support, 10);

  const b1 = resolveSlotRange({ slot: 'b1', pdf: 'x.pdf', booklet: 1, printedStart: 2, printedEnd: 5 }, nums, nums.length);
  assert.equal(b1.pdfStart, 5);
  assert.equal(b1.pdfEnd, 8);
  assert.equal(b1.mode, 'auto');

  const b2 = resolveSlotRange({ slot: 'b2', pdf: 'x.pdf', booklet: 2, printedStart: 2, printedEnd: 5 }, nums, nums.length);
  assert.equal(b2.pdfStart, 18);
  assert.equal(b2.pdfEnd, 21);
  assert.equal(b2.mode, 'auto');
});

const book = (front, pages, unread = () => false) => [
  ...Array(front).fill(null),
  ...Array.from({ length: pages }, (_, i) => (unread(i + 1) ? null : i + 1)),
];
const first = { slot: 'b1', pdf: 'x.pdf', booklet: 1, printedStart: 17, printedEnd: 42 };
const second = { slot: 'b2', pdf: 'x.pdf', booklet: 2, printedStart: 5, printedEnd: 28 };

test('a stretch of unreadable numbers does not split a booklet and shift the count', () => {
  const nums = [...book(6, 61, p => p >= 44 && p <= 56), ...book(6, 76)];
  assert.equal(detectBookletRuns(nums).runs.length, 2);
  assert.equal(resolveSlotRange(first, nums, nums.length).offset, 6);
  assert.equal(resolveSlotRange(second, nums, nums.length).offset, 73);
});

test('a booklet that was not found stops the slot instead of giving another booklet', () => {
  const nums = [...book(6, 61, () => true), ...book(6, 76)];
  assert.throws(() => resolveSlotRange(first, nums, nums.length), /booklet count is not certain/);
  assert.equal(resolveSlotRange(second, nums, nums.length, { offsets: new Map([['b2', 73]]) }).pdfStart, 78);
});

test('too few fitting page numbers in the range stop the slot', () => {
  const nums = [...book(6, 61, p => p >= 17 && p <= 35)];
  assert.throws(() => resolveSlotRange(first, nums, nums.length), /only 7 of 26 page numbers fit/);
});

const AVAILABLE_BACKENDS = ['poppler', 'mutool', 'pymupdf'].filter(name => {
  try {
    return Boolean(selectBackend(name));
  } catch {
    return false;
  }
});

test('at least one real PDF backend is available for end-to-end tests', () => {
  assert.ok(AVAILABLE_BACKENDS.length > 0, 'no real PDF backend found');
});

for (const backendName of AVAILABLE_BACKENDS) {
  test(`end-to-end [${backendName}]: multi-booklet auto-detect, PNG size, NFC source.txt, verify-copy.mjs, zero leaks`, () => {
    const work = mkdtempSync(join(tmpdir(), `danish-scan-${backendName}-`));
    try {
      const inDir = join(work, 'in');
      const outDir = join(work, 'out');
      const outManual = join(work, 'out-manual');
      const outRange = join(work, 'out-range');
      const outOob = join(work, 'out-oob');
      const outDry = join(work, 'out-dry');
      mkdirSync(inDir, { recursive: true });
      const { manifestPath, noNumManifestPath } = buildFixtures(inDir);

      // 1. Multi-booklet run
      const r1 = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outDir,
        '--backend', backendName, '--manifest', manifestPath, '--target-px', '1400',
      ], { encoding: 'utf8' });
      assert.equal(r1.status, 0, `stderr=${r1.stderr}`);
      assertNoCanaries(`${backendName} stdout`, r1.stdout);
      assertNoCanaries(`${backendName} stderr`, r1.stderr);

      const summary = JSON.parse(r1.stdout);
      assert.equal(summary.backend, backendName);
      assert.equal(summary.slots_processed, 2);
      const b1 = summary.results.find(r => r.slot === 'b1');
      const b2 = summary.results.find(r => r.slot === 'b2');
      assert.deepEqual([b1.pdf_start, b1.pdf_end, b1.offset, b1.resolution_mode], [5, 8, 3, 'auto']);
      assert.deepEqual([b2.pdf_start, b2.pdf_end, b2.offset, b2.resolution_mode], [18, 21, 16, 'auto']);
      assert.equal(b1.trim_before_next_tale, true);

      // Check PNGs, TXTs, source.txt, manifest.json
      for (const [slot, startPdf, startPrinted] of [['b1', 5, 2], ['b2', 18, 2]]) {
        const slotDir = join(outDir, slot);
        const manifestRaw = readFileSync(join(slotDir, 'manifest.json'), 'utf8');
        assertNoCanaries(`${backendName} ${slot} manifest`, manifestRaw);

        for (let k = 0; k < 4; k++) {
          const base = `p${String(startPrinted + k).padStart(4, '0')}-pdf${String(startPdf + k).padStart(4, '0')}`;
          const pngPath = join(slotDir, 'pages', `${base}.png`);
          const txtPath = join(slotDir, 'pages', `${base}.txt`);
          assert.ok(existsSync(pngPath), `missing ${pngPath}`);
          assert.ok(existsSync(txtPath), `missing ${txtPath}`);
          const dims = readPngDimensions(pngPath);
          const longEdge = Math.max(dims.width, dims.height);
          assert.ok(longEdge >= 1350 && longEdge <= 1450, `${backendName} ${base} longEdge=${longEdge}`);
          const pageTxt = readFileSync(txtPath, 'utf8');
          assert.equal(pageTxt.includes('\f'), false, `${base} contains form-feed`);
          assert.equal(pageTxt, pageTxt.normalize('NFC'), `${base} not NFC`);
        }

        const sourceTxt = readFileSync(join(slotDir, 'source.txt'), 'utf8');
        assert.equal(sourceTxt.includes('\f'), false);
        assert.equal(sourceTxt, sourceTxt.normalize('NFC'));
        assert.ok(sourceTxt.includes('MØLLEBÆKKEN'), `${backendName} ${slot} missing Ø/Æ`);
        assert.ok(sourceTxt.includes('ÅRSELTING'), `${backendName} ${slot} missing Å`);

        // Verify direct compatibility with cut-text.mjs + verify-copy.mjs
        const proofread =
          `CANARY_DANISH_PROSE_771 ${slot.toUpperCase()} side ${startPrinted} ved MØLLEBÆKKEN og ÅRSELTING. ` +
          `Her står et lille hus nær VINTERSKYGGEN med tre gamle træer og en brønd. ` +
          `Det var stille aften på vejen mellem de små gårde i dalen.`;
        const cutRes = cut(proofread);
        const vRes = verify(proofread, cutRes.text, sourceTxt);
        assert.equal(vRes.cut_is_right, true, `${backendName} ${slot} cut_is_right`);
        assert.equal(vRes.against_source[0].only_in_copy, 0, `${backendName} ${slot} only_in_copy`);
        assert.ok(vRes.against_source[0].same >= 10, `${backendName} ${slot} same=${vRes.against_source[0].same}`);
        for (const [traceKey, traceVal] of Object.entries(vRes.traces)) {
          assert.equal(traceVal, 0, `${backendName} ${slot} trace ${traceKey}=${traceVal}`);
        }
      }

      // A second run into the same folder, and a key that names nothing, stop before anything is written.
      for (const [extra, message] of [[[], /exists already/], [['--only', 'b1', '--offset', 'B1=3'], /names no selected slot/]]) {
        const again = spawnSync(process.execPath, [
          SCRIPT, '--in-dir', inDir, '--out-dir', outDir, '--backend', backendName, '--manifest', manifestPath, ...extra,
        ], { encoding: 'utf8' });
        assert.equal(again.status, 1);
        assert.match(again.stderr, message);
        assertNoCanaries(`${backendName} second run`, again.stdout + again.stderr);
      }

      // 2. Unnumbered PDF fails cleanly without --offset
      const rFail = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outManual,
        '--backend', backendName, '--manifest', noNumManifestPath,
      ], { encoding: 'utf8' });
      assert.equal(rFail.status, 1);
      assertNoCanaries(`${backendName} fail stdout`, rFail.stdout);
      assertNoCanaries(`${backendName} fail stderr`, rFail.stderr);
      assert.match(rFail.stderr, /--offset no1=<N>/);

      // 3. Unnumbered PDF succeeds with --offset
      const rManual = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outManual,
        '--backend', backendName, '--manifest', noNumManifestPath, '--offset', 'no1=2',
      ], { encoding: 'utf8' });
      assert.equal(rManual.status, 0, `stderr=${rManual.stderr}`);
      assertNoCanaries(`${backendName} manual stdout`, rManual.stdout);
      assertNoCanaries(`${backendName} manual stderr`, rManual.stderr);
      const ms = JSON.parse(rManual.stdout);
      assert.deepEqual([ms.results[0].pdf_start, ms.results[0].pdf_end, ms.results[0].resolution_mode], [3, 6, 'manual-offset-slot']);

      // 4. --range override works; out-of-bounds fails cleanly
      const rRange = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outRange,
        '--backend', backendName, '--manifest', noNumManifestPath, '--range', 'no1=4-6',
      ], { encoding: 'utf8' });
      assert.equal(rRange.status, 0, `stderr=${rRange.stderr}`);
      assertNoCanaries(`${backendName} range stdout`, rRange.stdout);
      assert.deepEqual(JSON.parse(rRange.stdout).results[0].pdf_start, 4);

      const rOob = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outOob,
        '--backend', backendName, '--manifest', noNumManifestPath, '--range', 'no1=4-99',
      ], { encoding: 'utf8' });
      assert.equal(rOob.status, 1);
      assertNoCanaries(`${backendName} oob stderr`, rOob.stderr);
      assert.match(rOob.stderr, /out of bounds/);

      // 5. --dry-run writes zero files
      const rDry = spawnSync(process.execPath, [
        SCRIPT, '--in-dir', inDir, '--out-dir', outDry,
        '--backend', backendName, '--manifest', manifestPath, '--dry-run',
      ], { encoding: 'utf8' });
      assert.equal(rDry.status, 0, `stderr=${rDry.stderr}`);
      assertNoCanaries(`${backendName} dry stdout`, rDry.stdout);
      assert.equal(existsSync(outDry), false);
      assert.equal(JSON.parse(rDry.stdout).dry_run, true);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });
}
