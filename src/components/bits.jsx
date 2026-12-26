import { useEffect, useRef } from 'react';

export const url = (p) => `${import.meta.env.BASE_URL}assets/${p}`;

// width of each sprite in sprite pixels; CSS multiplies it by --px
const W = { ivy: 118, ivy2: 56, lantern: 26, candles: 28, books: 74, grimoire: 78, skull: 16, mug: 30, laptop: 86, ball: 31, gem: 20, candle: 25, 'bloom-l': 60, 'bloom-l2': 100, 'bloom-r': 106, cloche: 66, cauldron: 78, plant: 50, 'vine-l': 92, 'vine-r': 78, 'gems-l': 39, comet: 73, moon: 46, clouds: 228, castle: 168, frame: 184, hat: 20, sigil: 15, rune: 132 };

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

// Redraws any SVG from public/assets/icons as a one-colour pixel print: dark parts take the most ink,
// white parts stay paper. A new icon only has to be dropped in the folder.
const GRID = 28, INKS = [[58, 18, 16], [104, 38, 26], [146, 74, 44]];
export function Ink({ name }) {
  const ref = useRef(null);
  useEffect(() => {
    let off = false;
    (async () => {
      const svg = (await (await fetch(url(`icons/${name}.svg`))).text()).replace('<svg', '<svg width="224" height="224"');
      const src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image(); img.src = src; await img.decode(); URL.revokeObjectURL(src);
      if (off || !ref.current) return;
      const big = document.createElement('canvas'); big.width = big.height = 224; const b = big.getContext('2d'); b.drawImage(img, 0, 0, 224, 224);
      const d = b.getImageData(0, 0, 224, 224).data, cell = 224 / GRID, dots = [];
      for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
        let cover = 0, light = 0;
        for (let j = 0; j < cell; j++) for (let i = 0; i < cell; i++) {
          const k = ((y * cell + j) * 224 + x * cell + i) * 4, a = d[k + 3] / 255, l = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;
          if (a > 0.3 && l < 0.88) { cover += a; light += l * a; }
        }
        if (cover / (cell * cell) > 0.36) dots.push([x, y, light / cover]);
      }
      const ls = dots.map((p) => p[2]), lo = Math.min(...ls), span = Math.max(0.24, Math.max(...ls) - lo), c = ref.current.getContext('2d');
      c.clearRect(0, 0, GRID, GRID);
      for (const [x, y, l] of dots) { c.fillStyle = `rgb(${INKS[Math.min(2, Math.floor(((l - lo) / span) * 2.99))]})`; c.fillRect(x, y, 1, 1); }
    })().catch(() => {});
    return () => { off = true; };
  }, [name]);
  return <canvas className="ink" ref={ref} width={GRID} height={GRID} aria-hidden="true" />;
}
