// In a play with several performers the Director says for whom something is, in a line of its own: To Nan:
// The runner hands each of them what is under their name and nothing else. If it isn't clear for whom something is, nobody hears it.

const same = (one: string) => one.trim().replace(/\s+/g, ' ').toLowerCase();

/** What each of them hears, in the order of the cast, or null if anything is addressed to nobody here. What stands before the first name goes to nobody and stays in the scene. */
export function addressed(text: string, cast: string[]): Map<string, string> | null {
  const known = new Map(cast.map(name => [same(name), name]));
  const heard = new Map<string, string[]>();
  let to: string[] = [];
  let block: string[] = [];
  const close = () => { const words = block.join('\n').trim(); if (words) for (const name of to) heard.set(name, [...heard.get(name) ?? [], words]); block = []; };
  for (const line of text.split('\n')) {
    const [, who = '', rest = ''] = /^[#*_\s]*to ([^:]{1,400}):[*_]*(.*)$/i.exec(line) ?? [];
    const called = who.replace(/[*_]+/g, '').split(/,| and /).filter(name => name.trim()).map(same);
    if (called.length && called.every(name => known.has(name))) { close(); to = called.map(name => known.get(name)!); block = rest.trim() ? [rest.trim()] : []; continue; }
    // A name that is nearly right must not send the words to whoever was called before.
    if (called.length && (!rest.trim() || called.some(name => known.has(name)) || /\p{Lu}/u.test(who))) return null;
    block.push(line);
  }
  close();
  return heard.size ? new Map(cast.filter(name => heard.has(name)).map(name => [name, heard.get(name)!.join('\n\n')])) : null;
}

/** The answers as the Director hears them, each under the name of who gave it. */
export const gathered = (answers: [name: string, words: string][]): string => answers.map(([name, words]) => `From ${name}:\n\n${words.trim()}`).join('\n\n');
