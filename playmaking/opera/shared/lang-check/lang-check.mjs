#!/usr/bin/env node
// OPERA shared language checker. Supported languages: en, de, da.
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { francAll } from 'franc';
import YAML from 'yaml';
import { iso6392BTo1, iso6392TTo1 } from 'iso-639-2';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfm } from 'micromark-extension-gfm';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { SAXParser } from 'parse5-sax-parser';
import { TokenizerMode } from 'parse5';

const require = createRequire(import.meta.url);
const { HtmlEntityDecoder, DecodingMode } = createRequire(require.resolve('parse5'))('entities');
const IANA = require('language-subtag-registry/data/json/registry.json');

export const MARGIN = 0.1;
export const MIN_WORDS = 15;
export const MIN_LETTERS = 24;
const LONG_PARAGRAPH_WORDS = 30;
const LONG_MARKED_PASSAGE_WORDS = 45;
const TARGET_PART_WORDS = 20;
export const SUPPORTED = { en: 'eng', de: 'deu', da: 'dan' };
const FROM_FRANC = { eng: 'en', deu: 'de', dan: 'da' };

// ---------------------------------------------------------------------------
// BCP 47 (RFC 5646) syntax and pinned IANA registration, with the OPERA
// rules on two-letter codes and registered variant prefixes.
// ---------------------------------------------------------------------------
const GRANDFATHERED = new Map();
const SUBTAGS = new Map();
const RANGES = new Map();
const VARIANTS = new Map();
const EXTENSION_SINGLETONS = new Set(['t', 'u']); // IANA Language Tag Extensions Registry
const EXCLUSIVE_VARIANTS = [new Set(['1901', '1996'])];
for (const r of IANA) {
  if (r.Type === 'grandfathered') GRANDFATHERED.set(r.Tag.toLowerCase(), r);
  if (r.Subtag) {
    const subtag = r.Subtag.toLowerCase();
    if (subtag.includes('..')) {
      const ranges = RANGES.get(r.Type) ?? [];
      ranges.push(subtag.split('..'));
      RANGES.set(r.Type, ranges);
    } else SUBTAGS.set(`${r.Type}:${subtag}`, r);
  }
  if (r.Type === 'variant') VARIANTS.set(r.Subtag.toLowerCase(), (r.Prefix || []).map((p) => p.toLowerCase()));
}
const registered = (type, value) => SUBTAGS.has(`${type}:${value}`) ||
  RANGES.get(type)?.some(([first, last]) => value.length === first.length && first <= value && value <= last);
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
    if (gf.Deprecated) return { ok: false, error: `"${tag}" is a deprecated grandfathered tag` };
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
  const unregistered = (role, value) => ({ ok: false, error: `"${tag}": ${role} "${value}" is not registered with IANA` });
  const deprecated = (role, value) => SUBTAGS.get(`${role}:${value}`)?.Deprecated &&
    { ok: false, error: `"${tag}": ${role} "${value}" is deprecated` };
  if (!registered('language', language)) return unregistered('language', language);
  for (const [index, subtag] of head.extlang.entries()) {
    const ext = SUBTAGS.get(`extlang:${subtag}`);
    if (!ext) return unregistered('extlang', subtag);
    const parent = st.slice(0, index + 1).join('-');
    if (!ext.Prefix.some((prefix) => prefix.toLowerCase() === parent)) return bad(`extlang "${subtag}" requires prefix ${ext.Prefix.join(', ')}`);
  }
  if (head.script && !registered('script', head.script)) return unregistered('script', head.script);
  if (head.region && !registered('region', head.region)) return unregistered('region', head.region);
  for (const [role, value] of [
    ['language', language], ['script', head.script], ['region', head.region],
    ...head.extlang.map((value) => ['extlang', value]),
  ]) {
    const problem = deprecated(role, value);
    if (problem) return problem;
  }
  i = head.next;
  const variants = [];
  while (i < st.length && VARIANT_RE.test(st[i])) {
    const v = st[i];
    if (variants.includes(v)) return bad(`duplicate variant "${v}"`);
    const prefixes = VARIANTS.get(v);
    if (!prefixes) return { ok: false, error: `"${tag}": variant "${v}" is not registered with IANA` };
    const problem = deprecated('variant', v);
    if (problem) return problem;
    if (EXCLUSIVE_VARIANTS.some((set) => set.has(v) && variants.some((previous) => set.has(previous)))) {
      return bad(`variant "${v}" conflicts with an earlier variant`);
    }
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
    if (!EXTENSION_SINGLETONS.has(st[i])) return bad(`extension "${st[i]}" is not registered with IANA`);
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
// The GFM autolink transform can insert links without source positions.
const gfmExtensions = gfmFromMarkdown().map(({ transforms, ...extension }) => extension);
const parseMarkdown = (s) => fromMarkdown(s, { extensions: [gfm()], mdastExtensions: [gfmExtensions, keepAltNodes] });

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
  const sourceStarts = new Map();
  const sourceEnds = new Map();
  const chars = new Array(source.length).fill(' '); // offsets are UTF-16 indices
  for (let k = 0; k < source.length; k++) if (source[k] === '\n') chars[k] = '\n';
  const span = (n) => [n.position.start.offset, n.position.end.offset];
  const blocks = [];
  let section = null;
  const headingText = (node) => node.value ?? node.alt ?? (node.children ?? []).map(headingText).join('');
  const open = (node, isText, html = false) => { const [from, to] = span(node); const b = { id: blocks.length, from, to, text: isText, html, section, tags: [] }; blocks.push(b); return b; };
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
  // line counts differ, the value flows over the slots instead. Keep a second map for source
  // locations when decoding an entity or escape shortens the slot.
  // A slot renders exactly its value and nothing more: the positions a shorter value leaves over
  // are JOIN, never a space, so word breaks come only from the value itself and from markup that
  // is one ("Stra&szlig;en*verkehr" stays one word). Joins are explicit, not left to padding.
  let entityValue;
  const entityDecoder = new HtmlEntityDecoder((point) => { entityValue += String.fromCodePoint(point); });
  const write = (value, slots, html = false) => {
    let pieces = value.split('\n');
    if (pieces.length !== slots.length) { pieces = [pieces.join(' ')]; slots = [[slots[0][0], slots[slots.length - 1][1]]]; }
    pieces.forEach((piece, n) => {
      let [k, limit] = slots[n];
      let origin = k;
      for (let u = 0; u < piece.length;) {
        while (k < limit && source[k] === '\n') k++;
        if (k >= limit) return;
        if (!html && piece.length - u < limit - origin && source[origin] !== piece[u]) {
          const prefix = source.slice(origin, limit).match(/^(?:[ \t]*>[ \t]?)+/);
          if (prefix) origin += prefix[0].length;
        }
        let decoded = source[origin];
        let length = 1;
        if (decoded === '&') {
          entityValue = '';
          entityDecoder.startEntity(html ? DecodingMode.Legacy : DecodingMode.Strict);
          const consumed = entityDecoder.write(source, origin + 1);
          const entityLength = consumed < 0 ? entityDecoder.end() : consumed;
          if (entityLength && entityValue && origin + entityLength <= limit && piece.startsWith(entityValue, u)) {
            decoded = entityValue;
            length = entityLength;
          }
        } else if (!html && decoded === '\\' && source[origin + 1] === piece[u]) {
          decoded = piece[u];
          length = 2;
        }
        const units = decoded && piece.startsWith(decoded, u) ? decoded.length : 1;
        for (let j = 0; j < units; j++) {
          chars[k] = piece[u++];
          if (origin !== k || length !== 1) {
            sourceStarts.set(k, origin);
            sourceEnds.set(k, origin + length);
          }
          k++;
        }
        origin += length;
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
        if (!ctx.skip) write(t.text, lineSlots(value, t.s, t.e).map(([a, z]) => [map(a), map(z)]), true);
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
  const maskDependencyLabel = (node, b) => {
    const [first, second] = node.children;
    if (first?.type !== 'text') return;
    const inList = /^[ \t]*(?:[-+*]|\d+[.)])[ \t]+$/.test(source.slice(source.lastIndexOf('\n', b.from - 1) + 1, b.from));
    if (!inList) return;
    if (/^Uses \((?:required|optional)\)\s+$/.test(first.value) && ['link', 'linkReference'].includes(second?.type)) {
      chars.fill(' ', b.from, span(second)[1]);
    } else {
      const lender = source.slice(b.from, b.to).match(/^Lender: [^\n]+? at [0-9a-f]{40}(?![0-9a-f])/i);
      if (lender) chars.fill(' ', b.from, b.from + lender[0].length);
    }
  };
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
        maskDependencyLabel(node, b);
        return;
      }
      case 'heading':
        section = headingText(node).trim();
        inline(node, open(node, false));
        return;
      case 'table': {
        const [header, ...rows] = node.children;
        inline(header, open(header, false));
        for (const row of rows) {
          for (const cell of row.children) {
            boundary();
            const b = open(cell, true);
            b.linkLabelsOnly = cell.children.every((child) =>
              ['link', 'linkReference', 'inlineCode'].includes(child.type) ||
              (child.type === 'text' && !child.value.trim()));
            inline(cell, b);
            blankUrls(b);
          }
        }
        return;
      }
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
  return { masked: chars.join(''), blocks, sourceStarts, sourceEnds, tree };
}

function inlineText(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'break') return '\n';
  return node.alt ?? (node.children ?? []).map(inlineText).join('');
}

function isSpanTaggedTitle(paragraph) {
  const spans = [];
  const context = htmlContext();
  let hasText = false;
  const covered = (node) => {
    if (node.type === 'html') {
      for (const token of htmlTokens(node.value, context)) {
        if (token.name !== 'span') continue;
        if (token.type === 'startTag' && !token.selfClosing) {
          spans.push(token.attrs.some(({ name }) => name === 'lang'));
        } else if (token.type === 'endTag') spans.pop();
      }
      return true;
    }
    if (node.children) return node.children.every(covered);
    if (!inlineText(node).trim()) return true;
    hasText = true;
    return spans.includes(true);
  };
  return covered(paragraph) && hasText;
}

const TITLE_TAG = /^\(([^\s()]+)\)\s+(?=\S)/u;
const SOURCE_FIELD = /^(?:(language|sprache|sprog)|edition|ausgabe|udgave)\s*:\s*(.*)$/iu;
const TRAILING_PUNCTUATION = /[\p{P}\s]+$/u;
const NON_SOURCE_LANGUAGES = new Set(['und', 'zxx', 'mul', 'mis']);

function paragraphs(node) {
  if (node.type === 'paragraph') return [node];
  if (node.type === 'list') return node.children.flatMap((item) => item.children.flatMap(paragraphs));
  return [];
}

function originIssue(body, registry) {
  let origin = false;
  let fields = {};
  let hasSource = false;
  const missing = () => {
    if (!fields.language) return 'Origin must declare one source language per source';
    if (!fields.edition) return 'Origin must declare one source edition per source';
    return null;
  };
  for (const node of parseMarkdown(body).children) {
    if (node.type === 'heading') {
      if (origin && (fields.language || fields.edition)) return missing();
      if (node.depth <= 2) origin = node.depth === 2 && inlineText(node).trim() === 'Origin';
      continue;
    }
    if (!origin) continue;
    for (const paragraph of paragraphs(node)) {
      for (const field of inlineText(paragraph).split(/[;\n]/u)) {
        const match = field.trim().match(SOURCE_FIELD);
        if (!match) continue;
        const [, languageLabel, raw] = match;
        const key = languageLabel ? 'language' : 'edition';
        const value = raw.replace(TRAILING_PUNCTUATION, '');
        if (fields[key]) return missing();
        if (languageLabel) {
          if (!value) return 'Origin must declare one source language per source';
          const tag = checkTag(value, registry, 'LANG_ATTR_INVALID');
          if (!tag.ok) return 'Origin has an invalid source language: ' + tag.message;
          if (NON_SOURCE_LANGUAGES.has(tag.expected)) return 'Origin must declare a specific source language';
        } else if (!/(?<![\p{L}\p{M}\p{N}\p{Pc}])undated(?![\p{L}\p{M}\p{N}\p{Pc}])/iu.test(value) &&
          !/(?<![\p{L}\p{N}])[0-9]{4}(?![\p{L}\p{N}])/u.test(value)) {
          return 'Origin must declare a source edition with a four-digit year or undated';
        }
        fields[key] = value;
        if (fields.language && fields.edition) {
          hasSource = true;
          fields = {};
        }
      }
    }
  }
  return hasSource && !fields.language && !fields.edition ? null : missing();
}

function checkWorkSections(tree, text, registry, add, resolveSourcebook, titleScopes) {
  let section = '';
  let nameLine = null;
  let billed = false;
  let estateLine = null;
  const declarations = [];
  const finishName = () => {
    if (nameLine !== null && !billed) {
      add('NAME_TITLE_MISSING', nameLine, 'Name must contain a paragraph with the billed title');
    }
  };
  const titleTag = (paragraph, allowEmphasis = false) => {
    let first = paragraph?.children?.[0];
    while (allowEmphasis && (first?.type === 'emphasis' || first?.type === 'strong')) {
      first = first.children[0];
    }
    if (paragraph?.type !== 'paragraph' || first?.type !== 'text') return null;
    if (allowEmphasis && !TITLE_TAG.test(inlineText(paragraph))) return null;
    const start = first.position.start.offset;
    const match = text.slice(start, paragraph.position.end.offset).match(TITLE_TAG);
    return match && { tag: match[1], from: start + match[0].length };
  };
  const validateTitleTag = (tag, line) => {
    const result = checkTag(tag, registry, 'LANG_ATTR_INVALID');
    if (!result.ok) add(result.code, line, result.message);
    return result.expected;
  };
  const checkNameListItems = (node) => {
    if (node.type === 'listItem') {
      const [paragraph] = node.children;
      const line = node.position.start.line;
      const title = titleTag(paragraph, true);
      if (title) {
        titleScopes.set(paragraph.position.start.offset, {
          ...title, expected: validateTitleTag(title.tag, line), line,
        });
      } else if (paragraph?.type !== 'paragraph' ||
        !node.children.filter((child) => child.type === 'paragraph').every(isSpanTaggedTitle)) {
        add('NAME_TITLE_UNTAGGED', line, 'start the alternative title with a parenthesized language tag or enclose all its text in language spans');
      }
    }
    for (const child of node.children ?? []) checkNameListItems(child);
  };
  for (const node of tree.children) {
    if (node.type === 'heading') {
      if (node.depth <= 2) {
        finishName();
        section = node.depth === 2 ? inlineText(node).trim() : '';
        nameLine = section === 'Name' ? node.position.start.line : null;
        billed = false;
        if (section === 'Estate') estateLine ??= node.position.start.line;
      }
      continue;
    }
    if (section === 'Name') {
      if (node.type === 'paragraph' && !billed && inlineText(node).trim()) {
        billed = true;
        const title = titleTag(node);
        if (title) validateTitleTag(title.tag, node.position.start.line);
      } else {
        checkNameListItems(node);
      }
    } else if (section === 'Estate') {
      for (const paragraph of paragraphs(node)) {
        const { start, end } = paragraph.position;
        const rawLines = text.slice(start.offset, end.offset).split('\n');
        let lineStart = start.offset;
        for (const [index, raw] of rawLines.entries()) {
          const indentation = raw.match(/^\s*/u)[0].length;
          const offset = lineStart + indentation;
          if (raw.startsWith('Source:', indentation) && paragraph.children.some((child) =>
            child.type === 'text' && child.position.start.offset <= offset && child.position.end.offset > offset)) {
            declarations.push({ raw: raw.trim(), line: start.line + index });
          }
          lineStart += raw.length + 1;
        }
      }
    }
  }
  finishName();
  const failEstate = (line, message) => add('ESTATE_SOURCE_UNDECLARED', line, message);
  if (declarations.length !== 1) {
    failEstate(declarations[1]?.line ?? estateLine, 'Estate must contain exactly one Source: line');
    return;
  }
  const [{ raw, line }] = declarations;
  if (raw.replace(TRAILING_PUNCTUATION, '') === 'Source: original work') return;
  const [entry] = parseMarkdown(raw).children;
  const [prefix, link, ...extra] = entry.children ?? [];
  if (prefix?.type !== 'text' || prefix.value !== 'Source: ' || link?.type !== 'link' ||
    !inlineText(link).trim() || extra.some((child) => child.type !== 'text' || child.value.replace(TRAILING_PUNCTUATION, '')) ||
    !link.url.endsWith('#origin') || !localMarkdownTarget(link.url)?.target) {
    failEstate(line, 'use Source: original work or Source: [title](<path>#origin)');
    return;
  }
  const body = resolveSourcebook(link.url);
  const issue = body === undefined ? 'cannot resolve a local Sourcebook (lore: 1)' : originIssue(body, registry);
  if (issue) failEstate(line, 'Sourcebook ' + JSON.stringify(link.url) + ': ' + issue);
}


/**
 * Check one file's text. Returns the per-file result object (without path).
 */
const ELEMENT_TYPES = new Set(['persona', 'piece', 'place', 'plot', 'pitch', 'plan', 'position', 'process']);
const ROOT_TYPES = new Set(['play', 'pattern']);
const normalized = (raw) => raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

export function checkText(raw, {
  registry = [], trace = null, path = null, details = false, exemptions = [],
  inherited = null, conflict = false, resolveSourcebook = () => undefined,
} = {}) {
  const text = normalized(raw);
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
  let languageSource = null;

  // --- S1–S3: the file's own tag ---
  const fm = readFrontMatter(lines);
  let language = null;
  let fileExpected; // undefined = file tag unusable
  let structuralFail = false;
  let isWork = false;
  let inheritanceUnresolved = false;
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
    isWork = !badWhy && ROOT_TYPES.has(data?.type);
    if (data === Symbol.for('bad')) {
      // An invalid document's recovered nodes are not trustworthy; point at the parser's first error.
      const errLine = badWhy?.pos ? fileLine(badWhy.pos[0]) : keyLine;
      add('LANG_MISSING', errLine, `front matter is not valid YAML, so language: cannot be read (${badWhy.code ?? badWhy.message})`);
      structuralFail = true;
    } else if (YAML.isMap(doc.contents) && !pair && ELEMENT_TYPES.has(data?.type)) {
      if (conflict) {
        add('LANG_INHERIT_CONFLICT', null, 'linked from works in different languages; declare language: on this element');
        structuralFail = true;
      } else if (inherited) {
        language = inherited.language;
        languageSource = inherited.path;
        fileExpected = checkTag(language, registry, 'LANG_INVALID').expected;
      } else {
        inheritanceUnresolved = true;
        add('LANG_INHERIT_UNRESOLVED', null, 'no Play or Pattern supplied a language for this element');
      }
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
      if (!r.ok) { add(r.code, keyLine, r.message); structuralFail = true; } else { fileExpected = r.expected; if (details) languageSource = path; }
    }
  }

  // --- Mask what is never judged ---
  const bodyFrom = fm.found ? lineStart[fm.end] + lines[fm.end].length : 0;
  // One HTML context for the whole document: the tokenizer mode and skip state (used by layout),
  // and the element stack and paragraph identity (used by the walk below). Never reset per block.
  const ctx = htmlContext();
  const { masked, blocks, sourceStarts, sourceEnds, tree } = layout(text, bodyFrom, ctx);
  const titleScopes = new Map();
  if (isWork) checkWorkSections(tree, text, registry, add, resolveSourcebook, titleScopes);

  // --- Walk tags; S4; assign text to segments ---
  const segments = [];
  // Unmarked text belongs to the rendered paragraph it is in (ctx.para), wherever mdast's blocks
  // split it: one <p> over several blank-line HTML blocks is one segment.
  const paraSegs = new Map();
  // Open elements (ctx.stack): every non-void element, whether its tag sits in an HTML block or inline
  // in a paragraph (only <span> and <div> mark segments). HTML blocks split by Markdown can share
  // open elements. A span opened inline in a Markdown block must close within that block.
  const { stack } = ctx;
  // An alternative title is scoped inside any surrounding HTML and can contain its own spans.
  const marked = (b) => {
    const entry = stack.findLast((s) => s.seg);
    return b.titleSegment && entry?.block !== b.id ? b.titleSegment : entry?.seg;
  };
  const target = (b) => marked(b) ?? `p${ctx.para}`;
  // Append masked source [from, to) to the current segment. Text keeps its own whitespace and JOINs
  // (a joining tag's source is JOIN, see tagOf), so a join holds only across JOIN and whitespace
  // always breaks it. Two pieces of one segment that do not touch in the source are separated by a
  // space: nothing joins across a blank line, a block boundary or a marked span removed between them.
  const append = (from, to, b) => {
    if (!b.text || stack.some(({ name }) => name === 'th' || name === 'thead')) return;
    let pos = Math.max(from, b.titleSegment?.from ?? from);
    while (pos < to) {
      const li = lineOf(pos);
      const end = Math.min(to, lineStart[li] + lines[li].length + 1);
      const piece = masked.slice(pos, end);
      let seg = marked(b) ?? paraSegs.get(ctx.para);
      if (!seg && piece.replaceAll(JOIN, '').trim()) { // a paragraph segment starts at its first text line
        seg = { kind: 'paragraph', expected: fileExpected, tag: language, line: li + 1, section: b.section,
          text: '', runs: [], end: -1, linkLabelsOnly: b.linkLabelsOnly };
        paraSegs.set(ctx.para, seg);
        segments.push(seg);
      }
      if (seg) {
        if (seg.end !== pos) seg.text += ' ';
        seg.runs.push({ index: seg.text.length, start: pos });
        seg.text += piece;
        seg.end = end;
      }
      pos = end;
    }
  };
  // Tags belong to one block, so a stray "<" never reaches into a later paragraph.
  for (const b of blocks) {
    if (b.boundary) { ctx.para++; continue; }
    const title = titleScopes.get(b.from);
    if (title) {
      b.titleSegment = { ...title, kind: 'alternative title', section: b.section, text: '', runs: [], end: -1 };
      segments.push(b.titleSegment);
    }
    let last = b.from;
    for (const t of b.tags) {
      append(last, t.at, b);
      last = t.end;
      const before = target(b);
      walkTag(t, b);
      // A tag inside one segment is part of its run (JOIN or a space); one that changes the segment is not.
      if (target(b) === before) append(t.at, t.end, b);
    }
    append(last, b.to, b);
    if (!b.html) { // the Markdown block's own element ends here, and its spans with it
      const k = stack.findIndex((s) => s.name === 'span' && s.block === b.id);
      if (k >= 0) closeFrom(k);
    }
  }
  closeFrom(0);
  function closeFrom(index, matching = false) {
    for (const entry of stack.slice(index + Number(matching))) {
      if (entry.name === 'span' || entry.name === 'div') add('LANG_TAG_UNBALANCED', entry.line, `unclosed <${entry.name}>`);
    }
    stack.length = index;
  }
  function walkTag(t, b) {
    const name = t.name.toLowerCase();
    const blockTag = BLOCK_TAGS.has(name);
    // Every block-level tag ends the rendered paragraph wherever it appears: in an HTML block or
    // mid-line inline in a Markdown paragraph ("…question.</p><p>Without…" is two paragraphs).
    if (blockTag) ctx.para++;
    // One element stack for the whole document: every start and end tag updates it the same way,
    // in an HTML block or inline in a paragraph. An end tag pops up to its own matching open
    // element. Stray span/div closers are reported without unwinding unrelated elements.
    if (VOID_TAGS.has(name)) return;
    if (t.closing) {
      const index = stack.findLastIndex((entry) => entry.name === name);
      if (index >= 0) closeFrom(index, true);
      else if (name === 'span' || name === 'div') add('LANG_TAG_UNBALANCED', lineOf(t.at) + 1, `stray </${name}>`);
      return;
    }
    if (name !== 'span' && name !== 'div') { if (!t.selfClose) stack.push({ name, seg: null, block: b.id }); return; }
    const lang = t.lang;
    const line = lineOf(t.at) + 1;
    let seg = null;
    if (lang !== undefined) {
      const r = checkTag(lang.trim(), registry, 'LANG_ATTR_INVALID');
      if (!r.ok) add('LANG_ATTR_INVALID', line, `<${name} lang="${lang}">: ${r.message}`);
      seg = { kind: name, expected: r.ok ? r.expected : undefined, tag: lang, line, section: b.section, text: '', runs: [], end: -1 };
      segments.push(seg);
    }
    stack.push({ name, seg, block: b.id, line });
  }

  // The parser sees normalized newlines. Reports address bytes in the original file.
  const bytes = [Buffer.byteLength(raw.startsWith('\uFEFF') ? '\uFEFF' : '')];
  let byte = bytes[0];
  for (const char of raw.slice(byte ? 1 : 0).matchAll(/\r\n|[^]/gu)) {
    const value = char[0];
    if (value.length === 2 && value !== '\r\n') bytes.push(byte);
    byte += Buffer.byteLength(value);
    bytes.push(byte);
  }
  const passages = [];
  const usedExemptions = new Set();
  const changedExemptions = new Set();
  const sourceBytes = exemptions.length ? Buffer.from(raw) : null;
  let mismatch = false, matched = false, uncertain = false, engineRan = false, exempted = false;
  if (fileExpected !== undefined || inheritanceUnresolved) {
    for (const seg of segments.filter((s) => s.expected !== undefined).sort((a, b) => a.line - b.line)) {
      const indices = [];
      let visible = '';
      for (let i = 0; i < seg.text.length; i++) {
        if (seg.text[i] === JOIN) continue;
        indices.push(i);
        visible += seg.text[i];
      }
      const removed = new Set();
      for (const match of visible.matchAll(/(?<=[\p{L}\p{N}])[*_~]+(?=[\p{L}\p{N}])/gu)) {
        for (let i = match.index; i < match.index + match[0].length; i++) removed.add(i);
      }
      const textIndices = [];
      let passageText = '';
      for (let i = 0; i < visible.length; i++) {
        if (removed.has(i)) continue;
        textIndices.push(indices[i]);
        passageText += /[*_~]/.test(visible[i]) ? ' ' : visible[i];
      }
      const tokens = [...passageText.matchAll(/\S+/gu)].filter((token) => /\p{L}/u.test(token[0]));
      if (!tokens.length || (seg.linkLabelsOnly && tokens.length < MIN_WORDS)) continue;
      const sourcePosition = (index, end = false) => {
        const offset = textIndices[index];
        let lo = 0, hi = seg.runs.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (seg.runs[mid].index <= offset) lo = mid;
          else hi = mid - 1;
        }
        const run = seg.runs[lo];
        const pos = run.start + offset - run.index;
        return end ? sourceEnds.get(pos) ?? pos + 1 : sourceStarts.get(pos) ?? pos;
      };
      const tokenEnd = (token) => token.index + token[0].length;
      const spanOf = (words) => ({
        start: bytes[sourcePosition(words[0].index)],
        end: bytes[sourcePosition(tokenEnd(words.at(-1)) - 1, true)],
      });
      const span = spanOf(tokens);
      const where = seg.kind === 'alternative title' ? `alternative title (${seg.tag})`
        : seg.kind === 'paragraph' ? 'paragraph' : `<${seg.kind} lang="${seg.tag}">`;
      const base = { file: path, section: seg.section, declared: seg.tag, line: seg.line };
      const exemptionFor = (span) => {
        const entry = exemptions.find((e) => e.span.start === span.start && e.span.end === span.end);
        if (!entry?.text_hash) return undefined;
        const hash = createHash('sha256').update(sourceBytes.subarray(span.start, span.end)).digest('hex');
        if (hash !== entry.text_hash) {
          changedExemptions.add(entry);
          return undefined;
        }
        usedExemptions.add(entry);
        return entry;
      };
      const judge = (words, span, exemption) => {
        if (exemption) return { ...base, span, detected: null, margin: null, verdict: 'exempt', reason: exemption.reason };
        const content = words === tokens ? passageText.trim() : passageText.slice(words[0].index, tokenEnd(words.at(-1)));
        const letters = (content.match(/\p{L}/gu) ?? []).length;
        const aboveFloor = words.length >= MIN_WORDS && letters >= MIN_LETTERS;
        const want = seg.expected;
        const supported = want && Object.hasOwn(SUPPORTED, want);
        let code, message, result;
        if (!supported) {
          code = 'DETECT_UNSUPPORTED';
          message = `${where}: language "${seg.tag}" is outside en, de and da; not judged`;
        } else if (!aboveFloor) {
          code = 'DETECT_TOO_SHORT';
          message = `${where}: ${words.length} words, ${letters} letters (floor ${MIN_WORDS} words and ${MIN_LETTERS} letters); not judged`;
        } else {
          engineRan = true;
          result = detect(content.replace(/\s+/gu, ' '));
          if (!result.reliable) {
            code = 'DETECT_AMBIGUOUS';
            message = `${where}: ${result.summary}; expected ${want}`;
          } else if (result.language !== want) {
            code = 'DETECT_MISMATCH';
            message = `${where}: expected ${want}, detected ${result.language} (${result.summary})`;
          }
        }
        const verdict = !code ? 'match' : code === 'DETECT_MISMATCH' ? 'mismatch' : 'undetermined';
        const ranking = verdict === 'undetermined' ? { declared_top: Boolean(result?.language && result.language === want) } : {};
        return { ...base, span, detected: result?.language ?? null, margin: result?.margin ?? null, verdict, ...ranking, aboveFloor, code, message, result, letters };
      };
      const exemption = exemptionFor(span);
      const chunks = [];
      let first = 0;
      if (!exemption && tokens.length >= LONG_MARKED_PASSAGE_WORDS && seg.kind !== 'paragraph') {
        for (let i = MIN_WORDS; i <= tokens.length - MIN_WORDS; i++) {
          if (i - first < MIN_WORDS) continue;
          const previousEnd = sourcePosition(tokenEnd(tokens[i - 1]) - 1, true);
          const nextStart = sourcePosition(tokens[i].index);
          if (/\n[ \t]*\n/.test(text.slice(previousEnd, nextStart))) {
            chunks.push(tokens.slice(first, i));
            first = i;
          }
        }
      }
      chunks.push(first === 0 ? tokens : tokens.slice(first));
      const splitFrom = seg.kind === 'paragraph' ? LONG_PARAGRAPH_WORDS : LONG_MARKED_PASSAGE_WORDS;
      const wordParts = chunks.flatMap((chunk) => {
        if (exemption || chunk.length < splitFrom) return [chunk];
        const count = Math.round(chunk.length / TARGET_PART_WORDS);
        return Array.from({ length: count }, (_, i) =>
          chunk.slice(Math.round(i * chunk.length / count), Math.round((i + 1) * chunk.length / count)));
      });
      const parts = wordParts.map((words) => {
        const partSpan = words === tokens ? span : spanOf(words);
        return judge(words, partSpan, exemption ?? exemptionFor(partSpan));
      });
      const splitMismatch = parts.find((part) => part.verdict === 'mismatch');
      const undetermined = parts.find((part) => part.verdict === 'undetermined' && part.aboveFloor) ??
        parts.find((part) => part.verdict === 'undetermined');
      const judged = parts.find((part) => part.verdict === 'match');
      const aggregate = splitMismatch ?? undetermined ?? judged ?? parts[0];
      mismatch ||= Boolean(splitMismatch);
      uncertain ||= Boolean(undetermined?.aboveFloor);
      matched ||= aggregate.verdict === 'match';
      exempted ||= parts.some((part) => part.verdict === 'exempt');
      if (aggregate.code) {
        add(aggregate.code, seg.line, aggregate.message);
        if (aggregate.verdict === 'undetermined') findings.at(-1).declared_top = aggregate.declared_top;
      }
      if (trace && parts.some((part) => part.result)) {
        trace.push({ line: seg.line, where, expected: seg.expected, words: tokens.length, summary: aggregate.result?.summary ?? aggregate.message });
      }
      if (details) {
        const report = ({ result, aboveFloor, letters, code, message, ...fields }) => code ? { ...fields, code, message } : fields;
        passages.push({ ...report(aggregate), span, ...(parts.length > 1 ? { parts: parts.map(report) } : {}) });
      }
    }
    if (!engineRan && !exempted && !inheritanceUnresolved) {
      add('NO_JUDGEABLE_PROSE', null, 'no segment reached the detector; the detection result is UNKNOWN');
    }
  }
  for (const entry of exemptions) {
    if (usedExemptions.has(entry)) continue;
    const reason = !entry.text_hash ? 'is missing text_hash' : changedExemptions.has(entry)
      ? 'text has changed' : 'does not match a passage or part';
    findings.push(exemptionFinding(entry, reason));
  }
  const detection = mismatch ? 'FAIL' : !inheritanceUnresolved && !uncertain && (matched || exempted) ? 'PASS' : 'UNKNOWN';
  const structural = structuralFail || findings.some((f) =>
    ['LANG_ATTR_INVALID', 'LANG_TAG_UNBALANCED', 'EXEMPTION_UNMATCHED',
      'NAME_TITLE_MISSING', 'NAME_TITLE_UNTAGGED', 'ESTATE_SOURCE_UNDECLARED'].includes(f.code)) ? 'FAIL' : 'PASS';
  return { language, structural, detection, findings, ...(languageSource ? { languageSource } : {}), ...(details ? { passages } : {}) };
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
const USAGE = 'usage: node lang-check.mjs [--json] [--gate-detection] [--registry <file>] [--exemptions <file>] <file>...';
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const canonicalPath = (path) => {
  try { return realpathSync(path); } catch { return resolve(path); }
};

function localMarkdownTarget(url) {
  if (!url || /^(?:[a-z][a-z0-9+.-]*:|[\\/])/i.test(url)) return null;
  const pathname = url.split(/[?#]/, 1)[0];
  let target;
  try {
    target = decodeURIComponent(pathname);
  } catch {
    return /\.md$/i.test(pathname) ? { reason: 'invalid URL encoding' } : null;
  }
  if (!/\.md$/i.test(target) || /^(?:[a-z][a-z0-9+.-]*:|[\\/])/i.test(target)) return null;
  return { target };
}

function markdownLinks(body) {
  const links = [];
  const definitions = new Map();
  const ctx = htmlContext();
  function walk(node) {
    if (node.type === 'link' || node.type === 'linkReference') {
      links.push({ url: node.url, reference: node.identifier, line: node.position.start.line });
    } else if (node.type === 'definition' && !definitions.has(node.identifier)) {
      definitions.set(node.identifier, node.url);
    } else if (node.type === 'html') {
      for (const token of htmlTokens(node.value, ctx)) {
        if (token.type !== 'startTag' || token.name !== 'a') continue;
        const url = token.attrs.find(({ name }) => name === 'href')?.value.trim();
        const line = node.position.start.line + node.value.slice(0, token.s).split('\n').length - 1;
        links.push({ url, line, html: true });
      }
    }
    for (const child of node.children ?? []) walk(child);
  }
  walk(parseMarkdown(body));
  return links.flatMap((link) => {
    const url = link.url ?? definitions.get(link.reference);
    const local = localMarkdownTarget(url);
    if (!local) return [];
    return [{ ...link, url, ...local, reason: local.reason ?? (link.html ? 'HTML <a href> links are not followed' : null) }];
  });
}

const missingPath = (error) => ['ENOENT', 'ENOTDIR'].includes(error.code);

function collectFiles(paths, registry) {
  const cache = new Map();
  const queued = new Map();
  function load(path) {
    const key = canonicalPath(path);
    if (cache.has(key)) return cache.get(key);
    const file = { key, path, parents: new Map(), linkFindings: [] };
    cache.set(key, file);
    try { file.raw = readFileSync(key, 'utf8'); } catch (error) { file.error = error; return file; }
    const lines = normalized(file.raw).split('\n');
    const front = readFrontMatter(lines);
    file.bodyLineOffset = front.end + 1;
    file.body = front.unclosed ? '' : lines.slice(file.bodyLineOffset).join('\n');
    if (front.found) {
      const doc = YAML.parseDocument(front.body.join('\n'));
      try {
        if (doc.errors.length) throw doc.errors[0];
        const data = doc.toJS();
        file.type = data?.type;
        file.sourcebook = data?.lore === 1;
        if (typeof data?.language === 'string') file.language = data.language.trim();
      } catch {
        file.frontMatterIssue = 'broken front matter';
      }
    } else {
      file.frontMatterIssue = front.unclosed ? 'broken front matter (unclosed)' : 'missing front matter';
    }
    return file;
  }
  const linksFrom = (file) => file.links ??= markdownLinks(file.body).map((link) => ({
    ...link, child: link.reason ? null : load(resolve(dirname(file.key), link.target)),
  }));
  for (const path of paths) {
    const file = load(path);
    queued.set(file.key, file);
  }
  for (const root of [...queued.values()]) {
    if (!ROOT_TYPES.has(root.type) || !root.language) continue;
    const tag = checkTag(root.language, registry, 'LANG_INVALID');
    if (!tag.ok) continue;
    const seen = new Set([root.key]);
    const owner = { language: root.language, path: root.path };
    function follow(parent) {
      for (const { child } of linksFrom(parent)) {
        if (!child || child.sourcebook || seen.has(child.key) || !ELEMENT_TYPES.has(child.type)) continue;
        seen.add(child.key);
        queued.set(child.key, child);
        child.parents.set(root.key, owner);
        follow(child);
      }
    }
    follow(root);
  }
  for (const parent of queued.values()) {
    if (parent.error) continue;
    const links = linksFrom(parent);
    parent.resolveSourcebook = (url) => links.find((link) => link.url === url && link.child?.sourcebook)?.child.body;
    for (const { child, url, target, line, reason: linkIssue } of links) {
      const sourcebook = child?.sourcebook || (linkIssue && target && load(resolve(dirname(parent.key), target)).sourcebook);
      if (sourcebook) {
        const reason = 'Sourcebook: check it in its own run';
        parent.linkFindings.push({
          code: 'SOURCEBOOK_NOT_CHECKED', line: parent.bodyLineOffset + line, target: url, reason,
          message: `local Markdown link ${JSON.stringify(url)} points to a Sourcebook; check it in its own run`,
        });
        continue;
      }
      let reason = linkIssue;
      if (child?.error) reason = missingPath(child.error) ? 'missing target' : `cannot read target (${child.error.code ?? child.error.message})`;
      else if (child?.frontMatterIssue) reason = child.frontMatterIssue;
      else if (child?.type === 'pattern' && parent.type === 'play') reason = 'Pattern linked from a Play';
      else if (child && !queued.has(child.key)) {
        reason = ELEMENT_TYPES.has(child.type) ? 'element not reached from a Play or Pattern with a valid language'
          : typeof child.type === 'string' ? `unknown or unsupported type ${JSON.stringify(child.type)}` : 'missing or invalid type';
      }
      if (reason) parent.linkFindings.push({
        code: 'LINK_NOT_CHECKED', line: parent.bodyLineOffset + line, target: url, reason,
        message: `local Markdown link ${JSON.stringify(url)} skipped: ${reason}`,
      });
    }
  }
  return [...queued.values()];
}

function exemptionFinding(entry, reason) {
  return { code: 'EXEMPTION_UNMATCHED', line: null, message: `exemption [${entry.span.start}, ${entry.span.end}) ${reason}` };
}

function loadExemptions(path) {
  const entries = JSON.parse(readFileSync(path, 'utf8'));
  if (!Array.isArray(entries)) throw new Error('exemptions must be a JSON array');
  const byFile = new Map();
  for (const [index, entry] of entries.entries()) {
    if (typeof entry?.file !== 'string' || !entry.file.trim() || typeof entry.reason !== 'string' || !entry.reason.trim()
      || !Number.isSafeInteger(entry.span?.start) || !Number.isSafeInteger(entry.span?.end)
      || entry.span.start < 0 || entry.span.start >= entry.span.end
      || (Object.hasOwn(entry, 'text_hash') && (typeof entry.text_hash !== 'string' || !/^[0-9a-f]{64}$/.test(entry.text_hash)))) {
      throw new Error(`invalid exemption at index ${index}`);
    }
    const file = canonicalPath(resolve(dirname(resolve(path)), entry.file));
    const list = byFile.get(file) ?? [];
    if (list.some(({ span }) => span.start < entry.span.end && entry.span.start < span.end)) throw new Error(`overlapping exemptions for ${entry.file}`);
    list.push(entry);
    byFile.set(file, list);
  }
  return byFile;
}

function internalErrorResult(error, action) {
  const message = `the checker failed ${action}: ${error?.name ?? 'Error'}: ${error?.message ?? String(error)}`;
  return {
    language: null, structural: 'FAIL', detection: 'UNKNOWN',
    findings: [{ code: 'INTERNAL_ERROR', line: null, message }],
  };
}

export function main(argv, { stdout = process.stdout, stderr = process.stderr, check = checkText } = {}) {
  let gate = false;
  let details = false;
  let exemptionPath = null;
  let registryPath = null;
  const files = [];
  let rest = false;
  const usage = (msg) => { stderr.write(`lang-check: ${msg}\n${USAGE}\n`); return 2; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (rest) { files.push(a); continue; }
    if (a === '--') rest = true;
    else if (a === '--gate-detection') gate = true;
    else if (a === '--json') details = true;
    else if (a === '--exemptions' || a.startsWith('--exemptions=')) {
      if (exemptionPath !== null) return usage('--exemptions given more than once');
      exemptionPath = a === '--exemptions' ? argv[++i] : a.slice('--exemptions='.length);
      if (!exemptionPath) return usage('--exemptions needs a file');
    }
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
  let exemptions = new Map();
  if (exemptionPath !== null) {
    try { exemptions = loadExemptions(exemptionPath); } catch (e) { return usage(`cannot use exemptions ${exemptionPath}: ${e.message}`); }
  }
  let code = 0;
  let unknown = false;
  let unreadable = false;
  const out = [];
  let collected = [];
  const collectedKeys = new Set();
  try {
    collected = collectFiles(files, registry);
  } catch (error) {
    code = 1;
    for (const path of files) {
      const key = canonicalPath(path);
      if (collectedKeys.has(key)) continue;
      collectedKeys.add(key);
      out.push({ path, ...internalErrorResult(error, 'while collecting files') });
    }
  }
  for (const file of collected) {
    collectedKeys.add(file.key);
    const { path, raw } = file;
    const entries = exemptions.get(file.key);
    if (file.error) {
      unreadable = true;
      const message = `cannot read file: ${file.error.code || file.error.message}`;
      stderr.write(`lang-check: ${path}: ${message}\n`);
      const reason = missingPath(file.error) ? 'file does not exist' : 'file could not be read';
      const findings = [{ code: 'FILE_UNREADABLE', line: null, message },
        ...(entries ?? []).map((entry) => exemptionFinding(entry, reason))];
      out.push({ path, language: null, structural: 'FAIL', detection: 'UNKNOWN', findings });
      continue;
    }
    const parents = [...file.parents.values()].sort((a, b) => compare(a.path, b.path));
    const parentLanguages = new Set(parents.map(({ language }) => language.toLowerCase()));
    const trace = process.env.LANG_CHECK_TRACE ? [] : null;
    let r;
    try {
      r = check(raw, {
        registry, trace, path, details, exemptions: entries,
        inherited: parents[0], conflict: parentLanguages.size > 1, resolveSourcebook: file.resolveSourcebook,
      });
    } catch (e) {
      // Last resort: an unexpected exception still yields this file's JSON record, never a crash.
      r = internalErrorResult(e, 'on this file');
    }
    out.push({ path, ...r, findings: [...r.findings, ...file.linkFindings] });
    // Calibration aid only: per-segment engine scores go to stderr, never stdout.
    if (trace) for (const t of trace) stderr.write(`trace ${path}:${t.line} ${t.where} expected ${t.expected} (${t.words} words): ${t.summary}\n`);
    if (r.structural === 'FAIL' || (gate && r.detection === 'FAIL')) code = 1;
    if (gate && r.detection === 'UNKNOWN' && !r.findings.some((f) => f.code === 'LANG_INHERIT_UNRESOLVED')) unknown = true;
  }
  for (const [path, entries] of exemptions) {
    if (collectedKeys.has(path)) continue;
    let reason = 'file is not in this run';
    try { statSync(path); } catch (error) {
      if (missingPath(error)) reason = 'file does not exist';
    }
    out.push({
      path, language: null, structural: 'FAIL', detection: 'UNKNOWN',
      findings: entries.map((entry) => exemptionFinding(entry, reason)),
    });
    code = 1;
  }
  if (details) {
    out.sort((a, b) => compare(a.path, b.path));
    for (const file of out) {
      const diagnostics = file.findings.filter((f) => !f.code.startsWith('DETECT_')).map((finding) => ({
        file: file.path, section: null, span: null, declared: file.language,
        detected: null, margin: null, verdict: 'undetermined', ...finding,
      }));
      file.findings = [...(file.passages ?? []), ...diagnostics].sort((a, b) =>
        (a.span?.start ?? Infinity) - (b.span?.start ?? Infinity) ||
        (a.span?.end ?? Infinity) - (b.span?.end ?? Infinity) ||
        (a.line ?? Infinity) - (b.line ?? Infinity) || compare(a.code ?? '', b.code ?? ''));
      delete file.passages;
    }
  }
  stdout.write(JSON.stringify({ ...(details ? { schema: 'result@1' } : {}), files: out }, null, 2) + '\n');
  return unreadable ? 2 : code || (unknown ? 2 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
