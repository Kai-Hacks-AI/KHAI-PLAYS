import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { check, plain } from './check-pages.mjs';

/** The smallest thing with the segments of a JPEG. */
const image = ({ width = 1149, height = 1674, segment = null, mark = 1 } = {}) => Buffer.concat([
  Buffer.from([0xff, 0xd8]),
  ...(segment ? [Buffer.from([0xff, segment, 0, 4, 1, 1])] : []),
  Buffer.from([0xff, 0xc0, 0, 11, 8, height >> 8, height & 255, width >> 8, width & 255, 1, 1, 17, 0]),
  Buffer.from([0xff, 0xda, 0, 2, mark, 0xff, 0xd9]),
]);
const note = (scan, printed, first, last) => ({ copy: 'bsb10109707', scan, printed, first, last, legible: 'yes', others: 'none' });
const good = () => ({ checked: '2026-12-28', title: 'Die Erbſenprobe.', pages: { 'page-1.jpg': note('457', '441', 'Es war einmal ein König,', 'x'), 'page-2.jpg': note('458', '442', 'x', 'x'), 'page-3.jpg': note('459', '443', 'x', 'noch heute die Hochzeit feiern.') } });
function room(images = [{}, { mark: 2 }, { mark: 3 }], notes = good(), extra = false) {
  const folder = mkdtempSync(join(tmpdir(), 'pages-'));
  images.forEach((one, i) => writeFileSync(join(folder, `page-${i + 1}.jpg`), Buffer.isBuffer(one) ? one : image(one)));
  writeFileSync(join(folder, 'pages.json'), JSON.stringify(notes));
  if (extra) writeFileSync(join(folder, 'title.jpg'), 'x');
  const { wrong } = check('grimm-play', folder);
  rmSync(folder, { recursive: true });
  return wrong.join('\n');
}

test('three good pages pass, in Fraktur letters too', () => { assert.equal(room(), ''); assert.equal(plain('Prindſeſſen paa Ærten.'), 'prindsessen paa ærten'); });
test('the pages of another tale are refused', () => {
  const notes = good();
  notes.pages['page-1.jpg'] = note('449', '433', 'Es war einmal ein Müller', 'x');
  assert.match(room(undefined, notes), /scan 449 instead of 457\n.*page 433 instead of 441\n.*begins with/);
});
test('a double page, a small image, hidden data, a broken file and twice the same are refused', () => {
  assert.match(room([{ width: 2300 }, { mark: 2 }, { mark: 3 }]), /side by side/);
  assert.match(room([{ width: 600, height: 900 }, { mark: 2 }, { mark: 3 }]), /only 600/);
  assert.match(room([{ segment: 0xe1 }, { mark: 2 }, { mark: 3 }]), /EXIF/);
  assert.match(room([{ segment: 0xfe }, { mark: 2 }, { mark: 3 }]), /a comment/);
  assert.match(room([Buffer.from('%PDF-1.4'), { mark: 2 }, { mark: 3 }]), /no whole JPEG/);
  assert.match(room([{}, {}, { mark: 3 }]), /same file/);
});
test('a file too many, an empty field and a line of another tale are refused', () => {
  assert.match(room(undefined, undefined, true), /exactly/);
  const notes = good();
  notes.checked = '';
  notes.pages['page-2.jpg'].legible = '';
  notes.pages['page-3.jpg'].others = 'two lines above the title';
  assert.match(room(undefined, notes), /"checked" is empty[\s\S]*"legible" is empty[\s\S]*two lines above/);
});
