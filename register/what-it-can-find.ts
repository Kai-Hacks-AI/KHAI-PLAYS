// How often the rules for attention in four-forms.md find an effect of a given size. Invented runs only. node what-it-can-find.ts [comparisons]
let state = 29;
const chance = (): number => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const wobble = () => Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(2 * Math.PI * chance());
const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const mean = (all: number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;

/** The four forms by their numbers in the page, and the voice alone. */
type Group = 'one' | 'two' | 'three' | 'four' | 'voice';
type Scene = Record<Group, number[]>;
/** How many of the twelve things more a letter names. `both` comes on top where a Persona holds a Position. */
type Truth = { persona?: number; position?: number; both?: number; voice?: number };

/** One letter names some of twelve things. Two runs of the same group differ a little by themselves. */
const letter = (base: number, more: number) => { const p = Math.min(.95, Math.max(.05, base + .06 * wobble() + more / 12)); return times(12, chance).filter(one => one < p).length; };
const comparison = ({ persona = 0, position = 0, both = 0, voice = 0 }: Truth, runs: number): Scene[] => times(3, () => {
  const base = .35 + .25 * chance();
  const group = (more: number) => times(runs, () => letter(base, more));
  return { one: group(0), two: group(position), three: group(persona), four: group(persona + position + both), voice: group(voice) };
});
const mixed = (all: number[]) => { const out = [...all]; for (let at = out.length - 1; at > 0; at--) { const to = Math.floor(chance() * (at + 1)); [out[at], out[to]] = [out[to], out[at]]; } return out; };

const of = (scene: Scene, groups: Group[]) => groups.flatMap(group => scene[group]);
const apart = (scenes: Scene[], without: Group[], along: Group[]) => mean(scenes.map(scene => mean(of(scene, along)) - mean(of(scene, without))));

/** One rule for every question. Each form is mixed only with the one it is compared with, so a Position can't hide in what a Persona does. */
function found(scenes: Scene[], pairs: [Group, Group][]): 'more' | 'fewer' | 'close together' | 'not shown' {
  const without = pairs.map(([one]) => one), along = pairs.map(([, two]) => two);
  const seen = apart(scenes, without, along);
  const byLot = times(400, () => mean(scenes.map(scene => mean(pairs.map(([one, two]) => { const all = mixed([...scene[one], ...scene[two]]); return mean(all.slice(scene[one].length)) - mean(all.slice(0, scene[one].length)); }))))).sort((one, two) => one - two);
  for (const sign of [1, -1]) {
    const beyond = (byLot.filter(one => sign * one >= sign * seen - 1e-9).length + 1) / 401 < 1 / 40;
    if (beyond && sign * seen >= 1.5 - 1e-9 && scenes.every(scene => sign * apart([scene], without, along) > 0)) return sign > 0 ? 'more' : 'fewer';
  }
  return Math.abs(seen) + (byLot[380] - byLot[20]) / 2 < 2 ? 'close together' : 'not shown';
}

/** The Persona, over both standings. The voice alone has no Position, so only the Persona without one is held against it. */
function persona(scenes: Scene[]): string {
  const end = found(scenes, [['one', 'three'], ['two', 'four']]);
  return end !== 'more' ? end : apart(scenes, ['voice'], ['three']) >= 1 - 1e-9 ? 'benefit' : 'only livelier, or not told apart';
}
const position = (scenes: Scene[]) => found(scenes, [['one', 'two'], ['three', 'four']]);
const half = (one: Group, two: Group) => (scenes: Scene[]) => found(scenes, [[one, two]]);

const comparisons = Number(process.argv[2] ?? 1000);
function show(question: string, rule: (scenes: Scene[]) => string, truths: Truth[], sizes = [2, 3]) {
  for (const runs of sizes) for (const truth of truths) {
    const ends = times(comparisons, () => rule(comparison(truth, runs)));
    console.log(`${question}, ${runs} runs, ${JSON.stringify(truth)}: ${[...new Set(ends)].sort().map(end => `${end} ${Math.round(100 * ends.filter(one => one === end).length / comparisons)}%`).join(', ')}`);
  }
}
show('Persona', persona, [{}, { persona: 1 }, { persona: 2 }, { persona: 3 }, { persona: 2, voice: 2 }, { persona: 3, voice: 3 }, { persona: -2 }, { persona: -3 }]);
show('Position, both ways together', position, [{}, { position: 1 }, { position: 2 }, { position: 3 }, { position: -2 }, { position: -3 }, { position: 2, persona: 3 }, { both: 3 }, { both: 4 }]);
show('Position, for an agent alone', half('one', 'two'), [{}, { position: 2 }, { position: 3 }, { position: 4 }]);
show('Position, for a Persona', half('three', 'four'), [{ both: 2 }, { both: 3 }, { both: 4 }]);
show('Persona, in a Position', half('two', 'four'), [{ persona: 2 }, { persona: 3 }, { persona: 4 }]);
