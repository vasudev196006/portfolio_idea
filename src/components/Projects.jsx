import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { me, projects } from '../content.js';
import { Head, Sprite, url } from './bits.jsx';
import { still } from '../magic/env.js';

export default function Projects() {
  const track = useRef(null), [ends, setEnds] = useState([true, false]);
  useEffect(() => {
    const t = track.current;
    const read = () => { const a = t.scrollLeft < 8, b = t.scrollLeft > t.scrollWidth - t.clientWidth - 8; setEnds((e) => (e[0] === a && e[1] === b ? e : [a, b])); };
    read(); t.addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
    return () => { t.removeEventListener('scroll', read); removeEventListener('resize', read); };
  }, []);
  const hop = (d) => track.current.scrollBy({ left: d * (track.current.firstElementChild.offsetWidth + 24), behavior: still ? 'auto' : 'smooth' });
  return (
    <section className="projects" id="projects" data-live>
      <Sprite name="bloom-l2" className="deco d-bloom-l2" />
      <div className="wrap">
        <Head title="Projects" sub="A few things I’ve built, designed, and loved working on.">
          <a className="btn small" href={me.allProjects} target="_blank" rel="noopener">View All Projects <ArrowUpRight className="i" /></a>
        </Head>
      </div>
      <div className="rail">
        <button className="round prev" type="button" aria-label="Previous project" disabled={ends[0]} onClick={() => hop(-1)}><ArrowLeft className="i" /></button>
        <ul className="track" ref={track} tabIndex={0} aria-label="Projects">{projects.map((p) => (
          <li className="card" key={p.title}><div className="flip">
            <a href={p.href} target="_blank" rel="noopener">
              <img className="px-cover" src={url(`art/${p.art}.webp`)} alt="" decoding="async" />
              <span className="kind">{p.kind}</span><h3>{p.title}</h3><p>{p.text}</p><span className="round"><ArrowUpRight className="i" /></span>
            </a>
            <div className="back" aria-hidden="true"><Sprite name="rune" /><Sprite name="hat" /></div>
          </div></li>
        ))}</ul>
        <button className="round next" type="button" aria-label="Next project" disabled={ends[1]} onClick={() => hop(1)}><ArrowRight className="i" /></button>
      </div>
    </section>
  );
}
