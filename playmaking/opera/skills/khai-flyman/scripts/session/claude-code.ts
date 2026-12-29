// The answers of Claude Code to the runner's questions. Tried with 2.1.351 and 2.1.358 against a stand-in.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { runArgv, type RunDetail } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { Stop } from './authorization.ts';
import { installed } from './machine.ts';
import type { End } from './record.ts';
import { fewVariables } from './run.ts';
import { messages } from './stand-in.ts';

const PACKAGE = '@anthropic-ai/claude-code';
/** npm puts a small stand-in file there first, and its installer replaces it. */
const PLACEHOLDER = 102_400;
/** What Claude Code adds to every message by itself: the date, the folder, the name of the model. Anything else is more than we gave. */
const ALWAYS_ADDED = ['date', 'environment', 'model', 'session_context', 'prompt_snapshot'];

/** The only Skills it may have. They stay when its own are switched off. Without the tool for Skills not even their names reach the model. */
const SKILLS_THAT_STAY = ['doctor', 'plugin-authoring'];

const managedPlaces = () => process.platform === 'win32' ? ['C:\\Program Files\\ClaudeCode', 'C:\\ProgramData\\ClaudeCode'] : process.platform === 'darwin' ? ['/Library/Application Support/ClaudeCode'] : ['/etc/claude-code'];

const invented = (seed: string) => createHash('sha512').update(seed).digest('base64url');
type Item = Record<string, any>;
const lines = (text: string): Item[] => text.split('\n').filter(line => line.trim()).map(line => { try { return JSON.parse(line); } catch { return { type: 'no JSON' }; } });
const different = (values: unknown[]) => [...new Set(values.filter(value => typeof value === 'string' && value))].join(' + ') || 'unknown';

export function claudeCode({ managed = managedPlaces() }: { managed?: string[] } = {}): Adapter {
  const own = (room: { home: string; config: string; temp: string }) => ({
    HOME: room.home, USERPROFILE: room.home, CLAUDE_CONFIG_DIR: room.config, TEMP: room.temp, TMP: room.temp, TMPDIR: room.temp,
    // The version of the authorization stays the version.
    DISABLE_AUTOUPDATER: '1',
  });
  return {
    name: 'Claude Code',
    installed: ({ programs }) => installed(programs, PACKAGE).map(({ version }) => version),

    find({ programs }, version) {
      const all = installed(programs, PACKAGE);
      const one = all.find(found => found.version === version);
      if (!one) throw new Stop(`Claude Code ${version} is needed. In ${programs} there is ${all.map(found => found.version).join(', ') || 'none'}`);
      const file = join(one.folder, 'bin', 'claude.exe');
      if (!existsSync(file) || statSync(file).size <= PLACEHOLDER) throw new Stop(`${file} is only a placeholder. Its installer didn't run. references/reading-sessions.md says how to allow it`);
      const said = (runArgv(file, ['--version'], { cwd: one.folder, env: fewVariables(process.env) }).detail as RunDetail | undefined)?.stdout?.toString('utf8').trim() ?? '';
      if (!said.startsWith(`${version} `)) throw new Stop(`${file} calls itself ${JSON.stringify(said.slice(0, 60))} and not ${version}`);
      const settings = managed.filter(place => existsSync(place));
      if (process.platform === 'win32') {
        for (const key of ['HKLM\\SOFTWARE\\Policies\\ClaudeCode', 'HKCU\\SOFTWARE\\Policies\\ClaudeCode']) if ((runArgv('reg.exe', ['query', key]).detail as RunDetail | undefined)?.status === 0) settings.push(key);
      }
      if (settings.length) throw new Stop(`the administrator of this computer has given Claude Code settings of its own: ${settings.join(', ')}. They would reach into the room`);
      return { file, first: [], version };
    },

    shutIn: own,

    words: ({ model, effort, instructions }, room) => ['-p', '--model', model, '--effort', effort, '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--setting-sources', 'project', '--settings', JSON.stringify({ disableBundledSkills: true }), ...(instructions ? ['--system-prompt-file', room.opening] : [])],

    login: {
      file: '.credentials.json',
      words: ['auth', 'login', '--claudeai'],
      refused: ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY', 'CLAUDE_CODE_USE_ANTHROPIC_AWS'],
      secrets(text) {
        let login: Item | null = null;
        try { login = JSON.parse(text); } catch { /* Told below. */ }
        if (/sk-ant-api|api_?key/i.test(text)) throw new Stop('this login holds a key that is billed by use. Run: khai login, and choose the subscription');
        const { accessToken, refreshToken, scopes } = login?.claudeAiOauth ?? {};
        if (![accessToken, refreshToken].every(one => typeof one === 'string' && one.length >= 40)) throw new Stop("the login of Claude Code can't be read. Run: khai login");
        if (!Array.isArray(scopes) || !scopes.includes('user:inference')) throw new Stop('this is no login of a subscription. Run: khai login');
        return [accessToken, refreshToken];
      },
    },

    refuses(message) {
      if (message.includes('@')) return 'an @ stands in the message. Claude Code would take what follows for a file and read it, even without a tool';
      if (message.startsWith('/')) return 'the message begins with /. Claude Code would take it for a command';
      if (/ultrathink/i.test(message)) return 'the word "ultrathink" stands in the message. Claude Code would add an instruction of its own';
      return null;
    },

    read(output, room, message, opening) {
      const said = lines(output);
      const init = said.find(item => item.type === 'system' && item.subtype === 'init');
      const answers = said.filter(item => item.type === 'assistant');
      const results = said.filter(item => item.type === 'result');
      const blocks = answers.flatMap(item => Array.isArray(item.message?.content) ? item.message.content as Item[] : []);
      const answer = blocks.filter(block => block.type === 'text').map(block => block.text).join('');
      const remarks = [
        ...(said.some(item => item.rate_limit_info?.isUsingOverage === true) ? ['the subscription was at its limit, and extra usage was billed'] : []),
      ];

      // Its own record of the session tells the effort, and what reached the model beside our message.
      const projects = join(room.config, 'projects');
      const files = existsSync(projects) ? readdirSync(projects, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.jsonl')) : [];
      const kept = files.flatMap(name => lines(readFileSync(join(projects, name), 'utf8')));
      const requests = kept.filter(item => item.type === 'api-request');
      const heard = kept.filter(item => item.type === 'user').map(item => typeof item.message?.content === 'string' ? item.message.content : (item.message?.content ?? []).map((block: Item) => block.text ?? '\0').join(''));
      const before = kept.filter(item => item.attachment?.type === 'prompt_snapshot').map(item => JSON.stringify(item.attachment.systemPrompt));
      const added = kept.filter(item => item.type === 'attachment').map(item => item.attachment?.type);

      const ran = init ? {
        program: 'Claude Code',
        version: different([init.claude_code_version, ...requests.map(item => item.version)]),
        model: different([init.model, ...answers.map(item => item.message?.model), ...requests.map(item => item.params?.model), ...results.flatMap(item => Object.keys(item.modelUsage ?? {}))]),
        effort: different(requests.map(item => item.params?.output_config?.effort ?? 'none')),
        tools: Array.isArray(init.tools) ? init.tools.map(String) : ['unknown'],
        otherSkills: Array.isArray(init.skills) && init.skills.every((one: unknown) => typeof one === 'string') ? init.skills.filter((one: string) => !SKILLS_THAT_STAY.includes(one)) : ['unknown'],
        connectors: Array.isArray(init.mcp_servers) ? init.mcp_servers.map((one: Item) => String(one?.name)) : ['unknown'],
      } : null;

      const [result] = results;
      const end = ((): End => {
        if (blocks.some(block => /tool/.test(block.type))) return 'tool used';
        if (!init || said.some(item => item.type === 'no JSON') || results.length !== 1 || result.is_error || result.subtype !== 'success') return 'error';
        if (init.apiKeySource !== 'none') return 'another program';
        if (heard.length !== 1 || heard[0] !== message || added.some(type => !ALWAYS_ADDED.includes(type))) return 'another message';
        if (opening !== null && (!before.length || before.some(one => one !== JSON.stringify([opening])))) return 'another message';
        if (result.stop_reason === 'max_tokens' || result.stop_reason === 'model_context_window_exceeded' || result.num_turns !== 1) return 'cut off';
        if (result.stop_reason !== 'end_turn') return 'error';
        return answer.trim() ? 'answered' : 'empty answer';
      })();
      return { answer, ran, end, remarks };
    },

    keepIn: store => ({ CLAUDE_CONFIG_DIR: store }),

    trial: {
      model: 'claude-sonnet-5-6',
      login: JSON.stringify({ claudeAiOauth: { accessToken: `sk-ant-oat01-${invented('one')}`, refreshToken: `sk-ant-ort01-${invented('two')}`, expiresAt: 4_102_444_800_000, scopes: ['user:inference'], subscriptionType: 'max' } }),
      speech: messages,
      // Not even the reports that the program sends to its maker leave this computer.
      variables: url => ({ ANTHROPIC_BASE_URL: url, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' }),
    },
  };
}
