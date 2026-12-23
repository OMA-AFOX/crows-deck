import assert from 'node:assert/strict';
import test from 'node:test';
import { CANDLES, makeGame, plan, replay } from './rules.js';
const partner = (g, i) => g.cards.findIndex((c, j) => j !== i && c === g.cards[i] && !g.gone[j]);

test('every hand is made of pairs, plus one crow when the count is odd', () => {
  const g = makeGame(7);
  for (let n = 1; n <= 40; n++) {
    const d = g.deal(), count = {}; for (const c of g.cards) count[c] = (count[c] ?? 0) + 1;
    assert.equal(g.cards.length, d.cards); assert.deepEqual([...d.shown].sort(), [...g.cards].sort());
    for (const [c, k] of Object.entries(count)) assert.equal(k, c === 'crow' ? 1 : 2, `hand ${n}: ${c}`);
    assert.equal(Boolean(count.crow), d.cards % 2 === 1); assert.equal(plan(n).cards, d.cards);
  }
});
test('following the crow’s moves always leads to where the cards end up', () => {
  const g = makeGame(99);
  for (let n = 1; n <= 40; n++) { const d = g.deal(); let at = [...d.shown]; for (const t of d.tricks) { const next = [...at]; for (const [a, b] of t.moves) next[b] = at[a]; at = next; } assert.deepEqual(at, g.cards); }
});
test('a perfect memory never loses a candle, and the game can be played again from its picks', () => {
  const g = makeGame(1234), picks = []; g.deal();
  while (g.hand < 15) { const a = g.cards.findIndex((c, i) => !g.gone[i] && c !== 'crow'), b = partner(g, a); picks.push(a, b); g.pick(a); if (g.pick(b).won) g.deal(); }
  assert.equal(g.candles, CANDLES); const again = replay(1234, picks); assert.equal(again.score, g.score); assert.equal(again.hand, 15);
});
test('five misses end the game, and a turned or taken card can’t be picked', () => {
  const g = makeGame(5); g.deal(); assert.equal(g.pick(99), null); g.pick(0); assert.equal(g.pick(0), null); const wrong = g.cards.findIndex((c) => c !== g.cards[0]); g.pick(wrong);
  while (!g.over) { g.pick(0); g.pick(wrong); } assert.equal(g.candles, 0); assert.equal(g.pick(0), null);
});
test('the crow card costs a candle and puts your first card back', () => {
  const g = makeGame(3); while (g.hand < 6) g.deal(); const crow = g.cards.indexOf('crow'), a = crow ? 0 : 1; g.pick(a); const r = g.pick(crow); assert.equal(r.what, 'crow'); assert.equal(r.other, a); assert.equal(g.candles, CANDLES - 1); assert.equal(g.first, -1); assert.equal(g.pick(crow), null);
});
