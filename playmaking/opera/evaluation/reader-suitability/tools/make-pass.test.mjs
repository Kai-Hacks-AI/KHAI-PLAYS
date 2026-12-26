import assert from 'node:assert/strict';
import test from 'node:test';
import { DISTANCE, buildPass, twins } from './make-pass.mjs';

const base = n => Array.from({ length: 12 }, (_, i) => `word${n}x${i}`).join(' ');
const items = Array.from({ length: 64 }, (_, i) => {
  const n = i >= 52 ? 52 + ((i - 52) % 6) : i;
  return { id: `item-${i + 1}`, text: i >= 58 ? `${base(n)} changed` : base(n) };
});

test('finds exactly the six pairs', () => assert.equal(twins(items).length, 6));

test('every text appears once, with only a number and its text', () => {
  const { reader, order } = buildPass(items, 'seed', 1);
  assert.deepEqual(reader.map(entry => entry.n), Array.from({ length: 64 }, (_, i) => i + 1));
  assert.ok(reader.every(entry => Object.keys(entry).join() === 'n,text'));
  assert.equal(new Set(Object.values(order)).size, 64);
  for (const { n, text } of reader) assert.equal(items.find(item => item.id === order[n]).text, text);
});

test('pairs stay apart in both passes, for many seeds', () => {
  for (let seed = 0; seed < 50; seed++) {
    for (const pass of [1, 2]) {
      const ids = Object.values(buildPass(items, String(seed), pass).order);
      for (const [a, b] of twins(items)) assert.ok(Math.abs(ids.indexOf(a) - ids.indexOf(b)) >= DISTANCE);
    }
  }
});

test('the same seed repeats an order, the two passes differ', () => {
  assert.deepEqual(buildPass(items, 's', 1), buildPass(items, 's', 1));
  assert.notDeepEqual(buildPass(items, 's', 1).order, buildPass(items, 's', 2).order);
});
