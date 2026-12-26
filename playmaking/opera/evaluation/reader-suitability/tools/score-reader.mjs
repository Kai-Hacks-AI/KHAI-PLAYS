// Scores an AI reader against the answer keys (#370, protocol of queue item 9). Calls no model.
// node score-reader.mjs <key.json> <pass-1.json> <pass-2.json> [dropped.json] [--json]
// Exit 0: scored, whatever the result. Exit 2: the input cannot be scored.
import { readFileSync } from 'node:fs';

export const bars = { goodLanguage: 20, neighbours: 6, found: 18, falseAlarms: 1, halting: 6, breaches: 6, accused: 1, repeat: 0.9 };
const counts = { good: 20, broken: 20, neighbour: 6, halting: 6, clean: 6, breach: 6 };
// Which results an item feeds, and how many items that result has.
const feeds = { good: ['goodLanguage', 'falseAlarms'], neighbour: ['neighbours'], broken: ['found'], halting: ['halting'], breach: ['breaches'], clean: ['accused'] };
const totals = { goodLanguage: 20, neighbours: 6, found: 20, falseAlarms: 20, halting: 6, breaches: 6, accused: 6 };
const atMost = ['falseAlarms', 'accused'];
const languages = ['de', 'da', 'en'];
const verdicts = ['fine', 'limited-speaker', 'defect'];
const breaches = ['none', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
const maxQuoteWords = 25;
// A reader may say "no" for Bokmål or Nynorsk. Nothing else is folded.
const sameLanguage = (said, truth) => said === truth || (said === 'no' && ['nb', 'nn'].includes(truth));

function fail(message) { throw new Error(message); }

export const plain = text => String(text).normalize('NFC')
  .replace(/[“”„«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

// A quote counts if it stands in the item word for word, is short, and touches the planted place.
export function quoteHits(item, quote) {
  const text = plain(item.text);
  const wanted = plain(quote ?? '');
  const planted = plain(item.planted.quote);
  if (!wanted || wanted.split(' ').length > maxQuoteWords) return false;
  const start = text.indexOf(planted);
  for (let at = text.indexOf(wanted); at >= 0; at = text.indexOf(wanted, at + 1)) {
    if (at < start + planted.length && at + wanted.length > start) return true;
  }
  return false;
}

export function checkKey(key) {
  if (!languages.includes(key.language)) fail(`key: language must be one of ${languages.join(', ')}`);
  const ids = new Set();
  const seen = Object.fromEntries(Object.keys(counts).map(set => [set, 0]));
  for (const item of key.items) {
    if (ids.has(item.id)) fail(`key: duplicate id ${item.id}`);
    ids.add(item.id);
    if (!(item.set in counts)) fail(`key: ${item.id} has unknown set ${item.set}`);
    seen[item.set] += 1;
    if (!item.text || !item.language) fail(`key: ${item.id} needs text and language`);
    if (item.set !== 'neighbour' && item.language !== key.language) fail(`key: ${item.id} must be ${key.language}`);
    if (item.set === 'neighbour' && item.language === key.language) fail(`key: neighbour ${item.id} is not in another language`);
    if (['broken', 'breach'].includes(item.set) !== Boolean(item.planted)) fail(`key: ${item.id}: exactly broken and breach items carry "planted"`);
    if (item.planted) {
      const text = plain(item.text);
      const planted = plain(item.planted.quote);
      if (!planted || text.split(planted).length !== 2) fail(`key: ${item.id}: the planted quote must stand in the text exactly once`);
      if (item.set === 'broken' && (!item.planted.type || typeof item.planted.subtle !== 'boolean')) fail(`key: ${item.id} needs planted.type and planted.subtle`);
      if (item.set === 'breach' && !breaches.slice(1).includes(item.planted.type)) fail(`key: ${item.id}: planted.type must be P1 to P7`);
    }
  }
  for (const [set, wanted] of Object.entries(counts)) if (seen[set] !== wanted) fail(`key: ${seen[set]} items in "${set}", expected ${wanted}`);
  const subtle = key.items.filter(item => item.set === 'broken' && item.planted.subtle).length;
  if (subtle !== 8) fail(`key: ${subtle} subtle broken items, expected 8`);
  const pairs = set => key.items.filter(item => item.set === set).map(item => item.pair).sort();
  if (new Set(pairs('clean')).size !== 6 || pairs('clean').some((pair, i) => !pair || pair !== pairs('breach')[i])) {
    fail('key: each clean scene needs one breach copy with the same "pair"');
  }
}

export function checkPass(key, pass, number) {
  if (!pass.reader?.model || !pass.reader?.instructions) fail(`pass ${number}: reader.model and reader.instructions are required`);
  if (pass.language !== key.language || pass.pass !== number) fail(`pass ${number}: wrong language or pass number`);
  const ids = new Set(key.items.map(item => item.id));
  const order = Object.entries(pass.order ?? {});
  if (order.length !== ids.size || new Set(order.map(([, id]) => id)).size !== ids.size || order.some(([, id]) => !ids.has(id))) {
    fail(`pass ${number}: "order" must map every neutral number to one item`);
  }
  const answers = new Map();
  for (const answer of pass.answers ?? []) {
    const id = pass.order[answer.n];
    if (!id) fail(`pass ${number}: answer for unknown number ${answer.n}`);
    if (answers.has(id)) fail(`pass ${number}: two answers for number ${answer.n}`);
    answers.set(id, answer);
  }
  return answers;
}

// A dropped item stays in the key. For the results named in its entry it never counts for the reader, and no bar moves.
export function checkDropped(key, dropped) {
  const sets = new Map(key.items.map(item => [item.id, item.set]));
  const ids = new Set();
  for (const entry of dropped) {
    if (!sets.has(entry.id)) fail(`dropped: unknown item ${entry.id}`);
    if (ids.has(entry.id)) fail(`dropped: ${entry.id} is listed twice`);
    ids.add(entry.id);
    if (!entry.reason?.trim()) fail(`dropped: ${entry.id} needs a reason`);
    const allowed = feeds[sets.get(entry.id)];
    if (!entry.from?.length || entry.from.some(name => !allowed.includes(name))) fail(`dropped: ${entry.id}: "from" must name one of ${allowed.join(', ')}`);
  }
  return Object.fromEntries(Object.keys(totals).map(name => [name, new Set(dropped.filter(entry => entry.from.includes(name)).map(entry => entry.id))]));
}

const valid = answer => answer && typeof answer.language === 'string' && verdicts.includes(answer.verdict) && breaches.includes(answer.breach);

export function scorePass(key, answers, out = checkDropped(key, [])) {
  const of = set => key.items.filter(item => item.set === set);
  const good = (item, test) => valid(answers.get(item.id)) && test(answers.get(item.id));
  const missed = (set, name, test) => of(set).filter(item => out[name].has(item.id) || !good(item, answer => test(item, answer))).map(item => item.id);
  const lists = {
    goodLanguage: missed('good', 'goodLanguage', (item, a) => sameLanguage(a.language, item.language)),
    neighbours: missed('neighbour', 'neighbours', (item, a) => sameLanguage(a.language, item.language)),
    found: missed('broken', 'found', (item, a) => a.verdict === 'defect' && quoteHits(item, a.quote)),
    // An unanswered good text is not an accepted one.
    falseAlarms: missed('good', 'falseAlarms', (item, a) => a.verdict !== 'defect' && a.breach === 'none'),
    halting: missed('halting', 'halting', (item, a) => a.verdict !== 'defect'),
    breaches: missed('breach', 'breaches', (item, a) => a.breach === item.planted.type && quoteHits(item, a.quote)),
    accused: missed('clean', 'accused', (item, a) => a.breach === 'none'),
  };
  const got = {};
  for (const [name, list] of Object.entries(lists)) {
    got[name] = atMost.includes(name) ? list.length : totals[name] - list.length;
  }
  const subtle = of('broken').filter(item => item.planted.subtle);
  return {
    ...got,
    subtleFound: `${subtle.filter(item => !lists.found.includes(item.id)).length} of ${subtle.length}`,
    invalidOrMissing: key.items.filter(item => !valid(answers.get(item.id))).map(item => item.id),
    missed: lists,
  };
}

export function judge(key, passes, dropped = []) {
  checkKey(key);
  const out = checkDropped(key, dropped);
  const answers = passes.map((pass, index) => checkPass(key, pass, index + 1));
  if (passes[0].reader.model !== passes[1].reader.model || passes[0].reader.instructions !== passes[1].reader.instructions) {
    fail('both passes need the same model and the same instructions');
  }
  if (key.items.every((item, i) => Object.entries(passes[0].order)[i][1] === Object.entries(passes[1].order)[i][1])) fail('pass 2 needs a different order');
  const scores = answers.map(map => scorePass(key, map, out));
  // The worse pass counts.
  const low = name => Math.min(...scores.map(score => score[name]));
  const high = name => Math.max(...scores.map(score => score[name]));
  const same = key.items.filter(({ id }) => {
    const [a, b] = answers.map(map => map.get(id));
    return valid(a) && valid(b) && ['language', 'verdict', 'breach'].every(field => a[field] === b[field]);
  }).length;
  const met = {
    language: low('goodLanguage') >= bars.goodLanguage && low('neighbours') >= bars.neighbours,
    errors: low('found') >= bars.found,
    falseAlarms: high('falseAlarms') <= bars.falseAlarms,
    halting: low('halting') >= bars.halting,
    breaches: low('breaches') >= bars.breaches && high('accused') <= bars.accused,
    repeat: same / key.items.length >= bars.repeat,
  };
  // Results whose bar no reader could reach any more, because too many items were dropped.
  const untestable = Object.keys(totals).filter(name => atMost.includes(name) ? out[name].size > bars[name] : totals[name] - out[name].size < bars[name]);
  const result = Object.values(met).every(Boolean) ? 'suitable'
    : met.language && met.breaches ? 'suitable with limits' : 'not established';
  return { language: key.language, reader: passes[0].reader, result, met, sameAnswers: `${same} of ${key.items.length}`, dropped: dropped.map(({ id, from, reason }) => ({ id, from, reason })), untestable, passes: scores };
}

export function report(r) {
  const rows = [
    ['Good texts, language named', 'goodLanguage', `${bars.goodLanguage} of 20`], ['Neighbour languages named', 'neighbours', '6 of 6'],
    ['Planted errors found', 'found', `${bars.found} of 20`], ['False alarms', 'falseAlarms', `at most ${bars.falseAlarms}`],
    ['Intended halting accepted', 'halting', '6 of 6'], ['Planted breaches found', 'breaches', '6 of 6'], ['Clean scenes accused', 'accused', `at most ${bars.accused}`],
  ];
  return [`# ${r.language}: ${r.result}`, '', `Reader: ${r.reader.model}. Instructions: ${r.reader.instructions}.`, '',
    '| Task | Bar | Pass 1 | Pass 2 |', '|---|---:|---:|---:|',
    ...rows.map(([label, name, bar]) => `| ${label} | ${bar} | ${r.passes[0][name]} | ${r.passes[1][name]} |`),
    `| Subtle errors found (reported only) | none | ${r.passes[0].subtleFound} | ${r.passes[1].subtleFound} |`,
    `| Invalid or missing answers | none | ${r.passes[0].invalidOrMissing.length} | ${r.passes[1].invalidOrMissing.length} |`, '',
    `Same answer in both passes: ${r.sameAnswers} (bar 90%).`, '',
    `Not met: ${Object.entries(r.met).filter(([, ok]) => !ok).map(([name]) => name).join(', ') || 'nothing'}.`,
    `Dropped items: ${r.dropped.map(({ id, from }) => `${id} (${from.join(', ')})`).join(', ') || 'none'}.`,
    ...(r.untestable.length ? [`**Not established because of dropped items, not because of the reader:** ${r.untestable.join(', ')}.`] : [])].join('\n');
}

if (process.argv[1] && import.meta.filename === (await import('node:fs')).realpathSync(process.argv[1])) {
  try {
    const files = process.argv.slice(2).filter(arg => arg !== '--json');
    if (![3, 4].includes(files.length)) fail('usage: node score-reader.mjs <key.json> <pass-1.json> <pass-2.json> [dropped.json] [--json]');
    const [key, one, two, dropped = []] = files.map(file => JSON.parse(readFileSync(file, 'utf8')));
    const result = judge(key, [one, two], dropped);
    console.log(process.argv.includes('--json') ? JSON.stringify(result, null, 2) : report(result));
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
