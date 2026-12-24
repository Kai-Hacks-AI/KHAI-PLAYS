#!/usr/bin/env node
// Skill-local language checker (calibration stage). Supported languages: en, de, da.
// Usage: node lang-check.mjs [--gate-detection] [--registry <file>] <file>...
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { francAll } from 'franc';
import YAML from 'yaml';
import { iso6392BTo1, iso6392TTo1 } from 'iso-639-2';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfm } from 'micromark-extension-gfm';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { SAXParser } from 'parse5-sax-parser';
import { TokenizerMode } from 'parse5';

const require = createRequire(import.meta.url);
const IANA = require('language-subtag-registry/data/json/registry.json');

export const MARGIN = 0.1;
export const MIN_WORDS = 15;
export const MIN_LETTERS = 24;
export const SUPPORTED = { en: 'eng', de: 'deu', da: 'dan' };
const FROM_FRANC = { eng: 'en', deu: 'de', dan: 'da' };

// ---------------------------------------------------------------------------
// BCP 47 (RFC 5646) well-formedness, plus the two house rules from S2:
// no 3-letter codes where a 2-letter code exists, and variants must be
// IANA-registered and used with one of their registered prefixes.
// ---------------------------------------------------------------------------
const GRANDFATHERED = new Map();
const VARIANTS = new Map();
for (const r of IANA) {
  if (r.Type === 'grandfathered') GRANDFATHERED.set(r.Tag.toLowerCase(), r);
  if (r.Type === 'variant') VARIANTS.set(r.Subtag.toLowerCase(), (r.Prefix || []).map((p) => p.toLowerCase()));
}
const ALIASED_3 = new Set([...Object.keys(iso6392BTo1), ...Object.keys(iso6392TTo1)].map((c) => c.toLowerCase()));

const VARIANT_RE = /^([a-z0-9]{5,8}|[0-9][a-z0-9]{3})$/;
/** From subtag i (after the language subtag), read extlangs, script and region by role. */
function roleParts(st, i) {
  const extlang = [];
  if (st[0].length <= 3) while (i < st.length && /^[a-z]{3}$/.test(st[i]) && extlang.length < 3) extlang.push(st[i++]);
  let script = null, region = null;
  if (i < st.length && /^[a-z]{4}$/.test(st[i])) script = st[i++];
  if (i < st.length && /^([a-z]{2}|[0-9]{3})$/.test(st[i])) region = st[i++];
  return { extlang, script, region, next: i };
}
/** Does the tag (its parts by role) meet a registered variant Prefix? */
function prefixMet(prefix, tag) {
  const st = prefix.split('-');
  if (st[0] !== tag.language) return false; // the Prefix's language is the tag's primary language
  const p = roleParts(st, 1);
  if (p.extlang.join('-') !== tag.extlang.slice(0, p.extlang.length).join('-')) return false;
  if (p.script && p.script !== tag.script) return false;
  if (p.region && p.region !== tag.region) return false;
  let j = 0; // the Prefix's variants appear, in order, among the tag's earlier variants
  for (const v of st.slice(p.next)) { j = tag.variants.indexOf(v, j); if (j < 0) return false; j++; }
  return true;
}

/** Parse a tag. Returns {ok:true, language, privateUse[], prefix} or {ok:false, error}. */
export function parseTag(input) {
  if (typeof input !== 'string') return { ok: false, error: 'tag is not a string' };
  const tag = input;
  if (tag.length === 0) return { ok: false, error: 'tag is empty' };
  if (!/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(tag)) return { ok: false, error: `"${tag}" is not a well-formed BCP 47 tag (only letters, digits and single hyphens)` };
  const lower = tag.toLowerCase();
  const gf = GRANDFATHERED.get(lower);
  if (gf) {
    const pv = gf['Preferred-Value'];
    return { ok: true, language: pv ? pv.split('-')[0].toLowerCase() : null, privateUse: [], prefix: lower, grandfathered: true };
  }
  const st = lower.split('-');
  const bad = (why) => ({ ok: false, error: `"${tag}" is not a well-formed BCP 47 tag: ${why}` });
  // RFC 5646 caps every subtag at 8 characters, private-use subtags included (1–8 alphanumerics).
  if (st.some((s) => s.length > 8)) return bad('a subtag is longer than 8 characters');
  let i = 0;
  let language = null;
  if (st[0] === 'x') {
    // A tag that is private use in full: no language to match a registry base.
    if (st.length < 2) return bad('"x" must be followed by a private-use subtag');
    return { ok: true, language: null, privateUse: st.slice(1), prefix: '' };
  }
  if (/^[a-z]{2,3}$/.test(st[0]) || /^[a-z]{4,8}$/.test(st[0])) {
    language = st[0];
    i = 1;
  } else return bad(`"${st[0]}" is not a language subtag`);
  if (language.length === 3 && ALIASED_3.has(language)) {
    const two = iso6392TTo1[language] || iso6392BTo1[language];
    return { ok: false, error: `"${tag}" uses the 3-letter code "${language}"; BCP 47 requires the 2-letter subtag "${two}"` };
  }
  const head = roleParts(st, 1);
  i = head.next;
  const variants = [];
  while (i < st.length && VARIANT_RE.test(st[i])) {
    const v = st[i];
    if (variants.includes(v)) return bad(`duplicate variant "${v}"`);
    const prefixes = VARIANTS.get(v);
    if (!prefixes) return { ok: false, error: `"${tag}": variant "${v}" is not registered with IANA` };
    // RFC 5646 §3.5: each Prefix subtag must match the tag's subtag in the same role (language,
    // extlang, script, region, earlier variants), so "sl-IT-rozaj-1994" meets "sl-rozaj" while
    // region DE never meets the language "de" ("en-DE-1901" is invalid).
    const meets = (p) => prefixMet(p, { language, ...head, variants });
    if (prefixes.length && !prefixes.some(meets)) {
      return { ok: false, error: `"${tag}": variant "${v}" is registered only with prefix ${prefixes.map((p) => `"${p}"`).join(', ')}` };
    }
    variants.push(v);
    i++;
  }
  const singletons = new Set();
  while (i < st.length && /^[0-9a-wyz]$/.test(st[i])) {
    if (singletons.has(st[i])) return bad(`duplicate extension "${st[i]}"`);
    singletons.add(st[i]);
    i++;
    let n = 0;
    while (i < st.length && /^[a-z0-9]{2,8}$/.test(st[i])) { i++; n++; }
    if (n === 0) return bad('an extension singleton must be followed by a subtag');
  }
  const prefix = st.slice(0, i).join('-');
  let privateUse = [];
  if (i < st.length && st[i] === 'x') {
    privateUse = st.slice(i + 1);
    if (privateUse.length === 0) return bad('"x" must be followed by a private-use subtag');
    i = st.length;
  }
  if (i < st.length) return bad(`unexpected subtag "${st[i]}"`);
  return { ok: true, language, privateUse, prefix };
}

// ---------------------------------------------------------------------------
// Private-use registry (S3)
// ---------------------------------------------------------------------------
export function loadRegistry(json) {
  if (!Array.isArray(json)) throw new Error('registry must be a JSON array');
  return json.map((e, n) => {
    if (!e || typeof e !== 'object' || Array.isArray(e)) throw new Error(`registry entry ${n} is not an object`);
    for (const k of ['subtag', 'meaning', 'base', 'owner']) {
      if (typeof e[k] !== 'string' || e[k].trim() === '') throw new Error(`registry entry ${n} needs a non-empty string "${k}"`);
    }
    const subtag = e.subtag.trim().toLowerCase().replace(/^x-/, '');
    if (!/^[a-z0-9]{1,8}$/.test(subtag)) throw new Error(`registry entry ${n}: "${e.subtag}" is not a private-use subtag (1–8 letters or digits)`);
    const base = parseTag(e.base.trim());
    if (!base.ok || !base.language || base.privateUse.length) throw new Error(`registry entry ${n}: base "${e.base}" is not a language tag`);
    return { subtag, base: base.prefix, baseLanguage: base.language };
  });
}

/** Check S2+S3 for one tag. Returns {ok, code?, message?, parsed, expected} where expected is the base language. */
export function checkTag(tag, registry, invalidCode) {
  const parsed = parseTag(tag);
  if (!parsed.ok) return { ok: false, code: invalidCode, message: parsed.error };
  const unregistered = [];
  for (const s of parsed.privateUse) {
    // The registry may list one subtag for several bases; any one of them may match.
    const entries = registry.filter((r) => r.subtag === s);
    if (!entries.length) { unregistered.push(`"x-${s}" is not in the registry`); continue; }
    const matches = entries.some((e) => parsed.language === e.baseLanguage && (parsed.prefix === e.base || parsed.prefix.startsWith(e.base + '-')));
    if (!matches) unregistered.push(`"x-${s}" is registered with base ${entries.map((e) => `"${e.base}"`).join(', ')}, not "${parsed.prefix || tag}"`);
  }
  if (unregistered.length) {
    const code = invalidCode === 'LANG_INVALID' ? 'PRIVATE_USE_UNREGISTERED' : invalidCode;
    return { ok: false, code, message: `"${tag}": ${unregistered.join('; ')}`, parsed };
  }
  return { ok: true, parsed, expected: parsed.language };
}

// ---------------------------------------------------------------------------
// Front matter
// ---------------------------------------------------------------------------
function readFrontMatter(lines) {
  if (lines.length === 0 || lines[0].trimEnd() !== '---') return { found: false, end: -1 };
  for (let j = 1; j < lines.length; j++) {
    if (/^(---|\.\.\.)\s*$/.test(lines[j])) return { found: true, end: j, body: lines.slice(1, j) };
  }
  return { found: false, unclosed: true, end: -1 };
}

// ---------------------------------------------------------------------------
// Markdown → judgeable segments
// ---------------------------------------------------------------------------
// Block and inline structure come from a vetted CommonMark + GFM parser (mdast-util-from-markdown
// with micromark-extension-gfm), and HTML from a vetted HTML5 tokenizer (parse5-sax-parser on
// parse5, which switches to RCDATA and RAWTEXT as the HTML5 tree builder does). All are pinned in
// package.json and report UTF-16 source offsets. Text is always taken from their decoded values
// (entities and escapes resolved); this file only decides, per node or token, what is judged, and
// maps values back onto source lines through the parsers' offsets.

// mdast flattens an image's alt text to a string. This keeps the label's inline nodes, with their
// source positions, as data.altChildren; otherwise it is mdast-util-from-markdown's own exit.label.
const keepAltNodes = {
  exit: {
    label() {
      const fragment = this.stack[this.stack.length - 1];
      const value = this.resume();
      const node = this.stack[this.stack.length - 1];
      this.data.inReference = true;
      if (node.type === 'link') node.children = fragment.children;
      else { node.alt = value; node.data = { ...node.data, altChildren: fragment.children }; }
    },
  },
};
const parseMarkdown = (s) => fromMarkdown(s, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown(), keepAltNodes] });

// Elements whose content HTML5 tokenizes as raw text (RCDATA, RAWTEXT, script data, plaintext), as
// parse5's tree-builder feedback does. Inside one, every "<…>" except its own end tag is text, so
// these elements never nest.
const RAW_TEXT = {
  textarea: TokenizerMode.RCDATA, title: TokenizerMode.RCDATA,
  script: TokenizerMode.SCRIPT_DATA, plaintext: TokenizerMode.PLAINTEXT,
  style: TokenizerMode.RAWTEXT, xmp: TokenizerMode.RAWTEXT, iframe: TokenizerMode.RAWTEXT,
  noembed: TokenizerMode.RAWTEXT, noframes: TokenizerMode.RAWTEXT, noscript: TokenizerMode.RAWTEXT,
};

/**
 * The document-wide HTML context. Markdown hands HTML over in pieces (HTML blocks split by blank
 * lines, inline tags inside paragraphs), but one HTML document runs through all of them, so this
 * state is never per block:
 *   raw   the raw-text element whose content the tokenizer is in (its mode resumes in the next piece)
 *   skip  the unjudged element we are inside, {name, depth}
 *   stack the open <span>/<div> and block containers (with the segment each one marks)
 *   para  the rendered paragraph we are in; every HTML block-level tag and every Markdown block
 *         boundary starts a new one. Paragraph segments are keyed by it, never by the mdast block.
 */
const htmlContext = () => ({ raw: null, skip: null, stack: [], para: 0 });

/**
 * Tokenize one piece of HTML with the pinned HTML5 tokenizer, starting in the tokenizer mode the
 * document is in (ctx.raw) and leaving ctx.raw as the piece ends. Tokens carry offsets [s, e) into `html`.
 */
function htmlTokens(html, ctx) {
  const out = [];
  const p = new SAXParser({ sourceCodeLocationInfo: true });
  for (const type of ['startTag', 'endTag', 'text', 'comment', 'doctype']) {
    p.on(type, (t) => out.push({ type, name: t.tagName, attrs: t.attrs, selfClosing: t.selfClosing, text: t.text, s: t.sourceCodeLocation.startOffset, e: t.sourceCodeLocation.endOffset }));
  }
  if (ctx.raw) { p.tokenizer.state = RAW_TEXT[ctx.raw]; p.tokenizer.lastStartTagName = ctx.raw; }
  p.tokenizer.write(html, true); // the whole string is the last chunk: tokenized synchronously to EOF
  for (const t of out) {
    if (t.type === 'startTag' && RAW_TEXT[t.name] !== undefined) ctx.raw = t.name;
    else if (t.type === 'endTag' && t.name === ctx.raw && ctx.raw !== 'plaintext') ctx.raw = null;
  }
  return out;
}

// Each of these tags ends the rendered paragraph, in an HTML block or inline (see the segment walk).
const BLOCK_TAGS = new Set(('address article aside base basefont blockquote body caption center col colgroup dd details dialog dir div dl dt '
  + 'fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hr html iframe legend li link main menu '
  + 'menuitem nav noframes ol optgroup option p param pre search section summary table tbody td tfoot th thead title tr track ul').split(' '));
// Elements whose content is never judged (any tags inside them are ignored too): every raw-text
// element (textarea, title, script, style, xmp, …), preformatted blocks, and the HTML code elements
// (code, kbd, samp, var), block or inline.
const UNJUDGED_ELEMENTS = new Set(['pre', 'code', 'kbd', 'samp', 'var', ...Object.keys(RAW_TEXT)]);
// Void elements never contain anything, so they never contain a <span>.
const VOID_TAGS = new Set('area base basefont bgsound br col embed frame hr img input keygen link meta param source track wbr'.split(' '));
// A character reference that decodes to a line feed (&NewLine;, &#10;, &#x0A;) would add a line the
// source does not have. It is swapped, before parsing, for a reference of the same length that
// decodes to a space, so offsets and lines stay the file's own and no text moves to another line.
const NEWLINE_REF = /&(?:NewLine;|#0*10;|#[xX]0*[aA];)/g;
const asSpaceRef = (m) => (m[1] === '#' ? `&#${'0'.repeat(m.length - 5)}32;` : '&#x00020;');
// Inline formatting tags: text on both sides of one is a single run ("un<em>believ</em>ably").
const JOINING_TAGS = new Set('a abbr b bdi bdo cite data del dfn em i ins mark q s small span strong sub sup time u wbr'.split(' '));
// A position that renders nothing and is no word break (an emphasis marker, an inline tag).
const JOIN = '\u0000';
// Bare URLs that GFM does not autolink (other schemes) are still never judged.
const BARE_URL = /\b(?:[A-Za-z][A-Za-z0-9+.-]*:\/\/|www\.)[^\s<>()"'`\u0000]+/g; // a tag (JOIN) ends it

/**
 * Parse the body and lay out what may be judged. Returns the text with everything that is never
 * judged blanked (offsets and newlines kept), and, in document order, every block whose tags are
 * walked: {id, from, to, text (its text is prose), html (an HTML block), tags[]}.
 */
function layout(text, bodyFrom, ctx) {
  // The front matter is blanked, not cut, so the parser's offsets and lines are the file's own.
  const source = text.slice(0, bodyFrom).replace(/[^\n]/g, ' ') + text.slice(bodyFrom).replace(NEWLINE_REF, asSpaceRef);
  const tree = parseMarkdown(source);
  const chars = new Array(source.length).fill(' '); // offsets are UTF-16 indices
  for (let k = 0; k < source.length; k++) if (source[k] === '\n') chars[k] = '\n';
  const span = (n) => [n.position.start.offset, n.position.end.offset];
  const blocks = [];
  const open = (node, isText, html = false) => { const [from, to] = span(node); const b = { id: blocks.length, from, to, text: isText, html, tags: [] }; blocks.push(b); return b; };
  // A Markdown block boundary: the rendered paragraph changes here (see htmlContext's para).
  const boundary = () => blocks.push({ boundary: true });
  // Markup renders nothing, so every character in source [at, end) is a JOIN, newlines and container
  // markers included: only whitespace in the rendered text separates words (referee round 14).
  const joinAll = (at, end) => { for (let k = at; k < end; k++) chars[k] = JOIN; };
  // A walked tag. Its own source renders nothing: an inline formatting tag joins the text on both
  // sides (JOIN, every character of it), any other tag is a word break (a space). Joins are explicit
  // in the masked text.
  const tagOf = (t, at, end) => {
    if (JOINING_TAGS.has(t.name)) joinAll(at, end);
    return {
      at, end, closing: t.type === 'endTag', name: t.name, selfClose: !!t.selfClosing,
      lang: t.type === 'startTag' ? t.attrs.find((a) => a.name === 'lang')?.value : undefined, // decoded by the tokenizer
    };
  };
  // The unjudged element (code, pre, …) we are inside lives in the document-wide context (ctx.skip):
  // it persists over blank lines and from HTML blocks into paragraphs and back, until the element
  // closes. skipTag(t) updates it for a start or end tag and says whether the tag is markup to walk
  // (false: it is inside the unjudged element's content). Raw-text elements never nest: inside
  // one, the tokenizer (resumed in its mode by ctx.raw) only ever reports its own end tag.
  const skipTag = (t) => {
    const skip = ctx.skip;
    if (skip) {
      if (t.name !== skip.name) return false;
      if (t.type === 'startTag') { if (RAW_TEXT[skip.name] === undefined) skip.depth++; return false; }
      if (--skip.depth > 0) return false;
      ctx.skip = null;
    } else if (t.type === 'startTag' && UNJUDGED_ELEMENTS.has(t.name)) ctx.skip = { name: t.name, depth: 1 }; // HTML5 ignores a "/>" here
    return true;
  };

  // The lines [start, end) of `str` between offsets from and to.
  const lineSlots = (str, from, to) => {
    const out = [];
    let a = from;
    for (let k = from; k < to; k++) if (str[k] === '\n') { out.push([a, k]); a = k + 1; }
    out.push([a, to]);
    return out;
  };
  // Write a decoded value into source slots, its k-th line into the k-th slot. Decoding only ever
  // shortens (entities, escapes, dropped container markers), so each line fits its slot. If the
  // line counts differ (a decoded &NewLine;), the value flows over the slots instead.
  // A slot renders exactly its value and nothing more: the positions a shorter value leaves over
  // are JOIN, never a space, so word breaks come only from the value itself and from markup that
  // is one ("Stra&szlig;en*verkehr" stays one word). Joins are explicit, not left to padding.
  const write = (value, slots) => {
    let pieces = value.split('\n');
    if (pieces.length !== slots.length) { pieces = [pieces.join(' ')]; slots = [[slots[0][0], slots[slots.length - 1][1]]]; }
    pieces.forEach((piece, n) => {
      let k = slots[n][0];
      for (let u = 0; u < piece.length; u++) {
        while (k < slots[n][1] && source[k] === '\n') k++;
        if (k >= slots[n][1]) return;
        chars[k++] = piece[u];
      }
      for (; k < slots[n][1]; k++) if (source[k] !== '\n') chars[k] = JOIN;
    });
  };
  // Markers around inline children render nothing and break no word ("un*believ*ably", "[un]()real"),
  // nor does a link destination or title, even across a newline inside it.
  const joinMarkers = (node, from, to) => {
    const kids = node.children || [];
    const inner = kids.length ? [kids[0].position.start.offset, kids[kids.length - 1].position.end.offset] : [to, to];
    joinAll(from, inner[0]);
    joinAll(inner[1], to);
  };
  // An HTML block's value has its containers' markers ("> ", list indentation) removed from the start
  // of each line. Map a value offset to the source: line k of the value is line k of the node's
  // source range (from mdast's offsets), right-aligned, since markers are only removed on the left.
  const valueMap = (value, from, to) => {
    const vs = lineSlots(value, 0, value.length);
    const ss = lineSlots(source, from, to);
    const map = new Array(value.length + 1);
    vs.forEach(([a, z], k) => {
      for (let i = a; i <= z; i++) map[i] = ss.length === vs.length ? Math.max(ss[k][0], ss[k][1] - (z - i)) : Math.min(from + i, to);
    });
    return (i) => map[i];
  };

  // alt: inside image alt text, which renders no HTML, so inline tags there are not markup.
  const inline = (node, b, alt = false) => {
    const [from, to] = span(node);
    switch (node.type) {
      case 'text': // mdast's decoded value, line by line over the node's own source lines
        if (b.text && !ctx.skip) write(node.value, lineSlots(source, from, to));
        return;
      case 'html': { // one inline tag, comment, processing instruction, declaration or CDATA
        if (alt) return;
        // The parser's value has the container prefixes ("> ") already removed.
        const toks = htmlTokens(node.value, ctx);
        const t = toks.find((x) => (x.type === 'startTag' || x.type === 'endTag') && x.s === 0 && x.e === node.value.length);
        if (!t) {
          // A comment, processing instruction, declaration or CDATA renders nothing: a join.
          if (toks.length && toks.every((x) => x.type === 'comment' || x.type === 'doctype')) joinAll(from, to);
          return;
        }
        // Inside an inline <code>, <kbd>, <samp> or <var> (or other unjudged element) nothing is judged.
        if (!skipTag(t)) return;
        b.tags.push(tagOf(t, from, to));
        return;
      }
      case 'emphasis':
      case 'strong':
      case 'delete': // the markers render nothing, so "un*believ*ably" stays one word
        joinMarkers(node, from, to);
        break;
      case 'link':
      case 'linkReference':
        // An autolink ("<https://…>", or a GFM literal URL or e-mail) has its URL as its text.
        if (source[from] !== '[') return;
        joinMarkers(node, from, to); // like <a>, a link's markup is no word break
        break;
      case 'image':
      case 'imageReference':
        // Alt text is prose, judged like any other inline content (inline code in it is excluded).
        if (b.text) for (const c of node.data?.altChildren || []) inline(c, b, true);
        return;
      case 'inlineCode':
      case 'break':
      case 'footnoteReference':
        return;
      default:
    }
    for (const c of node.children || []) inline(c, b, alt);
  };

  const blankUrls = (b) => {
    const s = chars.slice(b.from, b.to).join('');
    for (const m of s.matchAll(BARE_URL)) for (let k = 0; k < m[0].length; k++) chars[b.from + m.index + k] = ' ';
  };

  // An HTML block, tokenized per HTML5: text is prose except inside pre, script, style and textarea;
  // comments, doctypes, processing instructions and CDATA are never judged.
  const htmlBlock = (node) => {
    const b = open(node, true, true);
    const value = node.value;
    const map = valueMap(value, b.from, b.to);
    for (const t of htmlTokens(value, ctx)) {
      if (t.type === 'text') {
        if (!ctx.skip) write(t.text, lineSlots(value, t.s, t.e).map(([a, z]) => [map(a), map(z)]));
      } else if (t.type === 'comment' || t.type === 'doctype') {
        joinAll(map(t.s), map(t.e)); // renders nothing: a join, as inline
      } else if ((t.type === 'startTag' || t.type === 'endTag') && skipTag(t)) {
        b.tags.push(tagOf(t, map(t.s), map(t.e)));
      }
    }
    // Bare URLs are never judged, in an HTML block as in a paragraph.
    blankUrls(b);
  };

  // Every Markdown block except an HTML block (raw HTML, part of the one HTML flow) and a
  // definition (renders nothing) is its own element, so it starts and ends a rendered paragraph.
  const block = (node) => {
    if (node.type === 'root' || node.type === 'html' || node.type === 'definition') { blockBody(node); return; }
    boundary();
    blockBody(node);
    boundary();
  };
  const blockBody = (node) => {
    switch (node.type) {
      case 'paragraph': {
        const b = open(node, true);
        for (const c of node.children) inline(c, b);
        blankUrls(b);
        return;
      }
      case 'heading':
      case 'table': // headings and (metadata) tables: only their lang attributes are read
        inline(node, open(node, false));
        return;
      case 'html':
        htmlBlock(node);
        return;
      case 'code':
      case 'definition':
      case 'thematicBreak':
        return;
      default: // root, blockquote, list, listItem, footnoteDefinition
        for (const c of node.children || []) block(c);
    }
  };
  block(tree);
  return { masked: chars.join(''), blocks };
}

/**
 * Check one file's text. Returns the per-file result object (without path).
 */
export function checkText(raw, { registry = [], trace = null } = {}) {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');
  const lineStart = [];
  { let o = 0; for (const l of lines) { lineStart.push(o); o += l.length + 1; } }
  const lineOf = (pos) => {
    let lo = 0, hi = lineStart.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStart[mid] <= pos) lo = mid; else hi = mid - 1; }
    return lo;
  };
  const findings = [];
  const add = (code, line, message) => findings.push({ code, line, message });

  // --- S1–S3: the file's own tag ---
  const fm = readFrontMatter(lines);
  let language = null;
  let fileExpected; // undefined = file tag unusable
  let structuralFail = false;
  if (!fm.found) {
    add('LANG_MISSING', null, fm.unclosed ? 'front matter is not closed, so it has no language:' : 'file has no YAML front matter with language:');
    structuralFail = true;
  } else {
    // Lines come from the YAML parser's own positions (the body starts at file line 2), never from
    // re-scanning the text: "language:" inside a multi-line string is not a key.
    const lc = new YAML.LineCounter();
    const doc = YAML.parseDocument(fm.body.join('\n'), { lineCounter: lc });
    const fileLine = (offset) => lc.linePos(offset).line + 1;
    const pair = YAML.isMap(doc.contents) ? doc.contents.items.find((p) => YAML.isScalar(p.key) && p.key.value === 'language') : undefined;
    const keyLine = pair ? fileLine(pair.key.range[0]) : null;
    let data = Symbol.for('bad');
    let badWhy = doc.errors[0];
    if (!badWhy) try { data = doc.toJS(); } catch (e) { badWhy = e; }
    if (data === Symbol.for('bad')) {
      // An invalid document's recovered nodes are not trustworthy; point at the parser's first error.
      const errLine = badWhy?.pos ? fileLine(badWhy.pos[0]) : keyLine;
      add('LANG_MISSING', errLine, `front matter is not valid YAML, so language: cannot be read (${badWhy.code ?? badWhy.message})`);
      structuralFail = true;
    } else if (!data || typeof data !== 'object' || Array.isArray(data) || data.language === undefined || data.language === null || (typeof data.language === 'string' && data.language.trim() === '')) {
      add('LANG_MISSING', keyLine, 'front matter has no language: value');
      structuralFail = true;
    } else if (typeof data.language !== 'string') {
      // Described, not serialized: YAML aliases can make the value circular ("&a [*a]").
      const v = data.language;
      const what = Array.isArray(v) ? 'a sequence' : typeof v === 'object' ? 'a mapping' : `the ${typeof v} ${String(v)}`;
      add('LANG_INVALID', keyLine, `language: must be a BCP 47 tag string, not ${what}`);
      structuralFail = true;
    } else {
      const tag = data.language.trim();
      const r = checkTag(tag, registry, 'LANG_INVALID');
      if (r.ok || r.code === 'PRIVATE_USE_UNREGISTERED') language = tag;
      if (!r.ok) { add(r.code, keyLine, r.message); structuralFail = true; } else fileExpected = r.expected;
    }
  }

  // --- Mask what is never judged ---
  const bodyFrom = fm.found ? lineStart[fm.end] + lines[fm.end].length : 0;
  // One HTML context for the whole document: the tokenizer mode and skip state (used by layout),
  // and the element stack and paragraph identity (used by the walk below). Never reset per block.
  const ctx = htmlContext();
  const { masked, blocks } = layout(text, bodyFrom, ctx);

  // --- Walk tags; S4; assign text to segments ---
  const segments = [];
  // Unmarked text belongs to the rendered paragraph it is in (ctx.para), wherever mdast's blocks
  // split it: one <p> over several blank-line HTML blocks is one segment.
  const paraSegs = new Map();
  // Open elements (ctx.stack): every non-void element, whether its tag sits in an HTML block or inline
  // in a paragraph (only <span> and <div> mark segments). A <span> ends with its containing element, not with the HTML block it was opened in:
  // a blank line may split one element over several HTML blocks. An end tag closes everything opened
  // inside its element. A Markdown paragraph (or heading, or table) is its own <p>, so spans opened in
  // one end with it; a span with no containing element runs to the end of the document.
  const { stack } = ctx;
  // The segment text goes to now: the innermost marked element, else the current paragraph.
  const marked = () => { for (let k = stack.length - 1; k >= 0; k--) if (stack[k].seg) return stack[k].seg; return null; };
  const target = () => marked() ?? `p${ctx.para}`;
  // Append masked source [from, to) to the current segment. Text keeps its own whitespace and JOINs
  // (a joining tag's source is JOIN, see tagOf), so a join holds only across JOIN and whitespace
  // always breaks it. Two pieces of one segment that do not touch in the source are separated by a
  // space: nothing joins across a blank line, a block boundary or a marked span removed between them.
  const append = (from, to, b) => {
    if (!b.text) return;
    let pos = from;
    while (pos < to) {
      const li = lineOf(pos);
      const end = Math.min(to, lineStart[li] + lines[li].length + 1);
      const piece = masked.slice(pos, end);
      let seg = marked() ?? paraSegs.get(ctx.para);
      if (!seg && piece.replaceAll(JOIN, '').trim()) { // a paragraph segment starts at its first text line
        seg = { kind: 'paragraph', expected: fileExpected, tag: language, line: li + 1, text: '', end: -1 };
        paraSegs.set(ctx.para, seg);
        segments.push(seg);
      }
      if (seg) { seg.text += (seg.end === pos ? '' : ' ') + piece; seg.end = end; }
      pos = end;
    }
  };
  // Tags belong to one block, so a stray "<" never reaches into a later paragraph.
  for (const b of blocks) {
    if (b.boundary) { ctx.para++; continue; }
    let last = b.from;
    for (const t of b.tags) {
      append(last, t.at, b);
      last = t.end;
      const before = target();
      walkTag(t, b);
      // A tag inside one segment is part of its run (JOIN or a space); one that changes the segment is not.
      if (target() === before) append(t.at, t.end, b);
    }
    append(last, b.to, b);
    if (!b.html) { // the Markdown block's own element ends here, and its spans with it
      const k = stack.findIndex((s) => s.name === 'span' && s.block === b.id);
      if (k >= 0) stack.length = k;
    }
  }
  function walkTag(t, b) {
    const name = t.name.toLowerCase();
    const blockTag = BLOCK_TAGS.has(name);
    // Every block-level tag ends the rendered paragraph wherever it appears: in an HTML block or
    // mid-line inline in a Markdown paragraph ("…question.</p><p>Without…" is two paragraphs).
    if (blockTag) ctx.para++;
    // One element stack for the whole document: every start and end tag updates it the same way,
    // in an HTML block or inline in a paragraph. An end tag pops up to its own matching open
    // element; a stray end tag (no matching open element) is ignored, as in HTML5, so it never
    // unwinds past other elements.
    if (VOID_TAGS.has(name)) return;
    if (t.closing) {
      for (let k = stack.length - 1; k >= 0; k--) if (stack[k].name === name) { stack.length = k; break; }
      return;
    }
    if (name !== 'span' && name !== 'div') { if (!t.selfClose) stack.push({ name, seg: null, block: b.id }); return; }
    const lang = t.lang;
    const line = lineOf(t.at) + 1;
    let seg = null;
    if (lang !== undefined) {
      const r = checkTag(lang.trim(), registry, 'LANG_ATTR_INVALID');
      if (!r.ok) add('LANG_ATTR_INVALID', line, `<${name} lang="${lang}">: ${r.message}`);
      seg = { kind: name, expected: r.ok ? r.expected : undefined, tag: lang, line, text: '', end: -1 };
      segments.push(seg);
    }
    if (!t.selfClose) stack.push({ name, seg, block: b.id });
  }

  // --- Detection ---
  let detection = 'UNKNOWN';
  // Detection runs only when the file's own tag resolved (S1–S3 passed).
  if (fileExpected !== undefined) {
    let mismatch = false, matched = false, engineRan = false;
    const ordered = segments.filter((s) => s.expected !== undefined).sort((a, b) => a.line - b.line);
    for (const seg of ordered) {
      // Segment text is already decoded (mdast values, HTML5 tokenizer text).
      // Literal markers left in the text break words, except inside one ("un_believ_ably").
      let t = seg.text.replaceAll(JOIN, '').replace(/(?<=[\p{L}\p{N}])[*_~]+(?=[\p{L}\p{N}])/gu, '').replace(/[*_~]+/g, ' ').replace(/\s+/g, ' ').trim();
      const letters = (t.match(/\p{L}/gu) || []).length;
      if (letters === 0) continue;
      const where = seg.kind === 'paragraph' ? 'paragraph' : `<${seg.kind} lang="${seg.tag}">`;
      if (!seg.expected || !SUPPORTED[seg.expected]) {
        add('DETECT_UNSUPPORTED', seg.line, `${where}: language "${seg.tag ?? seg.expected}" is outside en, de and da; not judged`);
        continue;
      }
      const words = t.split(' ').filter((w) => /\p{L}/u.test(w)).length;
      if (words < MIN_WORDS || letters < MIN_LETTERS) {
        add('DETECT_TOO_SHORT', seg.line, `${where}: ${words} words, ${letters} letters (floor ${MIN_WORDS} words and ${MIN_LETTERS} letters); not judged`);
        continue;
      }
      engineRan = true;
      const res = detect(t);
      const want = seg.expected;
      if (trace) trace.push({ line: seg.line, where, expected: want, words, letters, summary: res.summary });
      if (!res.reliable) {
        add('DETECT_AMBIGUOUS', seg.line, `${where}: ${res.summary}; expected ${want}`);
        continue;
      }
      if (res.language === want) { matched = true; continue; }
      // No historical-orthography exception (removed in referee round 8): a reliable call that
      // differs from the tag is a mismatch. See the README for the residual.
      mismatch = true;
      add('DETECT_MISMATCH', seg.line, `${where}: expected ${want}, detected ${res.language} (${res.summary})`);
    }
    if (mismatch) detection = 'FAIL';
    else if (matched) detection = 'PASS';
    if (!engineRan) add('NO_JUDGEABLE_PROSE', null, 'no segment reached the detector; the detection result is UNKNOWN');
  }

  return { language, structural: structuralFail || findings.some((f) => f.code === 'LANG_ATTR_INVALID') ? 'FAIL' : 'PASS', detection, findings };
}

/** Run the single engine (franc), restricted to en, de and da. */
export function detect(text) {
  const all = francAll(text, { only: Object.values(SUPPORTED), minLength: 1 });
  const fmt = all.map(([l, s]) => `${FROM_FRANC[l] ?? l} ${s.toFixed(3)}`).join(', ');
  if (!all.length || !FROM_FRANC[all[0][0]]) return { reliable: false, summary: 'the engine returned no candidate' };
  const top = all[0], second = all[1];
  const margin = second ? top[1] - second[1] : 1;
  const summary = `scores ${fmt}; margin ${margin.toFixed(3)}`;
  if (margin <= MARGIN) return { reliable: false, language: FROM_FRANC[top[0]], margin, summary: `top two within ${MARGIN}: ${summary}` };
  return { reliable: true, language: FROM_FRANC[top[0]], margin, summary };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
const USAGE = 'usage: node lang-check.mjs [--gate-detection] [--registry <file>] <file>...';

export function main(argv, { stdout = process.stdout, stderr = process.stderr, check = checkText } = {}) {
  let gate = false;
  let registryPath = null;
  const files = [];
  let rest = false;
  const usage = (msg) => { stderr.write(`lang-check: ${msg}\n${USAGE}\n`); return 2; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (rest) { files.push(a); continue; }
    if (a === '--') rest = true;
    else if (a === '--gate-detection') gate = true;
    else if (a === '--registry' || a.startsWith('--registry=')) {
      if (registryPath !== null) return usage('--registry given more than once');
      const v = a === '--registry' ? argv[++i] : a.slice('--registry='.length);
      if (v === undefined || v === '') return usage('--registry needs a file');
      registryPath = v;
    } else if (a.startsWith('-') && a !== '-') return usage(`unknown option ${a}`);
    else files.push(a);
  }
  if (files.length === 0) return usage('no files given');
  let registry = [];
  if (registryPath !== null) {
    try {
      registry = loadRegistry(JSON.parse(readFileSync(registryPath, 'utf8')));
    } catch (e) {
      return usage(`cannot use registry ${registryPath}: ${e.message}`);
    }
  }
  let code = 0;
  let unreadable = false;
  const out = [];
  for (const path of files) {
    let raw;
    try { raw = readFileSync(path, 'utf8'); } catch (e) {
      unreadable = true;
      stderr.write(`lang-check: cannot read ${path}: ${e.code || e.message}\n`);
      out.push({ path, language: null, structural: 'FAIL', detection: 'UNKNOWN', findings: [{ code: 'FILE_UNREADABLE', line: null, message: `cannot read file: ${e.code || e.message}` }] });
      continue;
    }
    const trace = process.env.LANG_CHECK_TRACE ? [] : null;
    let r;
    try {
      r = check(raw, { registry, trace });
    } catch (e) {
      // Last resort: an unexpected exception still yields this file's JSON record, never a crash.
      r = { language: null, structural: 'FAIL', detection: 'UNKNOWN', findings: [{ code: 'INTERNAL_ERROR', line: null, message: `the checker failed on this file: ${e?.name ?? 'Error'}: ${e?.message ?? String(e)}` }] };
    }
    out.push({ path, ...r });
    // Calibration aid only: per-segment engine scores go to stderr, never stdout.
    if (trace) for (const t of trace) stderr.write(`trace ${path}:${t.line} ${t.where} expected ${t.expected} (${t.words} words): ${t.summary}\n`);
    if (r.structural === 'FAIL' || (gate && r.detection === 'FAIL')) code = 1;
  }
  stdout.write(JSON.stringify({ files: out }, null, 2) + '\n');
  return unreadable ? 2 : code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
