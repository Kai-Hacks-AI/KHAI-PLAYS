// Starts one program with a short list of variables, watches the time, and ends it with everything that it started.
// KAAL's runArgv waits without a limit, so this part is ours until KAAL has it.
import { spawn, type ChildProcess } from 'node:child_process';
import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { StringDecoder } from 'node:string_decoder';
import { runArgv } from '@kaihacksai/kaal-hosts';
import { Stop } from './authorization.ts';
import type { Environment, Program } from './machine.ts';

/** What a program may know of this computer. Proxies, certificates, keys and everything else stay outside. */
const FEW = ['PATH', 'PATHEXT', 'SYSTEMROOT', 'SYSTEMDRIVE', 'WINDIR', 'COMSPEC', 'LANG'];
export const fewVariables = (environment: Environment): Record<string, string> =>
  Object.fromEntries(Object.entries(environment).filter((one): one is [string, string] => Boolean(one[1]) && FEW.includes(one[0].toUpperCase())));

/** On Linux the program leads a group of its own. On Windows the system knows whose child each program is, as long as the first one lives. */
function endAll(child: ChildProcess): void {
  if (process.platform === 'win32') runArgv(join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe'), ['/PID', String(child.pid), '/T', '/F']);
  else try { process.kill(-child.pid!, 'SIGKILL'); } catch { /* It is gone already. */ }
}

/** Whether a program still runs. One that has ended and that nobody has asked about yet doesn't count. */
export function alive(pid: number): boolean {
  try { process.kill(pid, 0); } catch { return false; }
  if (process.platform !== 'linux') return true;
  try { return !/^\d+ \(.*\) Z/s.test(readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch { return false; }
}

export type Run = { began: Date | null; milliseconds: number; exitCode: number | null; end: 'ended' | 'time limit' | 'stopped' | 'interrupted' | 'not started' };
type Asked = {
  program: Program; words: string[]; cwd: string; env: Record<string, string>; input: string; milliseconds: number;
  /** Two new files, for what it says and what it complains about. They are never written over. */
  said: string; errors: string; stop?: AbortSignal;
  /** Hears each whole line as it is said. False interrupts the program at once, so nobody waits an hour for something that doesn't count. */
  watch?(line: string): boolean | Promise<boolean>;
};

export async function run({ program, words, cwd, env, input, milliseconds, said, errors, stop, watch }: Asked): Promise<Run> {
  if (stop?.aborted) return { began: null, milliseconds: 0, exitCode: null, end: 'stopped' };
  const files = [openSync(said, 'wx', 0o600), openSync(errors, 'wx', 0o600)];
  const began = new Date();
  const clock = performance.now();
  const since = () => Math.round(performance.now() - clock);
  const soon = (time: number) => new Promise<void>(done => { setTimeout(done, time).unref(); });
  try {
    const child = spawn(program.file, [...program.first, ...words], { cwd, env, detached: process.platform !== 'win32', windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    if (!await new Promise<boolean>(done => { child.once('spawn', () => done(true)); child.once('error', () => done(false)); })) return { began: null, milliseconds: 0, exitCode: null, end: 'not started' };
    child.on('error', () => { /* A signal that came too late. */ });
    let open = true;
    const interrupt = new AbortController();
    const decoder = new StringDecoder('utf8');
    let rest = '';
    let heard = Promise.resolve();
    const hear = (data: Buffer) => {
      const lines = (rest + decoder.write(data)).split('\n');
      rest = lines.pop()!;
      for (const line of lines) heard = heard.then(async () => { if (!interrupt.signal.aborted && !await watch!(line)) interrupt.abort(); }).catch(() => { interrupt.abort(); });
    };
    child.stdout.on('data', (data: Buffer) => { if (!open) return; writeSync(files[0], data); if (watch) hear(data); });
    child.stderr.on('data', (data: Buffer) => { if (open) writeSync(files[1], data); });
    const exited = new Promise<void>(done => { child.once('exit', () => done()); });
    const closed = new Promise<void>(done => { child.once('close', () => done()); });
    child.stdin.on('error', () => { /* It ended without reading all of it. */ });
    child.stdin.end(input);

    const end = await new Promise<Run['end']>(done => {
      const limit = setTimeout(() => done('time limit'), milliseconds);
      stop?.addEventListener('abort', () => done('stopped'), { once: true });
      interrupt.signal.addEventListener('abort', () => done('interrupted'), { once: true });
      void exited.then(() => { clearTimeout(limit); done('ended'); });
    });
    const took = since();
    if (end !== 'ended') {
      endAll(child);
      if (!await Promise.race([exited.then(() => true), soon(10_000).then(() => false)])) throw new Stop(`the program can't be ended. End it yourself: process ${child.pid}`);
    }
    // What is said arrives a moment after the end. Something that it left behind may hold the line open.
    await Promise.race([closed, soon(1000)]);
    if (process.platform !== 'win32') endAll(child);
    open = false;
    child.stdout.destroy();
    child.stderr.destroy();
    return { began, milliseconds: took, exitCode: child.exitCode, end };
  } finally {
    files.forEach(file => { closeSync(file); });
  }
}
