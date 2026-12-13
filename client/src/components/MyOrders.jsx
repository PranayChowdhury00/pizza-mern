import { useEffect, useState } from 'react';
import { get } from '../api.js';
import { itemText } from '../menu.js';

const LABEL = { placed: 'Placed', baking: 'Baking', 'on-the-way': 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' };
const when = (d) => { const x = new Date(d); return `${x.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${x.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`; };

export default function MyOrders({ token, user, onClose, onReorder, onTrack }) {
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!user) return;
    get('/orders/mine', token).then(setOrders).catch((e) => setErr(e.message));
  }, []);

  return (
    <div className="modalBg" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="dh"><h3>My orders</h3><button onClick={onClose} aria-label="Close">✕</button></div>
        {err && <p className="err" role="alert">{err}</p>}
        {!err && !orders && <p className="hint">Loading your orders…</p>}
        {orders && orders.length === 0 && <p className="hint">No orders yet. Pick a pizza from the menu and it will show up here.</p>}
        <div className="olist">
          {orders?.map((o) => (
            <article key={o.orderNo} className="ocard">
              <div className="otop"><b>{o.orderNo}</b><span className={'pill ' + o.status}>{LABEL[o.status]}</span></div>
              <p className="hint">{when(o.createdAt)}</p>
              <p>{o.items.map(itemText).join('; ')}</p>
              <div className="obot"><b className="y">৳{o.total}</b>
                <span>
                  {!['delivered', 'cancelled'].includes(o.status) && <button className="ghost sm2" onClick={() => onTrack(o.orderNo, o.phone)}>Track</button>}
                  <button className="btn sm" onClick={() => onReorder(o.items)}>Order again</button>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
