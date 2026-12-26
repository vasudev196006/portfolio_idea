import { useEffect, useRef } from 'react';
import { createPortal } from '../magic/portal.js';

export default function Preloader({ portal }) {
  const canvas = useRef(null);
  useEffect(() => {
    const p = createPortal(canvas.current); portal.current = p;
    return () => { p.dispose(); if (portal.current === p) portal.current = null; };
  }, [portal]);
  return <div className="loader" role="status" aria-label="Loading"><canvas ref={canvas} aria-hidden="true" /></div>;
}
