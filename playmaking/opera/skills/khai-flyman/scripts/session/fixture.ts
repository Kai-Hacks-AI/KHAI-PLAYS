// For the tests only: a small GitHub on this computer, a clone of it, and a house whose authorization has been accepted.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { TestContext } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { realPath, removeTree, runArgv, type RunDetail } from '@kaihacksai/kaal-hosts';

export const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
export const skill = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]$/, '');
export const unit = 'playhouses/andersen';
export const commission = 'playhouses-andersen';
export const folder = `${unit}/commissions/${commission}`;
const flyman = 'playmaking/opera/skills/khai-flyman';

export const page = (title: string, body: string, more = '') => `---\ntitle: "${title}"\nlanguage: da\n${more}owner: playhouses/andersen/playhouse.md\n---\n\n${body}\n`;
export const texts: Record<string, string> = {
  [`${folder}/reading-danish.md`]: page('Instruks', 'Læs teksterne. Skriv, hvad der ikke er dansk.'),
  [`${unit}/playhouse.md`]: page('Et hus', '## Owner\n\nHuset er åbent til søndag.', 'voice: "Huset taler selv."\n'),
  [`${unit}/company/README.md`]: page('Selskabet', '# Selskabet\n\nHer er et selskab.'),
  [`${unit}/company/narrator.md`]: page('Fortæller', '## Has\n\nMan må begynde, før alle har sat sig.'),
};

/** Three sentences that stand in place of the program's own. */
export const opening: [string, string] = [`${folder}/critic-opening.md`, '---\ntitle: The opening text\nlanguage: en\n---\n\nYou are a reader. Answer in a letter.\n'];
export const withOpening = (text: string) => text.replace('instructions: null', `instructions:\n      path: ${opening[0]}\n      sha256: "${sha256(opening[1])}"`);

export type Form = { pin: string; harness: string; message?: [string, string][]; id?: string; supersedes?: string; change?: (text: string) => string };
export function authorization({ pin, harness, message = Object.entries(texts).map(([path, text]) => [path, sha256(text)]), id = 'auth-006', supersedes = 'null', change = text => text }: Form): string {
  return change(`---
title: Authorization of a reading of the Danish
language: en
type: run-authorization
id: ${id}
guid: "daef6fee-68d2-5368-9584-138cbc174589"
commission: ${commission}
unit: ${unit}
supersedes: ${supersedes}
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "${pin}"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "${harness}"
sessions:
  - id: R1
    role: reading
    model: claude-sonnet-5-6
    effort: medium
    program: Claude Code 2.1.351
    tools: []
    minutes: 30
    instructions: null
    layout: texts
    message:
${message.map(([path, sha]) => `      - path: ${path}\n        sha256: "${sha}"`).join('\n')}
reserve:
  reading: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
cost_ceiling: null
---

# Authorization of a reading of the Danish

One reading. Not a content approval.
`);
}

const env = { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key))), GIT_CONFIG_NOSYSTEM: '1' };
export function git(cwd: string, ...args: string[]): string {
  const done = runArgv('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args], { cwd, env });
  const detail = done.detail as RunDetail;
  assert.ok(detail?.started && detail.status === 0, `git ${args.join(' ')}: ${detail?.stderr}`);
  return detail.stdout.toString('utf8').trim();
}

export function stage(t: TestContext) {
  const root = newFolder();
  t.after(() => { removeTree(root); });
  const github = join(root, 'github');
  const clone = join(root, 'clone');
  const runner = join(root, 'runner');
  mkdirSync(github);
  git(github, 'init', '-q', '-b', 'repertoire');
  const put = (files: Record<string, string | null>, words = 'change') => {
    for (const [path, text] of Object.entries(files)) {
      if (text === null) rmSync(join(github, path));
      else { mkdirSync(dirname(join(github, path)), { recursive: true }); writeFileSync(join(github, path), text); }
    }
    git(github, 'add', '-A');
    git(github, 'commit', '-q', '-m', words);
    return git(github, 'rev-parse', 'HEAD');
  };
  const on = (branch: string, ...from: string[]) => git(github, 'checkout', '-q', ...(from.length ? ['-b', branch, ...from] : [branch]));

  // The default branch: who is registered for what. The runner: its own Rehearsal in OPERA.
  put({
    'delivery/commissions/playhouses-andersen.json': JSON.stringify({ rehearsal: 'rehearsal/playhouses/andersen', unit, issue: 500 }),
    'delivery/commissions/old-andersen.json': JSON.stringify({ rehearsal: 'rehearsal/houses/andersen', unit, issue: 400, spent: true }),
    'delivery/commissions/session-runner.json': JSON.stringify({ rehearsal: 'rehearsal/opera/session-runner', unit: flyman, issue: 613 }),
  });
  on('rehearsal/opera/session-runner', 'repertoire');
  const code = { 'package.json': '{"name":"khai-flyman"}\n', 'package-lock.json': '{"packages":{"node_modules/tool":{"version":"1.0.0","integrity":"sha512-right"},"node_modules/typescript":{"version":"5.9.3","integrity":"sha512-dev","dev":true}}}\n', 'scripts/session/run.ts': 'export const run = 1;\n' };
  const harness = put(Object.fromEntries(Object.entries(code).map(([path, text]) => [`${flyman}/${path}`, text])));
  cpSync(join(github, flyman), runner, { recursive: true });
  mkdirSync(join(runner, 'node_modules', 'tool'), { recursive: true });
  writeFileSync(join(runner, 'node_modules', '.package-lock.json'), '{"packages":{"node_modules/tool":{"version":"1.0.0","integrity":"sha512-right"}}}');

  // The house: its texts, then the authorization, by itself.
  on('rehearsal/playhouses/andersen', 'repertoire');
  const pin = put(texts, 'texts');
  const authorize = (form: Partial<Form> = {}) => put({ [`${folder}/authorizations/${form.id ?? 'auth-006'}.md`]: authorization({ pin, harness, ...form }) }, 'authorization');

  // The clone knows GitHub by its real address, and Git leads it to the folder here. It has seen nothing of the Rehearsals yet.
  mkdirSync(clone);
  git(clone, 'init', '-q', '-b', 'repertoire');
  git(clone, 'remote', 'add', 'origin', 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git');
  git(clone, 'config', `url.${pathToFileURL(github).href}.insteadOf`, 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git');
  return { root, github, clone, runner, pin, harness, put, on, authorize };
}

/** On Windows the folder for temporary files lies in the profile, where no room may be. */
const newFolder = () => realPath(mkdtempSync(join(process.platform === 'win32' ? process.env.PUBLIC! : tmpdir(), 'khai-session-')));

export function emptyFolder(t: TestContext): string {
  const path = newFolder();
  t.after(() => { removeTree(path); });
  return path;
}

/** A login in the form of Claude Code that nobody was ever given. */
export function inventedLogin(sign = 'A'): string {
  const signs = (seed: string) => createHash('sha512').update(seed).digest('base64url');
  return JSON.stringify({ claudeAiOauth: { accessToken: `sk-ant-oat01-${signs(`a${sign}`)}`, refreshToken: `sk-ant-ort01-${signs(`r${sign}`)}`, expiresAt: 4_102_444_800_000, scopes: ['user:inference'], subscriptionType: 'max' } });
}
