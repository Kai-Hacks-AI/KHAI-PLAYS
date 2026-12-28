#!/usr/bin/env node
// Checks the three page images of one Princess Play before their hashes go into the authorization. It calls no model.
//   node check-pages.mjs <grimm-play|andersen-play> <folder with page-1.jpg, page-2.jpg, page-3.jpg and pages.json>
//   node check-pages.mjs <grimm-play|andersen-play> <folder> --new    writes an empty pages.json to fill in
// A program can't read Fraktur reliably. So a person looks at each image and fills pages.json, and this compares it with what is known.
// Exit 0: the images may be used. Anything else: stop.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TALES = {
  'grimm-play': {
    copy: 'bsb10109707', pages: ['441', '442', '443'], scans: ['457', '458', '459'], title: 'Die Erbsenprobe',
    first: 'Es war einmal ein König', last: 'noch heute die Hochzeit feiern',
  },
  'andersen-play': {
    copy: '130014824392', pages: ['42', '43', '44'], scans: ['59', '60', '61'], title: 'Prindsessen paa Ærten',
    first: 'Der var engang en Prinds', last: 'det var en rigtig Historie',
  },
};
const NAMES = ['page-1.jpg', 'page-2.jpg', 'page-3.jpg'];
const FIELDS = { copy: 'number of the library copy', scan: 'number of the scan in that copy', printed: 'page number as printed on the page', first: 'first five words of the tale on this page', last: 'last five words of the tale on this page', legible: 'yes, if every line can be read', others: 'none, if no line of another tale is left' };

const sha256 = data => createHash('sha256').update(data).digest('hex');
/** Same letters in another dress: long s, ligatures and double-a don't count as a difference. */
export const plain = text => text.normalize('NFC').toLowerCase().replace(/ſ/g, 's').replace(/ß/g, 'ss').replace(/å/g, 'aa').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Size and extra data of a JPEG, read from its segments. */
export function jpeg(data) {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return null;
  const extra = [];
  let size = null;
  for (let at = 2; at + 4 <= data.length;) {
    if (data[at] !== 0xff) return null;
    const mark = data[at + 1];
    if (mark === 0xff) { at += 1; continue; }
    if (mark === 0xda || mark === 0xd9) break;
    const length = data.readUInt16BE(at + 2);
    if (length < 2 || at + 2 + length > data.length) return null;
    if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) size = { height: data.readUInt16BE(at + 5), width: data.readUInt16BE(at + 7) };
    if (mark === 0xe1) extra.push('EXIF or XMP');
    if (mark === 0xed) extra.push('IPTC');
    if (mark === 0xfe) extra.push('a comment');
    at += 2 + length;
  }
  return size && data.lastIndexOf(Buffer.from([0xff, 0xd9])) > 0 ? { ...size, extra } : null;
}

export function check(play, folder) {
  const tale = TALES[play];
  const wrong = [];
  const there = readdirSync(folder).sort();
  if (String(there) !== String([...NAMES, 'pages.json'].sort())) return { wrong: [`the folder must hold exactly ${NAMES.join(', ')} and pages.json, and it holds ${there.join(', ') || 'nothing'}`], hashes: [] };
  let notes;
  try { notes = JSON.parse(readFileSync(join(folder, 'pages.json'), 'utf8').replace(/^\uFEFF/, '')); } catch { return { wrong: ['pages.json can\'t be read'], hashes: [] }; }
  if (!notes.checked) wrong.push('pages.json: "checked" is empty. Write the date on which a person looked at the three images');
  const hashes = NAMES.map((name, i) => {
    const data = readFileSync(join(folder, name));
    const image = jpeg(data);
    const note = notes.pages?.[name] ?? {};
    const say = text => wrong.push(`${name}: ${text}`);
    if (!image) say('no whole JPEG');
    else {
      if (image.height <= image.width) say(`${image.width} × ${image.height} pixels. One upright page is expected, not two side by side`);
      if (image.width < 1000 || image.height < 1200) say(`only ${image.width} × ${image.height} pixels. Fraktur needs at least 1000 × 1200`);
      if (Math.max(image.width, image.height) > 8000 || data.length > 5e6) say('more than 8000 pixels or 5 MB. The program couldn\'t read it');
      if (image.extra.length) say(`it carries ${[...new Set(image.extra)].join(' and ')}, which the author could read. Save it without`);
    }
    for (const field of Object.keys(FIELDS)) if (!String(note[field] ?? '').trim()) say(`"${field}" is empty in pages.json`);
    if (note.copy && note.copy !== tale.copy) say(`the copy is ${note.copy}, and ${tale.copy} was chosen`);
    if (note.scan && String(note.scan) !== tale.scans[i]) say(`scan ${note.scan} instead of ${tale.scans[i]}`);
    if (note.printed && String(note.printed) !== tale.pages[i]) say(`page ${note.printed} instead of ${tale.pages[i]}`);
    if (i === 0 && note.first && plain(note.first) !== plain(tale.first)) say(`the tale begins with "${tale.first}", and not with "${note.first}"`);
    if (i === 2 && note.last && plain(note.last) !== plain(tale.last)) say(`the tale ends with "${tale.last}", and not with "${note.last}"`);
    if (note.legible && note.legible !== 'yes') say(`legible: ${note.legible}`);
    if (note.others && note.others !== 'none') say(`something else is on the page: ${note.others}`);
    return `${sha256(data)}  ${name}`;
  });
  if (notes.title && plain(notes.title) !== plain(tale.title)) wrong.push(`the title on page 1 is "${notes.title}" instead of "${tale.title}"`);
  if (!notes.title) wrong.push('pages.json: "title" is empty');
  if (new Set(hashes.map(line => line.slice(0, 64))).size !== 3) wrong.push('two of the images are the same file');
  return { wrong, hashes };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [play, folder, extra] = process.argv.slice(2);
  if (!Object.hasOwn(TALES, play ?? '') || !folder || !existsSync(folder)) { console.error('usage: node check-pages.mjs <grimm-play|andersen-play> <folder> [--new]'); process.exit(2); }
  if (extra === '--new') {
    const empty = { help: FIELDS, checked: '', title: '', pages: Object.fromEntries(NAMES.map(name => [name, Object.fromEntries(Object.keys(FIELDS).map(field => [field, '']))])) };
    writeFileSync(join(folder, 'pages.json'), `${JSON.stringify(empty, null, 2)}\n`, { flag: 'wx' });
    console.log('pages.json is ready to fill in');
  } else {
    const { wrong, hashes } = check(play, folder);
    if (hashes.length) console.log(hashes.join('\n'));
    if (wrong.length) { console.error(`STOP:\n${wrong.join('\n')}`); process.exit(1); }
    console.log(`PASS: three pages of ${TALES[play].title}, seen by a person on ${JSON.parse(readFileSync(join(folder, 'pages.json'), 'utf8').replace(/^\uFEFF/, '')).checked}`);
  }
}
