// Fills in the merge commit of #518 and writes the authorization patch and its PR text. Calls no model, fetches and commits nothing.
// From the root of this branch, after `git fetch <remote> rehearsal/patterns/andersen`:
//   node andersen-authorization/stamp.mjs <merge commit> <new folder>
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [commit, out] = process.argv.slice(2)
const stop = why => { console.error(`STOP: ${why}`); process.exit(1) }
if (!/^[0-9a-f]{40}$/.test(commit ?? '') || !out) stop('usage: stamp.mjs <full merge commit> <new folder>')
if (existsSync(out)) stop(`${out} exists already`)

const sha = data => createHash('sha256').update(data).digest('hex')
const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] })
const show = (rev, path) => { try { return git('show', `${rev}:${path}`) } catch { stop(`${path} is not at ${rev}`) } }

const AUTH = 'patterns/andersen/commissions/patterns-andersen/authorizations/auth-001.md'
const DRAFT = `lens-briefs/${AUTH}`
const START = 'lens-evaluation/manual-start-andersen/start-lens.ps1'
const PAGE = 'lens-evaluation/writing-session-andersen.md'
const BODY = 'andersen-authorization/pr-body.md'
const PR = '[#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518)'
const short = commit.slice(0, 7)

const fills = {
  [DRAFT]: [['  commit: null\n', `  commit: ${commit}\n`]],
  [START]: [["'OPEN: the merge of #518'", `'${commit}'`]],
  [PAGE]: [
    [`| \`$PIN_COMMIT\` | **OPEN:** the merge of ${PR}`, `| \`$PIN_COMMIT\` | \`${commit}\`, the merge of ${PR}`],
    ['**OPEN:** not merged', `merged at \`${short}\``],
    [`**OPEN:** the renewal with ${PR}`, `renewed with ${PR}`],
    ['**OPEN:** draft, with everything but the commit', '**OPEN:** complete, waits for its PR'],
    ['"pin_commit": null', `"pin_commit": "${commit}"`],
  ],
}
const text = {}
for (const [path, pairs] of Object.entries(fills)) {
  text[path] = readFileSync(path, 'utf8')
  if (text[path].includes('\r')) stop(`${path} has CR line ends`)
  for (const [from, to] of pairs) {
    if (text[path].split(from).length !== 2) stop(`${path}: expected once: ${from.trim()}`)
    text[path] = text[path].replace(from, () => to)
  }
}

// Every input of the session, as the authorization names it, at the commit that is stamped.
const inputs = [...text[DRAFT].matchAll(/^ +- path: (\S+)\n +sha256: ([0-9a-f]{64})$/gm)]
if (inputs.length !== 14) stop(`expected 14 inputs, found ${inputs.length}`)
for (const [, path, want] of inputs) if (sha(show(commit, path)) !== want) stop(`${path} at ${short} has another hash. The authorization would not hold`)
const [, message, messageSha] = text[DRAFT].match(/first_message:\n +path: (\S+)\n +sha256: ([0-9a-f]{64})/)
if (sha(readFileSync(message)) !== messageSha) stop('the first message has another hash')
for (const value of [inputs[0][1], inputs[0][2], messageSha]) if (!text[START].includes(`'${value}'`)) stop(`start-lens.ps1 lacks ${value}`)
if (sha(show(text[START].match(/\$MSG_COMMIT\s*=\s*'([0-9a-f]{40})'/)[1], message)) !== messageSha) stop('the first message differs at $MSG_COMMIT')
try { git('cat-file', '-e', `${commit}:${AUTH}`); stop('the authorization is there already') } catch { /* it is a new file */ }

const lines = text[DRAFT].slice(0, -1).split('\n')
if (!text[DRAFT].endsWith('\n')) stop('the authorization has no last line end')
const patch = `diff --git a/${AUTH} b/${AUTH}\nnew file mode 100644\n--- /dev/null\n+++ b/${AUTH}\n@@ -0,0 +1,${lines.length} @@\n${lines.map(l => `+${l}\n`).join('')}`

const facts = {
  COMMIT: commit, SHORT: short, AUTH_SHA: sha(text[DRAFT]), PATCH_SHA: sha(patch),
  START_SHA: sha(text[START]), PAGE_SHA: sha(text[PAGE]),
  TRY_SHA: sha(readFileSync('lens-evaluation/manual-start-andersen/try-start.ps1')),
  STANDIN_SHA: sha(readFileSync('lens-evaluation/manual-start-andersen/tryout-standin.mjs')),
}
const body = readFileSync(BODY, 'utf8').replace(/\{\{(\w+)\}\}/g, (_, name) => facts[name] ?? stop(`unknown field ${name}`))

for (const [path, content] of Object.entries(text)) writeFileSync(path, content)
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'auth-001.patch'), patch)
writeFileSync(join(out, 'pr-body.md'), body)
console.log(`14 of 14 inputs and the first message have their hashes at ${short}`)
for (const [name, value] of Object.entries(facts)) console.log(`${name.padEnd(12)}${value}`)
