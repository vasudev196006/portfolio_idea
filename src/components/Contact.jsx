import { useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { me, social } from '../content.js';
import { Letters, Rune, Sprite, Wave, url } from './bits.jsx';
import { burst } from '../magic/spells.js';

export default function Contact() {
  const [note, setNote] = useState(''), timer = useRef(0);
  const copy = async (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    try { await navigator.clipboard.writeText(me.email); setNote('Email copied'); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 16, power: 120 }); } catch { setNote(me.email); }
    clearTimeout(timer.current); timer.current = setTimeout(() => setNote(''), 2600);
  };
  return (
    <section className="contact" id="contact" data-live>
      <Wave k={2} />
      <Sprite name="gems-l" className="deco d-gems-l" /><Sprite name="gems-l" className="deco d-gems-r" />
      <div className="wrap">
        <div className="say">
          <h2 className="spell"><Letters text="Let’s Create" /> <span className="line"><Letters text="Something Magical" /></span></h2>
          <p>Have an idea, a project, or just want to chat? I’d love to hear from you!</p>
          <div className="cta"><a className="btn solid" href={`mailto:${me.email}`}><Mail className="i" aria-hidden="true" /> Get in Touch</a>
            <button className="round" type="button" onClick={copy} aria-label="Copy email address" title="Copy email address">{note === 'Email copied' ? <Check className="i" /> : <Copy className="i" />}</button><span className="copied" role="status">{note}</span></div>
        </div>
        <div className="view"><Rune /><div className="portal"><img className="px-fill" src={url('art/window.webp')} width="181" height="129" alt="A sorcerer standing in a stone archway beneath a blood moon" /></div></div>
        <div className="find"><h3>Find Me Here</h3><ul>{social.map(([n, t, h]) => (
          <li key={t}><a href={h} target="_blank" rel="noopener">{n ? <i className="i brand-i" style={{ '--m': `url("${new URL(url(`icons/${n}.svg`), document.baseURI)}")` }} aria-hidden="true" /> : <ExternalLink className="i" aria-hidden="true" />}{t}</a></li>
        ))}</ul></div>
      </div>
    </section>
  );
}
