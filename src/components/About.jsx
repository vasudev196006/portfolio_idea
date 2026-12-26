import { Fragment } from 'react';
import { about } from '../content.js';
import { Letters, Rune, Sprite, url } from './bits.jsx';

export default function About() {
  return (
    <section className="about" id="about" data-live>
      <Sprite name="bloom-l" className="deco d-bloom-l" drift="-60" /><Sprite name="bloom-r" className="deco d-bloom-r" drift="-90" />
      <div className="deco d-seal" aria-hidden="true"><Sprite name="rune" /></div>
      <div className="wrap">
        <div className="photo"><Rune />
          <figure className="polaroid"><i className="tape" /><img className="px-fill" src={url('art/polaroid.webp')} width="111" height="117" alt="Pixel portrait: a bearded sorcerer in a crimson cloak standing before a blood moon" /></figure>
        </div>
        <div className="about-copy">
          <h2 className="spell"><Letters text="About Me" /></h2>
          <p className="story"><span className="sr">{about.story}</span><span aria-hidden="true">{about.story.split(' ').map((w, i) => <Fragment key={i}><span className="w">{w}</span> </Fragment>)}</span></p>
          <ul className="roles">{about.roles.map(([I, t]) => <li key={t}><I className="i" aria-hidden="true" />{t}</li>)}</ul>
        </div>
        <div className="facts-w">
          <div className="phases" aria-hidden="true">{[2, 5, 9, 15, 9, 5, 2].map((p, i) => <i key={i} className="phase" style={{ '--p': p }} />)}</div>
          <ul className="facts panel">{about.facts.map(([I, t]) => <li key={t}><I className="i" aria-hidden="true" />{t}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
