// The fox, the Crow King and everything on and around the table, built in code. Both players face +z, towards you.
import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, mergeGeometries } from './vendor/three.js';
import { joint, loft, mesh, tint, tower } from './kit.js';
const join = (...g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x))), ball = (r, c, x, y, z, d = 2) => tint(new IcosahedronGeometry(r, d), c).translate(x, y, z), lump = (r, c, x, y, z, sx, sy, sz, d = 2) => tint(new IcosahedronGeometry(r, d), c).scale(sx, sy, sz).translate(x, y, z);

/** Eyes that can look about and blink */
function eyes(gap, y, z, r, white, iris) {
  const all = [-1, 1].map((s) => { const j = joint(gap * s, y, z, mesh(ball(r, white, 0, 0, 0), undefined, false)), pupil = mesh(join(lump(r * 0.56, iris, 0, 0, r * 0.62, 1, 1, 0.6), ball(r * 0.17, '#ffffff', r * 0.2, r * 0.24, r * 0.96, 1)), undefined, false); j.add(pupil); return { j, pupil }; });
  return { all, look: (x, y2) => all.forEach(({ pupil }) => pupil.rotation.set(-y2, x, 0)), shut: (k) => all.forEach(({ j }) => { j.scale.y = Math.max(0.06, 1 - k); }) };
}

export function makeFox() {
  const FUR = '#f47a26', DARK = '#cf5a18', CREAM = '#fff1dc', SOCK = '#43262b', SCARF = '#1fa89c', SCARF2 = '#168279', root = new Group(), body = joint(0, 0, 0), head = joint(0, 1.13, 0.06);
  body.add(mesh(join(
    tower([[-0.5, 0, 0, 0.4, 0.46, FUR], [0, 0, 0, 0.41, 0.47, FUR], [0.45, 0, 0, 0.34, 0.39, FUR], [0.86, 0, 0, 0.22, 0.25, FUR]], 12).rotateY(-Math.PI / 2), lump(0.32, CREAM, 0, 0.3, 0.17, 0.86, 1.5, 0.86),
    tint(new TorusGeometry(0.25, 0.105, 8, 18), SCARF).rotateX(Math.PI / 2).scale(1.08, 1, 1).translate(0, 0.86, 0.02), lump(0.1, SCARF2, 0.17, 0.8, 0.27, 1, 1, 0.8), loft([[0, 0, 0, 0.05, 0.1, SCARF], [0.42, 0, 0, 0.035, 0.13, SCARF2]], 6).rotateY(Math.PI / 2).rotateX(1.35 + Math.PI).rotateZ(0.12).translate(0.19, 0.77, 0.31),
  )));
  const ear = (s) => { const j = joint(0.27 * s, 0.34, -0.02, mesh(join(tint(new ConeGeometry(0.17, 0.46, 9), FUR).scale(1, 1, 0.5).translate(0, 0.17, 0), tint(new ConeGeometry(0.075, 0.2, 9), SOCK).scale(1, 1, 0.62).translate(0, 0.31, 0), tint(new ConeGeometry(0.1, 0.27, 9), '#ffd9bd').scale(1, 1, 0.4).translate(0, 0.12, 0.062)))); j.rotation.z = -0.3 * s; return j; }, ears = [ear(-1), ear(1)];
  head.add(mesh(join(lump(0.42, FUR, 0, 0.12, 0, 1.08, 0.9, 0.92, 3), lump(0.27, CREAM, 0.2, -0.01, 0.17, 1, 0.74, 0.85), lump(0.27, CREAM, -0.2, -0.01, 0.17, 1, 0.74, 0.85), loft([[0.2, 0.02, 0, 0.17, 0.2, FUR], [0.46, 0, 0, 0.105, 0.12, FUR], [0.6, -0.01, 0, 0.062, 0.07, FUR]], 10).rotateY(-Math.PI / 2), loft([[0.2, -0.06, 0, 0.12, 0.2, CREAM], [0.46, -0.05, 0, 0.075, 0.115, CREAM], [0.6, -0.035, 0, 0.045, 0.066, CREAM]], 10).rotateY(-Math.PI / 2), lump(0.07, '#24161c', 0, 0.025, 0.63, 1.15, 0.85, 0.8))), ...ears);
  const see = eyes(0.17, 0.2, 0.325, 0.082, '#24161c', '#24161c'); head.add(...see.all.map((e) => e.j));
  const arm = (s) => { const j = joint(0.36 * s, 0.56, 0.08), hand = joint(0.04 * s, -0.42, 0.3); j.add(mesh(join(loft([[0, 0, 0, 0.115, 0.115, FUR], [0.3, 0, 0, 0.1, 0.1, DARK], [0.5, 0, 0, 0.085, 0.085, SOCK]], 8).rotateY(-Math.PI / 2).rotateX(0.95).translate(0, 0, 0))), hand); hand.add(mesh(lump(0.12, SOCK, 0, 0, 0.08, 1, 0.75, 1.25))); return j; }, arms = [arm(-1), arm(1)];
  const tail = joint(0.3, -0.1, -0.35, mesh(join(loft([[0, 0, 0, 0.08, 0.08, FUR], [0.3, 0.05, 0, 0.2, 0.2, FUR], [0.62, 0.22, 0, 0.27, 0.27, FUR], [0.86, 0.44, 0, 0.23, 0.23, FUR]], 10), loft([[0.85, 0.43, 0, 0.232, 0.232, CREAM], [1.0, 0.62, 0, 0.15, 0.15, CREAM], [1.08, 0.8, 0, 0.02, 0.02, CREAM]], 10)))); tail.rotation.z = 0.5;
  body.add(head, ...arms, tail); root.add(body); return { root, body, head, ears, eyes: see, arms, tail };
}

export function makeCrow() {
  const COAT = '#3b2c63', DEEP = '#281c47', VEST = '#a3283f', GOLD = '#f6c445', BEAK = '#f39a2b', root = new Group(), body = joint(0, 0, 0), head = joint(0, 1.28, 0.05);
  body.add(mesh(join(
    tower([[-0.5, 0, 0, 0.5, 0.58, COAT], [0.05, 0, 0, 0.52, 0.6, COAT], [0.6, 0, 0, 0.42, 0.48, COAT], [1.02, 0, 0, 0.25, 0.28, DEEP]], 12).rotateY(-Math.PI / 2), lump(0.42, VEST, 0, 0.25, 0.19, 0.84, 1.45, 0.88), ...[0.05, 0.3, 0.55].map((y) => ball(0.04, GOLD, 0, y, 0.585 - Math.abs(y - 0.25) * 0.2, 1)),
    tint(new ConeGeometry(0.13, 0.22, 4), GOLD).rotateZ(-Math.PI / 2).scale(1, 1, 0.45).translate(0.12, 0.98, 0.34), tint(new ConeGeometry(0.13, 0.22, 4), GOLD).rotateZ(Math.PI / 2).scale(1, 1, 0.45).translate(-0.12, 0.98, 0.34), ball(0.06, '#c98a1c', 0, 0.98, 0.37, 1),
  )));
  const tuft = (x, z, a, b) => tint(new ConeGeometry(0.07, 0.3, 5), DEEP).rotateX(a).rotateZ(b).translate(x, 0.05, z), jaw = joint(0, -0.03, 0.3, mesh(tint(new ConeGeometry(0.13, 0.42, 8), '#c9701a').rotateX(Math.PI / 2 + 0.12).scale(1, 0.5, 1).translate(0, -0.04, 0.16)));
  const crown = joint(0, 0.42, -0.03, mesh(join(tint(new CylinderGeometry(0.29, 0.25, 0.15, 14, 1, false), GOLD).translate(0, 0.05, 0), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + 0.22; return join(tint(new ConeGeometry(0.085, 0.22, 4), GOLD).translate(Math.sin(a) * 0.25, 0.2, Math.cos(a) * 0.25), ball(0.034, i % 2 ? '#e8374a' : '#3fc2b4', Math.sin(a) * 0.255, 0.33, Math.cos(a) * 0.255, 1)); })), new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.35, metalness: 0.35 })));
  head.add(mesh(join(lump(0.42, COAT, 0, 0.08, 0, 1, 1, 0.98, 3), tuft(0.36, -0.06, -0.5, -1.9), tuft(-0.36, -0.06, -0.5, 1.9), loft([[0.24, 0.05, 0, 0.15, 0.17, BEAK], [0.5, 0.02, 0, 0.1, 0.11, BEAK], [0.76, -0.07, 0, 0.03, 0.03, '#d97f1a'], [0.82, -0.13, 0, 0.004, 0.004, '#d97f1a']], 9).rotateY(-Math.PI / 2))), jaw, crown);
  const see = eyes(0.185, 0.17, 0.3, 0.115, '#fff3c4', '#160d22'); head.add(...see.all.map((e) => e.j)); const brows = [-1, 1].map((s) => { const j = joint(0.185 * s, 0.3, 0.37, mesh(tint(new BoxGeometry(0.27, 0.065, 0.09), '#160d22'), undefined, false)); j.rotation.z = 0.32 * s; return j; }); head.add(...brows);
  const wing = (s) => { const j = joint(0.5 * s, 0.75, 0); const f = Array.from({ length: 4 }, (_, i) => loft([[0, 0, 0, 0.05, 0.1, i % 2 ? COAT : DEEP], [0.34, 0, 0, 0.045, 0.13, i % 2 ? COAT : DEEP], [0.62 - i * 0.05, 0, 0, 0.01, 0.035, DEEP]], 6).rotateY(-Math.PI / 2).rotateX(1.0 - i * 0.05).rotateY((i - 1.5) * 0.24 * -1).translate((i - 1.5) * -0.05, -0.27, 0.16)); j.add(mesh(join(loft([[-0.05, 0, 0, 0.14, 0.14, COAT], [0.42, 0, 0, 0.12, 0.12, COAT]], 8).rotateY(-Math.PI / 2).rotateX(1.05), ...f))); return j; }, wings = [wing(-1), wing(1)];
  body.add(head, ...wings); root.add(body); return { root, body, head, jaw, crown, eyes: see, brows, wings };
}

const slab = (w, h, r, x = -w / 2, y = -h / 2) => { const s = new Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
export const CARD = { w: 1, h: 1.4, thick: 0.035 };
/** One card, lying in the xy plane with its face towards +z */
export function cardParts() {
  const s = slab(CARD.w, CARD.h, 0.085), face = new ShapeGeometry(s, 5), uv = face.attributes.uv, p = face.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / CARD.w + 0.5, p.getY(i) / CARD.h + 0.5);
  return { edge: new ExtrudeGeometry(s, { depth: CARD.thick, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -CARD.thick / 2), front: face.clone().translate(0, 0, CARD.thick / 2 + 0.002), back: face.clone().rotateY(Math.PI).translate(0, 0, -CARD.thick / 2 - 0.002) };
}

/** The table's far edge is at z = 0, and it runs towards you */
export function makeTable(w, d) {
  const root = new Group(), flat = (s, depth, colour, y, more = {}) => { const m = new Mesh(new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 18, ...more }), new MeshStandardMaterial({ color: colour, roughness: 0.75 })); m.rotation.x = Math.PI / 2; m.position.y = y; m.receiveShadow = m.castShadow = true; root.add(m); return m; };
  const top = slab(w, d, 2.6, -w / 2, -0.62), hole = slab(w - 0.7, d - 0.7, 2.3, -w / 2 + 0.35, -0.27); top.holes.push(hole); flat(top, 0.34, '#6b3520', 0.1, { bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 });
  const felt = flat(slab(w - 0.6, d - 0.6, 2.3, -w / 2 + 0.3, -0.32), 0.2, '#1f6b52', 0); felt.material.roughness = 1; const line = slab(w - 1.5, d - 1.5, 1.9, -w / 2 + 0.75, 0.13); line.holes.push(slab(w - 1.58, d - 1.58, 1.87, -w / 2 + 0.79, 0.17)); const gold = flat(line, 0.004, '#d9a441', 0.006); gold.castShadow = false; return { root, felt };
}

export function makeCandle() {
  const root = new Group(), wax = mesh(join(tint(new LatheGeometry([[0, 0], [0.21, 0], [0.24, 0.05], [0.2, 0.07], [0.08, 0.06], [0, 0.06]].map(([x, y]) => new Vector2(x, y)), 18), '#c98a2a'), tint(new CylinderGeometry(0.088, 0.1, 0.4, 14), '#fff3d8').translate(0, 0.25, 0), lump(0.045, '#fff3d8', 0.085, 0.33, 0.03, 0.8, 2.1, 0.8, 1), lump(0.04, '#fff3d8', -0.05, 0.36, 0.075, 0.8, 1.7, 0.8, 1), tint(new CylinderGeometry(0.009, 0.009, 0.07, 5), '#2a1a1a').translate(0, 0.48, 0)));
  const flame = new Mesh(new LatheGeometry([[0, 0], [0.03, 0.025], [0.046, 0.07], [0.035, 0.13], [0.014, 0.19], [0, 0.23]].map(([x, y]) => new Vector2(x, y)), 12), new MeshBasicMaterial({ color: '#ffd277', toneMapped: false })); flame.position.y = 0.47; root.add(wax, flame); return { root, flame };
}

export function makeRoom() {
  const root = new Group(), PANEL = '#3b2140', TRIM = '#53304f', g = [], box = (w, h, d, c, x, y, z) => g.push(tint(new BoxGeometry(w, h, d), c).translate(x, y, z));
  box(60, 9, 0.2, '#4a2a4c', 0, 5.6, -5.4); box(60, 3.4, 0.3, PANEL, 0, -0.6, -5.3); box(60, 0.18, 0.5, TRIM, 0, 1.15, -5.2); for (let x = -28; x <= 28; x += 2) { box(1.5, 1.9, 0.12, '#442748', x, -0.1, -5.12); } box(60, 0.2, 40, '#2a1822', 0, -2.4, 12);
  // Shelves of books and bottles on both sides
  let r = 5; const n = () => (r = (r * 16807) % 2147483647) / 2147483647, tone = ['#8f2740', '#1f6b62', '#b8782e', '#4a5fb5', '#6d3f7a', '#c9a24a', '#3e6b3c'];
  for (const s of [-1, 1]) for (const y of [2.1, 3.65]) { box(5.6, 0.14, 0.8, '#6b3520', s * 6.7, y, -4.9); for (let x = -2.6; x < 2.5;) { const w = 0.14 + n() * 0.17, h = 0.65 + n() * 0.45; if (n() > 0.14) box(w, h, 0.5, tone[Math.floor(n() * 7)], s * 6.7 + x + w / 2, y + 0.07 + h / 2, -4.85); else { g.push(ball(0.2, '#6fb0a8', s * 6.7 + x + 0.24, y + 0.26, -4.8, 1)); x += 0.36; } x += w + 0.02; } }
  root.add(mesh(join(...g))); root.children[0].castShadow = false;
  // A round window with the moon in it
  const glass = new Mesh(new SphereGeometry(1.45, 40, 24), new MeshBasicMaterial({ color: '#27356e', toneMapped: false })); glass.scale.z = 0.02; glass.position.set(0, 3.55, -5.2); const moon = new Mesh(new SphereGeometry(0.42, 24, 16), new MeshBasicMaterial({ color: '#fff0c9', toneMapped: false })); moon.scale.z = 0.02; moon.position.set(0.5, 3.95, -5.14);
  const stars = mesh(join(...[[-0.8, 3.9], [-0.35, 4.55], [-0.95, 3.1], [0.85, 3.05], [-0.2, 3.35], [0.25, 2.65]].map(([x, y]) => ball(0.03, '#ffffff', x, y, -5.12, 0))), new MeshBasicMaterial({ color: '#cdd6ff', toneMapped: false }), false); root.add(glass, moon, stars, mesh(join(tint(new TorusGeometry(1.5, 0.13, 8, 40), '#6b3520').translate(0, 3.55, -5.15), tint(new BoxGeometry(0.08, 3, 0.1), '#6b3520').translate(0, 3.55, -5.08), tint(new BoxGeometry(3, 0.08, 0.1), '#6b3520').translate(0, 3.55, -5.08))));
  return root;
}
