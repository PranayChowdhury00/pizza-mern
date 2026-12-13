import { useEffect, useState } from 'react';
import { get } from '../api.js';
import { itemText } from '../menu.js';

const STEPS = [
  ['placed', 'Order placed', 'We got your order.'],
  ['baking', 'Baking', 'Your pizza is in the oven.'],
  ['on-the-way', 'On the way', 'The rider is bringing it to you.'],
  ['delivered', 'Delivered', 'Enjoy your pizza!'],
];
const time = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function Track({ init, onClose }) {
  const [no, setNo] = useState(init.orderNo || '');
  const [phone, setPhone] = useState(init.phone || '');
  const [order, setOrder] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async (n = no, p = phone, quiet = false) => {
    if (!quiet) { setErr(''); setBusy(true); }
    try { setOrder(await get(`/orders/track/${encodeURIComponent(n.trim())}?phone=${encodeURIComponent(p.trim())}`)); }
    catch (e) { if (!quiet) { setOrder(null); setErr(e.message); } }
    setBusy(false);
  };

  useEffect(() => { if (init.orderNo && init.phone) load(init.orderNo, init.phone); }, []);
  useEffect(() => { // refresh every 15s until it is finished
    if (!order || ['delivered', 'cancelled'].includes(order.status)) return;
    const t = setInterval(() => load(order.orderNo, phone, true), 15000);
    return () => clearInterval(t);
  }, [order?.status, order?.orderNo, phone]);

  const idx = order ? STEPS.findIndex((s) => s[0] === order.status) : -1;
  const at = (st) => order?.history?.find((h) => h.status === st)?.at;

  return (
    <div className="modalBg" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="dh"><h3>Track your order</h3><button onClick={onClose} aria-label="Close">✕</button></div>
        {!order && (
          <form className="fm" onSubmit={(e) => { e.preventDefault(); load(); }} noValidate>
            <label>Order number<input value={no} onChange={(e) => setNo(e.target.value.toUpperCase())} placeholder="CC-7K2P9D" /></label>
            <label>Mobile number used for the order<input inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="017XXXXXXXX" /></label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" disabled={busy}>{busy ? 'Looking…' : 'Track order'}</button>
          </form>
        )}
        {order && (
          <div className="fm">
            <p className="hint">Order <b className="y">{order.orderNo}</b> · ৳{order.total}
              {order.status !== 'delivered' && order.status !== 'cancelled' && <> · Expected by <b className="y">{time(order.etaAt)}</b></>}</p>
            {order.status === 'cancelled' ? (
              <p className="err">This order was cancelled. If this is a mistake, please call us.</p>
            ) : (
              <ol className="steps">
                {STEPS.map(([k, title, text], i) => (
                  <li key={k} className={i < idx ? 'done' : i === idx ? 'now' : ''}>
                    <span className="dot">{i < idx || order.status === 'delivered' ? '✓' : ''}</span>
                    <div><b>{title}</b><span>{i <= idx ? text : ''}</span></div>
                    <em>{at(k) ? time(at(k)) : ''}</em>
                  </li>
                ))}
              </ol>
            )}
            <p className="hint">{order.items.map(itemText).join('; ')}</p>
            <button className="ghost lg" onClick={() => { setOrder(null); setErr(''); }}>Track another order</button>
          </div>
        )}
      </div>
    </div>
  );
}
