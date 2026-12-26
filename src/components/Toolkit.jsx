import { kits } from '../content.js';
import { Head, Sprite, Wave, url } from './bits.jsx';

// The bottle opens a spell circle for each kind of tool, spits the tools out, and they stay in orbit.
export default function Toolkit() {
  return (
    <section className="skills" id="skills" data-live>
      <Wave k={0} />
      <div className="wrap">
        <Head title="My Toolkit" sub="The tools, tech, and skills I use to bring ideas to life." />
        <div className="kits">
          <svg className="tethers" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {['M50 56C44 74 24 86 13 52', 'M50 56C49 44 44 40 37 25', 'M50 56C51 44 56 40 63 25', 'M50 56C56 74 76 86 87 52'].map((d) => <path key={d} d={d} />)}
          </svg>
          {kits.map(([name, tools]) => (
            <div className="kit" key={name} style={{ '--n': tools.length }}>
              <div className="circle" aria-hidden="true"><Sprite name="rune" /></div>
              <h3>{name}</h3>
              <ul>{tools.map(([I, label], i) => (
                <li key={label} style={{ '--i': i }}><div className="tool">
                  <span className="medal">{typeof I === 'string' ? <img src={url(`icons/${I}.svg`)} data-icon={I} alt="" width="40" height="40" /> : <I className="i" aria-hidden="true" />}</span><span>{label}</span>
                </div></li>
              ))}</ul>
            </div>
          ))}
          <div className="bottle"><i className="fumes" aria-hidden="true"><b /><b /><b /><b /><b /></i><Sprite name="cloche" className="s-cloche" /></div>
          <Sprite name="plant" className="s-plant" />
        </div>
      </div>
      <div className="ledge" aria-hidden="true" />
    </section>
  );
}
