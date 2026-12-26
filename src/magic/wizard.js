// Stage for the wizard: lights, typing, idle motion, frame budget. Loaded as its own script.
import { AmbientLight, DirectionalLight, HemisphereLight, OrthographicCamera, PointLight, Scene, WebGLRenderer } from 'three';
import { createPixelWizardModel } from './wizard-model.js';

const VIEW_W = 124, VIEW_H = 128; // voxels shown by the canvas; CSS sizes the canvas to match

export function mountWizard(canvas, { lite = false, still = false, text = '', onType, onLost } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'low-power' });
  const scene = new Scene(), cam = new OrthographicCamera(-VIEW_W / 2, VIEW_W / 2, VIEW_H, 0, 1, 400);
  cam.position.set(0, 26, 200); cam.rotation.x = -0.13;
  const wiz = createPixelWizardModel(), P = wiz.userData.parts; wiz.position.x = 6; scene.add(wiz);

  const sky = new HemisphereLight('#ffd9c4', '#4a1a18', 1.75);
  const moon = new DirectionalLight('#ffb08a', 2.0); moon.position.set(70, 120, 60);
  const fire = new DirectionalLight('#ff7a3a', 1.7); fire.position.set(-90, 10, 80);
  const wand = new PointLight('#ff8a3a', 2600, 90, 2); wand.position.set(30, 93, 30);
  scene.add(sky, moon, fire, wand, new AmbientLight('#6a4038', 0.6));

  // he types `text` one key at a time, admires it, then starts again; onType reports how much is written
  const KEY = 0.17, LOOP = text.length * KEY + 3.4; let typed = -1;
  const glare = new PointLight('#ff8a3a', 700, 60, 2); glare.position.set(-40, 44, 34); scene.add(glare);

  const state = { turn: 0, lookX: 0, lookY: 0, cast: 0, moonlight: 0 }, cur = { ...state };
  let w = 0, h = 0, raf = 0, last = 0, t = 0, on = false;
  function size() {
    const b = canvas.getBoundingClientRect(), nw = canvas.clientWidth || b.width, nh = canvas.clientHeight || b.height;
    if (nw === w && nh === h) return; w = nw; h = nh;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2)); renderer.setSize(w, h, false); draw(0);
  }
  function draw(dt) {
    t += dt; const k = 1 - Math.exp(-dt * 6);
    for (const n in cur) cur[n] += (state[n] - cur[n]) * (dt ? k : 1);
    const breathe = Math.sin(t * 1.5);
    wiz.rotation.y = -0.2 + cur.turn + cur.lookX * 0.16; wiz.position.y = breathe * 0.35;
    P.neck.rotation.set(-cur.lookY * 0.1 + breathe * 0.012, cur.lookX * 0.3, Math.sin(t * 0.7) * 0.02);
    P['hat-pivot'].rotation.set(breathe * 0.015, 0, Math.sin(t * 1.5 - 0.7) * 0.022);
    P['arm-staff'].rotation.z = Math.sin(t * 0.9) * 0.012; P.crystal.rotation.y = t * 0.8; P.crystal.position.y = 41 + Math.sin(t * 1.7) * 0.9;
    const blink = t % 4.6 > 4.45 ? 0.2 : 1; P['eye-l'].scale.y = P['eye-r'].scale.y = blink;
    wand.intensity = (2300 + Math.sin(t * 2.3) * 500) * (1 + cur.cast + cur.moonlight * 0.7);
    fire.intensity = (1.45 + Math.sin(t * 9) * 0.06 + Math.sin(t * 5.3) * 0.08) * (1 - cur.moonlight * 0.75); moon.intensity = 2.1 + cur.moonlight * 0.7;
    const c = t % LOOP, n = still ? text.length : Math.min(text.length, Math.floor(c / KEY)), busy = !still && n < text.length;
    const tap = busy ? Math.sin(((c / KEY) % 1) * Math.PI) : 0, reach = busy ? Math.sin(n * 2.4) : 0; // up between keys, down on each
    P['arm-cast'].rotation.set(0, reach * 0.09, tap * -0.045); P['fingers-a'].position.y = n % 2 ? tap * 2.4 : 0; P['fingers-b'].position.y = n % 2 ? 0 : tap * 2.4;
    if (n !== typed) { typed = n; onType?.(n); }
    renderer.render(scene, cam);
  }
  const step = 1000 / (lite ? 30 : 60) - 2;
  function loop(now) { raf = requestAnimationFrame(loop); const d = now - last; if (d < step) return; last = now; draw(Math.min(d, 60) / 1000); }
  const run = (v2) => { if (still || v2 === on) return; on = v2; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const lost = (e) => { e.preventDefault(); run(false); onLost?.(); }; canvas.addEventListener('webglcontextlost', lost);
  let rz; const resized = () => { clearTimeout(rz); rz = setTimeout(size, 150); }; window.addEventListener('resize', resized);
  size(); draw(0);
  return {
    state, run,
    moonlight(v) { state.moonlight = v ? 1 : 0; if (!on) draw(0); },
    dispose() { run(false); clearTimeout(rz); window.removeEventListener('resize', resized); canvas.removeEventListener('webglcontextlost', lost); wiz.userData.dispose(); renderer.dispose(); },
  };
}
