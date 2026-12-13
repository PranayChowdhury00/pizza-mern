import { useState } from 'react';
import { PizzaPic } from './PizzaSVG.jsx';
import { L } from '../i18n.js';
import { prices, unitPrice } from '../menu.js';

export default function Customize({ p, opts, onClose, onAdd }) {
  const [size, setSize] = useState('medium');
  const [crust, setCrust] = useState('classic');
  const [extras, setExtras] = useState([]);
  const [qty, setQty] = useState(1);
  const pr = prices(p);
  const unit = unitPrice(p, opts, size, crust, extras);
  const tog = (id) => setExtras((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));

  return (
    <div className="modalBg" onClick={onClose}>
      <div className="modal wide cz" onClick={(e) => e.stopPropagation()}>
        <div className="dh"><h3>{p.name}</h3><button onClick={onClose} aria-label="Close">✕</button></div>
        <div className="czTop"><div className="czPizza"><PizzaPic p={p} /></div><p className="hint">{p.desc}</p></div>

        <fieldset className="opt"><legend>{L("Size", "সাইজ")}</legend>
          {opts.sizes.map((s) => (
            <label key={s.id} className={'pillopt' + (size === s.id ? ' on' : '')}>
              <input type="radio" name="size" checked={size === s.id} onChange={() => setSize(s.id)} />
              <b>{s.label}</b><span>{s.note} · ৳{pr[s.id]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="opt"><legend>{L("Crust", "ক্রাস্ট")}</legend>
          {opts.crusts.map((c) => (
            <label key={c.id} className={'pillopt' + (crust === c.id ? ' on' : '')}>
              <input type="radio" name="crust" checked={crust === c.id} onChange={() => setCrust(c.id)} />
              <b>{c.label}</b><span>{c.charge[size] ? `+৳${c.charge[size]}` : 'No extra charge'}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="opt"><legend>{L("Extra toppings", "বাড়তি টপিং")}</legend>
          {opts.extras.map((x) => (
            <label key={x.id} className={'pillopt' + (extras.includes(x.id) ? ' on' : '')}>
              <input type="checkbox" checked={extras.includes(x.id)} onChange={() => tog(x.id)} />
              <b>{x.label}</b><span>+৳{x.price}</span>
            </label>
          ))}
        </fieldset>

        <div className="czFoot">
          <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Fewer">−</button>{qty}<button onClick={() => setQty(Math.min(20, qty + 1))} aria-label="More">+</button></div>
          <button className="btn" onClick={() => onAdd({ size, crust, extras, qty })}>{L('Add to cart', 'কার্টে যোগ করুন')} · ৳{unit * qty}</button>
        </div>
      </div>
    </div>
  );
}
