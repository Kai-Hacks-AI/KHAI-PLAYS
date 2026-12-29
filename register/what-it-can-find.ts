// How often the rule for attention in four-forms.md finds an effect of a given size. Invented runs only. node what-it-can-find.ts [comparisons]
let state = 29;
const chance = (): number => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const wobble = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(2 * Math.PI * chance());
const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const mean = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;
type Scene = { without: number[]; her: number[]; voice: number[] };

/** One letter names some of twelve things. Two runs of the same group differ a little by themselves. */
const letter = (base: number, more: number) => { const p = Math.min(.95, Math.max(.05, base + .06 * wobble() + more / 12)); return times(12, chance).filter(one => one < p).length; };
const comparison = (her: number, voice: number, runs: number): Scene[] => times(3, () => { const base = .35 + .25 * chance(); return { without: times(2 * runs, () => letter(base, 0)), her: times(2 * runs, () => letter(base, her)), voice: times(runs, () => letter(base, voice)) }; });
const mixed = (all: number[]) => { const out = [...all]; for (let at = out.length - 1; at > 0; at--) { const to = Math.floor(chance() * (at + 1)); [out[at], out[to]] = [out[to], out[at]]; } return out; };

function endOf(scenes: Scene[]): string {
  const apart = (one: keyof Scene, two: keyof Scene) => mean(scenes.map(scene => mean(scene[two]) - mean(scene[one])));
  const seen = apart('without', 'her');
  const byLot = times(400, () => mean(scenes.map(({ without, her }) => { const all = mixed([...without, ...her]); return mean(all.slice(without.length)) - mean(all.slice(0, without.length)); }))).sort((one, two) => one - two);
  for (const sign of [1, -1]) {
    const beyond = (byLot.filter(one => sign * one >= sign * seen).length + 1) / 401 < 1 / 40;
    if (beyond && sign * seen >= 1.5 && scenes.every(({ without, her }) => sign * (mean(her) - mean(without)) > 0)) return sign < 0 ? 'cost' : apart('voice', 'her') >= 1 ? 'benefit' : 'only livelier';
  }
  return Math.abs(seen) + (byLot[380] - byLot[20]) / 2 < 2 ? 'close together' : 'not shown';
}

const comparisons = Number(process.argv[2] ?? 1000);
for (const runs of [2, 3]) for (const [her, voice] of [[0, 0], [1, 0], [2, 0], [3, 0], [2, 2], [3, 3], [-2, 0], [-3, 0]]) {
  const ends = times(comparisons, () => endOf(comparison(her, voice, runs)));
  console.log(`${runs} runs, she ${her}, voice alone ${voice}: ${[...new Set(ends)].sort().map(end => `${end} ${Math.round(100 * ends.filter(one => one === end).length / comparisons)}%`).join(', ')}`);
}
