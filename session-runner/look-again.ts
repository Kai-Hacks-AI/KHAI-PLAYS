// Says what the model got in a reading that is over, from the program's own records in its room. It asks no model, changes nothing and prints no text.
// node look-again.ts <the runner's scripts/session folder> <room>
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [scripts, room] = process.argv.slice(2).map(path => resolve(path));
const { sentBy } = await import(pathToFileURL(join(scripts, 'sent.ts')).href);
const projects = join(room, 'config', 'projects');
const kept = readdirSync(projects, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.jsonl')).flatMap(name => readFileSync(join(projects, name), 'utf8').split('\n').filter(line => line.trim()).map(line => JSON.parse(line)));
const sent = sentBy(kept, readFileSync(join(room, 'message.txt'), 'utf8'), room);
const about = kept.some(item => item.type === 'api-request-blob' && item.message?.role === 'user' && JSON.stringify(item.message).includes('# userEmail'));
console.log(sent ? `The records show the whole request. Our message went out once and by itself: ${sent.ours ? 'yes' : 'NO'}` : "The records don't show the whole request");
console.log(`The address of the account went to the model: ${about ? 'YES' : 'no'}`);
