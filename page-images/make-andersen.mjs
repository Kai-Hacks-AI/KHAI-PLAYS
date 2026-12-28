#!/usr/bin/env node
// Makes the three page images for the Andersen Play from the PDF of the Royal Danish Library. It needs Poppler and calls no model.
//   node make-andersen.mjs <130014824392.pdf> <new folder>                look first: writes page-1-whole.jpg
//   node make-andersen.mjs <130014824392.pdf> <new folder> --cut <y>      y in that image: everything above it is cut off
// The PDF comes from https://www.kb.dk/e-mat/dod/130014824392.pdf. The images stay on this machine and are never committed.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { jpeg } from './check-pages.mjs';

const stop = text => { console.error(`STOP: ${text}`); process.exit(1); };
const args = process.argv.slice(2);
const at = args.indexOf('--cut');
const cut = at < 0 ? null : Number(args.splice(at, 2)[1]);
const [pdf, folder] = args;
if (!pdf || !folder || (at >= 0 && !(Number.isInteger(cut) && cut > 0))) stop('usage: make-andersen.mjs <pdf> <folder> [--cut <y in pixels>]');
if (!existsSync(pdf) || readFileSync(pdf).subarray(0, 5).toString() !== '%PDF-') stop(`${pdf} is no PDF`);
const poppler = args => { const done = spawnSync('pdftoppm', args, { encoding: 'utf8' }); if (done.error) stop('Poppler is missing: pdftoppm can\'t be started'); return done; };
mkdirSync(folder, { recursive: true });
const whole = 'page-1-whole.jpg';
const strange = readdirSync(folder).filter(name => name !== whole);
if (strange.length) stop(`${folder} must be empty. It holds ${strange.join(', ')}`);

const page = (number, name, crop = []) => {
  const done = poppler(['-jpeg', '-scale-to-x', '1800', '-scale-to-y', '-1', '-f', `${number}`, '-l', `${number}`, '-singlefile', ...crop, pdf, join(folder, name.replace(/\.jpg$/, ''))]);
  if (done.status) stop(done.stderr.trim());
  const size = jpeg(readFileSync(join(folder, name)));
  if (!size) stop(`${name} is no JPEG`);
  return size;
};

const full = page(59, whole);
if (cut === null) {
  console.log(`Look at ${join(folder, whole)}, ${full.width} by ${full.height}. It must show the printed page 42, with the end of another tale above a rule and the title "Prindsessen paa Ærten" below it.`);
  console.log('Find the y of a line in the white space below the rule and above the title. Then run this again with --cut <y>.');
  process.exit(0);
}
if (cut >= full.height / 2) stop(`the title stands in the upper half, and ${cut} lies in the lower one`);
page(59, 'page-1.jpg', ['-y', `${cut}`, '-H', `${full.height - cut}`, '-x', '0', '-W', `${full.width}`]);
page(60, 'page-2.jpg');
page(61, 'page-3.jpg');
rmSync(join(folder, whole));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
console.log(`from       ${hash(pdf)}  ${pdf}`);
console.log(`with       ${poppler(['-v']).stderr.split('\n')[0]}, 1800 pixels wide, page 59 cut above y = ${cut}`);
for (const name of ['page-1.jpg', 'page-2.jpg', 'page-3.jpg']) console.log(`${name} ${hash(join(folder, name))}`);
console.log(`Next: node page-images/check-pages.mjs andersen-play ${folder} --new, and a person fills in pages.json from the three images.`);
