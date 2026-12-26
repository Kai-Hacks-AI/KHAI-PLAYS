#!/usr/bin/env node
// OPERA shared language checker. Supported languages: en, de, da.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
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
// Calibration parameters for language detection.
export const WINDOW_WORDS = 20;
export const WINDOW_STEP_WORDS = 5;
export const SUPPORTED = { en: 'eng', de: 'deu', da: 'dan' };
const INLINE_LANGUAGE_TAG = `(?:${Object.keys(SUPPORTED).join('|')})(?:-[A-Za-z0-9]{1,8})*`;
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

// Level-two sections from the Playwright object and Sourcebook references.
const ARCHITECTURE_HEADINGS = new Set([
  'Estate', 'Name', 'Arc', 'Company', 'Triggers', 'Stakes',
  'Taxonomy', 'Owner', 'Projection', 'Action', 'Shadow', 'Tell',
  'Place', 'Load Bearing', 'Apparent', 'Yearbook', 'Shown', 'Holds', 'Offers', 'Withheld',
  'Cue', 'Aim', 'Stage', 'Tension', 'Direction', 'Orders', 'Implementation', 'Targets',
  'Tenor', 'Undertow', 'Nerve', 'Echo', 'Has', 'Obligations', 'Loses', 'Drives',
  'Initiated by', 'Lever', 'Effect', 'Line of Work', 'Origin', 'Restrictions',
  'Encoding', 'Metadata and declared dependencies',
]);
const TITLE_PLACEHOLDER = /^(?:tbd|todo|tba|n\/?a|placeholder|untitled|pending|coming soon|to be (?:added|announced|determined|translated)|(?:insert|enter|add) (?:a |the )?(?:alternative )?title(?: here)?|title here)$/iu;

function languageMetadata(doc, { isWork, billedTitles, language, fileLine, headings, registry, add }) {
  const sections = new Map();
  for (const field of ['titles', 'sections']) {
    const pair = doc?.contents.items.find(({ key }) => YAML.isScalar(key) && key.value === field);
    if (!pair) continue;
    const code = field === 'titles' ? 'TITLES_INVALID' : 'SECTIONS_INVALID';
    const line = fileLine(pair.key.range[0]);
    if (field === 'titles' && !isWork) {
      add(code, line, 'titles: is only allowed on Plays and Patterns');
      continue;
    }
    const resolveAlias = (node) => YAML.isAlias(node) ? node.resolve(doc) : node;
    const map = resolveAlias(pair.value);
    if (!YAML.isMap(map) || !map.items.length) {
      add(code, line, field + ': must be a non-empty mapping');
      continue;
    }
    const titleTags = new Set();
    for (const { key, value } of map.items) {
      const keyLine = key?.range ? fileLine(key.range[0]) : line;
      const valueLine = value?.range ? fileLine(value.range[0]) : keyLine;
      const keyText = resolveAlias(key)?.value;
      const valueText = resolveAlias(value)?.value;
      const isTitle = field === 'titles';
      if (!isTitle && keyText === 'Name') {
        add(code, keyLine, 'sections: Name is forbidden because the billed title uses the file language');
        continue;
      }
      const tag = isTitle ? keyText : valueText;
      const tagLine = isTitle ? keyLine : valueLine;
      const checked = checkTag(tag, registry, code);
      if (!checked.ok) add(code, tagLine, checked.message);
      let validEntry = true;
      if (isTitle) {
        const title = typeof valueText === 'string' ? valueText.trim() : '';
        const plain = title.replace(/^[\p{P}\p{S}\s]+|[\p{P}\p{S}\s]+$/gu, '');
        if (!/[\p{L}\p{N}]/u.test(title) || TITLE_PLACEHOLDER.test(plain)) {
          add(code, valueLine, 'each alternative title must be a non-empty title string');
          validEntry = false;
        } else if (billedTitles.has(title)) {
          add(code, valueLine, 'each alternative title must differ from the billed title');
          validEntry = false;
        }
      } else if (!ARCHITECTURE_HEADINGS.has(keyText) || !headings.has(keyText)) {
        add(code, keyLine, 'sections: each key must name a level-two architecture heading present in the body');
        validEntry = false;
      }
      if (!checked.ok) {
        // An invalid override supplies no language for the section's prose.
        if (!isTitle && validEntry) sections.set(keyText, { tag });
        continue;
      }
      if (NON_SPECIFIC_LANGUAGES.has(checked.expected)) {
        add(code, tagLine, field + ': each entry must declare a specific language');
        continue;
      }
      const lower = tag.toLowerCase();
      if (lower === language?.toLowerCase()) {
        add(code, tagLine, field + ': ' + tag + ' repeats the file language');
        continue;
      }
      if (isTitle && titleTags.has(lower)) {
        add(code, tagLine, 'titles: duplicate language tag ' + tag);
        continue;
      }
      if (isTitle) titleTags.add(lower);
      if (!validEntry) continue;
      if (!isTitle) sections.set(keyText, { tag, expected: checked.expected });
    }
  }
  return sections;
}

// ---------------------------------------------------------------------------
// Markdown → judgeable segments
// ---------------------------------------------------------------------------
// CommonMark + GFM nodes provide decoded text and UTF-16 source offsets.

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

// Raw HTML is rejected. Tokenization is used only to report skipped HTML links.
/**
 * Tokenize one piece of HTML with the pinned HTML5 tokenizer, starting in the tokenizer mode the
 * document is in (ctx.raw) and leaving ctx.raw as the piece ends.
 */
function htmlTokens(html, ctx) {
  const out = [];
  const p = new SAXParser({ sourceCodeLocationInfo: true });
  for (const type of ['startTag', 'endTag']) {
    p.on(type, (t) => out.push({ type, name: t.tagName, attrs: t.attrs, start: t.sourceCodeLocation.startOffset }));
  }
  if (ctx.raw) { p.tokenizer.state = RAW_TEXT[ctx.raw]; p.tokenizer.lastStartTagName = ctx.raw; }
  p.tokenizer.write(html, true); // the whole string is the last chunk: tokenized synchronously to EOF
  for (const t of out) {
    if (t.type === 'startTag' && RAW_TEXT[t.name] !== undefined) ctx.raw = t.name;
    else if (t.type === 'endTag' && t.name === ctx.raw && ctx.raw !== 'plaintext') ctx.raw = null;
  }
  return out;
}

// A character reference that decodes to a line feed (&NewLine;, &#10;, &#x0A;) would add a line the
// source does not have. It is swapped, before parsing, for a reference of the same length that
// decodes to a space, so offsets and lines stay the file's own and no text moves to another line.
const NEWLINE_REF = /&(?:NewLine;|#0*10;|#[xX]0*[aA];)/g;
const asSpaceRef = (m) => (m[1] === '#' ? `&#${'0'.repeat(m.length - 5)}32;` : '&#x00020;');
// A position that renders nothing and is no word break (an emphasis marker or link delimiter).
const JOIN = '\u0000';
// Bare URLs that GFM does not autolink (other schemes) are still never judged.
const BARE_URL = /\b(?:[A-Za-z][A-Za-z0-9+.-]*:\/\/|www\.)[^\s<>()"'`\u0000]+/g;

const BODY_TAG = new RegExp(`^\\((${INLINE_LANGUAGE_TAG})\\)(?=[\\s:]|$)`, 'u');
const TITLE_TAG = new RegExp(
  `^\\((${INLINE_LANGUAGE_TAG})\\)(?=\\s|$)|\\((${INLINE_LANGUAGE_TAG}):\\s*[^)]+\\)|\\[(${INLINE_LANGUAGE_TAG})\\](?=\\s|$)`,
  'gu',
);

// Lay out judgeable Markdown while retaining original character offsets.
function layout(text, bodyFrom, add) {
  // The front matter is blanked, not cut, so the parser's offsets and lines are the file's own.
  const source = text.slice(0, bodyFrom).replace(/[^\n]/g, ' ') + text.slice(bodyFrom).replace(NEWLINE_REF, asSpaceRef);
  const tree = parseMarkdown(source);
  const sourceStarts = new Map();
  const sourceEnds = new Map();
  const chars = new Array(source.length).fill(' '); // offsets are UTF-16 indices
  for (let k = 0; k < source.length; k++) if (source[k] === '\n') chars[k] = '\n';
  const span = (n) => [n.position.start.offset, n.position.end.offset];
  let region = { heading: null, blocks: [] };
  const regions = [region];
  const headings = new Set();
  const htmlLines = new Set();
  let section = null;
  const open = (node) => {
    const [from, to] = span(node);
    const block = { from, to, section };
    region.blocks.push(block);
    return block;
  };
  const joinAll = (at, end) => { for (let k = at; k < end; k++) chars[k] = JOIN; };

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
  const write = (value, slots) => {
    let pieces = value.split('\n');
    if (pieces.length !== slots.length) { pieces = [pieces.join(' ')]; slots = [[slots[0][0], slots[slots.length - 1][1]]]; }
    pieces.forEach((piece, n) => {
      let [k, limit] = slots[n];
      let origin = k;
      for (let u = 0; u < piece.length;) {
        while (k < limit && source[k] === '\n') k++;
        if (k >= limit) return;
        if (piece.length - u < limit - origin && source[origin] !== piece[u]) {
          const prefix = source.slice(origin, limit).match(/^(?:[ \t]*>[ \t]?)+/);
          if (prefix) origin += prefix[0].length;
        }
        let decoded = source[origin];
        let length = 1;
        if (decoded === '&') {
          entityValue = '';
          entityDecoder.startEntity(DecodingMode.Strict);
          const consumed = entityDecoder.write(source, origin + 1);
          const entityLength = consumed < 0 ? entityDecoder.end() : consumed;
          if (entityLength && entityValue && origin + entityLength <= limit && piece.startsWith(entityValue, u)) {
            decoded = entityValue;
            length = entityLength;
          }
        } else if (decoded === '\\' && source[origin + 1] === piece[u]) {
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
  const inline = (node, prose) => {
    const [from, to] = span(node);
    switch (node.type) {
      case 'text': // mdast's decoded value, line by line over the node's own source lines
        if (prose) write(node.value, lineSlots(source, from, to));
        return;
      case 'html':
        htmlLines.add(node.position.start.line);
        return;
      case 'emphasis':
      case 'strong':
      case 'delete': // the markers render nothing, so "un*believ*ably" stays one word
        joinMarkers(node, from, to);
        break;
      case 'link':
      case 'linkReference':
        // An autolink ("<https://…>", or a GFM literal URL or e-mail) has its URL as its text.
        if (source[from] !== '[') return;
        joinMarkers(node, from, to);
        break;
      case 'image':
      case 'imageReference':
        // Alt text is prose, judged like any other inline content (inline code in it is excluded).
        for (const c of node.data?.altChildren || []) inline(c, prose);
        return;
      case 'inlineCode':
      case 'break':
      case 'footnoteReference':
        return;
      default:
    }
    for (const c of node.children || []) inline(c, prose);
  };

  const blankUrls = (b) => {
    const s = chars.slice(b.from, b.to).join('');
    for (const m of s.matchAll(BARE_URL)) for (let k = 0; k < m[0].length; k++) chars[b.from + m.index + k] = ' ';
  };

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
  const block = (node, topLevel = false) => {
    switch (node.type) {
      case 'paragraph': {
        const b = open(node);
        if (region.heading !== 'Name') {
          const tag = BODY_TAG.exec(source.slice(b.from, b.to));
          if (tag && parseTag(tag[1]).ok) {
            add('BODY_INLINE_TAG', node.position.start.line, `use sections: or a file declaration in place of ${tag[0]}`);
          }
        }
        for (const c of node.children) inline(c, true);
        blankUrls(b);
        maskDependencyLabel(node, b);
        if (region.heading === 'Estate') {
          for (const m of source.slice(b.from, b.to).matchAll(/^[ \t]*Source:[^\n]*/gm)) {
            chars.fill(' ', b.from + m.index, b.from + m.index + m[0].length);
          }
        }
        return;
      }
      case 'heading': {
        const name = inlineText(node).trim();
        if (topLevel) {
          section = name;
          if (node.depth <= 2) {
            region = { heading: node.depth === 2 ? name : null, blocks: [] };
            regions.push(region);
            if (region.heading !== null) headings.add(region.heading);
          }
        }
        inline(node, false);
        return;
      }
      case 'table': {
        for (const row of node.children) {
          for (const cell of row.children) {
            const b = open(cell);
            inline(cell, true);
            blankUrls(b);
          }
        }
        return;
      }
      case 'html':
        htmlLines.add(node.position.start.line);
        return;
      case 'code':
      case 'definition':
      case 'thematicBreak':
        return;
      default: // root, blockquote, list, listItem, footnoteDefinition
        for (const c of node.children || []) block(c, node.type === 'root');
    }
  };
  block(tree);
  return { masked: chars.join(''), regions, sourceStarts, sourceEnds, tree, headings, htmlLines };
}

function inlineText(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'break') return '\n';
  return node.alt ?? (node.children ?? []).map(inlineText).join('');
}

const SOURCE_FIELD = /^(?:(language|sprache|sprog)|edition|ausgabe|udgave)\s*:\s*(.*)$/iu;
const TRAILING_PUNCTUATION = /[\p{P}\s]+$/u;
const NON_SPECIFIC_LANGUAGES = new Set(['und', 'zxx', 'mul', 'mis']);

function paragraphs(node) {
  if (node.type === 'paragraph') return [node];
  if (node.type === 'list') return node.children.flatMap((item) => item.children.flatMap(paragraphs));
  return [];
}

// The same rules for one source, wherever its language and edition are written.
function languageIssue(value, registry) {
  const tag = checkTag(value, registry, 'LANG_INVALID');
  if (!tag.ok) return 'Origin has an invalid source language: ' + tag.message;
  return NON_SPECIFIC_LANGUAGES.has(tag.expected) ? 'Origin must declare a specific source language' : null;
}

const editionIssue = (value) => /(?<![\p{L}\p{M}\p{N}\p{Pc}])undated(?![\p{L}\p{M}\p{N}\p{Pc}])/iu.test(value) ||
  /(?<![\p{L}\p{N}])[0-9]{4}(?![\p{L}\p{N}])/u.test(value) ? null
  : 'Origin must declare a source edition with a four-digit year or undated';

function sourcesIssue(sources, registry) {
  if (!Array.isArray(sources) || !sources.length) return 'sources: must be a list with at least one source';
  for (const source of sources) {
    if (typeof source?.language !== 'string' || !source.language.trim()) return 'every source needs a language';
    if (typeof source.edition !== 'string' || !source.edition.trim()) return 'every source needs an edition';
    const issue = languageIssue(source.language.trim(), registry) ?? editionIssue(source.edition);
    if (issue) return issue;
  }
  return null;
}

function parseLegacyOriginSources(body) {
  let origin = false;
  let fields = {};
  const found = [];
  let incomplete = false;
  let hasAnyField = false;
  for (const node of parseMarkdown(body).children) {
    if (node.type === 'heading') {
      if (origin && (fields.language || fields.edition)) incomplete = true;
      if (node.depth <= 2) origin = node.depth === 2 && inlineText(node).trim() === 'Origin';
      continue;
    }
    if (!origin) continue;
    for (const paragraph of paragraphs(node)) {
      for (const field of inlineText(paragraph).split(/[;\n]/u)) {
        const match = field.trim().match(SOURCE_FIELD);
        if (!match) continue;
        hasAnyField = true;
        const [, languageLabel, raw] = match;
        const key = languageLabel ? 'language' : 'edition';
        const value = raw.replace(TRAILING_PUNCTUATION, '');
        if (fields[key]) incomplete = true;
        fields[key] = value;
        if (fields.language && fields.edition) {
          found.push({ language: fields.language.trim().toLowerCase(), edition: fields.edition.trim() });
          fields = {};
        }
      }
    }
  }
  if (fields.language || fields.edition) incomplete = true;
  return { hasAnyField, incomplete, found };
}

function originIssue(sourcebook, registry) {
  // Callers may hand over the bare body, as before.
  const { body, sources } = typeof sourcebook === 'string' ? { body: sourcebook } : sourcebook;
  if (sources !== undefined) {
    const issue = sourcesIssue(sources, registry);
    if (issue) return issue;
    if (typeof body === 'string') {
      const legacy = parseLegacyOriginSources(body);
      if (legacy.hasAnyField) {
        const fmKey = JSON.stringify(sources.map((s) => [s.language.trim().toLowerCase(), s.edition.trim().replace(TRAILING_PUNCTUATION, '')]).sort());
        const bodyKey = JSON.stringify(legacy.found.map((s) => [s.language, s.edition]).sort());
        if (legacy.incomplete || fmKey !== bodyKey) {
          return 'Origin has legacy Language:/Edition: lines that disagree with front-matter sources';
        }
      }
    }
    return null;
  }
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
          const issue = languageIssue(value, registry);
          if (issue) return issue;
        } else if (editionIssue(value)) return editionIssue(value);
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

function checkWorkSections(tree, text, registry, add, resolveSourcebook, frontMatterSource) {
  let section = '';
  let nameLine = null;
  let billed = false;
  let estateLine = null;
  const declarations = [];
  const billedTitles = new Set();
  const finishName = () => {
    if (nameLine !== null && !billed) {
      add('NAME_TITLE_MISSING', nameLine, 'Name must contain a paragraph with the billed title');
    }
  };
  for (const node of tree.children) {
    if (node.type === 'heading') {
      if (node.depth <= 2) {
        finishName();
        section = node.depth === 2 ? inlineText(node).trim() : '';
        nameLine = section === 'Name' ? node.position.start.line : null;
        billed = false;
        if (section === 'Estate') estateLine ??= node.position.start.line;
      } else if (section === 'Name') {
        add('NAME_TITLE_EXTRA', node.position.start.line, 'Name may contain only one billed-title paragraph on one line');
      }
      continue;
    }
    if (section === 'Name') {
      const title = node.type === 'paragraph' ? inlineText(node).trim() : '';
      if (title && !billed) {
        billed = true;
        billedTitles.add(title);
        if (node.position.end.line !== node.position.start.line) {
          add('NAME_TITLE_EXTRA', node.position.start.line + 1, 'Name may contain only one billed-title paragraph on one line');
        }
        if (Array.from(title.matchAll(TITLE_TAG)).some(([, leading, parenthetical, bracketed]) =>
          parseTag(leading ?? parenthetical ?? bracketed).ok)) {
          add('NAME_TITLE_TAGGED', node.position.start.line, 'use titles: for language-tagged alternative titles');
        }
      } else {
        add('NAME_TITLE_EXTRA', node.position.start.line, 'Name may contain only one billed-title paragraph on one line');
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
  checkEstate(declarations, estateLine, registry, add, resolveSourcebook, frontMatterSource);
  return billedTitles;
}

function checkEstate(declarations, estateLine, registry, add, resolveSourcebook, frontMatterSource) {
  const failEstate = (line, message) => add('ESTATE_SOURCE_UNDECLARED', line, message);
  if (frontMatterSource) {
    const { value, sourcebook } = frontMatterSource;
    if (value === undefined) return failEstate(null, 'the front matter needs source: original, or source: <path>#origin');
    if (value !== 'original') {
      if (typeof value !== 'string' || !value.endsWith('#origin')) return failEstate(null, 'use source: original, or source: <path>#origin');
      const issue = sourcebook === undefined ? 'cannot resolve a local Sourcebook (lore: 1)' : originIssue(sourcebook, registry);
      if (issue) failEstate(null, 'Sourcebook ' + JSON.stringify(value) + ': ' + issue);
    }
    for (const { raw, line } of declarations) {
      const url = parseMarkdown(raw).children[0]?.children?.find((child) => child.type === 'link')?.url;
      const same = value === 'original' ? raw.replace(TRAILING_PUNCTUATION, '') === 'Source: original work'
        : url !== undefined && url.endsWith('#origin') && Boolean(localMarkdownTarget(url)?.target) && sourcebook !== undefined && resolveSourcebook(url) === sourcebook;
      if (!same) failEstate(line, 'the front matter counts, and this line names another source');
    }
    return;
  }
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
  const sourcebook = resolveSourcebook(link.url);
  const issue = sourcebook === undefined ? 'cannot resolve a local Sourcebook (lore: 1)' : originIssue(sourcebook, registry);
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
  inherited = null, conflict = false, resolveSourcebook = () => undefined, resolveSource = () => undefined,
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
  let frontMatterSource;
  let metadata;
  let fileLine;
  let inheritanceUnresolved = false;
  if (!fm.found) {
    add('LANG_MISSING', null, fm.unclosed ? 'front matter is not closed, so it has no language:' : 'file has no YAML front matter with language:');
    structuralFail = true;
  } else {
    // Lines come from the YAML parser's own positions (the body starts at file line 2), never from
    // re-scanning the text: "language:" inside a multi-line string is not a key.
    const lc = new YAML.LineCounter();
    const doc = YAML.parseDocument(fm.body.join('\n'), { lineCounter: lc });
    fileLine = (offset) => lc.linePos(offset).line + 1;
    const pair = YAML.isMap(doc.contents) ? doc.contents.items.find((p) => YAML.isScalar(p.key) && p.key.value === 'language') : undefined;
    const keyLine = pair ? fileLine(pair.key.range[0]) : null;
    let data = Symbol.for('bad');
    let badWhy = doc.errors[0];
    if (!badWhy) try { data = doc.toJS(); } catch (e) { badWhy = e; }
    if (!badWhy && YAML.isMap(doc.contents)) metadata = doc;
    isWork = !badWhy && ROOT_TYPES.has(data?.type);
    if (isWork && hasRelations(data)) frontMatterSource = { value: data.source, sourcebook: resolveSource() };
    if (data === Symbol.for('bad')) {
      // An invalid document's recovered nodes are not trustworthy; point at the parser's first error.
      const errLine = badWhy?.pos ? fileLine(badWhy.pos[0]) : keyLine;
      add('LANG_MISSING', errLine, `front matter is not valid YAML, so language: cannot be read (${badWhy.code ?? badWhy.message})`);
      structuralFail = true;
    } else if (YAML.isMap(doc.contents) && !pair && data?.lore !== 1 && ELEMENT_TYPES.has(data?.type)) {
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
  const { masked, regions, sourceStarts, sourceEnds, tree, headings, htmlLines } = layout(text, bodyFrom, add);
  const workIssues = [];
  const addWorkIssue = (code, line, message) => workIssues.push({ code, line, message });
  const billedTitles = isWork ? checkWorkSections(tree, text, registry, addWorkIssue, resolveSourcebook, frontMatterSource) : null;
  const sections = languageMetadata(metadata, {
    isWork, billedTitles, language, fileLine, headings, registry, add,
  });
  for (const line of htmlLines) add('BODY_HTML', line, 'use clean Markdown in the body');
  findings.push(...workIssues);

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
    const streams = [];
    let fileStream = null;
    for (const { heading, blocks } of regions) {
      const scope = sections.get(heading);
      if (scope) fileStream = null;
      const expected = scope ? scope.expected : fileExpected;
      if (expected === undefined || !blocks.length) continue;
      let stream = fileStream;
      if (!stream) {
        stream = { declared: scope?.tag ?? language, expected, words: [] };
        streams.push(stream);
        if (!scope) fileStream = stream;
      }
      for (const { from, to, section } of blocks) {
        for (const word of sourceWords(masked.slice(from, to), from, sourceStarts, sourceEnds)) {
          stream.words.push({
            text: word.text, start: bytes[word.start], end: bytes[word.end], section, line: lineOf(word.start) + 1,
          });
        }
      }
    }

    for (const { declared, expected, words } of streams) {
      if (!words.length) continue;
      const base = (firstWord, span) => ({
        file: path, section: firstWord.section, line: firstWord.line, span, declared, detected: null, margin: null,
      });
      const starts = new Map(words.map((word) => [word.start, word]));
      const ends = new Set(words.map((word) => word.end));
      const covered = [];
      for (const entry of exemptions) {
        const { start, end } = entry.span;
        const firstWord = starts.get(start);
        if (!entry.text_hash || !firstWord || !ends.has(end)) continue;
        const hash = createHash('sha256').update(sourceBytes.subarray(start, end)).digest('hex');
        if (hash !== entry.text_hash) {
          changedExemptions.add(entry);
          continue;
        }
        usedExemptions.add(entry);
        covered.push(entry.span);
        exempted = true;
        if (details) passages.push({ ...base(firstWord, entry.span), verdict: 'exempt', reason: entry.reason });
      }

      const lastStart = Math.max(0, words.length - WINDOW_WORDS);
      const windowStarts = [];
      for (let start = 0; start < lastStart; start += WINDOW_STEP_WORDS) {
        windowStarts.push(start);
      }
      windowStarts.push(lastStart);

      const flagged = [];
      for (const start of windowStarts) {
        const window = words.slice(start, start + WINDOW_WORDS);
        const firstWord = window[0];
        const span = { start: firstWord.start, end: window.at(-1).end };
        if (covered.some((range) => range.start <= span.start && range.end >= span.end)) continue;
        const fields = base(firstWord, span);
        if (!expected || !Object.hasOwn(SUPPORTED, expected)) {
          flagged.push({ ...fields, verdict: 'undetermined', code: 'DETECT_UNSUPPORTED', declared_top: false,
            message: 'language "' + declared + '" is outside en, de and da; not judged' });
          break;
        }
        if (window.length < MIN_WORDS) {
          flagged.push({ ...fields, verdict: 'undetermined', code: 'DETECT_TOO_SHORT', declared_top: false,
            message: 'region: ' + window.length + ' words (floor ' + MIN_WORDS + ' words); not judged' });
          continue;
        }
        engineRan = true;
        const result = detect(window.map((word) => word.text).join(' '));
        const score = { ...fields, detected: result.language ?? null, margin: result.margin ?? null };
        if (trace) trace.push({ line: firstWord.line, where: 'window', expected, words: window.length, summary: result.summary });
        if (result.language === expected) {
          matched = true;
          if (details) passages.push({ ...score, verdict: 'match' });
        } else if (result.reliable) {
          mismatch = true;
          flagged.push({ ...score, verdict: 'mismatch', code: 'DETECT_MISMATCH',
            message: 'window: expected ' + expected + ', detected ' + result.language + ' (' + result.summary + ')' });
        } else {
          uncertain = true;
          flagged.push({ ...score, verdict: 'undetermined', code: 'DETECT_AMBIGUOUS', declared_top: false,
            message: 'window: ' + result.summary + '; expected ' + expected });
        }
      }
      findings.push(...mergeWindows(flagged));
    }
    if (!engineRan && !exempted && !inheritanceUnresolved) {
      add('NO_JUDGEABLE_PROSE', null, 'no window reached the detector; the detection result is UNKNOWN');
    }
  }
  for (const entry of exemptions) {
    if (usedExemptions.has(entry)) continue;
    const reason = !entry.text_hash ? 'is missing text_hash' : changedExemptions.has(entry)
      ? 'text has changed' : 'does not match a word span in a language region';
    findings.push(exemptionFinding(entry, reason));
  }
  const spanOrder = (a, b) => (a.span?.start ?? Infinity) - (b.span?.start ?? Infinity);
  if (details) {
    passages.push(...findings.filter((finding) => finding.code.startsWith('DETECT_')));
    passages.sort(spanOrder);
  }
  findings.sort(spanOrder);
  const detection = mismatch ? 'FAIL' : !inheritanceUnresolved && !uncertain && (matched || exempted) ? 'PASS' : 'UNKNOWN';
  const structural = structuralFail || findings.some(({ code }) =>
    ['BODY_HTML', 'BODY_INLINE_TAG', 'TITLES_INVALID', 'SECTIONS_INVALID', 'EXEMPTION_UNMATCHED',
      'NAME_TITLE_MISSING', 'NAME_TITLE_EXTRA', 'NAME_TITLE_TAGGED',
      'ESTATE_SOURCE_UNDECLARED'].includes(code)) ? 'FAIL' : 'PASS';
  return { language, structural, detection, findings, ...(languageSource ? { languageSource } : {}), ...(details ? { passages } : {}) };
}

// Keep rendered words and their original source boundaries through inline Markdown.
function sourceWords(text, from, sourceStarts, sourceEnds) {
  let visible = '';
  const offsets = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === JOIN) continue;
    visible += text[i];
    offsets.push(from + i);
  }
  const joins = new Set();
  for (const match of visible.matchAll(/(?<=[\p{L}\p{N}])[*_~]+(?=[\p{L}\p{N}])/gu)) {
    for (let i = match.index; i < match.index + match[0].length; i++) joins.add(i);
  }
  let rendered = '';
  const positions = [];
  for (let i = 0; i < visible.length; i++) {
    if (joins.has(i)) continue;
    rendered += /[*_~]/.test(visible[i]) ? ' ' : visible[i];
    positions.push(offsets[i]);
  }
  const words = [];
  for (const token of rendered.matchAll(/\S+/gu)) {
    if (!/\p{L}/u.test(token[0])) continue;
    const start = positions[token.index];
    const last = positions[token.index + token[0].length - 1];
    words.push({ text: token[0], start: sourceStarts.get(start) ?? start, end: sourceEnds.get(last) ?? last + 1 });
  }
  return words;
}

function mergeWindows(flagged) {
  const merged = [];
  const latest = new Map();
  for (const finding of flagged) {
    const previous = latest.get(finding.code);
    if (!previous || previous.span.end <= finding.span.start) {
      const group = { ...finding };
      merged.push(group);
      latest.set(finding.code, group);
      continue;
    }
    const windowScore = ({ span, detected, margin }) => ({ span, detected, margin });
    previous.windows ??= [windowScore(previous)];
    previous.windows.push(windowScore(finding));
    previous.span = { start: previous.span.start, end: finding.span.end };
    if ((finding.margin ?? -Infinity) > (previous.margin ?? -Infinity)) {
      Object.assign(previous, { detected: finding.detected, margin: finding.margin, message: finding.message });
    }
  }
  return merged;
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
const USAGE = 'usage: node lang-check.mjs [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...';
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const canonicalPath = (path) => {
  try { return realpathSync.native(path); } catch { return resolve(path); }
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
  const ctx = { raw: null };
  function walk(node) {
    if (node.type === 'link' || node.type === 'linkReference') {
      links.push({ url: node.url, reference: node.identifier, line: node.position.start.line });
    } else if (node.type === 'definition' && !definitions.has(node.identifier)) {
      definitions.set(node.identifier, node.url);
    } else if (node.type === 'html') {
      for (const token of htmlTokens(node.value, ctx)) {
        if (token.type !== 'startTag' || token.name !== 'a') continue;
        const url = token.attrs.find(({ name }) => name === 'href')?.value.trim();
        const line = node.position.start.line + node.value.slice(0, token.start).split('\n').length - 1;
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

const hasRelations = (data) => ['owner', 'kind', 'uses', 'lenders', 'source'].some((name) => data?.[name] !== undefined);

function repositoryRoot(path) {
  for (let dir = dirname(path); ; dir = dirname(dir)) {
    if (existsSync(join(dir, '.git'))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

const missingPath = (error) => ['ENOENT', 'ENOTDIR'].includes(error.code);

function collectFiles(paths, registry, rootPath = null) {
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
        // One of these fields is enough: from then on the front matter alone says which files belong together.
        file.frontMatter = hasRelations(data);
        file.sources = data?.sources;
        file.source = data?.source;
        const sectionsObj = data?.uses?.sections && typeof data.uses.sections === 'object' && !Array.isArray(data.uses.sections) ? data.uses.sections : {};
        const groups = [data?.uses, ...Object.values(sectionsObj)];
        file.uses = [...new Set(groups.flatMap((group) => ['required', 'optional'].flatMap((name) => Array.isArray(group?.[name]) ? group[name] : [])))]
          .filter((url) => typeof url === 'string');
        file.lineOf = (url) => 2 + front.body.findIndex((text) => text.includes(url));
      } catch {
        file.frontMatterIssue = 'broken front matter';
      }
    } else {
      file.frontMatterIssue = front.unclosed ? 'broken front matter (unclosed)' : 'missing front matter';
    }
    return file;
  }
  const hasBadUseChar = (text) => {
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code === 92 || code <= 31) return true;
    }
    return false;
  };
  const linksFrom = (file) => file.links ??= [
    ...markdownLinks(file.body).map((link) => ({
      ...link, child: link.reason ? null : load(resolve(dirname(file.key), link.target)),
    })),
    ...[...(file.uses ?? []), ...(typeof file.source === 'string' && file.source !== 'original' ? [file.source] : [])].map((url) => {
      const link = { url, uses: true, line: file.lineOf(url) - file.bodyLineOffset, target: null, child: null };
      if (url.startsWith('lender:')) return { ...link, reason: 'a lender path lies in another repository' };
      const root = rootPath ?? repositoryRoot(file.key);
      const canonicalRoot = root === null ? null : canonicalPath(root);
      const outsideRoot = (candidate) => {
        const rel = relative(canonicalRoot, candidate);
        return rel.startsWith('..') || isAbsolute(rel);
      };
      if (canonicalRoot === null || outsideRoot(file.key)) return { ...link, broken: 'no-root', reason: 'no repository root for this path; pass --root' };
      const [rawPath, , ...rest] = url.split('#');
      if (rest.length || !rawPath || rawPath.startsWith('/') || rawPath.includes('?') || hasBadUseChar(rawPath) || !rawPath.endsWith('.md')) {
        return { ...link, broken: 'missing', reason: 'invalid uses path (use a repository-relative forward-slash .md path)' };
      }
      const target = resolve(canonicalRoot, rawPath);
      if (outsideRoot(target) || outsideRoot(canonicalPath(target))) {
        return { ...link, broken: 'missing', reason: 'the path leaves the repository' };
      }
      const child = load(target);
      return { ...link, target, child, reason: null, broken: child.error ? 'missing' : undefined };
    }),
  ];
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
      for (const { child, uses } of linksFrom(parent)) {
        if ((parent.frontMatter && !uses) || !child || child.sourcebook || seen.has(child.key) || !ELEMENT_TYPES.has(child.type)) continue;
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
    parent.resolveSourcebook = (url) => links.find((link) => link.url === url && link.child?.sourcebook)?.child;
    parent.resolveSource = () => links.find((link) => link.uses && link.url === parent.source && link.child?.sourcebook)?.child;
    for (const { child, url, target, line, broken, reason: linkIssue } of links) {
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
      if (broken) {
        parent[broken === 'no-root' ? 'noRoot' : 'brokenUses'] = true;
        parent.linkFindings.push({
          code: 'USES_UNRESOLVED', line: parent.bodyLineOffset + line, target: url, reason,
          message: `front matter path ${JSON.stringify(url)} cannot be read: ${reason}`,
        });
        continue;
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
  let rootPath = null;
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
    else if (a === '--root' || a.startsWith('--root=')) {
      if (rootPath !== null) return usage('--root given more than once');
      const v = a === '--root' ? argv[++i] : a.slice('--root='.length);
      try {
        if (!v || !statSync(v).isDirectory()) return usage('--root needs a folder');
      } catch { return usage('--root needs a folder'); }
      rootPath = canonicalPath(v);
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
    collected = collectFiles(files, registry, rootPath);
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
        inherited: parents[0], conflict: parentLanguages.size > 1, resolveSourcebook: file.resolveSourcebook, resolveSource: file.resolveSource,
      });
    } catch (e) {
      // Last resort: an unexpected exception still yields this file's JSON record, never a crash.
      r = internalErrorResult(e, 'on this file');
    }
    if (file.brokenUses || file.noRoot) r.structural = 'FAIL';
    if (file.noRoot) unreadable = true;
    out.push({ path, ...r, findings: [...r.findings, ...file.linkFindings] });
    // Calibration aid only: per-window engine scores go to stderr, never stdout.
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

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync.native(resolve(process.argv[1])) === realpathSync.native(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  process.exitCode = main(process.argv.slice(2));
}
