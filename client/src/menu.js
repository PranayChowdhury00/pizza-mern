// Price + cart-line helpers (display only – the server recalculates every price)
export const derive = (m) => ({ small: Math.round((m * 0.75) / 10) * 10, medium: m, large: Math.round((m * 1.35) / 10) * 10 });
export const prices = (p) => (p.prices?.medium ? p.prices : derive(p.price));
export const isPizza = (p) => (p.kind || 'pizza') === 'pizza';
export const norm = (p) => (isPizza(p) ? { ...p, kind: 'pizza', prices: prices(p) } : p);
export const EMOJI = { side: '🍞', drink: '🥤', dessert: '🍰' };

export const unitPrice = (p, o, size, crust, extras) => {
  const c = o.crusts.find((x) => x.id === crust)?.charge[size] || 0;
  const e = extras.reduce((s, id) => s + (o.extras.find((x) => x.id === id)?.price || 0), 0);
  return prices(p)[size] + c + e;
};

export function makeLine(p, o, { size = 'medium', crust = 'classic', extras = [], qty = 1 } = {}) {
  if (!isPizza(p)) return { key: p._id, _id: p._id, kind: p.kind, name: p.name, unit: p.price, qty };
  const ex = extras.filter((id) => o.extras.some((x) => x.id === id)).sort();
  return { key: [p._id, size, crust, ex.join(',')].join('|'), _id: p._id, kind: 'pizza', name: p.name, toppings: p.toppings, size, crust, extras: ex, unit: unitPrice(p, o, size, crust, ex), qty };
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function describe(l, o) {
  if (l.kind !== 'pizza') return '';
  const bits = [cap(l.size)];
  if (l.crust !== 'classic') bits.push(o.crusts.find((c) => c.id === l.crust)?.label);
  l.extras.forEach((id) => bits.push('+ ' + (o.extras.find((x) => x.id === id)?.label || id)));
  return bits.join(' · ');
}
// For saved orders (labels are stored in the order itself)
export function itemText(i) {
  const bits = [];
  if (i.size) bits.push(cap(i.size));
  if (i.crustId && i.crustId !== 'classic') bits.push(i.crust);
  (i.extras || []).forEach((x) => bits.push('+ ' + x));
  return `${i.qty}× ${i.name}${bits.length ? ` (${bits.join(', ')})` : ''}`;
}
