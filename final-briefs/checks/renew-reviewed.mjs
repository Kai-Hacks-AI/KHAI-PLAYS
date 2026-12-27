// Renews the reviewed passages for lang-check after an edit elsewhere in the file.
// usage: node renew-reviewed.mjs <reviewed list> <lang-check.mjs> <clean clone> <output file>
// Every flagged passage must lie wholly in paragraphs that a person has read, pinned by hash.
// A confident mismatch, a changed paragraph or an unread one stops it, and nothing is written.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const [list, check, root, output] = process.argv.slice(2);
const stop = text => { console.error(`STOP: ${text}`); process.exit(1); };
if (!output) stop('usage: node renew-reviewed.mjs <reviewed list> <lang-check.mjs> <clean clone> <output file>');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

const { file, paragraphs } = JSON.parse(readFileSync(list, 'utf8'));
const notes = new Map(paragraphs.map(p => [p.sha256, p.note]));
const path = join(resolve(root), file);
const bytes = readFileSync(path);
const run = (...more) => spawnSync(process.execPath, [resolve(check), '--root', resolve(root), '--gate-detection', ...more, file], { cwd: resolve(root), encoding: 'utf8', maxBuffer: 1 << 28 });

const report = JSON.parse(run().stdout).files[0];
if (!report || report.structural !== 'PASS') stop('the structure of the file does not pass');

// The lines of the file with their byte positions and numbers.
const lines = [];
for (let start = 0, number = 1; start < bytes.length; number++) {
  const found = bytes.indexOf(10, start);
  const end = found < 0 ? bytes.length : found;
  lines.push({ number, start, end });
  start = end + 1;
}

const rulings = new Map();
const exemptions = report.findings.filter(f => f.verdict === 'mismatch' || f.verdict === 'undetermined').map(f => {
  if (f.code !== 'DETECT_AMBIGUOUS') stop(`line ${f.line}: ${f.code} is not an unclear passage`);
  const { start, end } = f.span;
  const reasons = lines.filter(l => l.start < end && l.end > start).flatMap(l => {
    const text = bytes.subarray(l.start, l.end);
    if (!text.length || /^#{1,6} /u.test(text.toString())) return [];
    const note = notes.get(sha(text)) ?? stop(`line ${l.number} has not been read, or has changed since`);
    rulings.set(l.number, note);
    return [note];
  });
  return { file: relative(dirname(resolve(output)), path).replaceAll('\\', '/'), span: { start, end }, text_hash: sha(bytes.subarray(start, end)), reason: `Reviewed. ${reasons.join(' ')}` };
});
writeFileSync(output, `${JSON.stringify(exemptions, null, 2)}\n`);
const after = run('--exemptions', resolve(output));
if (after.status !== 0) stop(`the check still ends with ${after.status}`);
console.log([...rulings].sort((a, b) => a[0] - b[0]).map(([line, note]) => `L${line} ${note}`).join('\n'));
console.log(`PASS: ${exemptions.length} passages, the gated check ends with 0`);
