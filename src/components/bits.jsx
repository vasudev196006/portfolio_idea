export const url = (p) => `${import.meta.env.BASE_URL}assets/${p}`;

// width of each sprite in sprite pixels; CSS multiplies it by --px
const W = { ivy: 118, ivy2: 56, lantern: 26, candles: 28, books: 74, grimoire: 78, skull: 16, mug: 30, laptop: 86, ball: 31, gem: 20, candle: 25, 'bloom-l': 60, 'bloom-l2': 100, 'bloom-r': 106, cloche: 66, plant: 50, 'vine-l': 92, 'vine-r': 78, 'gems-l': 39, comet: 73, moon: 46, clouds: 228, castle: 168, frame: 184, hat: 20, sigil: 15, rune: 132 };

export const Sprite = ({ name, className = '', drift }) => (
  <img className={`px ${className}`} src={url(`art/${name}.webp`)} style={{ '--w': W[name] }} alt="" decoding="async" data-drift={drift} />
);

// real text for screen readers, separate letters for the animation
export const Letters = ({ text }) => (
  <><span className="sr">{text}</span><span className="letters" aria-hidden="true">{text.split(' ').map((w, i) => (
    <span className="word" key={i}>{[...w].map((c, j) => <span className="ch" key={j}>{c}</span>)}</span>
  ))}</span></>
);

export const Rune = ({ className = '' }) => <span className={`rune ${className}`} aria-hidden="true"><Sprite name="rune" /></span>;

export const Head = ({ title, sub, children }) => (
  <div className="head"><Rune /><h2 className="spell"><Letters text={title} /></h2><p>{sub}</p>{children}</div>
);

const CURVES = ['M0 34C260 60 420 6 720 14s420 44 720 14', 'M0 20c240 34 460 30 720 10s480 6 720 26', 'M0 40C300 4 520 26 760 34S1180 4 1440 24'];
export const Wave = ({ k = 0 }) => (
  <svg className="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path className="fill" d={`${CURVES[k]}V60H0z`} /><path className="edge" d={CURVES[k]} /></svg>
);
