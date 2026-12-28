// The root front page, written from what has really opened. It links a house only once that house stands on the default branch.
//   node front-page.ts <clone> [<address of the conversation>] > README.md
// Everything from "## Licensing" on is taken over byte for byte.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export type House = 'grimm' | 'andersen';
const works: Record<House, string> = { grimm: 'Die Werke', andersen: 'Værkerne' };
const anchor = (house: House) => `playhouses/${house}/README.md#${works[house].toLowerCase().replaceAll(' ', '-')}`;

const houses = {
  both: 'and its Plays take shape in houses with lives of their own. Enter [Grimm](playhouses/grimm/README.md), where a telling passes from hand to hand, '
    + 'or [Andersen](playhouses/andersen/README.md), where a voice finds a room in which to be heard. Each speaks in its own language; '
    + `its front page shows [the works of Grimm](${anchor('grimm')}) and [the works of Andersen](${anchor('andersen')}), what is taking shape and what is open to read. `
    + 'A Play can belong to one house or bring both into the same room.',
  andersen: 'and its Plays take shape in a house with a life of its own. Enter [Andersen](playhouses/andersen/README.md), where a voice finds a room in which to be heard. '
    + `It speaks Danish; its front page shows [the works of Andersen](${anchor('andersen')}), what is taking shape and what is open to read.`,
  grimm: 'and its Plays take shape in a house with a life of its own. Enter [Grimm](playhouses/grimm/README.md), where a telling passes from hand to hand. '
    + `It speaks German; its front page shows [the works of Grimm](${anchor('grimm')}), what is taking shape and what is open to read.`,
};

export function checkConversation(address: string): void {
  if (!/^https:\/\/github\.com\/Kai-Hacks-AI\/KHAI-PLAYS\/discussions\/[1-9]\d*$/.test(address)) throw new Error(`${address} is no conversation of this repository. It ends with /discussions/ and a number.`);
}

export function frontPage(today: string, open: House[], conversation: string): string {
  const parts = today.split(/^(?=## Licensing$)/m);
  if (parts.length !== 2) throw new Error('README.md needs exactly one section "## Licensing".');
  return `# KHAI PLAYS

Welcome to KHAI PLAYS. Here a [Company](company/README.md) makes theatre, ${houses[open.length === 2 ? 'both' : open[0]]}

What do you find here, and what would you like to see? [Write to the Owner of KHAI PLAYS here.](${conversation})

*You need a free GitHub account to write. Everybody can read what you write.*

## Behind the scenes

- [Delivery](delivery/README.md): how a change gets into this repository, and the checks that guard the way.
- OPERA, in \`playmaking/opera/\`: the package for authoring, staging and preserving Plays, \`@kaihacksai/khai-plays-opera\`. Each publishable folder is an npm project of its own.
- [KAAL](kaal/README.md): what we learn from applying KAAL to our delivery.

${parts[1]}`;
}

/** The conversation of KHAI PLAYS, opened on 28 December 2026. */
export const talk = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions/622';

const git = (clone: string, ...args: string[]) => execFileSync('git', ['-C', clone, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/** The houses on this revision, Grimm before Andersen. A house that stands there only in part stops everything. */
export function openHouses(clone: string, revision: string): House[] {
  const paths = new Set(git(clone, 'ls-tree', '-r', '-z', '--name-only', revision, 'playhouses/').split('\0'));
  const open = (['grimm', 'andersen'] as House[]).filter(house => [...paths].some(path => path.startsWith(`playhouses/${house}/`) && !path.includes('/commissions/')));
  if (!open.length) throw new Error('No house has opened yet.');
  for (const house of open) {
    for (const file of ['README.md', 'playhouse.md', 'company/README.md']) if (!paths.has(`playhouses/${house}/${file}`)) throw new Error(`playhouses/${house}/${file} is missing.`);
    const door = git(clone, 'show', `${revision}:playhouses/${house}/README.md`);
    if (!door.split('\n').includes(`## ${works[house]}`)) throw new Error(`playhouses/${house}/README.md has no section "${works[house]}", so the link to its works leads nowhere.`);
  }
  return open;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [clone, conversation = talk] = process.argv.slice(2);
    if (!clone) throw new Error('usage: node front-page.ts <clone> [<address of the conversation>]');
    checkConversation(conversation);
    const tip = 'refs/remotes/origin/repertoire';
    process.stdout.write(frontPage(git(clone, 'show', `${tip}:README.md`), openHouses(clone, tip), conversation));
  } catch (error) {
    console.error(`STOP: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
