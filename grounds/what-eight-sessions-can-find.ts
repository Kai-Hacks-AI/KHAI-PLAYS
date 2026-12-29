// Plays the comparison of "The work of the two houses" with invented runs. No model, nothing private.
// Each run settles ten questions of a staging, each with three possible answers. Runs of one group lean to the same answer.
//   node grounds/what-eight-sessions-can-find.ts
type Run = number[];
const QUESTIONS = 10, RUNS = 4, PLAYS = 4000;
let seed = 7;
const chance = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
/** How often a run gives the usual answer of its group. The rest falls on the two others. */
const run = (usual: Run, firm: number): Run => usual.map(one => chance() < firm ? one : (one + 1 + Math.floor(chance() * 2)) % 3);
const alike = (one: Run, two: Run) => one.filter((answer, at) => answer === two[at]).length;
const mean = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;

/** How much more alike two runs of one group are than two of different groups, in questions out of ten. */
function apart(runs: Run[], first: number[]): number {
  const within: number[] = [], between: number[] = [];
  for (let one = 0; one < runs.length; one++) for (let two = 0; two < one; two++) (first.includes(one) === first.includes(two) ? within : between).push(alike(runs[one], runs[two]));
  return mean(within) - mean(between);
}
const splits: number[][] = [];
for (let two = 1; two < 8; two++) for (let three = two + 1; three < 8; three++) for (let four = three + 1; four < 8; four++) splits.push([0, two, three, four]);

/** Named only if no other way of dividing the eight into four and four sets them as far apart, and the distance is at least 1.5 questions. */
const named = (runs: Run[]) => { const seen = apart(runs, [0, 1, 2, 3]); return seen >= 1.5 && splits.slice(1).every(split => apart(runs, split) < seen - 1e-9); };

console.log(`${splits.length} ways to divide eight runs`);
for (const firm of [0.6, 0.75, 0.9]) for (const moved of [0, 2, 3, 4, 5, 6]) {
  let found = 0;
  for (let play = 0; play < PLAYS; play++) {
    const without: Run = Array.from({ length: QUESTIONS }, () => 0);
    const through = without.map((one, at) => at < moved ? 1 : one);
    if (named([...Array.from({ length: RUNS }, () => run(without, firm)), ...Array.from({ length: RUNS }, () => run(through, firm))])) found++;
  }
  console.log(`firm ${firm}, usual answer another in ${moved} of ${QUESTIONS}: named in ${Math.round(100 * found / PLAYS)} of 100`);
}
