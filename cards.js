// The faces of the cards, painted with code. Every symbol has its own shape as well as its own colour.
import { CanvasTexture, SRGBColorSpace } from './vendor/three.js';
const W = 384, H = 538;
const INK = '#2a1a2e', PAPER = '#fbf1da';
/** Each symbol is drawn in a square from -50 to 50. `p` fills or strokes a path written as SVG. */
const ART = {
  sun: ['#e8912a', (p, g) => { for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * Math.PI * 2); p(i % 2 ? 'M-6 -29L0 -44L6 -29Z' : 'M-7 -29L0 -50L7 -29Z', i % 2 ? '#f6b73c' : '#e8912a'); g.restore(); } p('M0 -27A27 27 0 1 1 0 27A27 27 0 1 1 0 -27', '#ffcf4a'); p('M0 -27A27 27 0 0 1 0 27A33 33 0 0 0 0 -27', '#f6b73c'); p('M-11 -5q4 -5 8 0M5 -5q4 -5 8 0M-10 8q11 10 21 0', null, INK, 3); }],
  moon: ['#4a5fb5', (p) => { p('M12 -46A46 46 0 1 0 44 18A38 38 0 0 1 12 -46Z', '#7f97e6'); p('M-8 -40A46 46 0 1 0 44 18A48 48 0 0 1 -8 -40Z', '#5b73cc'); p('M-24 6q5 5 10 0', null, INK, 3); p('M30 -34l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z', '#f6c445'); p('M44 -6l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z', '#f6c445'); }],
  star: ['#c9a012', (p) => { p('M0 -48L14 -17L48 -13L23 10L30 44L0 27L-30 44L-23 10L-48 -13L-14 -17Z', '#f7ce46', '#c9a012', 4); p('M0 -48L14 -17L48 -13L23 10L30 44L0 27Z', '#eab52c'); p('M-10 -2v5M10 -2v5M-7 12q7 6 14 0', null, INK, 3.4); }],
  feather: ['#1c8f8a', (p) => { p('M36 -48C2 -46 -30 -20 -28 20L-18 30C22 30 42 -6 36 -48Z', '#2fb5ac'); p('M36 -48C10 -26 -10 0 -23 25L-18 30C22 30 42 -6 36 -48Z', '#1c8f8a'); p('M36 -48C8 -24 -18 8 -38 48', null, '#0e5b5c', 4); p('M-22 0l12 2M-14 -16l12 2M-2 -30l10 1M20 4l-16 -2M10 18l-14 -1', null, PAPER, 3); }],
  key: ['#a5662a', (p) => { p('M0 -50A21 21 0 1 1 -0.100 -50ZM0 -39A10 10 0 1 0 0.100 -39Z', '#d8903c'); p('M-5 -10h10v56h-10ZM5 24h16v9h-16ZM5 37h12v9h-12Z', '#d8903c'); p('M0 -10h5v56h-5ZM5 29h16v4h-16ZM5 42h12v4h-12Z', '#a5662a'); p('M-9 -9h18v6h-18Z', '#a5662a'); }],
  mushroom: ['#d23b3b', (p) => { p('M-15 2C-13 18 -18 34 -20 44Q0 52 20 44C18 34 13 18 15 2Z', '#f0dcb8'); p('M3 2h12C13 18 18 34 20 44Q12 48 4 48Z', '#d9bf94'); p('M-46 6C-44 -58 44 -58 46 6Q0 20 -46 6Z', '#e64b45'); p('M14 -40C36 -34 45 -16 46 6Q30 12 12 13Q28 -14 14 -40Z', '#c03236'); p('M-22 -16A8 8 0 1 1 -22.100 -16ZM6 -34A7 7 0 1 1 5.900 -34ZM22 -10A6 6 0 1 1 21.900 -10ZM-4 -6A5 5 0 1 1 -4.100 -6Z', PAPER); }],
  fish: ['#2b74b8', (p) => { p('M20 0L50 -24Q42 0 50 24Z', '#1f5a94'); p('M-48 2C-32 -34 10 -36 30 0C10 38 -32 38 -48 2Z', '#3f93dc'); p('M-48 2C-30 12 6 14 30 0C10 38 -32 38 -48 2Z', '#2b74b8'); p('M-10 -27Q4 -44 16 -34L12 -20Z', '#1f5a94'); p('M-18 -16q10 18 0 34', null, '#1f5a94', 3); p('M-30 -9A4 4 0 1 1 -30.100 -9Z', INK); p('M2 -8q6 8 0 16M14 -8q5 8 0 15', null, '#bfe2ff', 3); }],
  bell: ['#b8860b', (p) => { p('M0 34A9 9 0 1 1 -0.100 34Z', '#8a5f10'); p('M0 -40C30 -40 28 -6 32 12C34 22 42 26 42 34H-42C-42 26 -34 22 -32 12C-28 -6 -30 -40 0 -40Z', '#f0bb38'); p('M4 -40C30 -40 28 -6 32 12C34 22 42 26 42 34H12C22 10 22 -22 4 -40Z', '#cf961d'); p('M0 -52A7 7 0 1 1 -0.100 -52Z', '#cf961d'); p('M-33 18Q0 26 33 18', null, '#8a5f10', 4); }],
  acorn: ['#7b4a22', (p) => { p('M-27 -8C-28 24 -10 38 0 48C10 38 28 24 27 -8Z', '#c98242'); p('M6 -8H27C28 24 10 38 0 48C12 30 12 10 6 -8Z', '#a5632c'); p('M-34 -8C-34 -34 34 -34 34 -8Q0 4 -34 -8Z', '#7b4a22'); p('M-2 -27Q0 -42 12 -48', null, '#5a3315', 6); p('M-22 -14l8 -8M-8 -10l12 -14M8 -8l12 -13', null, '#a5703c', 3); }],
  leaf: ['#3e8d3c', (p) => { p('M0 -50C40 -26 40 14 0 36C-40 14 -40 -26 0 -50Z', '#62b551'); p('M0 -50C40 -26 40 14 0 36Z', '#469a42'); p('M0 -40V50', null, '#2a6a30', 4.500); p('M0 -14L18 -26M0 4L22 -10M0 20L18 8M0 -14L-18 -26M0 4L-22 -10M0 20L-18 8', null, '#2a6a30', 3); }],
  apple: ['#b52a4b', (p) => { p('M0 -22C14 -36 44 -28 40 4C37 32 18 50 0 42C-18 50 -37 32 -40 4C-44 -28 -14 -36 0 -22Z', '#dd4263'); p('M22 -30C40 -26 43 -10 40 4C37 32 18 50 0 42C26 32 34 0 22 -30Z', '#b52a4b'); p('M0 -20Q-2 -38 8 -48', null, '#5a3315', 5); p('M8 -34Q20 -54 40 -46Q32 -26 8 -34Z', '#62b551'); p('M-26 -8q2 -10 10 -13', null, '#ffc2cf', 5); }],
  boat: ['#5a4a9c', (p) => { p('M-4 -48V14', null, '#5a3315', 5); p('M2 -46C28 -30 36 -8 38 10H2Z', '#8f7ce0'); p('M-9 -36C-24 -20 -30 -6 -32 10H-9Z', '#b9acf2'); p('M-44 17H46C42 34 30 42 20 42H-20C-34 42 -42 30 -44 17Z', '#a5632c'); p('M-42 24H44C40 36 30 42 20 42H-20C-32 42 -40 32 -42 24Z', '#7b4a22'); p('M-50 48q8 -7 17 0t17 0 17 0 17 0 17 0 15 0', null, '#3f93dc', 4); }],
  candle: ['#d9641c', (p) => { p('M0 -50C16 -30 16 -22 12 -14A13 13 0 0 1 -12 -14C-16 -22 -8 -30 0 -50Z', '#ff9d2e'); p('M0 -34C7 -24 8 -18 5 -13A6 6 0 0 1 -6 -13C-8 -20 -3 -25 0 -34Z', '#ffe27a'); p('M0 -12v8', null, INK, 3); p('M-13 -4H13V34H-13Z', '#f1c987'); p('M3 -4H13V34H3Z', '#d99f55'); p('M-13 -4H-3V6Q-8 13 -13 7Z', '#fff3d6'); p('M-32 32H32Q28 48 0 48T-32 32Z', '#c98a2a'); p('M30 36A9 9 0 1 1 30 50', null, '#c98a2a', 5); }, 'Gives a candle back'],
  eye: ['#7a3fb0', (p, g) => { p('M-50 2C-28 -32 28 -32 50 2C28 34 -28 34 -50 2Z', '#fffaf0', '#7a3fb0', 5); p('M0 -21A22 22 0 1 1 -0.100 -21Z', '#9a5bd6'); p('M0 -21A22 22 0 0 1 0 23A30 30 0 0 0 0 -21Z', '#7a3fb0'); p('M0 -9A10 10 0 1 1 -0.100 -9Z', INK); p('M7 -10A4 4 0 1 1 6.900 -10Z', '#fff'); p('M-34 -30l-6 -9M-13 -38l-3 -11M13 -38l3 -11M34 -30l6 -9', null, '#7a3fb0', 4.500); }, 'Shows you everything'],
  crow: ['#f6c445', (p) => { p('M-26 -44L-27 -24H27L26 -44L13 -33L0 -50L-13 -33Z', '#f6c445'); p('M-34 6C-34 -34 34 -34 34 6C34 40 18 48 0 48S-34 40 -34 6Z', '#6a55a6'); p('M0 -24C30 -24 34 -8 34 6C34 40 18 48 0 48C22 34 24 -6 0 -24Z', '#4d3b80'); p('M-15 -8A9 9 0 1 1 -15.100 -8ZM15 -8A9 9 0 1 1 14.900 -8Z', '#fff6c9'); p('M-12 -3A4 4 0 1 1 -12.100 -3ZM12 -3A4 4 0 1 1 11.900 -3Z', '#160d22'); p('M-27 -13L-5 -5M27 -13L5 -5', null, '#160d22', 5); p('M-13 10H13L0 38Z', '#f39a2b'); p('M-13 10H13L10 17H-10Z', '#ffbe5c'); }, 'Snuffs a candle', true],
};
export const NAMES = { sun: 'Sun', moon: 'Moon', star: 'Star', feather: 'Feather', key: 'Key', mushroom: 'Mushroom', fish: 'Fish', bell: 'Bell', acorn: 'Acorn', leaf: 'Leaf', apple: 'Apple', boat: 'Boat', candle: 'Candle', eye: 'Eye', crow: 'The crow' };

const path = (g) => (d, fill, stroke, width = 4) => { const q = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(q, 'evenodd'); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke(q); } };
const round = (g, inset, r) => { g.beginPath(); g.roundRect(inset, inset, W - inset * 2, H - inset * 2, r); };
export function paintFace(id) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), [colour, draw, words, dark] = ART[id], p = path(g);
  g.fillStyle = dark ? '#1d1430' : PAPER; g.fillRect(0, 0, W, H); const v = g.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 330); v.addColorStop(0, dark ? '#3a2a5c' : '#fffaf0'); v.addColorStop(1, dark ? '#1d143000' : '#f3e2bd'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.strokeStyle = colour; g.lineWidth = 7; round(g, 20, 24); g.stroke(); g.lineWidth = 2; round(g, 31, 17); g.stroke();
  g.save(); g.translate(W / 2, H / 2 - (words ? 18 : 0)); g.scale(2.55, 2.55); draw(p, g); g.restore();
  if (words) { g.fillStyle = dark ? '#ffe3a1' : colour; g.font = '700 31px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif'; g.textAlign = 'center'; g.fillText(words, W / 2, H - 52); }
  else for (const s of [1, -1]) { g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2 + 62, -H / 2 + 64); g.scale(0.42, 0.42); draw(p, g); g.restore(); }
  return c;
}
export function paintBack() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), p = path(g);
  g.fillStyle = '#f3dfb4'; g.fillRect(0, 0, W, H); g.fillStyle = '#8f2740'; round(g, 25, 19); g.fill(); g.save(); round(g, 25, 19); g.clip();
  // rows of feathers, like a wing
  for (let r = -1; r < 13; r++) for (let i = -1; i < 9; i++) { g.save(); g.translate(i * 52 + (r % 2 ? 26 : 0) + 10, r * 44 + 10); p('M-27 -30C-27 12 -10 30 0 38C10 30 27 12 27 -30Z', r % 2 ? '#8f2740' : '#7f2038', '#c98a5a', 2.200); p('M0 -10V32', null, '#c98a5a', 1.600); g.restore(); }
  g.restore(); g.strokeStyle = '#f0c46a'; g.lineWidth = 4; round(g, 34, 14); g.stroke();
  for (const [r, f] of [[84, '#f3dfb4'], [76, '#241536']]) { g.fillStyle = f; g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.fill(); } g.save(); g.translate(W / 2, H / 2 + 1); g.scale(1.16, 1.16); ART.crow[1](p, g); g.restore();
  return c;
}
export function texture(canvas, sharp = 8) { const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; t.anisotropy = sharp; return t; }
