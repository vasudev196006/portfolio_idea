import { steps } from '../content.js';
import { Head, Sprite, Wave } from './bits.jsx';

export default function Process() {
  return (
    <section className="process" id="process" data-live>
      <Wave k={1} />
      <Sprite name="vine-l" className="deco d-vine-l" drift="-110" /><Sprite name="vine-r" className="deco d-vine-r" drift="-80" />
      <div className="wrap">
        <Head title="My Process" sub="How I turn ideas into meaningful products." />
        <div className="path"><div className="comet" aria-hidden="true"><Sprite name="comet" /></div>
          <ol>{steps.map(([I, t, d], i) => (
            <li key={t}><span className="orb"><I className="i" aria-hidden="true" /></span><h3>{t}</h3><p>{d}</p>
              {i < steps.length - 1 && <svg className="trail" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8c50 18 90 12 120 4s50-4 76 0" /></svg>}</li>
          ))}</ol>
        </div>
      </div>
    </section>
  );
}
