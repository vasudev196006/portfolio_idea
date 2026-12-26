import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { me, sections } from '../content.js';
import { Letters, Rune, Sprite } from './bits.jsx';
import { burst } from '../magic/spells.js';
import { still } from '../magic/env.js';

export default function Nav({ active, mood, onMood, ready }) {
  const [open, setOpen] = useState(false), [hover, setHover] = useState(null);
  const menu = useRef(null), hat = useRef(null), lit = useRef(null), burger = useRef(null), placed = useRef(false);
  const target = hover ?? active;

  // the hat hops to whichever link you are on, and the constellation lights up behind it
  useGSAP(() => {
    if (!ready) return undefined;
    const spot = (id) => {
      const a = menu.current.querySelector(`[href="#${id}"]`), wide = innerWidth >= 900;
      return wide ? { x: a.offsetLeft + a.offsetWidth / 2 - hat.current.offsetWidth / 2, y: a.offsetTop - 21, mid: a.offsetLeft + a.offsetWidth / 2, wide }
        : { x: a.offsetLeft + a.offsetWidth + 14, y: a.offsetTop + 4, mid: 0, wide };
    };
    const line = () => { const s = spot(active); if (s.wide) gsap.to(lit.current, { scaleX: s.mid / menu.current.offsetWidth, duration: still ? 0 : 0.7, ease: 'power2.out' }); };
    const s = spot(target); line();
    if (still || !placed.current) { gsap.set(hat.current, { x: s.x, y: s.y, autoAlpha: 1 }); placed.current = true; }
    else {
      const from = Number(gsap.getProperty(hat.current, 'x')), dir = s.x >= from ? 1 : -1, wide = s.wide;
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(hat.current, { x: s.x, duration: 0.5, ease: 'power1.inOut' }, 0)
        .to(hat.current, wide ? { keyframes: [{ y: s.y - 6, duration: 0.25, ease: 'power2.out' }, { y: s.y, duration: 0.25, ease: 'power2.in' }] } : { y: s.y, duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(hat.current, { keyframes: [{ rotation: 22 * dir, duration: 0.25 }, { rotation: 0, duration: 0.6, ease: 'elastic.out(1.2,.4)' }] }, 0)
        .to(hat.current, { keyframes: [{ scaleY: 0.72, scaleX: 1.16, duration: 0.07 }, { scaleY: 1, scaleX: 1, duration: 0.4, ease: 'elastic.out(1.2,.4)' }] }, 0.5)
        .add(() => { if (!wide && !menu.current.offsetParent && !document.documentElement.classList.contains('menu-open')) return; const r = hat.current.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom, { n: 9, power: 70 }); }, 0.5);
    }
    const again = () => { const q = spot(active); gsap.set(hat.current, { x: q.x, y: q.y }); line(); };
    addEventListener('resize', again); return () => removeEventListener('resize', again);
  }, { dependencies: [target, active, ready, open], revertOnUpdate: false });

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    document.querySelectorAll('main, footer').forEach((e) => { e.inert = open; });
    if (!open) return undefined;
    if (!still) gsap.fromTo(menu.current.querySelectorAll('.ch'), { y: 26, rotation: () => gsap.utils.random(-40, 40), autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.5, stagger: 0.012, delay: 0.12, ease: 'back.out(2)' });
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); burger.current.focus(); } };
    const wide = matchMedia('(min-width:900px)'), shut = () => setOpen(false);
    addEventListener('keydown', key); wide.addEventListener('change', shut);
    return () => { removeEventListener('keydown', key); wide.removeEventListener('change', shut); };
  }, [open]);

  return (
    <header className="nav">
      <a className="brand" href="#home" onClick={() => setOpen(false)}><Sprite name="sigil" />{me.brand}</a>
      <nav id="menu" ref={menu} aria-label="Main" onPointerLeave={() => setHover(null)}>
        <Rune />
        <span className="thread" aria-hidden="true"><i ref={lit} /></span>
        <span className="hat" ref={hat} aria-hidden="true"><Sprite name="hat" /></span>
        {sections.map(([id, label], i) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} className={i <= sections.findIndex((s) => s[0] === active) ? 'lit' : ''}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(id)} onClick={() => { setHover(null); setOpen(false); }}><Letters text={label} /></a>
        ))}
      </nav>
      <button className="mood" type="button" aria-pressed={mood === 'moon'} aria-label="Blood moonlight" title="Lantern light / blood moonlight"
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 18, power: 130, cool: mood !== 'moon' }); onMood(); }}><i className="phase" aria-hidden="true" /><i className="orbit" aria-hidden="true" /></button>
      <button className="burger" ref={burger} type="button" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><i /><i /></button>
    </header>
  );
}
