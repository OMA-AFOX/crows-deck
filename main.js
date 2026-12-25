// The Crow's Deck: the flow of the game and the controls. The rules are in rules.js, and the 3D table is in scene.js.
import { NAMES } from './cards.js';
import { makeGame } from './rules.js';
import { makeScene } from './scene.js';
import { pausing } from './pause.js';
import { arcade } from './scores.js';
import { fx, hush, mute, wake } from './sound.js';
const $ = (id) => document.getElementById(id), store = { get(k) { try { return Number(localStorage.getItem(`crows-deck-${k}`)) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem(`crows-deck-${k}`, v); } catch { /* private mode */ } } };
// A run is its starting number and the cards picked, so the scoreboard can play it again to check it
const board = arcade('crows-deck'), HANDS = ['Six cards, three pairs. Look hard.', 'Eight now. Keeping up, fox?', 'Eight again. But this time, watch my wings.', 'There are two gifts in this one. I’m feeling generous.', 'Now let’s see it from my side of the table.', 'I’ve slipped in a card of my own. Do leave it alone.', 'Nine pairs. I may get restless.', 'Round we go again.', 'Ten pairs, and one of me.', 'Twenty-four. That’s nearly the whole deck.'], LATE = ['Still here? Fine.', 'Nobody gets this far.', 'My wings are tired. Not that tired.', 'You’re starting to worry me.'];
const HINTS = { 4: 'Candle pair: a candle back. Eye pair: one more look.', 6: 'Find the pairs, but leave the crow alone' };
const SAY = { swap: 'These two swap.', cycle: 'Round and round, all three.', turn: 'And we turn the table.' }, MISS = ['Wrong! I’ll have a candle for that.', 'Oh, so close. Not really.', 'I do love this game.', 'It’s getting dark, isn’t it?'], STREAK = ['Hmph.', 'Lucky.', 'You’re counting cards!', 'Stop that.'];
let g = null, playing = false, turnOpen = false, run = 0, seed = 0, picks = [], ready = null, timer = 0, key = 0, world, quietAt = 0; const pickOf = (list, n) => list[n % list.length];
try { world = makeScene($('stage')); } catch (e) { console.error(e); $('text').textContent = 'This game needs 3D graphics, and this browser has them switched off.'; $('go').hidden = true; }

function say(text, hold = 2.6) { const b = $('bubble'); if (text) { b.textContent = text; world.say(Math.min(1.6, 0.4 + text.length * 0.03)); quietAt = performance.now() + hold * 1000; } b.classList.toggle('on', Boolean(text)); }
const hint = (t) => { $('hint').textContent = t; }, tell = (t) => { $('read').textContent = t; };
function pop(text, slot) { const p = document.createElement('div'), [x, y] = world.place(slot); p.className = 'pop'; p.textContent = text; p.style.left = `${x}px`; p.style.top = `${y}px`; document.body.append(p); setTimeout(() => p.remove(), 1200); }
const hud = () => { $('hand').textContent = Math.max(1, g.hand); $('score').textContent = g.score; };

async function start() {
  const me = ++run; wake(); board.hide(); seed = board.begin(); g = makeGame(seed); picks = []; playing = true; $('panel').hidden = true; document.body.classList.add('playing'); world.title(false); world.candles(g.candles); world.feel('fox', 'calm'); world.feel('crow', 'calm'); $('stage').focus({ preventScroll: true }); if (world.cards().some((c) => !c.gone)) await world.sweep(); else await world.pause(0.7); if (me === run) hand(me);
}

async function hand(me) {
  turnOpen = false; const d = g.deal(); hud(); hint(''); say(HANDS[g.hand - 1] ?? pickOf(LATE, g.hand), 4.2); await world.deal(d.shown, fx.flick); if (me !== run) return;
  hush(true); await world.pause(g.hand > 3 ? 0.5 : 0.9); await world.turnAll(true, fx.turn); if (me !== run) return; world.feel('fox', 'think'); tell(d.shown.map((c, i) => `Card ${i + 1}, ${NAMES[c]}`).join('. ')); hint(HINTS[g.hand] ?? 'Remember where they are'); await look(d.look); if (me !== run) return;
  hint(''); await world.turnAll(false, fx.turn); if (me !== run) return; const speed = Math.max(0.55, 1.15 - g.hand * 0.035); world.lookAt(-1);
  for (const [i, t] of d.tricks.entries()) { say(i && t.kind === d.tricks[i - 1].kind ? 'And again.' : SAY[t.kind], 1.8); await world.pause(i ? 0.25 : 0.7); if (me !== run) return; tell(t.kind === 'turn' ? 'The whole table turns half way round.' : t.moves.map(([a, b]) => `The card in place ${a + 1} moves to ${b + 1}`).join('. ')); await world.trick(t, speed, fx.whoosh); if (me !== run) return; }
  hush(false); if (g.hand < 4 || d.tricks.length) say(g.hand === 1 ? 'Go on, then. Turn one over.' : 'Your turn.', 1.8); hint(g.hand === 1 ? 'Turn over two that match' : ''); turnOpen = true; hoverAt();
}
/** Waits for the time to run out, or for the button */
const look = (seconds) => new Promise((done) => { const b = $('ready'); b.hidden = false; timer = seconds; const total = seconds; let last = Math.ceil(seconds); ready = { step(dt) { timer -= dt; $('bar').style.transform = `scaleX(${Math.max(0, timer / total)})`; const n = Math.ceil(timer); if (n < last && n < 4 && n > 0) fx.tick(); last = n; if (timer <= 0) this.end(); }, end() { ready = null; b.hidden = true; $('stage').focus({ preventScroll: true }); done(); } }; });

async function choose(slot) {
  if (!playing || !turnOpen || slot < 0) return; const me = run, r = g.pick(slot); if (!r) return; picks.push(slot); hint(''); fx.turn(); world.lookAt(slot); tell(`${NAMES[r.card]}, card ${slot + 1}`);
  if (r.what === 'first') { world.glow([slot], true); world.turn(slot, true); return; }
  turnOpen = false; await world.turn(slot, true); if (me !== run) return;
  if (r.what === 'match') {
    fx.match(g.streak); world.feel('fox', 'happy'); for (const s of [slot, r.other]) world.burst(s, '#ffd27a', 9); pop(`+${r.points}`, slot); hud(); world.glow([slot, r.other], true); if (g.streak >= 3 && !r.won) { world.feel('crow', 'cross'); if (g.streak % 3 === 0) say(pickOf(STREAK, g.streak / 3 - 1), 1.7); }
    if (r.relit) { fx.light(); world.candles(g.candles); hint('A candle back'); } const gone = world.pause(0.3).then(() => world.take([slot, r.other]));
    if (r.peek) { await gone; if (me !== run) return; fx.eye(); hint('Quick, look again'); await world.turnAll(true, () => {}); await world.pause(1.5 + g.cards.length * 0.04); if (me !== run) return; await world.turnAll(false, fx.turn); hint(''); }
    if (!r.won) { await world.pause(0.22); if (me === run) { turnOpen = true; hoverAt(); } return; }
    await gone; if (me !== run) return; fx.won(); world.feel('fox', 'happy'); world.feel('crow', 'cross'); world.candles(g.candles); say(r.clean ? 'Not one mistake? Deal again!' : 'Fine. You found them all.', 2.4); hint(r.clean ? `A perfect hand, +50${r.extra ? ' and a candle back' : ''}` : 'Hand won, +20'); if (r.extra) fx.light(); await world.sweep(); await world.pause(1.5); if (me === run) hand(me); return;
  }
  world.feel('fox', 'sad'); world.feel('crow', 'laugh'); fx.miss(); fx.snuff(); world.candles(g.candles); hint(g.candles === 1 ? 'One candle left' : ''); if (navigator.vibrate) navigator.vibrate(60);
  if (r.what === 'crow') { fx.caw(); say('That one’s mine!', 2); await world.pause(0.7); if (r.other >= 0) { world.glow([r.other], false); world.turn(r.other, false); } await world.take([slot], 'crow'); } else { if (r.over || g.candles % 2 === 0) { fx.caw(); say(pickOf(MISS, picks.length), 2.2); } world.shake([slot, r.other]); await world.pause(1.05); if (me !== run) return; world.glow([slot, r.other], false); if (!r.over) await Promise.all([world.turn(slot, false), world.turn(r.other, false)]); }
  if (me !== run) return; if (r.over) end(me); else { turnOpen = true; hoverAt(); }
}

async function end(me) {
  playing = false; fx.lost(); world.feel('fox', 'lost'); world.feel('crow', 'gloat'); await world.pause(0.5); await world.turnAll(true, fx.turn); await world.pause(1.5); if (me !== run) return; const hands = g.hand - 1, best = store.get('best'), record = g.score > best; if (record) store.set('best', g.score); if (hands > store.get('hands')) store.set('hands', hands);
  $('title').textContent = record && best ? 'Your best yet' : 'Lights out'; $('text').textContent = `You won ${hands === 1 ? '1 hand' : `${hands} hands`} and scored ${g.score}.${g.best > 2 ? ` Your longest run was ${g.best} pairs without a mistake.` : ''} The crow is already shuffling.`; $('go').textContent = 'Deal me in again'; top(); $('panel').hidden = false; document.body.classList.remove('playing'); world.title(true); say(''); board.end(g.score, picks); $('go').focus({ preventScroll: true });
}
const top = () => { $('best').textContent = store.get('best') ? `Best score ${store.get('best')}` : ''; };

// ---------- controls ----------
let mouse = null; function hoverAt() { if (world.hot.key) { world.hot.slot = turnOpen ? key : -1; return; } world.hot.slot = turnOpen && mouse ? world.pick(...mouse) : -1; $('stage').style.cursor = world.hot.slot >= 0 ? 'pointer' : ''; }
const stage = $('stage'); let down = null; stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { world.hot.key = false; mouse = [e.clientX, e.clientY]; hoverAt(); } }); stage.addEventListener('pointerdown', (e) => { world.hot.key = false; down = world.pick(e.clientX, e.clientY); choose(down); }); stage.addEventListener('pointerleave', () => { mouse = null; hoverAt(); });
addEventListener('keydown', (e) => {
  if (!playing || e.target.closest?.('button, a') || !g) return; if (ready) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) ready.end(); } return; } const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -world.cols, ArrowDown: world.cols }[e.key]; if (step) { e.preventDefault(); world.hot.key = true; const n = g.cards.length; let k = key; for (let i = 0; i < n; i++) { const next = k + step; if (next < 0 || next >= n || (Math.abs(step) === 1 && Math.floor(next / world.cols) !== Math.floor(k / world.cols))) break; k = next; if (!g.gone[k]) { key = k; break; } } if (g.gone[key]) { const f = g.gone.indexOf(false); if (f >= 0) key = f; } tell(`Place ${key + 1}`); hoverAt(); }
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (world.hot.key) choose(key); }
});
$('ready').addEventListener('click', () => ready?.end()); $('go').addEventListener('click', start); let muted = store.get('muted') === 1; const label = () => { mute(muted); $('sound').textContent = muted ? 'Sound off' : 'Sound on'; }; $('sound').addEventListener('click', () => { muted = !muted; store.set('muted', muted ? 1 : 0); label(); }); label(); top();

function bubble() { const b = $('bubble'); if (!b.classList.contains('on')) return; if (performance.now() > quietAt ) { say(''); return; } const [x, y] = world.screen('crow'), w = b.offsetWidth, roomy = x + 90 + w < innerWidth - 10; b.classList.toggle('under', !roomy); b.style.left = `${roomy ? x + Math.min(120, innerWidth * 0.075) : Math.max(10, Math.min(innerWidth - w - 10, x - w * 0.78))}px`; b.style.top = `${roomy ? y - 40 : Math.max(98, 164 - b.offsetHeight + Math.max(0, y - 230))}px`; }
if (world) {
  let stopped = 0; const pause = pausing({ can: () => playing, change: (on) => { if (on) stopped = performance.now(); else quietAt += performance.now() - stopped; }, cover: true });
  const resize = () => world.resize(innerWidth, innerHeight); addEventListener('resize', resize); resize(); let last = 0; const tick = (dt, show) => { ready?.step(dt); world.draw(dt, show); if (!pause.on) bubble(); };
  const frame = (now) => { if (!window.__still) requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; tick(pause.on ? 0 : dt); }; requestAnimationFrame(frame); Object.assign(window, { __deck: { world, tick, choose, get g() { return g; }, get open() { return turnOpen; }, get ready() { return ready; }, start } });
}
