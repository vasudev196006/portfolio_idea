// The preloader: a spark is struck in the middle of the screen and spins open into a burning ring that
// widens as things load. Then the page shows through it and it keeps growing until it has passed you. Every streak is placed by the vertex shader from its index and the clock, so
// thousands of them cost the CPU nothing while the page is busy loading.
import gsap from 'gsap';
import { lite, small, still } from './env.js';

const STREAKS = lite ? 6000 : 16000, DPR = Math.min(devicePixelRatio || 1, lite ? 1.25 : 1.5), NIGHT = '#0c0708';

const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform vec2 res, mid; uniform float t, small, R, arc, hole, heat, fade, unit;
const float TAU = 6.2831853, SPIN = 2.6;
// how far the fire is flung at each angle: a few long plumes, short fringes between them
float plume(float a) { float n = .5 + .5 * sin(a * 4. - t * 1.1 + 1.5 * sin(a * 2. + t * .5) + .8 * sin(a * 3. - t * .7)); return pow(n, 1.35); }
`;

const STREAK_VS = `${COMMON}
out float side, along, glow;
uint seed; float rnd() { seed = seed * 747796405u + 2891336453u; uint w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u; return float((w >> 22u) ^ w) / 4294967295.; }
void main() {
  seed = uint(gl_InstanceID) * 1973u + 9277u; rnd();
  float life = mix(.35, 1., rnd()), c = t / life + rnd() + 8., k = fract(c);
  seed += uint(floor(c)) * 26699u; rnd(); // a new path every time it is reborn
  float born = (t - k * life) * SPIN, a = born - rnd() * arc * TAU, a2 = born - rnd() * arc * TAU, kind = rnd(), q = rnd();
  if (kind > .3 && plume(a2) > plume(a)) a = a2; // most of the fire is born where the plumes are
  float fl = plume(a);
  float reach, tilt, len = mix(.09, .24, rnd()), b;
  if (kind < .3) { reach = mix(.15, .45, q); tilt = mix(-.1, .1, rnd()); b = 1.; }              // the white-hot rim
  else if (kind < .93) { reach = mix(.35, 1.15, fl) * mix(.4, 1., q); tilt = mix(-.04, .5, rnd() * fl); b = 1.; } // plumes
  else if (kind < .97) { reach = mix(.2, .6, q); tilt = -mix(.15, .5, rnd()); b = .45 * fl; }       // wisps that fall inside
  else { reach = mix(.7, 1.7, q); tilt = mix(-.1, .9, rnd()); b = .4; len *= .8; }                   // stray embers
  reach *= mix(1., 1.35, heat - 1.) * mix(1., 2.6, small); // a small ring still throws its sparks wide
  vec2 n = vec2(cos(a), sin(a)), v = vec2(-n.y, n.x) * cos(tilt) + n * sin(tilt);
  float s = reach * k, tail = max(0., s - len);
  float end = float(gl_VertexID & 1), sd = float(gl_VertexID >> 1) * 2. - 1.;
  vec2 p = mid + R * (n * (1. + (rnd() - .4) * .1) + v * mix(tail, s, end)) + vec2(-v.y, v.x) * sd * unit * 1.15;
  side = sd; along = end; glow = b * smoothstep(0., .06, k) * pow(1. - k, .55) * heat;
  gl_Position = vec4(p / res * 2. - 1., 0., 1.); gl_Position.y *= -1.;
}`;

const STREAK_FS = `${COMMON}
in float side, along, glow; out vec4 o;
void main() { vec3 c = vec3(1., .66, .17) * glow * (1. - side * side) * mix(.45, 1., along) * fade; o = vec4(c, c.r); }`;

const HAZE_VS = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

const HAZE_FS = `${COMMON}
out vec4 o;
void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - mid; float r = length(p), d = r / R - 1., a = atan(p.y, p.x), span = arc * TAU;
  float q = mod(t * SPIN - a, TAU), lit = q < span ? 1. : exp(-min(q - span, TAU - q) * 3.5), fl = plume(a), e = abs(d);
  lit = mix(mix(arc * arc, lit, smoothstep(.1, 1., r / R)), 1., smoothstep(.8, 1., arc)); // no pie slice in the middle, no seam as it closes
  vec3 c = d > 0. ? vec3(1., .5, .02) * exp(-e * mix(7., 4.6, fl)) * .75 + vec3(.6, .16, .005) * exp(-e * 1.6)
                  : vec3(1., .5, .02) * exp(-e * 10.) * .75 + vec3(.62, .16, .005) * exp(-e * 1.4) * (1. - hole * .55);
  c += vec3(1., .72, .3) * exp(-(d - .02) * (d - .02) * 500.) * .3;
  c *= lit * mix(1., 1.2, heat - 1.) * mix(1., .75, small);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200.; c = max(c, 0.); // no banding in the dark
  float wall = hole > 0. ? smoothstep(-1.5, 1.5, r - R * hole) : 1.;
  c = c + vec3(.047, .027, .031) * wall;
  o = vec4(min(c, 1.), max(wall, min(c.r, 1.))) * fade;
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('portal shader', gl.getProgramInfoLog(p)); return null; }
  const at = {}; ['res', 'mid', 't', 'R', 'small', 'arc', 'hole', 'heat', 'fade', 'unit'].forEach((n) => { at[n] = gl.getUniformLocation(p, n); });
  return { p, at };
}

export function createPortal(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  const haze = gl && program(gl, HAZE_VS, HAZE_FS), streaks = haze && program(gl, STREAK_VS, STREAK_FS);
  const st = { arc: still ? 1 : 0, r: still ? 1 : 0.015, hole: 0, heat: 1, fade: 1 };
  let raf = 0, last = performance.now(), t = 3, on = true;

  function use({ p, at }, w, h) {
    gl.useProgram(p); gl.uniform2f(at.res, w, h); gl.uniform2f(at.mid, w / 2, h / 2); gl.uniform1f(at.unit, DPR);
    gl.uniform1f(at.R, st.r * Math.min(w, h) * (small ? 0.34 : 0.31));
    gl.uniform1f(at.small, Math.max(0, 1 - st.r) ** 2); gl.uniform1f(at.t, t); ['arc', 'hole', 'heat', 'fade'].forEach((k) => gl.uniform1f(at[k], st[k]));
  }
  function draw() {
    const w = Math.round(innerWidth * DPR), h = Math.round(innerHeight * DPR);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); use(haze, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use(streaks, w, h); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(STREAKS * Math.min(1, 0.06 + st.r)));
  }
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame);
    t += Math.min(now - last, 50) / 1000; last = now;
    if (streaks) draw(); else canvas.style.opacity = st.fade;
  }
  if (!streaks) canvas.style.background = `radial-gradient(circle, #2a0c04 0 20vmin, #ff9a2c 28vmin, #fff3cf 29vmin, #ff8a1e 31vmin, #571602 40vmin, ${NIGHT} 70vmin)`;
  if (still) { if (streaks) draw(); } else raf = requestAnimationFrame(frame);

  // big enough for the ring to leave through the corners of the screen
  const past = () => (Math.hypot(innerWidth, innerHeight) / 2 / (Math.min(innerWidth, innerHeight) * (small ? 0.34 : 0.31))) * 1.12;
  return {
    progress(v) { if (still) return; gsap.to(st, { arc: 1, duration: 0.7, ease: 'power1.out', overwrite: 'auto' }); gsap.to(st, { r: 0.05 + v * 0.3, duration: 0.8, ease: 'power2.out', overwrite: 'auto' }); },
    // timeline: the page appears inside the small ring, which grows and grows, faster and faster
    open: () => gsap.timeline()
      .to(st, { hole: 0.985, duration: 0.6, ease: 'power2.out' }, 0)
      .to(st, { r: past(), duration: 2.3, ease: 'power2.in', overwrite: 'auto' }, 0)
      .to(st, { heat: 2, duration: 1.2 }, 0.4)
      .to(st, { fade: 0, duration: 0.35, ease: 'power1.in' }, 1.98),
    dispose() { on = false; cancelAnimationFrame(raf); gsap.killTweensOf(st); },
  };
}
