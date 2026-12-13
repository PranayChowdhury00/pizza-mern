import { Pizza, Order } from '../models/index.js';
import { SIZES, CRUSTS, EXTRAS, pizzaPrices } from './menuConfig.js';

const FEE = Number(process.env.DELIVERY_FEE ?? 60);
const FREE_OVER = Number(process.env.FREE_DELIVERY_OVER ?? 999);
const bad = (m) => Object.assign(new Error(m), { status: 400 });

export const normPhone = (p = '') => String(p).replace(/[\s-]/g, '').replace(/^(\+?88)/, '');
export const validPhone = (p) => /^01[3-9]\d{8}$/.test(p);

// Single source of truth for prices. Client numbers are only for display.
export async function price({ items, coupon, phone }) {
  if (!Array.isArray(items) || !items.length) throw bad('Your cart is empty.');
  let found;
  try { found = await Pizza.find({ _id: { $in: items.map((i) => i.pizza) }, available: true }); }
  catch { throw bad('An item in your cart is no longer available.'); }

  const lines = [];
  for (const i of items) {
    const p = found.find((x) => String(x._id) === String(i.pizza));
    const qty = Math.min(Math.max(parseInt(i.qty) || 0, 0), 20);
    if (!p || !qty) continue;
    const kind = p.kind || 'pizza';
    if (kind === 'pizza') {
      if (!SIZES.some((s) => s.id === i.size)) throw bad('Choose a size for every pizza.');
      const crust = CRUSTS.find((c) => c.id === (i.crust || 'classic'));
      if (!crust) throw bad('That crust is not available.');
      const ex = [...new Set(Array.isArray(i.extras) ? i.extras : [])].map((id) => EXTRAS.find((e) => e.id === id));
      if (ex.some((e) => !e)) throw bad('That extra topping is not available.');
      const unit = pizzaPrices(p)[i.size] + crust.charge[i.size] + ex.reduce((s, e) => s + e.price, 0);
      lines.push({ pizza: p._id, name: p.name, kind, size: i.size, crustId: crust.id, crust: crust.label, extraIds: ex.map((e) => e.id), extras: ex.map((e) => e.label), price: unit, qty });
    } else lines.push({ pizza: p._id, name: p.name, kind, price: p.price, qty });
  }
  if (!lines.length) throw bad('Those items are not available anymore.');

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  let discount = 0, delivery = subtotal >= FREE_OVER ? 0 : FEE;
  const code = String(coupon || '').trim().toUpperCase();
  const qtyOf = (fn) => lines.filter(fn).reduce((s, l) => s + l.qty, 0);

  if (code) {
    if (code === 'FIRST30') {
      if (!validPhone(phone)) throw bad('Enter your mobile number first, so we can check FIRST30.');
      if (await Order.exists({ phone, status: { $ne: 'cancelled' } })) throw bad('FIRST30 is only for your first order.');
      discount = Math.min(Math.round(subtotal * 0.3), 300);
    } else if (code === 'BOGO') {
      const day = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'Asia/Dhaka' }).format(new Date());
      if (day !== 'Tuesday') throw bad('BOGO works on Tuesdays only.');
      const mediums = lines.filter((l) => l.kind === 'pizza' && l.size === 'medium').flatMap((l) => Array(l.qty).fill(l.price));
      if (mediums.length < 2) throw bad('Add at least 2 medium pizzas to use BOGO.');
      discount = Math.min(...mediums); // cheapest medium pizza is free
    } else if (code === 'FREEDEL') {
      if (subtotal < FREE_OVER) throw bad(`Add ৳${FREE_OVER - subtotal} more to get free delivery.`);
      delivery = 0;
    } else if (code === 'FAMILY') {
      const ok = qtyOf((l) => l.kind === 'pizza' && l.size === 'large') >= 2 && qtyOf((l) => l.kind === 'side') >= 1 && qtyOf((l) => l.kind === 'drink') >= 1;
      if (!ok) throw bad('FAMILY needs 2 large pizzas, 1 side and 1 drink in your cart.');
      discount = 250;
    } else throw bad('This code is not valid.');
  }
  return { lines, subtotal, discount, delivery, total: subtotal - discount + delivery, coupon: code };
}
