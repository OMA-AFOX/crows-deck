// The rules, with nothing to do with the screen. The same seed and the same picks always give the same game.
export const CANDLES = 5;
export const PLAIN = ['sun', 'moon', 'star', 'feather', 'key', 'mushroom', 'fish', 'bell', 'acorn', 'leaf', 'apple', 'boat'];
const TURN = ['swap', 'cycle', 'turn'];

/** What each hand is like: how many cards, how long you get to look, and what the crow does afterwards */
export function plan(n) {
  const [cards, look, ...tricks] = [
    [6, 3.4], [8, 4.4], [8, 4, 'swap'], [12, 6.4], [12, 6, 'turn'], [15, 7.6], [18, 9, 'swap', 'swap'], [18, 9, 'turn'], [21, 10.5, 'cycle'], [24, 12, 'swap', 'swap'],
  ][n - 1] ?? [n % 2 ? 21 : 24, Math.max(6, 12 - (n - 10) * 0.6), ...Array.from({ length: Math.min(5, 2 + ((n - 9) >> 1)) }, (_, i) => TURN[(n * 5 + i * 2) % 3])];
  return { cards, look, tricks, gifts: n >= 4, crow: cards % 2 === 1 };
}

export function makeGame(seed) {
  let s = seed >>> 0; const rnd = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  const some = (list, n) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  const g = { hand: 0, score: 0, streak: 0, best: 0, candles: CANDLES, cards: [], gone: [], first: -1, clean: true, over: false };

  /** Deals the next hand. Returns the cards as they are first shown, and what the crow then moves: [from, to] for each card. */
  g.deal = () => {
    g.hand++; const p = plan(g.hand), pairs = p.cards >> 1, gifts = p.gifts ? ['candle', 'eye'] : [], kinds = [...gifts, ...some(PLAIN, pairs - gifts.length)];
    g.cards = some([...kinds, ...kinds, ...(p.crow ? ['crow'] : [])], p.cards); g.gone = g.cards.map(() => false); g.first = -1; g.clean = true;
    const shown = [...g.cards], tricks = p.tricks.map((kind) => {
      const n = p.cards; let moves;
      if (kind === 'turn') moves = g.cards.map((_, i) => [i, n - 1 - i]);
      else { const at = some(g.cards.map((_, i) => i), kind === 'swap' ? 2 : 3); moves = at.map((from, i) => [from, at[(i + 1) % at.length]]); }
      const next = [...g.cards]; for (const [a, b] of moves) next[b] = g.cards[a]; g.cards = next; return { kind, moves };
    });
    return { ...p, shown, tricks };
  };

  const lose = () => { g.candles--; g.streak = 0; g.clean = false; if (!g.candles) g.over = true; };
  /** Turns over the card in a slot. Returns what happened, or null if that card can't be turned. */
  g.pick = (slot) => {
    if (g.over || g.gone[slot] !== false || slot === g.first) return null;
    const card = g.cards[slot], other = g.first;
    if (card === 'crow') { g.gone[slot] = true; g.first = -1; lose(); return { what: 'crow', slot, other, card, over: g.over }; }
    if (other < 0) { g.first = slot; return { what: 'first', slot, card }; }
    g.first = -1;
    if (g.cards[other] !== card) { lose(); return { what: 'miss', slot, other, card, over: g.over }; }
    g.gone[slot] = g.gone[other] = true; g.streak++; g.best = Math.max(g.best, g.streak); let points = 10 * Math.min(5, g.streak); const relit = card === 'candle' && g.candles < CANDLES; if (relit) g.candles++;
    const won = g.cards.every((c, i) => g.gone[i] || c === 'crow'), clean = won && g.clean; if (won) points += clean ? 50 : 20;
    const extra = clean && g.candles < CANDLES; if (extra) g.candles++;
    g.score += points; return { what: 'match', slot, other, card, points, relit, peek: card === 'eye' && !won, won, clean, extra };
  };
  return g;
}

/** Plays a finished game again from its seed and picks, and returns the score */
export function replay(seed, picks) { const g = makeGame(seed); g.deal(); for (const p of picks) { const r = g.pick(p); if (!r) return null; if (r.won) g.deal(); } return g; }
