#!/usr/bin/env node
// Counts what the Postmaster would have to carry, from the opening lines alone. Reads GitHub and writes nothing.
//   node measure.mjs <owner/repo> <since, ISO time> <until, ISO time>
import { execFileSync } from 'node:child_process';

const [repo, since, until] = process.argv.slice(2);
if (!until) throw new Error('usage: measure.mjs <owner/repo> <since> <until>');
const found = new Map();
for (let page = 1; ; page += 1) {
  const batch = JSON.parse(execFileSync('gh', ['api', `repos/${repo}/issues/comments?sort=created&direction=asc&since=${since}&per_page=100&page=${page}`],
    { encoding: 'utf8', maxBuffer: 1 << 28 }));
  for (const post of batch) if (post.created_at >= since && post.created_at <= until) found.set(post.id, post);
  if (batch.length < 100) break;
}
const posts = [...found.values()].sort((a, b) => a.id - b.id);
const size = ({ body }) => Buffer.byteLength(body);
const first = ({ body }) => body.split('\n')[0];
const streams = posts.filter(({ issue_url: url }) => /\/(?:241|242|297|217)$/.test(url));

const items = new Map();
const note = (number, event) => items.set(number, [...(items.get(number) ?? []), event]);
const dispatches = [];
for (const post of posts) {
  const line = first(post);
  if (line.slice(0, 40).includes('Impresario')) {
    const numbers = new Set([...post.body.matchAll(/(?:^|\n)\s*(?:- )?\**(1\d{3})\**[,:. (]|\*\*(1\d{3})[,:]/g)].map(match => match[1] ?? match[2]));
    const named = /(1\d{3}) (?:commissioned|startable|waiting)/.exec(line);
    if (named) numbers.add(named[1]);
    if (numbers.size) dispatches.push(numbers.size);
    for (const number of numbers) note(number, { state: 'commissioned', post });
    continue;
  }
  const unit = /^\**Position: (?:Preview Panel|Scene Shop|Tech Table),? ([^|]*)/.exec(line);
  const state = /\b(claimed|released|waiting)\b/.exec(unit?.[1])?.[1] ?? 'delivered';
  for (const number of unit?.[1].match(/\b1\d{3}\b/g) ?? []) note(number, { state, post });
}
const all = [...items.values()];
const deliveries = all.flatMap(events => events.filter(({ state }) => state === 'delivered').map(({ post }) =>
  events.some(({ state, post: letter }) => state === 'commissioned' && post.body.includes(`issuecomment-${letter.id}`))));
console.log(`${posts.length} posts, ${posts.reduce((sum, post) => sum + size(post), 0)} bytes, ${streams.length} of them on #241, #242, #297 and #217
${posts.filter(post => size(post) < 700).length} posts under 700 bytes
${items.size} items with a number
${dispatches.filter(count => count > 1).length} of ${dispatches.length} dispatches carry more than one item
${deliveries.filter(Boolean).length} of ${deliveries.length} deliveries link to their commission`);
