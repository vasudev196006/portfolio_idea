import { useEffect, useRef } from 'react';
import { createCauldron } from '../magic/cauldron.js';

export default function Preloader({ brew }) {
  const canvas = useRef(null);
  useEffect(() => {
    const p = createCauldron(canvas.current); brew.current = p;
    return () => { p.dispose(); if (brew.current === p) brew.current = null; };
  }, [brew]);
  return <div className="loader" role="status" aria-label="Loading"><canvas ref={canvas} aria-hidden="true" /></div>;
}
