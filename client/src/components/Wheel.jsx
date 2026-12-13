import { useEffect, useRef, useState } from 'react';
import PizzaSVG from './PizzaSVG.jsx';

export default function Wheel({ pizzas, onAdd }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = pizzas.length, step = 360 / n, rot = -active * step;
  const go = (d) => setActive((a) => (a + d + n) % n);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => go(1), 4500);
    return () => clearInterval(t);
  }, [paused, n]);

  const x0 = useRef(null);
  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ty', `${((e.clientX - r.left) / r.width - .5) * 30}deg`);
    e.currentTarget.style.setProperty('--tx', `${(.5 - (e.clientY - r.top) / r.height) * 24}deg`);
  };
  const swipe = (e) => {
    const d = x0.current === null ? 0 : e.clientX - x0.current;
    x0.current = null;
    if (Math.abs(d) > 40) go(d < 0 ? 1 : -1);
  };

  const p = pizzas[active];
  return (
    <div className="wheelWrap" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onPointerMove={tilt} onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={swipe} onPointerCancel={() => { x0.current = null; }}>
      <div className="glow" />
      <div className="steam" aria-hidden="true"><i /><i /><i /></div>
      <div className="wheel" style={{ transform: `rotate(${rot}deg)` }}>
        <div className="rim" />
        {pizzas.map((pz, i) => {
          const a = i * step;
          return (
            <button key={pz._id} aria-label={pz.name} className={'slot' + (i === active ? ' on' : '')}
              style={{ transform: `rotate(${a}deg) translateY(calc(var(--R) * -1))` }} onClick={() => setActive(i)}>
              <span className="slotInner" style={{ transform: `rotate(${-a - rot}deg)` }}>
                <PizzaSVG toppings={pz.toppings} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="info" key={p._id}>
        <span className="tag">{p.tag}</span>
        <h2>{p.name}</h2>
        <p>{p.desc}</p>
        <div className="row">
          <button className="arrow" onClick={() => go(-1)} aria-label="Previous pizza">‹</button>
          <button className="btn" onClick={() => onAdd(p)}>Choose size · from ৳{p.prices.small}</button>
          <button className="arrow" onClick={() => go(1)} aria-label="Next pizza">›</button>
        </div>
      </div>
    </div>
  );
}
