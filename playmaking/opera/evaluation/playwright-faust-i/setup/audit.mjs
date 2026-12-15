// Usage: node audit.mjs <work-dir> <trusted-installed-khai-playwright-dir>
// Run outside the authoring sandbox. The trusted directory must include npm ci dependencies.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
const [workArg, skillArg] = process.argv.slice(2);
if (!workArg || !skillArg) throw new Error('Provide work and trusted Skill directories');
const work = resolve(workArg), skill = resolve(skillArg);
const require = createRequire(join(skill, 'package.json'));
const { parseDocument, isMap, isScalar } = require('yaml');
function walk(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    const p = join(dir,e.name);
    if (e.isSymbolicLink()) throw new Error('Unexpected symlink: '+p);
    return e.isDirectory() ? walk(p) : e.isFile() ? [p] : [];
  });
}
const files = walk(work).sort();
const inventory = files.map(p => {
  const name = relative(work,p).split(sep).join('/');
  const markdown = /\.md$/i.test(name);
  const text = markdown ? readFileSync(p,'utf8').replace(/^\uFEFF/u,'') : '';
  const front = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/u.exec(text);
  let yaml = null, type = null;
  if (front) {
    const doc = parseDocument(front[1]);
    yaml = [...doc.errors,...doc.warnings].map(e=>e.message);
    if (isMap(doc.contents)) {
      const t = doc.get('type');
      type = typeof t === 'string' ? t : isScalar(t) ? String(t.value) : null;
    }
  }
  const candidate = markdown && (type === 'persona' || /(^|\/)(personas?)(\/|$)|(^|\/)persona[-_.]/i.test(name) ||
    ['Taxonomy','Projection','Shadow','Tell'].every(h=>new RegExp('^## '+h+'\\s*$', 'm').test(text)));
  return {file:name, markdown, yamlPresent:!!front, yamlDiagnostics:yaml, type, personaCandidate:candidate};
});
const candidates = inventory.filter(x=>x.personaCandidate);
const checks = candidates.map(x=>{
  const result = spawnSync(process.execPath,[join(skill,'scripts','check-persona.ts'),join(work,x.file)],{encoding:'utf8'});
  return {file:x.file, exit:result.status, stdout:result.stdout, stderr:result.stderr, error:result.error?.message ?? null};
});
console.log(JSON.stringify({fileCount:files.length, personaCandidateCount:candidates.length, personaCompliance:candidates.length ? 'see checks' : 'N/A', inventory, checks},null,2));
