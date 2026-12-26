import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { me } from '../content.js';
import { Letters, Rune, Sprite, url } from './bits.jsx';
import { lite, still } from '../magic/env.js';

function Wizard({ onReady }) {
  const canvas = useRef(null), words = useRef(null), [live, setLive] = useState(false);
  useEffect(() => {
    let off = false, api = null;
    // Three.js arrives as its own chunk; the drawn poster stands in until then
    import('../magic/wizard.js').then(({ mountWizard }) => {
      if (off) return; api = mountWizard(canvas.current, { lite, still, text: me.thought, onType: (n) => { if (words.current) words.current.textContent = me.thought.slice(0, n); }, onLost: () => setLive(false) }); setLive(true); onReady(api);
    }).catch(() => { if (!off) onReady(null); });
    return () => { off = true; api?.dispose(); };
  }, [onReady]);
  return <div className={`wizard ${live ? 'is-live' : ''}`}><img className="poster" src={url('art/wizard.webp')} alt="" /><canvas ref={canvas} />
    <div className="thought"><i /><i /><i /><p><span className="ghost">{me.thought}</span><span className="typed"><b ref={words}>{me.thought}</b><u /></span></p></div>
  </div>;
}

export default function Hero({ onWizard }) {
  return (
    <section className="hero" id="home" data-live>
      <div className="scene" aria-hidden="true">
        <Rune className="ward" />
        <div className="win">
          <div className="glass">
            <div className="lay sky" /><div className="lay stars-a" /><div className="lay stars-b" />
            <div className="lay moon-w"><i className="halo" /><Sprite name="moon" className="moon" /></div>
            <Sprite name="clouds" className="lay clouds" /><Sprite name="castle" className="lay castle" />
          </div>
          <Sprite name="frame" className="frame" />
        </div>
        <Sprite name="ivy" className="ivy" />
        <div className="desk"><i className="glow g1" /><i className="glow g2" /><Sprite name="laptop" className="laptop" /></div>
        <Wizard onReady={onWizard} />
        <div className="desk front">
          {['candles', 'books', 'skull', 'grimoire', 'mug'].map((n) => <Sprite key={n} name={n} className={n} />)}
          <i className="steam"><b /><b /><b /></i>
          {['gem', 'ball', 'candle'].map((n) => <Sprite key={n} name={n} className={n} />)}
        </div>
        <Sprite name="ivy2" className="ivy2" />
      </div>
      <div className="hero-copy">
        <p className="hi">{me.hello}</p>
        <h1><Letters text={me.name} /></h1>
        <p className="lede">{me.lede}</p>
        <div className="cta"><a className="btn solid" href="#projects">See My Projects <ArrowUpRight className="i" /></a><a className="btn" href="#about">About Me</a></div>
      </div>
    </section>
  );
}
