// The answers of Claude Code to the runner's questions. Tried with 2.1.351 and 2.1.358 against a stand-in.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { runArgv, type RunDetail } from '@kaihacksai/kaal-hosts';
import type { Adapter, Talking } from './adapter.ts';
import { Stop, WRITING_TOOLS } from './authorization.ts';
import { installed } from './machine.ts';
import type { End, Ran } from './record.ts';
import type { Room } from './room.ts';
import { fewVariables } from './run.ts';
import { sentBy } from './sent.ts';
import { messages } from './stand-in.ts';

const PACKAGE = '@anthropic-ai/claude-code';
/** npm puts a small stand-in file there first, and its installer replaces it. */
const PLACEHOLDER = 102_400;

/** The only Skills it may have. They stay when its own are switched off. Without the tool for Skills not even their names reach the model. */
const SKILLS_THAT_STAY = ['doctor', 'plugin-authoring'];

const managedPlaces = () => process.platform === 'win32' ? ['C:\\Program Files\\ClaudeCode', 'C:\\ProgramData\\ClaudeCode'] : process.platform === 'darwin' ? ['/Library/Application Support/ClaudeCode'] : ['/etc/claude-code'];

const invented = (seed: string) => createHash('sha512').update(seed).digest('base64url');
type Item = Record<string, any>;
const lines = (text: string): Item[] => text.split('\n').filter(line => line.trim()).map(line => { try { return JSON.parse(line); } catch { return { type: 'no JSON' }; } });
/** Its own records of a session. It may still be writing the last line. */
const recordsIn = (room: Room): Item[] => {
  const projects = join(room.config, 'projects');
  if (!existsSync(projects)) return [];
  return readdirSync(projects, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.jsonl')).flatMap(name => lines(readFileSync(join(projects, name), 'utf8')));
};
/** Extra words cost extra money, and the subscription may allow it. */
const remarksOn = (said: Item[]) => said.some(item => item.rate_limit_info?.isUsingOverage === true) ? ['the subscription was at its limit, and extra usage was billed'] : [];
const isGreeting = (item: Item) => item.type === 'system' && item.subtype === 'init';

function ranBy(init: Item, answers: Item[], results: Item[], requests: Item[], skills: (all: string[]) => string[], own: string | null = null): Ran {
  const connectors = Array.isArray(init.mcp_servers) ? init.mcp_servers.map((one: Item) => one?.name === own && one?.status !== 'connected' ? `no ${own}` : String(one?.name)) : ['unknown'];
  return {
    program: 'Claude Code',
    version: different([init.claude_code_version, ...requests.map(item => item.version)]),
    model: different([init.model, ...answers.map(item => item.message?.model), ...requests.map(item => item.params?.model), ...results.flatMap(item => Object.keys(item.modelUsage ?? {}))]),
    effort: different(requests.map(item => item.params?.output_config?.effort ?? 'none')),
    tools: Array.isArray(init.tools) ? init.tools.map(String) : ['unknown'],
    otherSkills: Array.isArray(init.skills) && init.skills.every((one: unknown) => typeof one === 'string') ? skills(init.skills) : ['unknown'],
    // The runner's own door is none. If it isn't there, that is a difference.
    connectors: own === null ? connectors : connectors.includes(own) ? connectors.filter(one => one !== own) : [...connectors, `no ${own}`],
  };
}
/** Without the tool for Skills the two that stay can't be used. An author is offered our one Skill and has no other. */
const beside = (skill: string | null) => (all: string[]) => skill === null ? all.filter(one => !SKILLS_THAT_STAY.includes(one)) : all.includes(skill) ? all.filter(one => one !== skill) : [...all, `no ${skill}`];

/** The two Skills that stay beside the others can be switched off one by one, and so can one that comes with a login. */
const FOR_WRITING = { disableBundledSkills: true, skillOverrides: Object.fromEntries([...SKILLS_THAT_STAY, 'eval-builder'].map(name => [name, 'off'])) };

/** More than one message in the same conversation. How the program is started differs from one kind of session to the next, and how it is heard doesn't. */
const talking = (tools: string[], start: Talking['words'], { door = null, variables = {} }: { door?: string | null; variables?: Record<string, string> } = {}): Talking => ({
  tools,
  words: (session, conversation, room) => [...start(session, conversation, room), ...(conversation ? ['--resume', conversation] : [])],
  variables: { CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', ...variables },
  greets(line, skill) {
    const [item] = lines(line);
    return item && isGreeting(item) ? ranBy(item, [], [], [], beside(skill), door) : null;
  },
  speaks: line => lines(line)[0]?.type === 'assistant',
  records: room => recordsIn(room).filter(item => item.type !== 'no JSON'),
  read(output, room, skill) {
    const said = lines(output);
    const init = said.find(isGreeting);
    const answers = said.filter(item => item.type === 'assistant');
    const results = said.filter(item => item.type === 'result');
    const [result] = results;
    const ran = init ? ranBy(init, answers, results, recordsIn(room).filter(item => item.type === 'api-request'), beside(skill), door) : null;
    const used = answers.some(({ message }) => Array.isArray(message?.content) && message.content.some((block: Item) => /tool/.test(block.type)));
    const good = init !== undefined && init.apiKeySource === 'none' && !said.some(item => item.type === 'no JSON') && results.length === 1 && !result.is_error && result.subtype === 'success' && result.stop_reason === 'end_turn' && (tools.length > 0 || !used && result.num_turns === 1);
    return { answer: typeof result?.result === 'string' ? result.result : '', ran, conversation: typeof init?.session_id === 'string' ? init.session_id : null, good, remarks: remarksOn(said) };
  },
});

const different = (values: unknown[]) => [...new Set(values.filter(value => typeof value === 'string' && value))].join(' + ') || 'unknown';

const alone = (tools: string, { model, effort, instructions }: Parameters<Adapter['words']>[0], room: Room) => ['-p', '--model', model, '--effort', effort, '--output-format', 'stream-json', '--verbose', '--tools', tools, '--strict-mcp-config', '--setting-sources', 'project', '--settings', JSON.stringify({ disableBundledSkills: true }), ...(instructions ? ['--system-prompt-file', room.opening] : [])];
const withoutTools: Adapter['words'] = (session, room) => alone('', session, room);

/** Its own search, and the runner's tool in place of its own one, which would let another model read the page and hand on a summary. */
const [SEARCH, DOOR] = ['WebSearch', 'web'];
const OPEN = `mcp__${DOOR}__open`;

export function claudeCode({ managed = managedPlaces() }: { managed?: string[] } = {}): Adapter {
  const own = (room: { home: string; config: string; temp: string }) => ({
    HOME: room.home, USERPROFILE: room.home, CLAUDE_CONFIG_DIR: room.config, TEMP: room.temp, TMP: room.temp, TMPDIR: room.temp,
    // The version of the authorization stays the version.
    DISABLE_AUTOUPDATER: '1',
    // Without this it asks its maker about the account and gets switches that change its own words. No report leaves this computer either.
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
  });
  return {
    name: 'Claude Code',
    showsRequest: true,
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

    words: withoutTools,

    login: {
      file: '.credentials.json',
      words: ['auth', 'login', '--claudeai'],
      refused: ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY', 'CLAUDE_CODE_USE_ANTHROPIC_AWS'],
      secrets(text) {
        let login: Item | null = null;
        try { login = JSON.parse(text); } catch { /* Told below. */ }
        if (/sk-ant-api|api_?key/i.test(text)) throw new Stop('this login holds a key that is billed by use. Run: khai-plays login, and choose the subscription');
        const { accessToken, refreshToken, scopes } = login?.claudeAiOauth ?? {};
        if (![accessToken, refreshToken].every(one => typeof one === 'string' && one.length >= 40)) throw new Stop("the login of Claude Code can't be read. Run: khai-plays login");
        if (!Array.isArray(scopes) || !scopes.includes('user:inference')) throw new Stop('this is no login of a subscription. Run: khai-plays login');
        return [accessToken, refreshToken];
      },
      runsOut(text) {
        const { expiresAt } = JSON.parse(text).claudeAiOauth;
        return typeof expiresAt === 'number' ? expiresAt : null;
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
      const init = said.find(isGreeting);
      const answers = said.filter(item => item.type === 'assistant');
      const results = said.filter(item => item.type === 'result');
      const blocks = answers.flatMap(item => Array.isArray(item.message?.content) ? item.message.content as Item[] : []);
      const answer = blocks.filter(block => block.type === 'text').map(block => block.text).join('');
      const remarks = remarksOn(said);

      // Its own record of the session tells the effort, and what it sent. The note of our message alone would stay the same if more had gone with it.
      const kept = recordsIn(room);
      const requests = kept.filter(item => item.type === 'api-request');
      const sent = sentBy(kept, message, room.folder);
      const ran = init ? ranBy(init, answers, results, requests, beside(null)) : null;

      const [result] = results;
      const end = ((): End => {
        if (blocks.some(block => /tool/.test(block.type))) return 'tool used';
        if (!init || said.some(item => item.type === 'no JSON') || results.length !== 1 || result.is_error || result.subtype !== 'success') return 'error';
        if (init.apiKeySource !== 'none') return 'another program';
        if (!sent?.ours) return 'another message';
        // One line about itself stands before every opening text.
        if (opening !== null && (sent.before.length !== 2 || sent.before[1] !== opening)) return 'another message';
        if (result.stop_reason === 'max_tokens' || result.stop_reason === 'model_context_window_exceeded' || result.num_turns !== 1) return 'cut off';
        if (result.stop_reason !== 'end_turn') return 'error';
        return answer.trim() ? 'answered' : 'empty answer';
      })();
      return { answer, ran, end, remarks, sent };
    },

    writing: talking(WRITING_TOOLS, ({ model, effort }) => [
      '-p', '--model', model, '--effort', effort, '--output-format', 'stream-json', '--verbose', '--tools', WRITING_TOOLS.join(','), '--disallowedTools', 'Bash,WebFetch,WebSearch,Agent,Task',
      '--strict-mcp-config', '--setting-sources', 'project', '--settings', JSON.stringify(FOR_WRITING), '--permission-mode', 'acceptEdits',
    ]),

    playing: talking([], (session, _, room) => withoutTools({ instructions: null, ...session }, room)),

    // Before each search the program asks the runner whether it may, because the search isn't on the list of what is allowed.
    researching: talking([SEARCH, OPEN], ({ web, ...session }, _, room) => [
      ...alone(SEARCH, { instructions: null, ...session }, room), '--disallowedTools', 'Bash,WebFetch,Agent,Task',
      '--mcp-config', JSON.stringify({ mcpServers: { [DOOR]: { type: 'http', url: web } } }), '--allowedTools', OPEN, '--permission-prompt-tool', `mcp__${DOOR}__may`,
    ], { door: DOOR, variables: { ENABLE_TOOL_SEARCH: 'false' } }),

    keepIn: store => ({ CLAUDE_CONFIG_DIR: store }),

    trial: {
      model: 'claude-sonnet-5-6',
      login: JSON.stringify({ claudeAiOauth: { accessToken: `sk-ant-oat01-${invented('one')}`, refreshToken: `sk-ant-ort01-${invented('two')}`, expiresAt: 4_102_444_800_000, scopes: ['user:inference'], subscriptionType: 'max' } }),
      speech: messages,
      variables: url => ({ ANTHROPIC_BASE_URL: url }),
    },
  };
}
