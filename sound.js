// The effects are made on the spot. The tune is table.mp3, which repeats without a gap.
let ctx = null, out = null, noise = null, tune = null, muted = false; const LOOP = 46.1538;
export function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    tune = ctx.createGain(); tune.gain.value = 0.26; tune.connect(out); fetch(new URL('./table.mp3', import.meta.url)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.5; s.loopEnd = 0.5 + LOOP; s.connect(tune); s.start(0, 0.5); }).catch(() => {});
  }
  ctx.resume();
}
export function mute(on) { muted = on; if (out) out.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.03); }
/** The tune drops away while you're trying to remember */
export const hush = (on) => tune?.gain.setTargetAtTime(on ? 0.12 : 0.26, ctx.currentTime, 0.4);
let resting = false; /** Stops and starts every sound, for the pause button */
export const rest = (on) => { resting = on; if (ctx) on ? ctx.suspend() : ctx.resume(); };
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden || resting ? ctx.suspend() : ctx.resume(); });
function tone(from, to, length, volume, type = 'sine', wait = 0) { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + length); o.connect(g).connect(out); o.start(t); o.stop(t + length + 0.03); }
function hiss(length, volume, from, to = from, wait = 0) { if (!ctx) return; const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + wait; n.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + length); n.connect(f).connect(g).connect(out); n.start(t, Math.random() * 0.5, length + 0.05); }
const C = (n) => 523.25 * 2 ** (n / 12);
export const fx = {
  flick: () => hiss(0.07, 0.2, 2600, 1400), turn: () => { hiss(0.09, 0.22, 1500, 3200); tone(210, 170, 0.05, 0.05, 'triangle', 0.02); }, whoosh: () => hiss(0.6, 0.16, 400, 1300),
  match: (n) => { const r = [0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, n - 1)]; for (const [i, k] of [0, 4, 7].entries()) { tone(C(r + k), C(r + k), 0.5, 0.075, 'triangle', i * 0.07); tone(C(r + k + 12), C(r + k + 12), 0.3, 0.018, 'sine', i * 0.07); } },
  miss: () => { tone(230, 150, 0.22, 0.12, 'triangle'); tone(190, 104, 0.4, 0.12, 'triangle', 0.17); }, snuff: () => hiss(0.45, 0.2, 3400, 700, 0.1), light: () => { hiss(0.25, 0.14, 900, 3000); tone(C(7), C(12), 0.4, 0.05, 'sine', 0.05); },
  caw: () => { for (const w of [0, 0.24]) { tone(560, 330, 0.17, 0.09, 'sawtooth', w); hiss(0.15, 0.11, 1700, 1100, w); } }, eye: () => { for (let i = 0; i < 7; i++) tone(C(12 + i * 2), C(12 + i * 2), 0.5, 0.03, 'sine', i * 0.05); },
  won: () => { for (const [i, n] of [0, 4, 7, 12, 9, 12, 16].entries()) tone(C(n), C(n), i === 6 ? 0.9 : 0.24, 0.075, 'triangle', i * 0.1); }, lost: () => { for (const [i, n] of [0, -1, -2, -5].entries()) tone(C(n - 12), C(n - 12), i === 3 ? 1.1 : 0.32, 0.12, 'triangle', i * 0.24); }, tick: () => tone(980, 900, 0.04, 0.03, 'triangle'),
};
