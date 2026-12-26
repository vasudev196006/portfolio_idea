import { kits } from '../content.js';
import { Head, Ink, Sprite, Wave } from './bits.jsx';

// A spellbook lies open on the desk. The bottle spits the tools out red-hot and they cool into ink on the pages.
export default function Toolkit() {
  return (
    <section className="skills" id="skills" data-live>
      <Wave k={0} />
      <div className="wrap">
        <Head title="My Toolkit" sub="What I use to design and build things." />
        <div className="study">
          <div className="bottle"><i className="fumes" aria-hidden="true"><b /><b /><b /><b /><b /></i><Sprite name="cloche" className="s-cloche" /></div>
          <div className="book">{[kits.slice(0, 2), kits.slice(2)].map((page, i) => (
            <div className="leaf" key={i}>{page.map(([name, tools]) => (
              <div className="kit" key={name}><h3>{name}</h3><ul>{tools.map(([icon, label]) => <li key={label}><Ink name={icon} /><span>{label}</span></li>)}</ul></div>
            ))}</div>
          ))}</div>
        </div>
      </div>
      <div className="ledge" aria-hidden="true" />
    </section>
  );
}
