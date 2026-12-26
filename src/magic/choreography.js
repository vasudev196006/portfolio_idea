import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { burst, ring } from './spells.js';
import { small, still, touch } from './env.js';

gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true }); // the URL bar must not trigger relayouts
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const rnd = gsap.utils.random;

/* ---------- preloader: the cauldron boils with real progress ---------- */
export async function preload(root, wizard, progress) {
  const jobs = [...$$('img:not(.poster)', root).map((i) => i.decode().catch(() => {})), document.fonts.ready, wizard];
  let done = 0;
  jobs.forEach((j) => j.then(() => progress(++done / jobs.length)));
  await Promise.race([Promise.all(jobs), new Promise((r) => { setTimeout(r, 6000); })]);
  await new Promise((r) => { setTimeout(r, still ? 0 : 900); });
}

/* ---------- the cauldron goes up in smoke, and the hero assembles as it clears ---------- */
export function dawn(brew, done) {
  if (still || !brew) return done();
  const wide = innerWidth >= 900;
  const tl = gsap.timeline({ onComplete: done })
    .add(brew.open(), 0).set('.loader', { pointerEvents: 'none' }, 0.6)
    .from('.scene', { scale: 1.12, transformOrigin: '50% 60%', duration: 1.7, ease: 'power2.out', clearProps: 'transform' }, 0.95)
    .from('h1 .ch', { yPercent: () => rnd(-70, 70), xPercent: () => rnd(-60, 60), rotation: () => rnd(-60, 60), scale: 0, autoAlpha: 0, stagger: 0.05, duration: 0.8, ease: 'back.out(1.6)' }, 1.5)
    .from('.hi, .lede, .hero-copy .cta', { y: 26, autoAlpha: 0, stagger: 0.12, duration: 0.8, ease: 'power3.out' }, '<0.1')
    .from('.thought > *', { scale: 0, autoAlpha: 0, transformOrigin: '80% 100%', stagger: { each: 0.12, from: 2 }, duration: 0.45, ease: 'back.out(2)', clearProps: 'all' }, '<0.5')
    .from('.lamp', { yPercent: -70, duration: 1.2, ease: 'bounce.out' }, '<-0.4')
    // the navbar is conjured link by link
    .from('.brand, .mood, .burger', { y: -40, autoAlpha: 0, stagger: 0.1, duration: 0.6, ease: 'back.out(1.7)', clearProps: 'all' }, '<');
  if (wide) tl.from('#menu a', { y: -46, rotation: () => rnd(-25, 25), autoAlpha: 0, stagger: { each: 0.08, onStart() { const [x, y] = mid(this.targets()[0]); burst(x, y + 46, { n: 5, power: 60 }); } }, duration: 0.7, ease: 'back.out(1.7)', clearProps: 'all' }, '<')
    .from('.thread', { scaleX: 0, duration: 0.8, ease: 'power2.inOut' }, '<0.2').from('.hat .px', { y: -90, rotation: -200, duration: 0.9, ease: 'bounce.out' }, '<0.1');
  return tl;
}

/* ---------- everything tied to scrolling; returns its own cleanup ---------- */
export function choreograph({ wizard, onSection }) {
  const undo = []; let seen = true;
  const run = () => wizard?.run(seen && !document.hidden);
  // ambient loops only run on screen
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle('is-on', e.isIntersecting); if (e.target.id === 'home') { seen = e.isIntersecting; run(); } }));
  $$('[data-live]').forEach((s) => io.observe(s)); document.addEventListener('visibilitychange', run);
  undo.push(() => { io.disconnect(); document.removeEventListener('visibilitychange', run); wizard?.run(false); });

  $$('main > section').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: (t) => t.isActive && onSection(s.id) }));
  const navMoon = $('.mood .phase'), nav = $('.nav'); let ph = 4; navMoon.style.setProperty('--p', 4);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (t) => { const p = Math.round(4 + t.progress * 11); if (p !== ph) navMoon.style.setProperty('--p', (ph = p)); nav.classList.toggle('stuck', t.scroll() > 40); } });
  const leave = () => undo.forEach((f) => f());
  if (still) return leave;

  const k = small ? 0.5 : 1, scrub = touch ? true : 0.6, H = innerHeight; // touch follows the finger exactly
  const drift = (t, st) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: t, scrub, ...st } });

  /* shelf and lantern: with you until the footer. The books loop at a third of the scroll speed,
     the lantern is let down on its rope and swings with the speed of the scroll. */
  const shelf = $('.shelf i'), lampIn = $('.lamp-in'), lamp = $('.lamp'), lampImg = $('.lamp img');
  const period = () => shelf.offsetWidth * (130 / 42); let P = period();
  const swing = gsap.quickTo(lamp, 'rotation', { duration: 0.9, ease: 'power2.out' }), lower = gsap.quickSetter(lampIn, 'y', 'px'), slide = gsap.quickSetter(shelf, 'y', 'px');
  let ember = 0;
  ScrollTrigger.create({
    start: 0, end: 'max', onRefresh: () => { P = period(); },
    onUpdate: (t) => {
      const y = t.scroll(), v = t.getVelocity(); slide(-((y * 0.34) % P)); lower(t.progress * H * (small ? 0.5 : 0.42)); swing(gsap.utils.clamp(-13, 13, v / -170));
      const now = performance.now(); if (now - ember > (small ? 260 : 130) && Math.abs(v) > 250) { ember = now; const [x, ly] = mid(lampImg); burst(x, ly + 18, { n: 2, power: 26, g: 130, life: 1.1 }); }
    },
  });
  const rest = () => swing(0); ScrollTrigger.addEventListener('scrollEnd', rest); undo.push(() => ScrollTrigger.removeEventListener('scrollEnd', rest));

  /* hero */
  const h = drift('.hero', { start: 'top top', end: 'bottom top' });
  h.to('.sky', { y: 40 * k }, 0).to('.moon-w', { y: 150 * k, x: -30 * k }, 0).to('.clouds', { y: 70 * k, x: 60 * k }, 0).to('.castle', { y: 34 * k }, 0)
    .to('.win', { y: H * 0.16 * k }, 0).fromTo('.hero-copy', { y: 0, autoAlpha: 1 }, { y: -H * 0.2 * k, autoAlpha: 0, duration: 0.42, immediateRender: false }, 0.05);
  h.fromTo('.ward', { rotation: 0 }, { rotation: 140, scale: 1.25 }, 0);
  if (!small) h.to('.ivy', { y: -H * 0.12 }, 0).to('.ivy2', { y: -H * 0.14, x: -40 }, 0);
  if (wizard) h.to(wizard.state, { turn: 0.3, cast: 1 }, 0);
  $$('[data-drift]').forEach((el) => gsap.fromTo(el, { y: -el.dataset.drift * 0.6 * k }, { y: el.dataset.drift * k, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub } }));

  /* rune circles turn with the scroll like dials */
  $$('main .rune').forEach((r, i) => gsap.fromTo(r, { rotation: i % 2 ? 120 : -120, scale: 0.55 }, { rotation: i % 2 ? -60 : 60, scale: 1.1, ease: 'none', scrollTrigger: { trigger: r.parentElement, start: 'top bottom', end: 'bottom top', scrub } }));

  /* headings: a wand stroke crosses and the letters fall into place behind it */
  $$('.spell').forEach((el) => {
    const w = { t: 0 };
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
      .to(w, { t: 1, duration: 0.8, ease: 'power1.inOut', onUpdate: () => { const r = el.getBoundingClientRect(), box = $('.letters', el).getBoundingClientRect(); burst(box.left + (Math.max(box.right, r.left + 60) - box.left) * w.t, r.top + r.height * (0.5 + Math.sin(w.t * 9) * 0.3), { n: 2, power: 34, g: 60 }); } }, 0)
      .from($$('.ch', el), { y: () => rnd(-46, 46), x: () => rnd(-24, 24), rotation: () => rnd(-90, 90), scale: 0, autoAlpha: 0, duration: 0.7, stagger: { amount: 0.6 }, ease: 'back.out(1.8)' }, 0.08);
  });
  const rise = (t, trigger, o = {}) => gsap.from(t, { y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger, start: 'top 82%', once: true }, ...o });
  $$('.head').forEach((e) => rise($$(':scope > p, :scope > .btn', e), e, { delay: 0.35 }));

  /* about: the polaroid swings in while a burning seal drifts down, lighting the story word by word */
  gsap.fromTo('.polaroid', { rotation: -9, y: 90 * k }, { rotation: 12, y: -30 * k, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub } });
  gsap.fromTo('.story .w', { opacity: 0.35 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 85%', end: 'bottom 58%', scrub } });
  const seal = $('.d-seal'); let dust = 0;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.about', start: 'top 75%', end: 'bottom 35%', scrub, onUpdate: () => { const n = performance.now(); if (n - dust > 90) { dust = n; const [x, y] = mid(seal); burst(x, y + 20, { n: 2, power: 40, g: 110, life: 1 }); } } } })
    .fromTo(seal, { x: 60 }, { x: small ? -20 : -34, duration: 0.5, ease: 'sine.inOut' }, 0).to(seal, { x: 16, duration: 0.5, ease: 'sine.inOut' }, 0.5).fromTo(seal, { y: 10 }, { y: (small ? 60 : 300), duration: 1 }, 0);
  rise('.roles li', '.roles', { y: 0, scale: 0, rotation: -30, ease: 'back.out(2)' }); rise('.phases .phase', '.facts-w', { y: 0, scale: 0, ease: 'back.out(2)' }); rise('.facts li', '.facts', { y: 0, x: 26 });

  /* toolkit: the book falls open, the bottle spits the tools out red-hot, and each one cools into ink where it lands */
  const jar = $('.s-cloche'), leaves = $$('.leaf'), inks = $$('.kit .ink'), [jx, jy] = mid(jar), HOT = 'brightness(0) invert(0.6) sepia(1) saturate(9) hue-rotate(-16deg)';
  const off = inks.map((t) => { const [x, y] = mid(t); return [jx - x, jy - jar.offsetHeight * 0.3 - y]; }), flat = innerWidth < 1000;
  const spit = (list, trigger, start, wait) => gsap.timeline({ scrollTrigger: { trigger, start, once: true } })
    .fromTo(jar, { rotation: 0 }, { keyframes: { rotation: [0, -5, 5, -4, 4, -3, 0] }, duration: 1, transformOrigin: '50% 100%', overwrite: 'auto' }, wait)
    .add(() => { const [x, y] = mid(jar); burst(x, y - jar.offsetHeight * 0.4, { n: 30, power: 220, life: 1.2, cool: true }); }, wait + 0.15)
    .from(list, { x: (i, el) => off[inks.indexOf(el)][0], duration: 0.85, stagger: 0.09, ease: 'power1.inOut' }, wait + 0.2)
    .from(list, { y: (i, el) => off[inks.indexOf(el)][1], duration: 0.85, stagger: 0.09, ease: 'back.in(1.5)' }, wait + 0.2)
    .from(list, { scale: 0.2, rotation: -200, autoAlpha: 0, duration: 0.85, stagger: { each: 0.09, onComplete() { const [x, y] = mid(this.targets()[0]); burst(x, y, { n: 6, power: 70 }); } }, ease: 'power2.out' }, wait + 0.2)
    .fromTo(list, { filter: HOT }, { filter: 'brightness(1) invert(0) sepia(0) saturate(1) hue-rotate(0deg)', duration: 0.9, stagger: 0.09, ease: 'power1.in', clearProps: 'filter' }, wait + 1.05)
    .from(list.map((el) => el.nextElementSibling), { autoAlpha: 0, duration: 0.5, stagger: 0.09 }, wait + 1.05);
  if (flat) leaves.forEach((l) => { gsap.from(l, { y: 60, rotation: 3, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 85%', once: true } }); spit($$('.ink', l), l, 'top 65%', 0.2); });
  else {
    gsap.timeline({ scrollTrigger: { trigger: '.study', start: 'top 68%', once: true } })
      .from(leaves[0], { rotationY: 88, duration: 0.9, ease: 'power3.out' }, 0).from(leaves[1], { rotationY: -88, duration: 0.9, ease: 'power3.out' }, 0).from('.kit h3', { autoAlpha: 0, duration: 0.6, stagger: 0.1 }, 0.6);
    spit(inks, '.study', 'top 68%', 0.8);
  }

  /* projects: dealt face down like tarot, then turned over */
  $$('.card').forEach((c, i) => gsap.timeline({ scrollTrigger: { trigger: '.track', start: 'top 76%', once: true }, delay: i * 0.16 })
    .from(c, { x: small ? 0 : (1 - i) * 180, y: 130, rotation: (i - 1) * 9 + 4, autoAlpha: 0, duration: 0.7, ease: 'power3.out' })
    .fromTo($('.flip', c), { rotationY: 180 }, { rotationY: 0, duration: 0.85, ease: 'back.out(1.1)', clearProps: 'transform' }, 0.45)
    .add(() => { const [x, y] = mid(c); burst(x, y, { n: 14, power: 240, spread: 90, g: 50 }); }, 0.8));

  /* process: a comet travels the path and strikes each step alight */
  const path = $('.path'), comet = $('.comet'), steps = $$('.path li'); path.classList.add('anim'); undo.push(() => path.classList.remove('anim')); let lit = 0, tail = 0;
  const orb = (i) => { const li = steps[i]; return small ? { x: -30, y: li.offsetTop - 22 } : { x: li.offsetLeft + li.offsetWidth / 2 - comet.offsetWidth + 14, y: -12 }; };
  gsap.fromTo(comet, { x: () => orb(0).x - (small ? 0 : 90), y: () => orb(0).y - (small ? 60 : 30) }, {
    x: () => orb(4).x, y: () => orb(4).y, ease: 'none',
    scrollTrigger: {
      trigger: path, start: small ? 'top 70%' : 'top 78%', end: small ? 'bottom 60%' : 'top 28%', scrub, invalidateOnRefresh: true,
      onUpdate: (t) => {
        const n = gsap.utils.clamp(0, 5, Math.floor((t.progress - 0.06) / 0.22) + 1);
        if (n !== lit) { steps.forEach((s, i) => s.classList.toggle('on', i < n)); if (n > lit) { const [x, y] = mid(steps[n - 1].firstElementChild); burst(x, y, { n: 18, power: 170 }); } lit = n; }
        const now = performance.now(); if (now - tail > 60) { tail = now; const r = comet.getBoundingClientRect(); burst(small ? r.left + r.width * 0.6 : r.right - 20, small ? r.bottom - 12 : r.top + 18, { n: 1, power: 24 }); }
      },
    },
  });

  /* contact: a portal opens onto the night */
  gsap.timeline({ scrollTrigger: { trigger: '.view', start: 'top 72%', once: true } })
        .fromTo('.portal', { clipPath: 'circle(0% at 52% 48%)' }, { clipPath: 'circle(78% at 52% 48%)', duration: 1.5, ease: 'power3.inOut', clearProps: 'clipPath', onUpdate() { const v = $('.view'), p = this.progress(); if (p < 0.8) { const [x, y] = mid(v); ring(x, y, Math.max(24, gsap.parseEase('power3.inOut')(p) * 0.72 * Math.hypot(v.offsetWidth, v.offsetHeight) / Math.SQRT2), 9); } } }, 0)
    .from('.view .rune .px', { scale: 0, rotation: -240, duration: 1.4, ease: 'back.out(1.3)' }, 0);
  gsap.fromTo('.portal img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub } });
  rise('.say > p, .say > .cta', '.say', { delay: 0.4 }); rise('.find h3, .find li', '.find', { y: 0, x: 30 });

  gsap.to('.stars .a', { yPercent: -8, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub } });
  if (!small) gsap.to('.stars .b', { yPercent: -16, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub } });

  if (!touch) {
    const lenis = new Lenis({ lerp: 0.12 }), tick = (t) => lenis.raf(t * 1000);
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const jump = (e) => {
      const a = e.target.closest?.('a[href^="#"]'), to = a && $(a.getAttribute('href')); if (!to) return;
      e.preventDefault(); lenis.scrollTo(to, { offset: ['home', 'main'].includes(to.id) ? 0 : -40, force: true }); history.replaceState(null, '', a.hash); to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true });
    };
    const hero = $('.hero'), look = (e) => { if (wizard) { wizard.state.lookX = (e.clientX / innerWidth) * 2 - 1.25; wizard.state.lookY = 1 - (e.clientY / innerHeight) * 2; } };
    document.addEventListener('click', jump); hero.addEventListener('pointermove', look, { passive: true });
    undo.push(() => { lenis.destroy(); gsap.ticker.remove(tick); document.removeEventListener('click', jump); hero.removeEventListener('pointermove', look); });
  }
  ScrollTrigger.refresh();
  return leave;
}
