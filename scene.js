// Draws the room, the table and the cards. It's told what happens and never decides anything itself.
import { AdditiveBlending, CanvasTexture, Color, Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PointLight, Raycaster, Scene, SpotLight, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer } from './vendor/three.js';
import { NAMES, paintBack, paintFace, texture } from './cards.js';
import { CARD, cardParts, makeCandle, makeCrow, makeFox, makeRoom, makeTable } from './models.js';
const GAP = 0.17, FIRST = 1.5; // where the first row's middle is, from the table's far edge
const smooth = (t) => t * t * (3 - 2 * t), back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function makeScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = NeutralToneMapping; renderer.shadowMap.enabled = true;
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, 0.1, 90); scene.background = new Color('#1a0f1e'); scene.fog = new Fog('#1a0f1e', 16, 42);
  const hemi = new HemisphereLight('#c9b6ff', '#5a3524', 0.9), lamp = new SpotLight('#ffe2b4', 190, 40, 0.86, 0.75, 1.75); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.03; lamp.shadow.camera.near = 2; lamp.shadow.camera.far = 24; scene.add(hemi, lamp, lamp.target);
  const table = makeTable(13.4, 22), fox = makeFox(), crow = makeCrow(); scene.add(makeRoom(), table.root, fox.root, crow.root);

  // ---------- candles ----------
  const glowMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.2, '#ffffff66'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  const sprite = (colour, size, opacity) => { const s = new Sprite(new SpriteMaterial({ map: glowMap, color: colour, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false })); s.scale.setScalar(size); return s; };
  const candles = Array.from({ length: 5 }, (_, i) => { const c = makeCandle(), halo = sprite('#ff9d45', 1.5, 0.5); halo.material.depthTest = false; halo.position.y = 0.56; c.root.add(halo); scene.add(c.root); return { ...c, halo, lit: 1, want: 1, i }; }), warm = [-1, 1].map((s) => { const l = new PointLight('#ff9a4a', 9, 9, 1.6); l.position.set(s * 2, 1.1, 0.5); scene.add(l); return l; });

  // ---------- cards ----------
  const parts = cardParts(), edge = new MeshStandardMaterial({ color: '#efe0bd', roughness: 0.8 }), backs = new MeshStandardMaterial({ map: texture(paintBack()), roughness: 0.62 }), faces = {}; for (const id of Object.keys(NAMES)) { const map = texture(paintFace(id)); faces[id] = new MeshStandardMaterial({ map, roughness: 0.78, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.1 }); }
  const glowPlane = new PlaneGeometry(2.3, 2.9).rotateX(-Math.PI / 2), board = new Group(); scene.add(board); let cards = [], cols = 3, rows = 2, wide = true, count = 6; const deck = new Vector3(0, 0.1, 0.1), ray = new Raycaster(), hot = { slot: -1, key: false };
  const grid = (n) => { const w = { 6: [3, 2], 8: [4, 2], 12: [4, 3], 15: [5, 3], 18: [6, 3], 21: [7, 3], 24: [8, 3] }[n], t = { 6: [2, 3], 8: [2, 4], 12: [3, 4], 15: [3, 5], 18: [3, 6], 21: [3, 7], 24: [4, 6] }[n]; return camera.aspect > 1.05 ? w : camera.aspect > 0.75 && n > 12 ? { 15: [5, 3], 18: [6, 3], 21: [7, 3], 24: [6, 4] }[n] : t; };
  const spot = (i) => new Vector3(((i % cols) - (cols - 1) / 2) * (CARD.w + GAP), 0.03, FIRST + Math.floor(i / cols) * (CARD.h + GAP));

  function makeCard(id, slot) {
    const root = new Group(), flip = new Group(), body = new Group(); body.rotation.x = -Math.PI / 2; for (const [k, m] of [['edge', edge], ['front', faces[id]], ['back', backs]]) { const x = new Mesh(parts[k], m); x.castShadow = k === 'edge'; x.receiveShadow = true; body.add(x); }
    flip.add(body); root.add(flip); root.position.copy(deck); board.add(root); const c = { id, slot, root, flip, up: 0, lift: 0, hover: 0, tilt: 0, twist: 0, gone: false }; for (const m of body.children) m.userData.card = c; c.halo = new Mesh(glowPlane, new MeshBasicMaterial({ map: glowMap, color: '#ffd45e', blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); c.halo.position.y = 0.006; root.add(c.halo); return c;
  }
  const at = (slot) => cards.find((c) => c.slot === slot && !c.gone);

  // ---------- moving things: every movement runs on the game's own clock ----------
  let clock = 0; const moving = new Set(); const tween = (time, f, ease = smooth, wait = 0) => new Promise((done) => { moving.add({ from: clock + wait, time, f, ease, done }); }), pause = (t) => tween(t, () => {});
  const turn = (c, up, time = 0.34, wait = 0) => { const from = c.up; if (from === up) return Promise.resolve(); return tween(time, (k) => { c.up = from + (up - from) * k; c.lift = Math.sin(k * Math.PI) * 0.62; }, smooth, wait); };
  const fly = (c, to, time, { high = 1, wait = 0, spin = 0, ease = smooth } = {}) => { let from = null; return tween(time, (k) => { from ??= c.root.position.clone(); c.root.position.lerpVectors(from, to, k); c.lift = Math.sin(k * Math.PI) * high; c.twist = spin * (1 - k); }, ease, wait); };

  // ---------- sparks ----------
  const sparks = []; function burst(p, colour, n = 12, up = 2.6) { for (let i = 0; i < n; i++) { const s = sprite(colour, 0.2, 1); s.position.copy(p); s.position.y += 0.2; scene.add(s); const a = (i / n) * 6.283 + i; sparks.push({ s, v: new Vector3(Math.cos(a) * (0.6 + (i % 3) * 0.5), up + (i % 4) * 0.5, Math.sin(a) * (0.6 + (i % 3) * 0.4)), life: 1 }); } }
  function smoke(p) { for (let i = 0; i < 7; i++) { const s = new Sprite(new SpriteMaterial({ map: glowMap, color: '#b9a9c4', transparent: true, opacity: 0.35, depthWrite: false })); s.scale.setScalar(0.3); s.position.copy(p); s.position.y += 0.55; scene.add(s); sparks.push({ s, v: new Vector3(Math.sin(i * 2.4) * 0.16, 0.55 + i * 0.1, 0), life: 1.5, puff: true }); } }

  // ---------- the two players ----------
  const mood = { fox: 'calm', crow: 'calm', foxT: 0, crowT: 0, look: new Vector3(0, 0, 3), wing: 0, talk: 0 }; const feel = (who, what) => { mood[who] = what; mood[`${who}T`] = 0; };
  function act(dt) {
    const t = clock, { fox: fm, crow: cm } = mood; mood.foxT += dt; mood.crowT += dt; const ft = mood.foxT, ct = mood.crowT, blink = (o, gap) => { const b = (t + o) % gap; return b < 0.14 ? Math.sin((b / 0.14) * Math.PI) : 0; };
    if (ft > 1.6 && fm !== 'calm' && fm !== 'lost' && fm !== 'proud') mood.fox = 'calm'; if (ct > 1.8 && cm !== 'calm' && cm !== 'gloat' && cm !== 'shuffle') mood.crow = 'calm';
    const aim = (who) => { const p = who.root.position, s = who.root.scale.x; return [Math.atan2(mood.look.x - p.x, mood.look.z - p.z + 1.2) - who.root.rotation.y, Math.min(0.5, 1.4 * s / Math.max(2, mood.look.z - p.z))]; };
    { const [y, x] = aim(fox), joy = fm === 'happy' || fm === 'proud', sad = fm === 'sad' || fm === 'lost', hop = joy ? Math.abs(Math.sin(ft * 9)) * 0.16 * (fm === 'proud' ? 1 : Math.max(0, 1 - ft / 1.2)) : 0; fox.body.position.y = near(fox.body.position.y, hop + Math.sin(t * 2.1) * 0.012 - (sad ? 0.1 : 0), 18, dt);
      fox.head.rotation.set(near(fox.head.rotation.x, joy ? -0.12 : sad ? 0.42 : x * 0.75, 8, dt), near(fox.head.rotation.y, joy ? 0 : y * 0.7, 6, dt), near(fox.head.rotation.z, fm === 'think' ? 0.2 : Math.sin(t * 0.8) * 0.03, 6, dt)); fox.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = near(e.rotation.z, (sad ? -1.05 : joy ? -0.12 : -0.3) * s, 10, dt); e.rotation.x = near(e.rotation.x, sad ? -0.3 : Math.max(0, Math.sin(t * 1.7 + i * 2) - 0.96) * 6, 12, dt); });
      fox.eyes.shut(joy ? 0.72 : sad ? 0.35 : blink(0, 3.7)); fox.eyes.look(0, 0); fox.arms.forEach((a, i) => { a.rotation.x = near(a.rotation.x, joy ? -1.5 + Math.sin(ft * 18 + i * 3) * 0.2 : 0, 12, dt); a.rotation.z = near(a.rotation.z, joy ? (i ? 0.35 : -0.35) : 0, 10, dt); }); fox.tail.rotation.y = Math.sin(t * (joy ? 11 : 1.8)) * (joy ? 0.35 : 0.12); }
    { const [y, x] = aim(crow), laugh = cm === 'laugh' || cm === 'gloat', cross = cm === 'cross', shuf = cm === 'shuffle'; crow.body.position.y = near(crow.body.position.y, laugh ? Math.abs(Math.sin(ct * 13)) * 0.09 : Math.sin(t * 1.7 + 1) * 0.014, 20, dt); crow.body.rotation.z = cross ? Math.sin(ct * 34) * 0.035 * Math.max(0, 1 - ct) : 0;
      crow.head.rotation.set(near(crow.head.rotation.x, laugh ? -0.3 : cross ? 0.16 : x * 0.7, 9, dt), near(crow.head.rotation.y, laugh ? 0 : y * 0.7, 6, dt), near(crow.head.rotation.z, Math.sin(t * 0.6 + 2) * 0.07, 5, dt)); mood.talk = Math.max(0, mood.talk - dt); crow.jaw.rotation.x = near(crow.jaw.rotation.x, laugh ? 0.3 + Math.sin(ct * 26) * 0.2 : cross ? 0.3 : mood.talk ? 0.12 + Math.abs(Math.sin(t * 15)) * 0.24 : 0, 24, dt);
      crow.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = near(b.rotation.z, (cross ? 0.62 : laugh ? 0.05 : 0.32) * s, 12, dt); b.position.y = near(b.position.y, laugh ? 0.36 : cross ? 0.27 : 0.3, 12, dt); }); crow.eyes.shut(laugh ? 0.6 : 0.12 + 0.88 * blink(1.3, 4.4)); const l = Math.sin(t * 0.7) > 0.93 ? 0.45 : 0; crow.eyes.look(l, 0); crow.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.x = near(w.rotation.x, shuf ? -0.75 + Math.sin(t * 10 + i * 2.4) * 0.28 : cross ? -0.5 : 0, 14, dt); w.rotation.z = near(w.rotation.z, laugh ? 0.5 * s + Math.sin(ct * 13) * 0.1 : shuf ? 0.2 * s : 0, 12, dt); }); crow.crown.rotation.z = Math.sin(t * 13) * (laugh ? 0.06 : 0); crow.crown.position.y = near(crow.crown.position.y, cross && ct < 0.25 ? 0.62 : 0.42, 20, dt); }
  }

  // ---------- fitting the view: the grid, the candles and both players always stay on screen ----------
  const view = { pos: new Vector3(0, 9, 12), look: new Vector3(0, 0, 2), want: null, title: true, side: 1.7 }; let W = 1, H = 1, set = false;
  function frame() {
    const tall = camera.aspect < 0.75, half = Math.max(((cols - 1) / 2) * (CARD.w + GAP) + CARD.w / 2, tall ? 1.55 : 2.6), far = FIRST + (rows - 1) * (CARD.h + GAP) + CARD.h / 2, angle = view.title ? 0.42 : tall ? 0.94 : 0.86; view.side = view.title ? (tall ? 0.92 : 1.75) : Math.min(half * 0.62, tall ? 0.95 : 2.5); const size = tall ? 0.82 : 1.05;
    const pts = view.title ? [[-half * 0.8, 0, 0.4], [half * 0.8, 0, 0.4], [0, 2.15 * size, -0.9]] : [[-half, 0, far], [half, 0, far], [-half, 0, FIRST], [half, 0, FIRST], [0, 2.15 * size, -0.9]], dir = new Vector3(0, Math.sin(angle), Math.cos(angle)), probe = camera.clone(); probe.clearViewOffset(); let lo = 2, hi = 60, z = 1; const top = view.title ? (tall ? 0.72 : 0.8) : 1 - 2 * (tall ? 172 : 62) / H, low = view.title ? (tall ? 0.02 : -0.12) : -1 + 2 * (tall ? 122 : 84) / H, side = 1 - 44 / W;
    for (let k = 0; k < 26; k++) { const d = (lo + hi) / 2; let a = 0, b = 0, w = 0; for (let j = 0; j < 7; j++) { probe.position.set(0, 0, z).addScaledVector(dir, d); probe.lookAt(0, 0, z); probe.updateMatrixWorld(); probe.updateProjectionMatrix(); a = -9; b = 9; w = 0; for (const q of pts) { const v = new Vector3(...q).project(probe); a = Math.max(a, v.y); b = Math.min(b, v.y); w = Math.max(w, Math.abs(v.x)); } z -= (((a + b) / 2 - (top + low) / 2) * d * 0.3); } if (a - b > top - low || w > side) lo = d; else hi = d; }
    view.want = { pos: new Vector3(0, 0, z).addScaledVector(dir, hi), look: new Vector3(0, 0, z), size };
  }
  function resize(w, h) { W = w; H = h; const small = Math.min(w, h) < 520; renderer.setPixelRatio(Math.min(small ? 2.5 : 2, devicePixelRatio || 1, Math.sqrt(3.6e6 / (w * h)))); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); [cols, rows] = grid(count); for (const c of cards) if (!c.gone) c.root.position.copy(spot(c.slot)); frame(); set = false; }

  let calm = 0;
  function draw(dt, show = true) {
    clock += dt; for (const m of [...moving]) { const k = (clock - m.from) / m.time; if (k < 0) continue; m.f(m.ease(Math.min(1, k)), Math.min(1, k)); if (k >= 1) { moving.delete(m); m.done(); } } act(dt); const w = view.want; if (!set) { view.pos.copy(w.pos); view.look.copy(w.look); set = true; } view.pos.lerp(w.pos, 1 - Math.exp(-3.2 * dt)); view.look.lerp(w.look, 1 - Math.exp(-3.2 * dt)); camera.position.copy(view.pos); camera.position.x += Math.sin(clock * 0.25) * 0.12; camera.lookAt(view.look); const away = view.pos.distanceTo(view.look); scene.fog.near = away + 7; scene.fog.far = away + 32;
    for (const [who, s, lean] of [[fox, -1, 0.24], [crow, 1, -0.24]]) { who.root.position.set(near(who.root.position.x, view.side * s, 4, dt), 0.05, -0.95); who.root.scale.setScalar(w.size); who.root.rotation.y = lean; }
    const room = Math.max(1.1, view.side * 0.86); let alive = 0; candles.forEach((c) => { c.root.position.set(near(c.root.position.x, ((c.i - 2) / 2) * room, 4, dt), 0.01, 0.3 + (c.i % 2 ? 0.0 : 0.12)); c.lit = near(c.lit, c.want, 7, dt); const f = c.lit * (0.92 + Math.sin(clock * 11 + c.i * 2) * 0.05 + Math.sin(clock * 23 + c.i) * 0.04); alive += c.lit; c.flame.visible = c.lit > 0.03; c.flame.scale.set(c.lit, f, c.lit); c.flame.rotation.z = Math.sin(clock * 3 + c.i) * 0.08; c.halo.material.opacity = 0.42 * f; });
    calm = near(calm, alive / 5, 4, dt); warm.forEach((l, i) => { l.intensity = 4.2 * calm * (0.95 + Math.sin(clock * 9 + i * 2) * 0.05); l.position.x = (i ? 1 : -1) * room * 0.7; }); hemi.intensity = 0.5 + 0.28 * calm; lamp.intensity = 150 + 75 * calm; lamp.position.set(0.6, 9.5, view.title ? 3 : view.look.z + 1.4); lamp.target.position.set(0, 0, view.title ? 0 : view.look.z - 0.2);
    for (const c of cards) { c.hover = near(c.hover, hot.slot === c.slot && !c.gone ? 1 : 0, 16, dt); c.flip.position.y = c.lift + c.hover * 0.13; c.flip.rotation.set(c.hover * 0.1, c.twist, Math.PI * (1 - c.up) + c.tilt); c.halo.material.opacity = near(c.halo.material.opacity, c.glow ? 1 : c.hover * (hot.key ? 0.9 : 0.4), 9, dt); }
    for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.life -= dt * (p.puff ? 0.9 : 1.4); if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); sparks.splice(i, 1); continue; } if (!p.puff) p.v.y -= 6 * dt; else p.s.scale.addScalar(dt * 0.5); p.s.position.addScaledVector(p.v, dt); p.s.material.opacity = Math.min(1, p.life) * (p.puff ? 0.3 : 1); }
    camera.updateMatrixWorld(); if (show) renderer.render(scene, camera); else scene.updateMatrixWorld();
  }

  return {
    draw, resize, pause, feel, mood, hot, cards: () => cards, at, get cols() { return cols; }, get rows() { return rows; }, burst: (slot, colour, n) => burst(spot(slot), colour, n), say: (t) => { mood.talk = t; },
    title(on) { view.title = on; frame(); }, candles(n) { candles.forEach((c, i) => { const on = i < n; if (c.want && !on) smoke(c.root.position); if (!c.want && on) burst(c.root.position, '#ffb35c', 8, 1.6); c.want = on ? 1 : 0; }); },
    /** Throws the cards out face down, one by one */
    async deal(ids, flick) { for (const c of cards) board.remove(c.root); count = ids.length; [cols, rows] = grid(count); frame(); deck.set(view.side, 0.5, -0.2); cards = ids.map(makeCard); feel('crow', 'shuffle'); await pause(0.25); const gap = Math.min(0.09, 1.1 / ids.length); await Promise.all(cards.map((c, i) => { const j = fly(c, spot(i), 0.46, { wait: i * gap, high: 0.7, spin: 5 }); pause(0.01 + i * gap).then(() => flick(i)); return j; })); feel('crow', 'calm'); },
    async turnAll(up, sound) { const live = cards.filter((c) => !c.gone); await Promise.all(live.map((c) => { const p = spot(c.slot), wait = (p.x + 5) * 0.035 + (p.z - FIRST) * 0.03; pause(wait + 0.01).then(sound); return turn(c, up, 0.36, wait); })); },
    turn: (slot, up) => turn(at(slot), up), glow(slots, on) { for (const s of slots) { const c = at(s); if (c) c.glow = on; } },
    /** The crow moves cards about, face down */
    async trick({ kind, moves }, speed, sound) {
      feel('crow', 'shuffle'); const list = moves.map(([a, b]) => [at(a), b]); sound(); if (kind !== 'turn') { for (const [c] of list) c.glow = true; await pause(0.35); }
      if (kind === 'turn') { const mid = spot(0).add(spot(cards.length - 1)).multiplyScalar(0.5); await tween(1.7 * speed, (k) => { for (const [c] of list) { const p = spot(c.slot).sub(mid), a = k * Math.PI; c.root.position.set(mid.x + p.x * Math.cos(a) + p.z * Math.sin(a), 0.03, mid.z - p.x * Math.sin(a) + p.z * Math.cos(a)); c.twist = a; c.lift = Math.sin(k * Math.PI) * 0.35; } }); for (const [c] of list) c.twist = 0; }
      else await tween(0.95 * speed, (k) => { list.forEach(([c, to], i) => { const a = spot(c.slot), b = spot(to), side = new Vector3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(Math.sin(k * Math.PI) * 0.55); c.root.position.lerpVectors(a, b, k).add(side); c.lift = Math.sin(k * Math.PI) * (0.35 + i * 0.22); }); });
      for (const [c, to] of list) { c.slot = to; c.root.position.copy(spot(to)); c.lift = 0; c.glow = false; } feel('crow', 'calm');
    },
    /** Won cards fly to the fox. The crow's own card flies back to him. */
    async take(slots, to = 'fox') { const list = slots.map(at); list.forEach((c) => { c.gone = true; c.glow = false; }); const end = new Vector3(to === 'fox' ? -view.side : view.side, 0.9, -0.55); await Promise.all(list.map((c, i) => { const s = c.root.scale; tween(0.55, (k) => s.setScalar(1 - k * 0.85), smooth, i * 0.07); return fly(c, end, 0.55, { high: 1.3, wait: i * 0.07, spin: 2 }).then(() => { c.root.visible = false; }); })); },
    shake: async (slots) => { const l = slots.map(at); await tween(0.42, (k, r) => { for (const c of l) c.tilt = Math.sin(r * 26) * 0.09 * (1 - r); }); }, async sweep() { const l = cards.filter((c) => !c.gone); await Promise.all(l.map((c, i) => { c.gone = true; const s = c.root.scale; tween(0.5, (k) => s.setScalar(1 - k * 0.85), smooth, i * 0.03); return fly(c, new Vector3(view.side, 0.8, -0.5), 0.5, { wait: i * 0.03, high: 0.8 }); })); },
    pick(x, y) { ray.setFromCamera(new Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), camera); const hit = ray.intersectObjects(cards.filter((c) => !c.gone).map((c) => c.flip), true)[0]; return hit ? hit.object.userData.card.slot : -1; },
    lookAt(slot) { if (slot < 0) mood.look.set(0, 0, 3); else mood.look.copy(spot(slot)); }, screen(who) { const r = who === 'crow' ? crow : fox, v = new Vector3(0, who === 'crow' ? 1.3 : 1.2, 0.3).applyMatrix4(r.root.matrixWorld).project(camera); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; }, place(slot) { const v = spot(slot).project(camera); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; },
    snap() { set = false; }, busy: () => moving.size,
  };
}
