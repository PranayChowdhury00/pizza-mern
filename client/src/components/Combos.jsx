import { makeLine } from '../menu.js';
import { L } from '../i18n.js';

const COMBOS = [
  { en: 'Family combo', bn: 'ফ্যামিলি কম্বো', code: 'FAMILY', off: 250, items: [['BBQ Chicken', 'large'], ['Chicken Tikka', 'large'], ['Garlic Bread'], ['Coke 1.5L']] },
  { en: 'Solo meal', bn: 'একার খাবার', off: 0, items: [['Margherita', 'small'], ['Garlic Bread'], ['Coke 500ml']] },
];

export default function Combos({ menu, opts, onAdd }) {
  return (
    <section className="sec combos">
      <h2 className="h">{L('Combo deals', 'কম্বো ডিল')}</h2>
      <div className="offers">
        {COMBOS.map((c) => {
          const lines = c.items.map(([name, size]) => { const p = menu.find((m) => m.name === name); return p && makeLine(p, opts, { size }); });
          if (lines.some((l) => !l)) return null;
          const full = lines.reduce((s, l) => s + l.unit, 0);
          return (
            <article key={c.en} className="combo">
              <h3>{L(c.en, c.bn)}</h3>
              <p>{c.items.map(([n, s]) => (s ? `${n} (${s})` : n)).join(' + ')}</p>
              <p className="price">{c.off > 0 && <s>৳{full}</s>} <b>৳{full - c.off}</b></p>
              {c.code && <small>{L(`Price with code ${c.code}, applied at checkout`, `${c.code} কোডে এই দাম, চেকআউটে বসে যাবে`)}</small>}
              <button className="btn" onClick={() => onAdd(lines, c.code)}>{L('Add all to cart', 'সব কার্টে যোগ করুন')}</button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
