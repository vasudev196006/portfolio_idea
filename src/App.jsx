import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import Preloader from './components/Preloader.jsx';
import Companion from './components/Companion.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Toolkit from './components/Toolkit.jsx';
import Projects from './components/Projects.jsx';
import Process from './components/Process.jsx';
import Contact from './components/Contact.jsx';
import { me } from './content.js';
import { Wave } from './components/bits.jsx';
import { choreograph, dawn, preload } from './magic/choreography.js';
import { mountSpells } from './magic/spells.js';

const savedMood = () => { try { return localStorage.mood === 'moon' ? 'moon' : 'candle'; } catch { return 'candle'; } };

export default function App() {
  const [ready, setReady] = useState(false), [loading, setLoading] = useState(true);
  const [active, setActive] = useState('home'), [mood, setMood] = useState(savedMood);
  const root = useRef(null), sparks = useRef(null), wizard = useRef(null), settle = useRef(null), arrived = useRef(null), brew = useRef(null);
  if (!arrived.current) arrived.current = new Promise((r) => { settle.current = r; });
  const onWizard = useCallback((api) => { wizard.current = api; settle.current(); }, []);

  useEffect(() => mountSpells(sparks.current), []);
  useEffect(() => { let off = false; preload(root.current, arrived.current, (v) => brew.current?.progress(v)).then(() => !off && setReady(true)); return () => { off = true; }; }, []);
  useEffect(() => {
    document.documentElement.dataset.mood = mood; try { localStorage.mood = mood; } catch { /* private mode */ }
    wizard.current?.moonlight(mood === 'moon');
  }, [mood, ready]);

  useGSAP(() => {
    if (!ready) return undefined;
    dawn(brew.current, () => setLoading(false));
    return choreograph({ wizard: wizard.current, onSection: setActive });
  }, { dependencies: [ready], scope: root });

  return (
    <div ref={root}>
      {loading && <Preloader brew={brew} />}
      <a className="skip" href="#main">Skip to content</a>
      <div className="stars" aria-hidden="true"><i className="a" /><i className="b" /></div>
      <canvas className="sparks" ref={sparks} aria-hidden="true" />
      <Companion />
      <Nav active={active} mood={mood} ready={ready} onMood={() => setMood((m) => (m === 'moon' ? 'candle' : 'moon'))} />
      <main id="main"><Hero onWizard={onWizard} /><About /><Toolkit /><Projects /><Process /><Contact /></main>
      <footer><Wave k={0} /><p>Made by {me.name} in Kerala.</p></footer>
    </div>
  );
}
