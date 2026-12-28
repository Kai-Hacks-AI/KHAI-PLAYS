// Writes the record of one finished writing session as a text that people can read. It opens the room and changes nothing in it.
//   node session-record.ts <room> <auth-00n> [<accepted file>=<its file in the room>]... > auth-00n-record.md
// Kept: when, how long, which program, model and tools, the hashes of everything that went in and came out, and how it ended.
// Left out: the login, the names of folders on the machine, the number of the session, and every word that was said in it.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const stop = (message: string): never => { console.error(`STOP: ${message}`); process.exit(1); };
const [room, auth, ...accepted] = process.argv.slice(2);
if (!room || !/^auth-\d{3}$/.test(auth ?? '')) stop('usage: node session-record.ts <room> <auth-00n> [<accepted file>=<file in the room>]...');
const read = (name: string) => readFileSync(join(room, name), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
const sha = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const list = (name: string) => new Map(read(name).split('\n').filter(Boolean).map(line => {
  const [, hash, path] = /^([0-9a-f]{64}) {2}(\S.*)$/.exec(line) ?? stop(`${name}: this line has no hash: ${line}`);
  return [path, hash] as [string, string];
}));

const turns = readdirSync(room).map(name => Number(/^turn-(\d+)-meta\.json$/.exec(name)?.[1])).filter(Boolean).sort((a, b) => a - b);
if (!turns.length || turns.some((turn, place) => turn !== place + 1)) stop('the room holds no finished message, or one is missing');
if (existsSync(join(room, `turn-${turns.length + 1}-session.jsonl`))) stop(`message ${turns.length + 1} was started and has no result`);
const metas = turns.map(turn => JSON.parse(read(`turn-${turn}-meta.json`)));
const inputs = list('turn-1-inputs.sha256');
const outputs = list(`turn-${turns.length}-outputs.sha256`);
const { authorization_commit: commit, definition_commit: pin } = JSON.parse(read('room.json'));

// Nothing on this list may ever stand in a record.
const cell = (value: unknown) => {
  const text = String(value);
  if (/sk-ant-|[A-Za-z]:\\|\/Users\/|\/home\/|\\Users\\/.test(text)) stop('a login or a folder of this machine would stand in the record');
  return text.replaceAll('|', '\\|');
};
const row = (...cells: unknown[]) => `| ${cells.map(cell).join(' | ')} |`;
const table = (heads: string[], rows: string[]) => [row(...heads), `|${heads.map(() => '---').join('|')}|`, ...rows].join('\n');
const code = (value: string) => `\`${value}\``;
const [first] = metas;
const changed = [...inputs].filter(([path, hash]) => outputs.get(path) !== hash).map(([path]) => path);
const made = [...outputs].filter(([path]) => !inputs.has(path));
const good = metas.every(meta => meta.result === 'success' && !meta.is_error && !meta.time_limit_reached && !meta.exit_code);

const kept = accepted.map(pair => {
  const [file, inRoom] = pair.split('=');
  if (!inRoom || !outputs.has(inRoom)) stop(`${pair}: the room has no such file`);
  if (sha(file) !== outputs.get(inRoom)) stop(`${file} isn't the file from the room, byte for byte`);
  return inRoom;
});
process.stdout.write(`---
title: "Record of the session under ${auth}"
language: en
---

# Record of the session under ${auth}

${good ? 'The session ended without an error.' : '**The session did not end well.** See the messages below.'} ${changed.length ? `**The author changed ${changed.length} of the files it was given:** ${changed.map(code).join(', ')}.` : 'Every file that the author was given is unchanged.'}${kept.length ? ` What was taken from it is the author's file, byte for byte: ${kept.map(code).join(', ')}.` : ''}

${table(['', ''], [
  row('Authorization, cast in', code(commit)), row('Briefs as of', code(pin)), row('Model', code(first.model)), row('Program', `Claude Code ${first.claude_code_version}`),
  row('Tools', String(first.tools).replaceAll(',', ', ')), row('Skills', (first.skills ?? []).join(', ') || 'none'), row('Connectors', first.mcp_servers),
])}

## Messages

${table(['', 'Began (UTC)', 'Seconds', 'Result', 'SHA-256 of the message'], metas.map(meta => row(meta.turn, String(meta.started_at).slice(0, 19).replace('T', ' '), Math.round(meta.elapsed_ms / 1000), meta.time_limit_reached ? 'stopped by the time limit' : meta.result, code(meta.message_sha256))))}

## What the author made

${table(['File', 'SHA-256'], made.map(([path, hash]) => row(code(path), code(hash))))}

## What the author was given

${table(['File', 'SHA-256'], [...inputs].map(([path, hash]) => row(code(path), code(hash))))}

## What stays on the machine

The words of the session itself. They stay outside the repository and may be deleted. While they exist, they can be recognized by this:

${table(['Message', 'SHA-256 of what was said'], turns.map(turn => row(turn, code(sha(join(room, `turn-${turn}-session.jsonl`))))))}
`);
