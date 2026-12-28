import test from 'node:test';
import assert from 'node:assert/strict';
import { open, read } from './open-letters.mjs';

const post = (id, body) => ({ id, at: `2026-12-28T10:00:${String(id).padStart(2, '0')}Z`, url: `u#issuecomment-${id}`, body });

test('the opening line gives sender, item, result and recipient', () => {
  const seen = read(post(1, 'Position: Scene Shop, 1306 read | draft at abc, three corrections | for Preview Panel: take them in\n\nText.'));
  assert.deepEqual([seen.from, seen.item, seen.to, seen.next], ['Scene Shop', '1306 read', ['Preview Panel'], 'take them in']);
});
test('a letter for the record waits for nobody', () =>
  assert.equal(open([post(1, 'Position: Tech Table, 1318 delivered | PASS | for the record')]).length, 0));
test('each of several recipients answers for itself', () => {
  const asked = post(1, 'Position: Impresario, item 3 opened | the design | for Scene Shop and Tech Table: your position');
  const answer = post(2, 'Position: Tech Table, item 3 read | agree | for the Intendant: weigh it\n\nOn [this](https://x/y#issuecomment-1).');
  assert.deepEqual(open([asked, answer]).map(item => item.waits), ['Scene Shop', 'Intendant']);
});
test('an answer without a link leaves the letter open', () => {
  const asked = post(1, 'Position: Impresario, 1339 commissioned | a draft | for Preview Panel: write it');
  assert.equal(open([asked, post(2, 'Position: Preview Panel, 1339 delivered | the draft | for the record')]).length, 1);
});
test('the line that points to a newer letter is skipped', () =>
  assert.equal(read(post(1, '*Continued in [this letter](u), 28 December 2026.*\n\nPosition: Critic, slice read | one gap | for the Owner: choose')).form, 'letter'));
test('a claim is a postcard, an extra pipe is a mistake', () => {
  assert.equal(read(post(1, 'Position: Tech Table, 1345 claimed')).form, 'none');
  assert.equal(read(post(1, 'Position: Tech Table, 1345 delivered | a | b | for the record')).form, 'other');
});
