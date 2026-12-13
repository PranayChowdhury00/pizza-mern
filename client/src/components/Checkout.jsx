import { useEffect, useState } from 'react';
import { L } from '../i18n.js';
import { post } from '../api.js';

const FEE = Number(import.meta.env.VITE_DELIVERY_FEE ?? 60);
const FREE_OVER = Number(import.meta.env.VITE_FREE_DELIVERY_OVER ?? 999);
const normPhone = (p) => p.replace(/[\s-]/g, '').replace(/^(\+?88)/, '');
const validPhone = (p) => /^01[3-9]\d{8}$/.test(p);

export default function Checkout({ cart, user, token, onClose, onPlaced, onTrack, code }) {
  const [f, setF] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', note: '' });
  const [coupon, setCoupon] = useState(code || '');
  const [quote, setQuote] = useState(null);
  const [cErr, setCErr] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const items = cart.map((i) => ({ pizza: i._id, size: i.size, crust: i.crust, extras: i.extras, qty: i.qty }));
  const subtotal = cart.reduce((s, i) => s + i.unit * i.qty, 0);
  const local = { subtotal, discount: 0, delivery: subtotal >= FREE_OVER ? 0 : FEE, total: subtotal + (subtotal >= FREE_OVER ? 0 : FEE) };
  const s = quote || local;

  const apply = async () => {
    setCErr('');
    if (!coupon.trim()) return setCErr('Enter a code first.');
    try { setQuote(await post('/orders/quote', { items, coupon, phone: normPhone(f.phone) })); }
    catch (e) { setQuote(null); setCErr(e.message); }
  };
  const removeCoupon = () => { setQuote(null); setCoupon(''); setCErr(''); };

  useEffect(() => { if (code) apply(); }, []);

  const place = async (e) => {
    e.preventDefault(); setErr('');
    if (f.name.trim().length < 2) return setErr('Enter your name.');
    if (!validPhone(normPhone(f.phone))) return setErr('Enter a valid mobile number, like 017XXXXXXXX.');
    if (f.address.trim().length < 8) return setErr('Enter your full delivery address, with house and road.');
    setBusy(true);
    try { const o = await post('/orders', { items, ...f, coupon: quote?.coupon || '' }, token); setDone(o); onPlaced(o, normPhone(f.phone)); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  if (done) return (
    <div className="modalBg" onClick={onClose}><div className="modal wide done" onClick={(e) => e.stopPropagation()}>
      <div className="confetti" aria-hidden="true">{Array.from({ length: 50 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#FFC72C', '#E03A1E', '#8be08b', '#fff'][i % 4], animationDelay: `${(i % 10) * .09}s` }} />)}</div>
      <div className="tick">✓</div>
      <h3>{L("Order placed!", "অর্ডার হয়ে গেছে!")}</h3>
      <p>Your order number is <b>{done.orderNo}</b></p>
      <p>Pay <b>৳{done.total}</b> in cash when it arrives. Expected in 30–40 minutes.</p>
      <button className="btn" onClick={() => onTrack(done.orderNo, normPhone(f.phone))}>{L("Track my order", "অর্ডার ট্র্যাক করুন")}</button>
      <button className="ghost" onClick={onClose}>{L("Back to menu", "মেনুতে ফিরুন")}</button>
    </div></div>
  );

  return (
    <div className="modalBg" onClick={onClose}>
      <form className="modal wide" onClick={(e) => e.stopPropagation()} onSubmit={place} noValidate>
        <div className="dh"><h3>{L("Delivery details", "ডেলিভারির তথ্য")}</h3><button type="button" onClick={onClose} aria-label="Close">✕</button></div>
        <label>{L("Name", "নাম")}<input value={f.name} onChange={set('name')} autoComplete="name" /></label>
        <label>{L("Mobile number", "মোবাইল নম্বর")}<input inputMode="numeric" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="017XXXXXXXX" /></label>
        <label>{L("Delivery address", "ডেলিভারির ঠিকানা")}<textarea rows="2" value={f.address} onChange={set('address')} autoComplete="street-address" placeholder="House, road, area" /></label>
        <label>{L("Note for the rider (optional)", "রাইডারের জন্য নোট (ঐচ্ছিক)")}<input value={f.note} onChange={set('note')} maxLength={200} placeholder="e.g. Call when you reach the gate" /></label>

        <div className="coupon">
          <div className="crow">
            <input aria-label="Coupon code" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} disabled={!!quote?.coupon} />
            {quote?.coupon ? <button type="button" className="ghost" onClick={removeCoupon}>{L("Remove", "সরান")}</button> : <button type="button" className="ghost" onClick={apply}>{L("Apply", "প্রয়োগ")}</button>}
          </div>
          {cErr && <p className="err" role="alert">{cErr}</p>}
          {quote?.coupon && <p className="ok">{quote.coupon} applied.</p>}
        </div>

        <dl className="sum">
          <div><dt>{L("Subtotal", "সাবটোটাল")}</dt><dd>৳{s.subtotal}</dd></div>
          {s.discount > 0 && <div className="disc"><dt>{L("Discount", "ছাড়")}</dt><dd>−৳{s.discount}</dd></div>}
          <div><dt>{L("Delivery", "ডেলিভারি")}</dt><dd>{s.delivery === 0 ? L('Free', 'ফ্রি') : `৳${s.delivery}`}</dd></div>
          <div className="t"><dt>{L("Total", "মোট")}</dt><dd>৳{s.total}</dd></div>
        </dl>
        <p className="hint">{L("Payment: cash on delivery.", "পেমেন্ট: ক্যাশ অন ডেলিভারি।")}</p>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? L('Placing order…', 'অর্ডার হচ্ছে…') : `${L('Place order', 'অর্ডার করুন')} · ৳${s.total}`}</button>
      </form>
    </div>
  );
}
