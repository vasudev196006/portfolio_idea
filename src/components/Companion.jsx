import { Sprite } from './bits.jsx';

// The bookshelf and the lantern stay with you from the hero to the footer.
export default function Companion() {
  return (
    <>
      <div className="shelf" aria-hidden="true"><i /></div>
      <div className="lamp" aria-hidden="true"><div className="lamp-in"><i className="rope" /><i className="lamp-glow" /><Sprite name="lantern" /></div></div>
    </>
  );
}
