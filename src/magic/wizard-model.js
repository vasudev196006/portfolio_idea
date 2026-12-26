// Pixel wizard: a code-only voxel model. No image data or downloaded meshes.
// Front is +Z, up is +Y, one unit = one voxel. The staff is in the wizard's left hand (+X).
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, SRGBColorSpace, Color } from 'three';

const PAL = {
  robe: '#2f3850', robeHi: '#465374', robeLo: '#1d2236', trim: '#d9953f', cuff: '#d9953f', lining: '#1a0a0c',
  cape: '#9c1c20', capeHi: '#c93528', capeLo: '#5f0f15',
  hat: '#33232a', hatHi: '#523740', hatLo: '#1e1418', band: '#a81e22', star: '#ff9a3c',
  skin: '#d8a078', skinLo: '#ab7154', blush: '#bd8060', eye: '#160c0e', glint: '#ffb45a',
  hair: '#bdb6ae', hairMid: '#86807d', hairLo: '#4b4748', brow: '#e4ded4',
  wood: '#5a3a2c', woodLo: '#38221c', gold: '#e8a94e', belt: '#5a2a20',
};
const ICE = ['#c3261a', '#f0561e', '#ff9434', '#ffe0a0'];

const { sqrt, abs, sin, cos, atan2, floor, max, min, PI, hypot } = Math;
const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
const mix = (a, b, t) => a + (b - a) * t;
const ell = (x, z, rx, rz) => (x * x) / (rx * rx) + (z * z) / (rz * rz);
// tapered capsule: returns t along the segment, or -1 when outside
function sweep(x, y, z, a, b, r0, r1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)));
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) <= mix(r0, r1, t) ? t : -1;
}

/* ---------- part definitions: (x,y,z) -> palette key | null ---------- */
function robe(x, y, z) {
  if (y > 63) return null;
  const rx = y < 46 ? mix(28, 15.5, (y / 46) ** 0.8) : y < 57 ? mix(15.5, 18, (y - 46) / 11) : mix(18, 8, ((y - 57) / 6) ** 1.6);
  const a = atan2(z, x), fold = sin(a * 9 + 0.6) * (1 - min(1, y / 52));
  const k = 1 + fold * 0.055, d = ell(x, z, rx * k, rx * 0.66 * k);
  if (d > 1) return null;
  if (y >= 35 && y < 39) return abs(x) < 3 && z > 0 ? 'gold' : 'belt';
  if (y >= 2 && y < 5) return y === 3 && floor(a * 14) % 3 === 0 ? 'star' : 'trim';
  if (y < 2) return 'robeLo';
  if (z < -3 || y > 51) return fold > 0.45 ? 'capeHi' : fold < -0.4 ? 'capeLo' : 'cape';
  return fold > 0.45 ? 'robeHi' : fold < -0.4 ? 'robeLo' : 'robe';
}
function head(x, y, z) {
  // y is measured from the neck
  const skull = ell(x, z, 10, 9.2) + ((y - 9) / 11) ** 2;
  const nose = (x / 2.6) ** 2 + ((y - 8) / 2.6) ** 2 + ((z - 11) / 4) ** 2;
  if (nose < 1) return z > 12 ? 'blush' : 'skin';
  const ear = ((abs(x) - 10.4) / 1.6) ** 2 + ((y - 10) / 2.8) ** 2 + ((z + 0.5) / 2) ** 2;
  if (ear < 1) return 'skinLo';
  if (z > 5 && y >= 13 && y <= 14 && abs(x) >= 2.5 && abs(x) <= 7.5 && z < 10.6 - abs(x) * 0.25) return 'brow';
  if (skull <= 1) {
    if (z < 1.5 || (abs(x) > 8.5 && y < 8)) return null;
    if (abs(x) > 4.5 && abs(x) < 8.5 && y > 6 && y < 10) return 'blush';
    return y < 7 ? 'skinLo' : 'skin';
  }
  return null;
}
function hair(x, y, z) {
  if (y < -14 || y > 19) return null;
  const w = y > 6 ? 11.6 : mix(8.5, 12.4, (y + 14) / 20);
  const d = ell(x, z + 1, w, w * 0.92);
  if (d > 1 || (z > 2.5 && y > 4) || z > 6) return null;
  const s = hash(floor(atan2(z, x) * 9), floor(y / 9), 3);
  return s > 0.68 ? 'hair' : s > 0.28 ? 'hairMid' : 'hairLo';
}
function beard(x, y, z) {
  // y = 0 at the lip, runs down to -44
  if (y > 5 || y < -44) return null;
  const t = max(0, -y / 44), sway = sin(t * 4.2) * 1.5;
  const w = y > -7 ? mix(12.2, 11.4, -min(0, y) / 7) : 11.4 * (1 - max(0, (t - 0.16) / 0.84) ** 1.7) + 0.9;
  const X = x - sway, bulge = 13.6 + sin(min(1, t * 1.6) * PI) * 2.6;
  if (abs(X) > w) return null;
  const front = bulge - (X * X) / (w * w) * 5.5 - t * 1.5;
  if (z > front || z < front - 6) return null;
  if (y > 0 && abs(x) < 9.6 && y > 1.4) return null;                     // open face above the lip
  // moustache: two lobes laid over the beard
  if (y > -5 && y <= 2 && abs(x) < 9 && y > -1.2 - abs(x) * 0.35 && z > front - 2) return abs(x) < 1 ? 'hairLo' : 'brow';
  if (y > -5 && y <= -2 && abs(x) < 2.6 && z > front - 1.5) return 'skinLo';
  const s = sin(X * 1.25 + sin(y * 0.16) * 2.2);
  return s > 0.5 ? 'hair' : s > -0.45 ? 'hairMid' : 'hairLo';
}
function hat(x, y, z) {
  // y = 0 at the brim
  const wave = sin(atan2(z, x) * 2 + 0.8) * 1.5 - (ell(x, z, 25, 21) * 2.4), by = y - floor(wave);
  if (by >= 0 && by < 2.6 && ell(x, z, 25, 21) <= 1) return ell(x, z, 23.6, 19.6) > 1 ? 'band' : by < 1 ? 'hatLo' : 'hat';
  if (y < 0 || y > 41) return null;
  const t = y / 41, cx = -(t ** 2.6) * 8, cz = -(t ** 2) * 3, r = mix(13.4, 1.3, t ** 0.78) * (1 + 0.05 * sin(y * 0.6 + sin(x * 0.12)));
  const X = x - cx, Z = z - cz;
  if (ell(X, Z, r, r * 0.92) > 1) return null;
  if (y >= 3 && y < 7) return abs(x - 1) < 3.6 && z > 0 && !(abs(x - 1) < 1.8 && y > 3 && y < 6) ? 'gold' : 'band';
  if (z > 0 && abs(hypot(X, y - 15) - 3.4) < 0.75) return 'star';
  const f = sin(y * 0.6 + x * 0.16 + sin(x * 0.35) * 0.9);
  return f > 0.8 ? 'hatHi' : f < -0.78 || x - cx < -r * 0.72 ? 'hatLo' : 'hat';
}
// high cloak collar, open at the front
function collar(x, y, z) {
  const t = y / 13, r = 13 + t * 6, d = hypot(x, z * 1.12);
  if (y < 0 || y > 13 || d > r || d < r - 2.2 || z > 7 - t * 4) return null;
  return y > 11 ? 'gold' : d < r - 1.1 ? 'capeLo' : 'cape';
}
// arms are authored around the shoulder pivot
const limb = (path, hand) => (x, y, z) => {
  const h = hypot(x - hand[0], y - hand[1], z - hand[2]);
  if (h < 4) return z > hand[2] + 1.5 && floor(y) % 2 === 0 ? 'skinLo' : 'skin';
  for (let i = 0; i < path.length - 1; i++) {
    const [a, r0] = path[i], [b, r1] = path[i + 1], t = sweep(x, y, z, a, b, r0, r1);
    if (t < 0) continue;
    if (i === path.length - 2 && t > 0.8) {
      const inner = hypot(x - b[0], y - b[1], z - b[2]) < r1 - 1.8;
      if (t >= 0.95) return inner ? 'lining' : hypot(x - b[0], y - b[1], z - b[2]) > r1 - 2 ? 'cuff' : null;
      return t > 0.88 ? 'cuff' : 'capeLo';
    }
    const f = sin((x * 0.7 + y - z * 0.4) * 0.5 + sin(x * 0.4));
    return f > 0.8 ? 'capeHi' : f < -0.82 ? 'capeLo' : 'cape';
  }
  return null;
};
// the free hand reaches down to the keyboard
const armCast = limb([[[0, 0, 0], 6], [[-11, -12, 6], 6.4], [[-19, -15, 12], 7.4]], [-26, -18, 15]);
const digits = (list) => (x, y, z) => (list.some(([a, b]) => sweep(x, y, z, a, b, 1.7, 1.3) >= 0) ? 'skin' : null);
const fingersA = digits([[[-28, -18, 18], [-32, -23, 19]], [[-25, -20, 18], [-26, -25, 20]]]), fingersB = digits([[[-27, -19, 18], [-29, -24, 20]], [[-29, -17, 15], [-34, -21, 16]]]);
const armStaff = limb([[[0, 0, 0], 6], [[8, -11, 5], 6.2], [[13, -7, 9], 7.2]], [17, -3, 12]);
function staff(x, y, z) {
  const bend = sin(y * 0.09) * 0.8, d = hypot(x - 17 - bend, z - 12);
  if (y >= -58 && y < 27 && d < 1.9) return hash(floor(x), floor(y / 5), 1) > 0.6 ? 'woodLo' : 'wood';
  if (y >= 25 && y < 29 && d < 3.4) return 'gold';
  if (y >= 29 && y < 34 && d < 5.4 && d > 3.2 && (abs(x - 17) < 1.2 || abs(z - 12) < 1.2)) return 'gold';
  return null;
}
const crystal = (x, y, z) => {
  const d = (abs(x) + abs(z)) / 7.6 + abs(y) / (y > 0 ? 13 : 10);
  if (d > 1) return null;
  return min(3, floor((x * -0.09 + y * 0.075 + 0.5) * 2.2 + hash(floor(x / 2), floor(y / 2), floor(z / 2)) * 1.5 + 0.4) | 0);
};

/* ---------- voxel surface -> one indexed geometry, coloured runs merged along the longest axis ---------- */
const FACES = [ // normal, u axis (merged), v axis
  [[1, 0, 0], 1, 2], [[-1, 0, 0], 1, 2], [[0, 1, 0], 0, 2], [[0, -1, 0], 0, 2], [[0, 0, 1], 0, 1], [[0, 0, -1], 0, 1],
];
function mesh(fn, [x0, y0, z0, x1, y1, z1], colors) {
  const nx = x1 - x0 + 3, ny = y1 - y0 + 3, nz = z1 - z0 + 3, g = new Uint8Array(nx * ny * nz), keys = [null];
  const at = (x, y, z) => x + nx * (y + ny * z), idx = new Map();
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const k = fn(x + x0 - 1, y + y0 - 1, z + z0 - 1);
    if (k === null || k === undefined) continue;
    let i = idx.get(k); if (!i) { i = keys.length; keys.push(k); idx.set(k, i); }
    g[at(x, y, z)] = i;
  }
  const pos = [], nor = [], col = [], ind = [], dim = [nx, ny, nz], p = [0, 0, 0], q = [0, 0, 0];
  for (const [n, u, v] of FACES) {
    const w = 3 - u - v, s = n[0] + n[1] + n[2];
    for (p[w] = 1; p[w] < dim[w] - 1; p[w]++) for (p[v] = 1; p[v] < dim[v] - 1; p[v]++) {
      let run = 0, start = 0;
      for (p[u] = 1; p[u] < dim[u]; p[u]++) {
        const c = p[u] < dim[u] - 1 ? g[at(p[0], p[1], p[2])] : 0;
        const open = c && !g[at(p[0] + n[0], p[1] + n[1], p[2] + n[2])] ? c : 0;
        if (open === run) continue;
        if (run) {
          const base = pos.length / 3, rgb = colors[keys[run]];
          const tone = 0.95 + hash(start, p[v], p[w]) * 0.1;
          for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
            q[u] = a ? p[u] : start; q[v] = p[v] + b; q[w] = p[w] + (s > 0 ? 1 : 0);
            pos.push(q[0] + x0 - 1.5, q[1] + y0 - 1, q[2] + z0 - 1.5); nor.push(n[0], n[1], n[2]);
            col.push(rgb.r * tone, rgb.g * tone, rgb.b * tone);
          }
          // winding depends on which axes u and v are
          const flip = (w === 1 ? -1 : 1) * s < 0;
          flip ? ind.push(base, base + 2, base + 1, base, base + 3, base + 2) : ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
        run = open; start = p[u];
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('normal', new BufferAttribute(new Int8Array(nor.map((v) => v * 127)), 3, true));
  geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  geo.setIndex(ind); geo.computeBoundingSphere();
  return geo;
}

export function createPixelWizardModel() {
  const palette = {}; for (const k in PAL) palette[k] = new Color().setStyle(PAL[k], SRGBColorSpace);
  const ice = ICE.map((c) => new Color().setStyle(c, SRGBColorSpace));
  const cloth = new MeshLambertMaterial({ vertexColors: true });
  const glow = new MeshBasicMaterial({ vertexColors: true });
  const parts = {};
  const add = (name, parent, geo, mat = cloth, at = [0, 0, 0]) => { const m = new Mesh(geo, mat); m.name = name; m.position.set(...at); parent.add(m); parts[name] = m; return m; };
  const pivot = (name, parent, at) => { const g = new Group(); g.name = name; g.position.set(...at); parent.add(g); parts[name] = g; return g; };

  const root = new Group(); root.name = 'pixel-wizard'; parts.root = root;
  add('robe', root, mesh(robe, [-31, 0, -21, 31, 63, 21], palette));
  const neck = pivot('neck', root, [0, 60, 1]);
  add('head', neck, mesh(head, [-13, -3, -10, 13, 20, 16], palette));
  add('hair', neck, mesh(hair, [-14, -15, -14, 14, 20, 7], palette));
  add('beard', neck, mesh(beard, [-15, -45, 0, 15, 6, 18], palette), cloth, [0, 5, 0]);
  for (const s of [-1, 1]) add(s < 0 ? 'eye-r' : 'eye-l', neck, mesh((x, y) => (x === (s < 0 ? 0 : 0) && y === 3 ? 'glint' : 'eye'), [0, 0, 0, 1, 3, 0], palette), cloth, [s * 4.5, 9, 9.6]);
  const brim = pivot('hat-pivot', neck, [0, 18, -2]);
  add('hat', brim, mesh(hat, [-26, -6, -22, 26, 42, 22], palette));
  add('collar', root, mesh(collar, [-21, 0, -20, 21, 14, 9], palette), cloth, [0, 57, 0]);
  const cast = pivot('arm-cast', root, [-13, 53, 1]);
  add('sleeve-cast', cast, mesh(armCast, [-31, -25, -8, 7, 8, 21], palette)); add('fingers-a', cast, mesh(fingersA, [-37, -28, 11, -22, -14, 23], palette)); add('fingers-b', cast, mesh(fingersB, [-37, -28, 11, -22, -14, 23], palette));
  const hold = pivot('arm-staff', root, [13, 53, 1]);
  add('sleeve-staff', hold, mesh(armStaff, [-7, -20, -8, 23, 8, 18], palette));
  add('staff', hold, mesh(staff, [10, -54, 5, 24, 35, 19], palette));
  add('crystal', hold, mesh(crystal, [-9, -11, -9, 9, 14, 9], ice), glow, [17, 40, 12]);
  root.userData = { parts, forward: '+Z', dispose() { root.traverse((o) => o.geometry && o.geometry.dispose()); cloth.dispose(); glow.dispose(); } };
  return root;
}
