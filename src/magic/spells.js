// One tiny shared particle layer. The canvas is a fraction of the screen's resolution (so the
// sparks are true pixels and cost almost nothing) and it only runs while sparks are alive.
import { lite, still } from './env.js';

const PX = 3, MAX = lite ? 70 : 170;
const WARM = ['#ffb04a', '#ffe6b0', '#ff7a2a', '#e8431c'], COOL = ['#ff5a30', '#ffb04a', '#c4201a', '#ff8a3a'];
let ctx = null, cv = null, raf = 0, last = 0;
const live = [];

function frame(now) {
  const dt = Math.min(now - last, 50) / 1000; last = now;
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (let i = live.length - 1; i >= 0; i--) {
    const p = live[i]; p.t += dt;
    if (p.t >= p.life) { live[i] = live[live.length - 1]; live.pop(); continue; }
    p.vy += p.g * dt; p.vx *= 1 - 1.8 * dt; p.vy *= 1 - 1.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const k = p.t / p.life, x = (p.x / PX) | 0, y = (p.y / PX) | 0;
    ctx.globalAlpha = k > 0.6 ? 0.55 : 1; ctx.fillStyle = p.c;
    ctx.fillRect(x, y, 1, 1);
    if (k < 0.7) { ctx.fillRect(((p.x - p.vx * 0.03) / PX) | 0, ((p.y - p.vy * 0.03) / PX) | 0, 1, 1); ctx.fillRect(((p.x - p.vx * 0.055) / PX) | 0, ((p.y - p.vy * 0.055) / PX) | 0, 1, 1); }
  }
  if (live.length) raf = requestAnimationFrame(frame); else { raf = 0; ctx.clearRect(0, 0, cv.width, cv.height); }
}

export function mountSpells(canvas) {
  cv = canvas; ctx = canvas.getContext('2d');
  const size = () => { cv.width = Math.ceil(innerWidth / PX); cv.height = Math.ceil(innerHeight / PX); };
  size(); addEventListener('resize', size);
  return () => { removeEventListener('resize', size); cancelAnimationFrame(raf); raf = 0; live.length = 0; };
}

export function burst(x, y, { n = 10, power = 90, g = 90, life = 0.9, cool = false, spread = 4 } = {}) {
  if (still || !ctx || document.hidden || y < -40 || y > innerHeight + 40) return;
  const pal = cool ? COOL : WARM;
  for (let i = 0; i < (lite ? Math.ceil(n * 0.6) : n) && live.length < MAX; i++) {
    const a = Math.random() * Math.PI * 2, v = power * (0.3 + Math.random() * 0.9);
    live.push({ x: x + (Math.random() - 0.5) * spread * 2, y: y + (Math.random() - 0.5) * spread * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.35, g, t: 0, life: life * (0.6 + Math.random() * 0.7), c: pal[(Math.random() * 4) | 0] });
  }
  if (!raf && live.length) { last = performance.now(); raf = requestAnimationFrame(frame); }
}

// sparks thrown sideways off a turning circle, like a grinding wheel
export function ring(x, y, r, n = 6) {
  if (still || !ctx || document.hidden || y + r < 0 || y - r > innerHeight) return;
  for (let i = 0; i < (lite ? Math.ceil(n / 2) : n) && live.length < MAX; i++) {
    const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190;
    live.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, g: 160, t: 0, life: 0.35 + Math.random() * 0.5, c: WARM[(Math.random() * 4) | 0] });
  }
  if (!raf && live.length) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
