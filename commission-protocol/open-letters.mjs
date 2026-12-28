// Lists the letters that wait for somebody, from the opening lines alone. Reads GitHub, writes nothing there.
//   node open-letters.mjs <owner/repo> <since, ISO time> [standing]
import { execFileSync } from 'node:child_process';

export const standings = ['Owner', 'Intendant', 'Impresario', 'Critic', 'Preview Panel', 'Scene Shop', 'Tech Table'];
const opening = /^Position: ([^,|]+), ([^|]+) \| ([^|]+) \| for ([^|]+)$/;

export function read(post) {
  const line = post.body.split(/\r?\n/).find(text => text.trim() && !/^\*?Continued in /.test(text))?.trim() ?? '';
  const found = opening.exec(line);
  if (!found) return { ...post, form: /^Position:/.test(line) && !/ claimed\b/.test(line) ? 'other' : 'none' };
  const [, from, item, result, last] = found;
  const address = last.split(':')[0];
  return { ...post, form: 'letter', from: from.trim(), item: item.trim(), result: result.trim(),
    to: standings.filter(name => address.includes(name)), next: last.includes(':') ? last.slice(last.indexOf(':') + 1).trim() : '' };
}

// A letter is answered for one recipient once that recipient has sent a later letter that links to it.
export function open(posts) {
  const letters = posts.map(read).filter(post => post.form === 'letter');
  return letters.flatMap(letter => letter.to.filter(name => !letters.some(later => later.from === name
    && later.at > letter.at && later.body.includes(`issuecomment-${letter.id}`))).map(name => ({ ...letter, waits: name })));
}

if (process.argv[1]?.endsWith('open-letters.mjs')) {
  const [, , repo, since, only] = process.argv;
  const posts = [];
  for (let page = 1; ; page++) {
    const batch = JSON.parse(execFileSync('gh', ['api', '-X', 'GET', `repos/${repo}/issues/comments`, '-f', `since=${since}`,
      '-f', 'per_page=100', '-f', `page=${page}`, '-f', 'sort=created', '-f', 'direction=asc'], { encoding: 'utf8', maxBuffer: 1 << 28 }));
    posts.push(...batch.map(item => ({ id: item.id, at: item.created_at, url: item.html_url, body: item.body ?? '' })));
    if (batch.length < 100) break;
  }
  const forms = posts.map(read).map(post => post.form);
  const count = name => forms.filter(form => form === name).length;
  console.log(`${posts.length} posts: ${count('letter')} letters, ${count('other')} that begin like one but don't fit the form, ${count('none')} postcards and others`);
  for (const letter of open(posts).filter(item => !only || item.waits === only)) {
    console.log(`${letter.waits} <- ${letter.from}, ${letter.item}${letter.next ? `: ${letter.next}` : ''}\n  ${letter.url}`);
  }
}
