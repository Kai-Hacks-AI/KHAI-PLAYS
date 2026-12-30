// The answers of Codex to the runner's questions. Tried with 0.179.0 against a stand-in.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { runArgv, type RunDetail } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { Stop } from './authorization.ts';
import { installed } from './machine.ts';
import type { End } from './record.ts';
import { fewVariables } from './run.ts';
import { responses } from './stand-in.ts';

const PACKAGE = '@openai/codex';
/** Its shell and what runs scripts, the apps and plugins of the account, and everything that could ask another model or open something. */
const OFF = ['shell_tool', 'unified_exec', 'code_mode_host', 'apps', 'plugins', 'remote_plugin', 'hooks', 'multi_agent', 'multi_agent_v2', 'goals', 'image_generation', 'view_image', 'sleep_tool'];
/** They are offered whatever is switched off. The first two do nothing without the host for scripts, the others only write to the person. Used at all, and the reading doesn't count. */
const HELPERS = ['functions.exec', 'functions.request_user_input_async', 'functions.send_message_to_user_async', 'functions.wait'];
/** What it says by itself: who it is, what it may do, the helpers, the date and the folder. Anything else is more than we gave. */
const ALWAYS_SAID = ['model.base_instructions', 'permissions.instructions', 'tools.deferred_namespaces', 'environments.environment_context'];

const managedPlaces = () => process.platform === 'win32' ? ['C:\\ProgramData\\OpenAI\\Codex'] : ['/etc/codex'];
export function codexPackage(platform: string, arch: string): { name: string; triple: string } | null {
  const machine = { x64: 'x86_64', arm64: 'aarch64' }[arch];
  const system = { win32: 'pc-windows-msvc', linux: 'unknown-linux-musl', darwin: 'apple-darwin' }[platform];
  return machine && system ? { name: `codex-${platform}-${arch}`, triple: `${machine}-${system}` } : null;
}

type Item = Record<string, any>;
const lines = (text: string): Item[] => text.split('\n').filter(line => line.trim()).map(line => { try { return JSON.parse(line); } catch { return { type: 'no JSON' }; } });
const different = (values: unknown[]) => [...new Set(values.filter(value => typeof value === 'string' && value))].join(' + ') || 'unknown';
const invented = (seed: string) => createHash('sha512').update(seed).digest('base64url');

function inventedLogin(): string {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const token = (seed: string) => `${part({ alg: 'RS256', typ: 'JWT' })}.${part({ 'https://api.openai.com/auth': { chatgpt_account_id: 'invented', chatgpt_plan_type: 'plus' }, seed, exp: 4_102_444_800 })}.${invented(seed)}`;
  return JSON.stringify({ auth_mode: 'chatgpt', OPENAI_API_KEY: null, tokens: { id_token: token('one'), access_token: token('two'), refresh_token: `rt_${invented('three')}`, account_id: 'invented' }, last_refresh: new Date().toISOString() });
}

export function codex({ managed = managedPlaces() }: { managed?: string[] } = {}): Adapter {
  return {
    name: 'Codex',
    installed: ({ programs }) => installed(programs, PACKAGE).map(({ version }) => version),

    find({ programs }, version) {
      const all = installed(programs, PACKAGE);
      const one = all.find(found => found.version === version);
      if (!one) throw new Stop(`Codex ${version} is needed. In ${programs} there is ${all.map(found => found.version).join(', ') || 'none'}`);
      const here = codexPackage(process.platform, process.arch);
      const places = here ? [dirname(one.folder), join(one.folder, 'node_modules', '@openai')].map(folder => join(folder, here.name, 'vendor', here.triple, 'bin', process.platform === 'win32' ? 'codex.exe' : 'codex')) : [];
      const file = places.find(place => existsSync(place));
      if (!file) throw new Stop(`the program itself is missing beside ${one.folder}. Install Codex ${version} again`);
      const said = (runArgv(file, ['--version'], { cwd: one.folder, env: fewVariables(process.env) }).detail as RunDetail | undefined)?.stdout?.toString('utf8').trim() ?? '';
      if (said !== `codex-cli ${version}`) throw new Stop(`${file} calls itself ${JSON.stringify(said.slice(0, 60))} and not ${version}`);
      const settings = managed.filter(place => existsSync(place));
      if (settings.length) throw new Stop(`the administrator of this computer has given Codex settings of its own: ${settings.join(', ')}. They would reach into the room`);
      return { file, first: [], version };
    },

    shutIn(room) {
      const { root } = parse(room.home);
      const drive = root.replace(/[\\/]$/, '');
      return {
        HOME: room.home, USERPROFILE: room.home, HOMEDRIVE: drive, HOMEPATH: room.home.slice(drive.length), APPDATA: room.home, LOCALAPPDATA: room.home,
        CODEX_HOME: room.config, TEMP: room.temp, TMP: room.temp, TMPDIR: room.temp, NO_COLOR: '1',
      };
    },

    words: ({ model, effort, instructions }, room) => [
      'exec', '--json', '--skip-git-repo-check', '--ignore-user-config', '--ignore-rules', '--strict-config', '--no-subagents', '-s', 'read-only', '-m', model,
      ...OFF.flatMap(one => ['--disable', one]),
      ...[
        `model_reasoning_effort=${JSON.stringify(effort)}`, 'web_search="disabled"', 'approval_policy="never"', 'skills.include_instructions=false', 'skills.bundled.enabled=false', 'cli_auth_credentials_store="file"',
        ...(instructions ? [`model_instructions_file=${JSON.stringify(room.opening)}`] : []),
      ].flatMap(one => ['-c', one]),
      '-',
    ],

    login: {
      file: 'auth.json',
      words: ['login', '-c', 'cli_auth_credentials_store="file"'],
      refused: ['OPENAI_API_KEY', 'CODEX_API_KEY', 'CODEX_ACCESS_TOKEN', 'OPENAI_BASE_URL'],
      secrets(text) {
        let login: Item | null = null;
        try { login = JSON.parse(text); } catch { /* Told below. */ }
        if (login?.OPENAI_API_KEY) throw new Stop('this login holds a key that is billed by use. Run: khai-plays login, and choose the subscription');
        const { id_token, access_token, refresh_token } = login?.tokens ?? {};
        if (![id_token, access_token, refresh_token].every(one => typeof one === 'string' && one.length >= 40)) throw new Stop("the login of Codex can't be read. Run: khai-plays login");
        if (login?.auth_mode !== 'chatgpt') throw new Stop('this is no login of a subscription. Run: khai-plays login');
        // The first part of a token names only its form.
        return [access_token, id_token].map(one => one.split('.').slice(1).join('.') || one).concat(refresh_token);
      },
    },

    refuses: message => /\$[a-z]/i.test(message) ? 'a $ stands before a word in the message. Codex would take it for the name of a Skill' : null,

    read(output, room, message, opening) {
      const said = lines(output);
      const items = said.flatMap(line => line.item ? [line.item as Item] : []);
      const answer = said.filter(line => line.type === 'item.completed' && line.item?.type === 'agent_message').map(line => line.item.text).join('\n\n');
      const rerouted = items.map(item => /^model rerouted: .* -> (\S+)/.exec(item.message ?? '')?.[1]);

      // Its own record of the session tells everything else. A second agent would have a record of its own.
      const sessions = join(room.config, 'sessions');
      const files = existsSync(sessions) ? readdirSync(sessions, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.jsonl')) : [];
      const kept = files.flatMap(name => lines(readFileSync(join(sessions, name), 'utf8')));
      const of = (type: string) => kept.filter(line => line.type === type).map(line => line.payload as Item);
      const own = of('response_item');
      const turns = of('turn_context');
      const states = of('world_state').map(one => one.state as Item);

      const parts = own.filter(item => item.type === 'message' && item.role !== 'assistant').flatMap(({ content, internal_chat_message_metadata_passthrough: about }) => {
        const kinds: string[] = about?.content_item_kinds ?? [];
        // A part without a kind, or a kind without a part, is something that we don't know.
        return kinds.length === content.length ? content.map((one: Item, at: number) => ({ kind: kinds[at], text: one.text })) : [{ kind: 'unknown', text: '' }];
      });
      const textsOf = (kind: string) => parts.filter(part => part.kind === kind).map(part => part.text);

      const offered = own.filter(item => item.type === 'additional_tools').flatMap(item => (item.tools as Item[]).flatMap(tool => tool.type === 'namespace' ? tool.tools.map((one: Item) => `${tool.name}.${one.name}`) : [String(tool.name ?? tool.type)])) as string[];
      const skillsOf = (state: Item) => [...String(state.host_skills?.body ?? '').matchAll(/^- ([\w.-]+):/gm)].map(found => found[1]);
      const named = [...new Set(states.flatMap(skillsOf))];
      const noSkills = states.length > 0 && states.every(state => state.host_skills?.includeInstructions === false && state.skills?.includeInstructions === false && state.plugins_instructions === false);

      const ran = kept.length ? {
        program: 'Codex',
        version: different(of('session_meta').map(one => one.cli_version)),
        model: different([...turns.map(one => one.model), ...of('token_usage_record').map(one => one.model), ...rerouted]),
        effort: different(turns.map(one => one.effort)),
        tools: offered.length ? [...new Set(offered)].filter(one => !HELPERS.includes(one)) : ['unknown'],
        helpers: HELPERS.filter(one => offered.includes(one)),
        connectors: states.length > 0 && states.every(state => state.apps_instructions === false) ? [] : ['unknown'],
        otherSkills: named.length ? named : noSkills ? [] : ['unknown'],
      } : null;

      const failed = said.filter(line => line.type === 'turn.failed');
      const end = ((): End => {
        if (files.length > 1 || items.some(item => !['agent_message', 'reasoning', 'error'].includes(item.type)) || own.some(item => !['message', 'additional_tools', 'configuration_update', 'reasoning'].includes(item.type))) return 'tool used';
        if (failed.some(line => /^Incomplete response/.test(line.error?.message))) return 'cut off';
        if (failed.length || said.some(line => line.type === 'no JSON') || said.filter(line => line.type === 'turn.completed').length !== 1) return 'error';
        if (!turns.length || turns.some(one => one.sandbox_policy?.type !== 'read-only' || one.approval_policy !== 'never' || one.multi_agent_version !== 'disabled')) return 'another program';
        const heard = textsOf('user.text');
        if (heard.length !== 1 || heard[0] !== message || parts.some(part => part.kind !== 'user.text' && !ALWAYS_SAID.includes(part.kind))) return 'another message';
        const before = textsOf('model.base_instructions');
        if (opening !== null && (before.length !== 1 || before[0] !== opening)) return 'another message';
        return answer.trim() ? 'answered' : 'empty answer';
      })();
      return { answer, ran, end, remarks: [] };
    },

    keepIn: store => ({ CODEX_HOME: store }),

    trial: {
      model: 'gpt-6.2-astra',
      login: inventedLogin(),
      speech: responses,
      variables: () => ({}),
      words: url => ['-c', `openai_base_url="${url}/v1"`, '-c', `chatgpt_base_url="${url}/backend-api"`, '-c', 'analytics.enabled=false'],
    },
  };
}
