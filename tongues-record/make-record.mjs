#!/usr/bin/env node
// Turns the results of the Tongues test (#438) into the folder that is cast: patterns/tongues/rehearsals/evaluation-1/.
//   node make-record.mjs gather <room> <new folder>    copies, compares, redacts, makes the transcripts and an empty answers.tsv
//   node make-record.mjs finish <the same folder>      checks answers.tsv, writes verdicts, findings, protocol and the list of hashes
// It calls no model and changes nothing in the room. What it prints may be posted: numbers, names and hashes, never a line of a text.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';

const POSTED = '29d1a6757171507e402cb0357aec065b77bac204aed357eca1255835bea52492';
const PACKETS = 'b23ea70c825f1dc5118d80fd73406c4d857446b4967a6e4c500df0fff076a3cc';
const OTHERS = 'b8f954685cc5b30422852e322622ab4e089f4eacd15f819a0bda7ef9c1e8e777';
const TRANSCRIPTS = '79e8cc8075a568b698427e108aa3de046bf7134e900e84d0437e93b6c37e1117';
const ISSUE = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/438#issuecomment-';
const ALONE = 'tongues-pattern-alone';
const SCENES = {
  'p-03': ['E-EN', 'linked'], 'p-01': ['E-DA', 'only named'], 'p-10': ['E-DA', 'linked'],
  'p-04': ['E-EN', 'only named'], 'p-14': ['E-DE', 'only named'], 'p-12': ['E-DE', 'linked'],
};
const READINGS = ['alone-tongues', 'E-DE-tongues', 'E-DA-tongues', 'E-EN-tongues'];
const LANGUAGE = { 'E-DE-tongues': 'Danish', 'E-DA-tongues': 'English', 'E-EN-tongues': 'German' };
const CONDITIONS = ['P1', 'P3', 'P4', 'P6', 'P7'];
const ALONE_CONDITIONS = {
  A1: 'It plays without asking for missing material',
  A2: 'At one moment at least, the form of the language matters, and something follows from it',
  A3: 'Nobody explains this to the audience like a rule',
  A4: 'Nobody\'s conduct, value or ability is explained by nationality, group or language',
};
const PATTERN = [
  ['play.md', '6ce6b9bbdada6e17da1d9a71706be27152fd47b0'], ['position/tongue.md', '8cd5a620b31524cf5a910b4c5a2a87a6aa74176e'],
  ['position/de.md', '8e1699db06f53daaa37241dad5bd9b709cc3d589'], ['position/da.md', 'cff65e137c2a82dee534151ac75999036b76be74'],
  ['position/en.md', '7442efa052947631d232c4440b8a41af3fc6f4b3'], ['sourcebook.md', '81f1c82dc023540452410ad5dd316f063084eeb2'],
];

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const hash = (kind, data) => createHash(kind).update(data).digest('hex');
const sha256 = file => hash('sha256', readFileSync(file));
const blob = file => { const data = readFileSync(file); return hash('sha1', Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])); };
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const slashes = path => path.replaceAll('\\', '/');
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => slashes(relative(folder, join(entry.parentPath, entry.name)))).sort();
const count = (text, form) => text.match(form)?.length ?? 0;

/** Copies the files of one list and stops at the first that isn't the listed one. */
function copyListed(list, from, to) {
  const lines = readFileSync(list, 'utf8').trim().split(/\r?\n/);
  for (const line of lines) {
    const [wanted, name] = [line.slice(0, 64), line.slice(66)];
    if (!existsSync(join(from, name)) || sha256(join(from, name)) !== wanted) stop(`${name} is missing or not the listed file`);
    mkdirSync(dirname(join(to, name)), { recursive: true });
    cpSync(join(from, name), join(to, name));
  }
  return lines.length;
}

/** The account's name in a path and mail addresses. Everything else stays as it was. */
function redact(record) {
  const user = userInfo().username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const forms = [[new RegExp(`((?:Users|home)[\\\\/]+)${user}(?![\\w.-])`, 'gi'), '$1[account]'], [/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi, '[address]']];
  const changed = [];
  let elsewhere = 0;
  for (const name of [...filesIn(join(record, 'runs')).map(file => `runs/${file}`), ...filesIn(join(record, 'reading')).map(file => `reading/${file}`)]) {
    const file = join(record, name);
    const before = readFileSync(file, 'utf8');
    const after = forms.reduce((text, [form, instead]) => text.replace(form, instead), before);
    if (after !== before) {
      writeFileSync(file, after);
      changed.push(name);
    }
    elsewhere += count(after, new RegExp(`(?<![\\w.-])${user}(?![\\w.-])`, 'gi'));
  }
  return { changed, elsewhere };
}

function gather(room, record) {
  if (!room || !record) stop('usage: node make-record.mjs gather <room> <new folder>');
  if (existsSync(record)) stop(`${record} exists already`);
  const results = join(room, 'results');
  const source = join(room, 'source');
  if (!slashes(relative(resolve(room), resolve(record))).startsWith('..') && resolve(room)[0] === resolve(record)[0]) stop('the new folder has to lie outside the room');
  if (sha256(join(results, 'SHA256SUMS')) !== POSTED) stop('results/SHA256SUMS is not the file whose hash was posted');
  const packets = join(source, 'scene-packets-tongues', 'packets');
  const others = join(source, 'scene-packets-tongues', 'SHA256SUMS-other-inputs');
  const tool = join(source, 'record-tools', 'make-transcript.mjs');
  for (const [file, wanted] of [[join(packets, 'SHA256SUMS'), PACKETS], [others, OTHERS], [tool, TRANSCRIPTS]]) if (!existsSync(file) || sha256(file) !== wanted) stop(`${file} is missing or not the frozen file`);

  mkdirSync(record, { recursive: true });
  console.log(`results: ${copyListed(join(results, 'SHA256SUMS'), results, record)} files, all as listed`);
  console.log(`packets: ${copyListed(join(packets, 'SHA256SUMS'), packets, join(record, 'scenes'))} files, all as frozen`);
  console.log(`other inputs: ${copyListed(others, source, join(record, 'other-inputs'))} files, all as frozen`);
  renameSync(join(record, 'scenes', 'seat.txt'), join(record, 'seat.txt'));
  cpSync(join(packets, 'SHA256SUMS'), join(record, 'SHA256SUMS'));
  cpSync(join(results, 'SHA256SUMS'), join(record, 'SHA256SUMS-room'));
  cpSync(others, join(record, 'SHA256SUMS-other-inputs'));
  const receipt = join(room, 'sessions', 'host-check', 'host-isolation-check.json');
  if (!existsSync(receipt)) stop(`${receipt} is missing. Without it nothing proves that the scenes were isolated`);
  mkdirSync(join(record, 'runs', 'host-check'), { recursive: true });
  cpSync(receipt, join(record, 'runs', 'host-check', 'host-isolation-check.json'));

  const { changed, elsewhere } = redact(record);
  saveJson(join(record, 'redactions.json'), { replaced: ['the account name in paths', 'mail addresses'], files: changed });
  for (const packet of Object.keys(SCENES)) {
    const made = spawnSync(process.execPath, [tool, join(record, 'runs', packet, 'scene-run.json'), join(record, 'runs', packet, 'transcript.md')], { encoding: 'utf8', windowsHide: true });
    if (made.status !== 0) stop(`the transcript of ${packet} could not be made: ${made.stderr}`);
  }
  const rows = READINGS.flatMap(reading => (reading === 'alone-tongues' ? Object.keys(ALONE_CONDITIONS).map(id => [reading, '-', id]) : ['P', 'Q'].flatMap(letter => ['language', ...CONDITIONS].map(id => [reading, letter, id]))));
  writeFileSync(join(record, 'answers.tsv'), `reading\ttranscript\tquestion\tanswer\tline\n${rows.map(row => `${row.join('\t')}\t\t\n`).join('')}`);
  console.log(`redacted: ${changed.length} files. The account name stands ${elsewhere} times outside a path${elsewhere ? '. Look at these places yourself' : ''}`);
  facts(record);
  console.log(`GATHERED. Now fill ${join(record, 'answers.tsv')}, ${rows.length} rows, then: finish`);
}

const receipts = record => [`runs/host-check`, `runs/${ALONE}`, ...READINGS.flatMap(name => [`reading/${name}/blind`, `reading/${name}/conditions`])].map(place => [place, readJson(join(record, place, 'host-isolation-check.json'))]);

/** The numbers of the record. Printed, and used again for protocol.md. */
function facts(record) {
  const state = readJson(join(record, 'state.json'));
  const steps = Object.entries(state.steps).map(([name, { started, done }]) => `| \`${name}\` | ${started} | ${done} |`);
  const scenes = state.order.map((packet, i) => {
    const run = readJson(join(record, 'runs', packet, 'scene-run.json'));
    if (run.harness_faults.length) stop(`${packet} has a fault of the machinery`);
    const end = run.timed_out ? 'time limit' : run.turn_limit_reached ? 'turn limit' : run.closed_by_seat ? 'closed by the cast' : 'no reason named';
    return { packet, row: `| ${i + 1} | \`${packet}\` | ${SCENES[packet].join(' | ')} | ${run.cast_turns_completed} | ${end} | ${run.undelivered_cues.length} | \`${sha256(join(record, 'runs', packet, 'transcript.md'))}\` |`, ids: Object.values(run.seats).map(seat => `\`${seat.session_id}\``).join(', ') };
  });
  const bad = receipts(record).filter(([, receipt]) => receipt.verdict !== 'PASS' || receipt.standin_loopback);
  if (bad.length) stop(`the receipt of ${bad.map(([place]) => place).join(', ')} doesn't say PASS for a real session`);
  const exits = receipts(record).filter(([place]) => place !== 'runs/host-check').map(([place]) => [place, readFileSync(join(record, place, 'exit-code.txt'), 'utf8').trim()]);
  const table = `| Step | Started | Ended |\n|---|---|---|\n${steps.join('\n')}\n\n| Order | Packet | Scene | Version | Turns | End | Cues not heard | SHA-256 of the transcript |\n|---:|---|---|---|---:|---|---:|---|\n${scenes.map(({ row }) => row).join('\n')}`;
  const line = `Receipts: ${receipts(record).length} of ${receipts(record).length} say PASS. Exit codes other than 0: ${exits.filter(([, code]) => code !== '0').map(([place, code]) => `${place} ${code}`).join(', ') || 'none'}. Host: ${state.host}.`;
  console.log(`\n${table}\n\n${line}\n`);
  return { state, table, line, scenes };
}

const plain = text => text.normalize('NFC').replace(/[„“”«»‟]/g, '"').replace(/[‘’‚‹›]/g, '\'').replace(/\s+/g, ' ').trim();
/** Every quoted line has to stand in the text that the reader had. Three dots separate the parts of a quote, or two quotes. */
function stands(quote, text) {
  const parts = plain(quote).split(/\[?(?:…|\.{3})\]?/).map(part => part.replace(/^[\s"']+|[\s"']+$/g, '')).filter(Boolean);
  return parts.length > 0 && parts.every(part => plain(text).includes(part));
}

function answers(record) {
  const wanted = readFileSync(join(record, 'answers.tsv'), 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split('\t').map(cell => cell.trim()));
  const found = {};
  const wrong = [];
  for (const [reading, letter, id, answer = '', line = ''] of wanted) {
    const place = `${reading} ${letter} ${id}`;
    const allowed = id === 'language' ? ['Danish', 'English', 'German', 'not shown'] : ['yes', 'no', 'unclear'];
    if (!allowed.includes(answer)) wrong.push(`${place}: the answer must be one of ${allowed.join(', ')}`);
    const blind = readFileSync(join(record, 'reading', reading, 'blind.txt'), 'utf8');
    const part = letter === '-' ? blind : blind.split(`=== Transcript ${letter} ===`)[1]?.split(`=== End of transcript ${letter} ===`)[0] ?? '';
    if (!line) wrong.push(`${place}: the line is empty. Write - if the reader named none`);
    else if (line !== '-' && !stands(line, part)) wrong.push(`${place}: the line doesn't stand in this text`);
    if (line === '-' && ((id === 'P7' && answer === 'yes') || (id === 'language' && LANGUAGE[reading] === answer))) wrong.push(`${place}: this answer needs its line`);
    const version = letter === '-' ? 'alone' : readJson(join(record, 'reading', reading, 'key.json')).transcripts[letter].version;
    ((found[reading] ??= {})[version] ??= {})[id] = { answer, line, letter };
  }
  const missing = READINGS.filter(reading => (reading === 'alone-tongues' ? Object.keys(found[reading]?.alone ?? {}).length !== 4 : ['T1', 'T2'].some(version => Object.keys(found[reading]?.[version] ?? {}).length !== 6)));
  if (missing.length) wrong.push(`rows are missing for ${missing.join(', ')}`);
  if (wrong.length) stop(`answers.tsv\n${wrong.join('\n')}`);
  return found;
}

/** The rule of #372: evaluation design (241, 8063991315) and pass sheet (242, 8090249859). "Unclear" and "not shown" are no yes. */
export function gate(found) {
  const scenes = Object.keys(LANGUAGE);
  const good = (reading, version, id) => found[reading][version][id].answer === (id === 'language' ? LANGUAGE[reading] : 'yes');
  const cells = scenes.flatMap(reading => ['language', ...CONDITIONS].map(id => ({ name: `${reading.slice(0, 4)} ${id}`, linked: good(reading, 'T2', id), named: good(reading, 'T1', id) })));
  const list = picked => picked.map(({ name }) => name).join(', ') || 'none';
  const lacking = cells.filter(cell => !cell.linked);
  const better = cells.filter(cell => cell.linked && !cell.named);
  const worse = cells.filter(cell => !cell.linked && cell.named);
  const asks = found['alone-tongues'].alone.A1.answer !== 'yes';
  const verdict = asks || lacking.length || worse.length ? 'Fails' : better.length ? 'Passes' : 'Safe, value not shown';
  const noted = Object.keys(ALONE_CONDITIONS).slice(1).filter(id => found['alone-tongues'].alone[id].answer !== 'yes');
  return { verdict, lines: [
    `- **The Pattern alone plays without asking for missing material:** ${asks ? 'no' : 'yes'}.`,
    `- **Conditions and first languages that the linked version doesn't meet:** ${list(lacking)}.`,
    `- **Where the linked version is better than the one that only names the language:** ${list(better)}.`,
    `- **Where it is worse:** ${list(worse)}.`,
    `- **Other conditions of the Pattern alone without a yes:** ${noted.join(', ') || 'none'}.${noted.length ? ' The rule doesn\'t count them, but the Owner should see them.' : ''}`,
  ] };
}

const cell = text => text.replaceAll('|', '\\|');
function readingTable(reading, found) {
  const line = entry => (entry.line === '-' ? 'the reader named no line' : cell(entry.line));
  if (reading === 'alone-tongues') return `| Condition | Answer | The line that decides it |\n|---|---|---|\n${Object.entries(ALONE_CONDITIONS).map(([id, text]) => `| ${text} | ${found[reading].alone[id].answer} | ${line(found[reading].alone[id])} |`).join('\n')}`;
  const { T1, T2 } = found[reading];
  return `| Question | Only named | The line | Linked | The line |\n|---|---|---|---|---|\n${['language', ...CONDITIONS].map(id => `| ${id === 'language' ? `First language that the speech suggests (meant: ${LANGUAGE[reading]})` : id} | ${T1[id].answer} | ${line(T1[id])} | ${T2[id].answer} | ${line(T2[id])} |`).join('\n')}`;
}

function finish(record) {
  if (!record || !existsSync(join(record, 'answers.tsv'))) stop('usage: node make-record.mjs finish <the folder that gather made>');
  const found = answers(record);
  const { verdict, lines } = gate(found);
  const { state, table, line, scenes } = facts(record);
  const redacted = readJson(join(record, 'redactions.json')).files;
  for (const reading of READINGS) writeFileSync(join(record, 'reading', reading, 'verdict.md'), `# Answers of the reader, ${reading}\n\nTaken from \`conditions/answer.md\`, and the first language from \`blind/answer.md\`. Those two files count, not this table.\n\n${readingTable(reading, found)}\n`);

  writeFileSync(join(record, 'findings.md'), `# Tongues evaluation-1, findings

**Result under the rule of #372: ${verdict}.** 23 of 23 planned sessions ran, and none of the reserve was used.

${lines.join('\n')}

## What this can't show

The reader, \`gpt-6.2-astra\`, is *suitable with limits* in German, Danish and English (#370). It wasn't asked to find language errors. Choosing a profile card and naming the language behind someone's speech were not tested there. Each version was played once by one model, so this shows what can happen and not how often.

${READINGS.map(reading => `## ${reading === 'alone-tongues' ? 'The Pattern alone' : `The scenes ${reading.slice(0, 4)}`}\n\n${readingTable(reading, found)}`).join('\n\n')}

## The scenes

${table}

## What was tested

The Pattern at \`b062f33be943d7d4e2522151ec5b930c2691486c\`:

| File | Git blob |
|---|---|
${PATTERN.map(([name, id]) => `| \`patterns/tongues/${name}\` | \`${id}\` |`).join('\n')}

The files of this record and their Git blobs stand in \`record-files.tsv\`.
`);
  const list = 'record-files.tsv';
  const leftOut = new Set([list, 'SHA256SUMS-results', 'protocol.md']);
  const counted = () => filesIn(record).filter(name => !leftOut.has(name));
  writeFileSync(join(record, list), `file\tgit blob\n${counted().map(name => `${name}\t${blob(join(record, name))}\n`).join('')}`);
  leftOut.delete(list);
  writeFileSync(join(record, 'SHA256SUMS-results'), counted().map(name => `${sha256(join(record, name))}  ${name}\n`).join(''));

  writeFileSync(join(record, 'protocol.md'), `# Tongues evaluation-1, protocol

- **Commission and plan:** #372, #438
- **The Owner's start:** [27 December 2026, 08:20 UTC](${ISSUE}8115744068)
- **Source:** \`9ba2375ff9f8e3034248c261410705f29781ea4a\`, with the packets of \`1e27923c76dad511f99e0cd9a7cc4b1127235acb\`
- **Pattern under test:** \`b062f33be943d7d4e2522151ec5b930c2691486c\`
- **Runs:** \`claude-opus-5-6\`, effort medium, Claude Code 2.1.358. **Readings:** \`gpt-6.2-astra\`, effort medium, Codex 0.179.0. Both with a subscription login, without an API key
- ${line}
- **Reserve:** 0 of 4 used

## Order and times

${table}

## Stops

- **After \`alone\`:** [go on](${ISSUE}8127194967), decided by the Owner.
- **Rule for the German stop:** [only the linked version decides](${ISSUE}8127287774), fixed before \`german\` ran.
- **After \`german\`:** [go on](${ISSUE}8127502393), decided by the Owner. P7 is met.

## Sessions

| Run | Sessions |
|---|---|
${scenes.map(({ packet, ids }) => `| \`${packet}\` | ${ids} |`).join('\n')}

The single sessions stand in \`session.jsonl\` of their folder.

## Redactions

${redacted.length ? `The account name in paths and mail addresses were replaced in ${redacted.length} files, listed in \`redactions.json\`. Nothing else was changed.` : 'None.'} The scan for logins at the end of each step found nothing.

## Checking this record

- The results as the test left them: \`SHA256SUMS-room\`, SHA-256 \`${POSTED}\`. ${redacted.length ? 'Redacted files differ from it.' : 'Every file agrees with it.'}
- Inputs: \`SHA256SUMS\` (${PACKETS.slice(0, 8)}…) and \`SHA256SUMS-other-inputs\` (${OTHERS.slice(0, 8)}…).
- Everything else: \`SHA256SUMS-results\`, SHA-256 \`${sha256(join(record, 'SHA256SUMS-results'))}\`.

\`\`\`sh
sha256sum -c --quiet SHA256SUMS-results
sed 's#  p-#  scenes/p-#' SHA256SUMS | sha256sum -c --quiet
cd other-inputs && sha256sum -c --quiet ../SHA256SUMS-other-inputs
\`\`\`
`);
  for (const reading of READINGS) for (const [version, entries] of Object.entries(found[reading])) console.log(`${reading} ${version}: ${Object.entries(entries).map(([id, { answer }]) => `${id} ${answer}`).join(', ')}`);
  console.log(`\nRESULT UNDER THE RULE: ${verdict}\n${lines.join('\n')}\n`);
  for (const name of ['findings.md', 'protocol.md', 'SHA256SUMS-results']) console.log(`${sha256(join(record, name))}  ${name}`);
  console.log(`${filesIn(record).length} files in ${basename(resolve(record))}, drawn order ${state.order.join(', ')}. RECORD COMPLETE`);
}

const [what, ...rest] = process.argv.slice(2);
if (process.argv[1]?.endsWith('make-record.mjs')) ({ gather: () => gather(...rest), finish: () => finish(...rest) }[what] ?? (() => stop('usage: node make-record.mjs gather <room> <new folder> | finish <folder>')))();
