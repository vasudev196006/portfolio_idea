// The preloader: a cauldron over a fire. The more of the page has loaded, the harder it boils; when
// everything is ready it goes up in smoke, and the smoke clears off the page. All drawn in big pixels.
import gsap from 'gsap';
import { still } from './env.js';

const PX = Math.min(innerWidth, innerHeight) > 760 ? 4 : 3, NIGHT = '#0c0708', TAU = Math.PI * 2, { sin, cos, random, floor, max, min, ceil, sqrt, hypot } = Math;
const FLAME = ['#7a1a14', '#d8401c', '#ff8a2e', '#ffd07a'], BREW = ['#a8361c', '#e8651f', '#ff9a3c', '#ffd890'], SMOKE = ['#22161a', '#33222a', '#463036', '#5d4244'];

export function createCauldron(canvas) {
  const ctx = canvas.getContext('2d'), w = (canvas.width = ceil(innerWidth / PX)), h = (canvas.height = ceil(innerHeight / PX));
  const pot = new Image(); pot.src = `${import.meta.env.BASE_URL}assets/art/cauldron.webp`;
  const cx = floor(w / 2), top = floor(h / 2 - 28), st = { boil: 0, puff: 0, clear: 0 };
  let raf = 0, last = performance.now(), t = 0, on = true; const drops = [], bubbles = [];

  const box = (x, y, bw, bh, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, bw, bh); };
  function disc(x, y, r, c, ry = r) { // a circle with hard pixel edges
    if (r < 0.6) return; ctx.fillStyle = c;
    for (let j = -floor(ry); j <= ry; j++) { const half = floor(r * sqrt(max(0, 1 - (j / ry) ** 2))); ctx.fillRect((x | 0) - half, (y | 0) + j, half * 2 + 1, 1); }
  }
  // smoke: a few billowing clouds are drawn once, then copied. They leave the pot, bank up over the whole
  // screen, then thin out and rise
  const CLOUD = 72, clouds = [0, 1, 2, 3, 4].map((k) => {
    const c = document.createElement('canvas'); c.width = c.height = CLOUD; const g = c.getContext('2d'), lobes = [];
    for (let i = 0; i < 9; i++) { const u = (i / 8) * 2 - 1, n = sin(i * 2.3 + k * 1.9); lobes.push([36 + u * 24, 42 - (1 - u * u) * 13 + n * 5, 8 + (1 - u * u) * 8 + n * 2]); }
    lobes.push([36, 44, 17], [25, 46, 12], [48, 46, 12]);
    SMOKE.forEach((tone, q) => { g.fillStyle = tone; for (const [x, y, r0] of lobes) { const r = r0 - q * 3.4; if (r < 2) continue; for (let j = -floor(r); j <= r; j++) { const half = floor(sqrt(r * r - j * j)); g.fillRect(floor(x - q * 1.5) - half, floor(y - q * 2.6) + j, half * 2 + 1, 1); } } });
    return c;
  });
  const gap = max(30, sqrt((w * h) / 50)), puffs = [];
  for (let y = 0; y < h + gap * 1.2; y += gap * 0.62) for (let x = -gap / 2; x < w + gap; x += gap) {
    const X = x + (random() - 0.5) * gap * 0.8, Y = y + (random() - 0.5) * gap * 0.3;
    puffs.push({ x: X, y: Y, r: gap * (1.25 + random() * 0.5), far: min(1, hypot(X - cx, Y - top) / hypot(w / 2, h / 2)), late: random() * 0.35, s: random() * TAU, c: clouds[floor(random() * 5)] });
  }
  puffs.sort((a, b) => a.y - b.y);

  function fire() {
    const base = top + 66, tall = 9 + st.boil * 15;
    for (let x = -22; x <= 22; x++) {
      const n = sin(x * 0.55 + t * 9) * 0.3 + sin(x * 0.23 - t * 13) * 0.35 + sin(x * 1.3 + t * 21) * 0.2, f = max(0, (1 - (x / 23) ** 2) * tall * (0.75 + n));
      FLAME.forEach((c, k) => { const f2 = f * (1 - k * 0.26); if (f2 >= 1) box(cx + x, base - f2, 1, ceil(f2), c); });
    }
    for (const [x, y, l] of [[-24, 0, 34], [-9, 2, 34], [-18, 4, 38]]) { box(cx + x, base + y - 1, l, 3, '#2a1512'); box(cx + x, base + y - 1, l, 1, '#6b3322'); }
  }
  function brew(dt) {
    disc(cx, top + 10, 29, BREW[0], 4); disc(cx, top + 10, 26, BREW[1], 3); disc(cx - 4, top + 9, 15, BREW[2], 1.6);
    const swell = st.boil * 7; // the foam climbs over the rim as loading goes on
    for (let i = 0; i < 9; i++) { const a = i * 0.72 + 0.2, r = (2 + ((i * 7) % 4)) * (0.4 + st.boil * 0.9) * (1 + sin(t * 4 + i * 2) * 0.18), x = cx - 23 + i * 5.75; disc(x, top + 9 - swell * sin((i / 8) * Math.PI) * 0.6 + sin(a) * 1.5, r, BREW[2]); disc(x - 1, top + 8 - swell * sin((i / 8) * Math.PI) * 0.6 + sin(a) * 1.5, r * 0.45, BREW[3]); }
    if (random() < dt * (4 + st.boil * 26)) bubbles.push({ x: cx + (random() - 0.5) * 44, y: top + 6, r: 1 + random() * 2.4, v: 12 + random() * 20, t: 0, life: 0.7 + random() * 1.1, s: random() * 9 });
    if (random() < dt * st.boil * 16) drops.push({ x: cx + (random() - 0.5) * 34, y: top + 5, vx: (random() - 0.5) * 60, vy: -40 - random() * 60 });
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; b.y -= b.v * dt; if (b.t > b.life) { bubbles.splice(i, 1); continue; } const x = b.x + sin(b.t * 5 + b.s) * 2; disc(x, b.y, b.r, BREW[1]); box(x - b.r * 0.4, b.y - b.r * 0.4, 1, 1, BREW[3]); }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy += 190 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > top + 66) { drops.splice(i, 1); continue; } box(d.x, d.y, 1, 2, BREW[2]); }
  }
  function ladle() { // stirs by itself
    const a = t * (1.6 + st.boil * 2.4), x0 = cx + cos(a) * 17, y0 = top + 9 + sin(a) * 2, x1 = x0 + 9 + cos(a) * 5, y1 = top - 25;
    for (let i = 0; i <= 34; i++) { const k = i / 34, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; box(x, y, 2, 1, '#5a3a2c'); box(x, y, 1, 1, '#9a6644'); }
  }
  function smoke() {
    ctx.imageSmoothingEnabled = false;
    for (const p of puffs) {
      const g = max(0, min(1, st.puff * 1.7 - p.far * 0.7)), out = max(0, min(1, st.clear * 1.35 - p.late)); if (!g || out >= 1) continue;
      const e = 1 - (1 - g) ** 3, r = p.r * (0.3 + e * 0.7) * (1 + out * 0.3), x = cx + (p.x - cx) * e + sin(t * 1.4 + p.s) * 2, y = top + (p.y - top) * e - out * 46;
      ctx.globalAlpha = (1 - out) ** 1.3;
      ctx.drawImage(p.c, floor(x - r), floor(y - r), floor(r * 2), floor(r * 2));
    }
    ctx.globalAlpha = 1;
  }
  function draw(dt) {
    t += dt; ctx.clearRect(0, 0, w, h);
    if (st.puff < 1) { box(0, 0, w, h, NIGHT); if (pot.complete && pot.naturalWidth) { fire(); ladle(); ctx.drawImage(pot, cx - 39, top); brew(dt); } }
    if (st.puff > 0) smoke();
  }
  function frame(now) { if (!on) return; raf = requestAnimationFrame(frame); const dt = min(now - last, 50) / 1000; last = now; draw(dt); }
  if (still) { st.boil = 0.5; pot.onload = () => on && draw(0); draw(0); } else raf = requestAnimationFrame(frame);

  return {
    progress(v) { if (!still) gsap.to(st, { boil: v, duration: 0.6, ease: 'power2.out', overwrite: 'auto' }); },
    open: () => gsap.timeline().to(st, { puff: 1, duration: 0.95, ease: 'power1.in' }, 0).to(st, { clear: 1, duration: 1.3, ease: 'power1.inOut' }, 1),
    dispose() { on = false; cancelAnimationFrame(raf); gsap.killTweensOf(st); },
  };
}
