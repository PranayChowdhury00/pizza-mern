import { useState } from 'react';
const S = {
  pepperoni: (x, y) => <g><circle cx={x} cy={y} r="9" fill="#B3171C"/><circle cx={x-2} cy={y-2} r="3" fill="#E04B4B" opacity=".6"/></g>,
  olive: (x, y) => <g><circle cx={x} cy={y} r="5" fill="#1d1d1d"/><circle cx={x} cy={y} r="1.8" fill="#C9A24B"/></g>,
  pepper: (x, y) => <circle cx={x} cy={y} r="6.5" fill="none" stroke="#3E9B3A" strokeWidth="3"/>,
  mushroom: (x, y) => <ellipse cx={x} cy={y} rx="8" ry="5.5" fill="#EBDCC0" stroke="#B89A6A" strokeWidth="1.2"/>,
  basil: (x, y, i) => <ellipse cx={x} cy={y} rx="9" ry="4.5" fill="#2E8B3D" transform={`rotate(${i*47} ${x} ${y})`}/>,
  chicken: (x, y, i) => <rect x={x-7} y={y-5} width="14" height="10" rx="4" fill="#C98A3F" transform={`rotate(${i*31} ${x} ${y})`}/>,
  corn: (x, y) => <circle cx={x} cy={y} r="3.2" fill="#FFE04D"/>,
  onion: (x, y) => <circle cx={x} cy={y} r="7" fill="none" stroke="#E6C3E8" strokeWidth="2" strokeDasharray="14 6"/>,
  paneer: (x, y, i) => <rect x={x-6} y={y-6} width="12" height="12" rx="2" fill="#FFF6DE" stroke="#D98A2B" strokeWidth="1.5" transform={`rotate(${i*23} ${x} ${y})`}/>,
  shrimp: (x, y, i) => <path d={`M${x-7} ${y+3}q7 -15 14 0`} fill="none" stroke="#FF7F5C" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i*53} ${x} ${y})`}/>,
  pineapple: (x, y, i) => <path d={`M${x} ${y-8}L${x+8} ${y+6}H${x-8}Z`} fill="#FFE135" stroke="#C99700" transform={`rotate(${i*41} ${x} ${y})`}/>,
  beef: (x, y) => <path d={`M${x-7} ${y}q1 -8 8 -5q8 1 5 7q-6 6 -13 -2`} fill="#6B3A1F"/>,
  sausage: (x, y) => <g><circle cx={x} cy={y} r="7" fill="#D9785A"/><circle cx={x} cy={y} r="2" fill="#F3B9A0"/></g>,
  cheese: (x, y) => <circle cx={x} cy={y} r="8" fill="#FFF0A8" opacity=".9"/>,
};

export function PizzaPic({ p }) {
  const [bad, setBad] = useState(false);
  return p.image && !bad ? <img className="photo" src={p.image} alt={p.name} loading="lazy" onError={() => setBad(true)} /> : <PizzaSVG toppings={p.toppings} />;
}

export default function PizzaSVG({ toppings = [], size = '100%' }) {
  const N = 26;
  const items = Array.from({ length: N }, (_, i) => {
    const r = 70 * Math.sqrt((i + 0.6) / N);
    const a = i * 2.39996 + toppings.length;
    const t = toppings[i % toppings.length];
    return <g key={i}>{S[t](100 + r * Math.cos(a), 100 + r * Math.sin(a), i)}</g>;
  });
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="pizza" role="img" aria-label="Pizza">
      <circle cx="100" cy="100" r="97" fill="#C98530"/>
      <circle cx="100" cy="100" r="92" fill="#E7AB57"/>
      <circle cx="100" cy="100" r="85" fill="#C8321F"/>
      <circle cx="100" cy="100" r="81" fill="#FFCB47"/>
      <circle cx="70" cy="60" r="20" fill="#FFDB78" opacity=".6"/>
      <circle cx="140" cy="132" r="24" fill="#F2B52E" opacity=".5"/>
      {items}
    </svg>
  );
}
