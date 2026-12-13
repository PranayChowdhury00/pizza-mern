import { useEffect, useState } from 'react';
import { get, post, send } from '../api.js';
import { itemText } from '../menu.js';

import Dashboard from '../components/Dashboard.jsx';

function Sales({ token, setErr }) {
  const [orders, setOrders] = useState(null);
  useEffect(() => { get('/orders/recent', token).then(setOrders).catch((e) => setErr(e.message)); }, []);
  return orders ? <Dashboard orders={orders} /> : <p className="hint">Loading sales…</p>;
}

const TOPPINGS = ['pepperoni', 'chicken', 'mushroom', 'pepper', 'olive', 'onion', 'corn', 'basil', 'cheese', 'paneer', 'shrimp', 'pineapple', 'beef', 'sausage'];
const NEXT = { placed: ['baking', 'Start baking'], baking: ['on-the-way', 'Out for delivery'], 'on-the-way': ['delivered', 'Mark delivered'] };
const LABEL = { placed: 'New', baking: 'Baking', 'on-the-way': 'On the way', delivered: 'Delivered', cancelled: 'Cancelled' };
const when = (d) => new Date(d).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const store = { get: () => { try { return sessionStorage.getItem('cc_admin'); } catch { return null; } }, set: (v) => { try { v ? sessionStorage.setItem('cc_admin', v) : sessionStorage.removeItem('cc_admin'); } catch {} } };

// Two-tap delete/cancel (browser confirm() dialogs are blocked in some places)
function Danger({ label, onConfirm }) {
  const [ask, setAsk] = useState(false);
  return <button className={'dng' + (ask ? ' ask' : '')} onClick={() => (ask ? onConfirm() : setAsk(true))} onBlur={() => setAsk(false)}>{ask ? 'Tap again to confirm' : label}</button>;
}

function Login({ onDone }) {
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const go = async (e) => {
    e.preventDefault(); setErr('');
    try { const r = await post('/auth/login', f); if (r.user.role !== 'admin') return setErr('This account is not an admin.'); onDone(r.token); }
    catch (x) { setErr(x.message); }
  };
  return (
    <div className="modalBg" style={{ position: 'static', minHeight: '100vh' }}>
      <form className="modal" onSubmit={go} noValidate>
        <h3>Admin login</h3>
        <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="username" /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn">Log in</button>
        <p className="swap"><a href="#">Back to the website</a></p>
      </form>
    </div>
  );
}

function Orders({ token, setErr }) {
  const [orders, setOrders] = useState([]);
  const [flt, setFlt] = useState('active');
  const load = () => get('/orders', token).then((d) => { setOrders(d); setErr(''); }).catch((e) => setErr(e.message));
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, []);
  const move = (id, status) => send('PATCH', `/orders/${id}/status`, { status }, token).then(load).catch((e) => setErr(e.message));
  const active = (o) => ['placed', 'baking', 'on-the-way'].includes(o.status);
  const shown = orders.filter((o) => flt === 'all' || (flt === 'active' ? active(o) : o.status === flt));
  const newCount = orders.filter((o) => o.status === 'placed').length;
  return (
    <>
      <div className="tabs">{[['active', `Active${newCount ? ` (${newCount} new)` : ''}`], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([k, l]) => <button key={k} className={flt === k ? 'on' : ''} onClick={() => setFlt(k)}>{l}</button>)}</div>
      {shown.length === 0 && <p className="hint">No orders here right now.</p>}
      <div className="agrid">
        {shown.map((o) => (
          <article key={o._id} className={'ocard' + (o.status === 'placed' ? ' fresh' : '')}>
            <div className="otop"><b>{o.orderNo}</b><span className={'pill ' + o.status}>{LABEL[o.status]}</span></div>
            <p className="hint">{when(o.createdAt)}</p>
            <p><b>{o.name}</b> · <a href={`tel:${o.phone}`}>{o.phone}</a></p>
            <p>{o.address}</p>
            {o.note && <p className="hint">Note: {o.note}</p>}
            <ul className="items">{o.items.map((i, k) => <li key={k}>{itemText(i)}</li>)}</ul>
            <p className="hint">{o.coupon ? `Coupon ${o.coupon} · ` : ''}Cash on delivery</p>
            <div className="obot"><b className="y">৳{o.total}</b>
              <span>
                {active(o) && <Danger label="Cancel" onConfirm={() => move(o._id, 'cancelled')} />}
                {NEXT[o.status] && <button className="btn sm" onClick={() => move(o._id, NEXT[o.status][0])}>{NEXT[o.status][1]}</button>}
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

const KINDS = [['pizza', 'Pizza'], ['side', 'Side'], ['drink', 'Drink'], ['dessert', 'Dessert']];
const SZ = ['small', 'medium', 'large'];

function Pizzas({ token, setErr }) {
  const [list, setList] = useState([]);
  const blank = { name: '', desc: '', kind: 'pizza', cat: 'Veg', tag: '', image: '', toppings: ['cheese'], price: '', small: '', medium: '', large: '' };
  const [f, setF] = useState(blank);
  const isP = f.kind === 'pizza';
  const load = () => get('/pizzas/all', token).then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const save = (id, body) => send('PUT', `/pizzas/${id}`, body, token).then(() => { setErr(''); load(); }).catch((e) => setErr(e.message));
  const add = async (e) => {
    e.preventDefault();
    if (isP && !f.toppings.length) return setErr('Pick at least one topping for the picture.');
    const body = isP
      ? { name: f.name, desc: f.desc, kind: 'pizza', cat: f.cat, tag: f.tag, toppings: f.toppings, image: f.image, prices: { small: f.small, medium: f.medium, large: f.large } }
      : { name: f.name, desc: f.desc, kind: f.kind, price: f.price };
    try { await post('/pizzas', body, token); setF(blank); setErr(''); load(); } catch (x) { setErr(x.message); }
  };
  const tog = (t) => setF({ ...f, toppings: f.toppings.includes(t) ? f.toppings.filter((x) => x !== t) : [...f.toppings, t] });
  const inp = (k, label) => <label>{label}<input inputMode="numeric" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>;
  return (
    <>
      <form className="aform" onSubmit={add} noValidate>
        <h3>Add to menu</h3>
        <div className="r2"><label>Kind<select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label></div>
        <label>Short description<input value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
        {isP ? (
          <>
            <div className="r3">{inp('small', 'Small ৳')}{inp('medium', 'Medium ৳')}{inp('large', 'Large ৳')}</div>
            <div className="r2"><label>Type<select value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}><option>Veg</option><option>Non-veg</option></select></label>
              <label>Badge (optional)<input value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} placeholder="Bestseller" /></label></div>
            <label>Photo link (optional)<input type="url" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} /></label>
            <fieldset><legend>Toppings in the picture</legend>{TOPPINGS.map((t) => <label key={t} className="chk"><input type="checkbox" checked={f.toppings.includes(t)} onChange={() => tog(t)} />{t}</label>)}</fieldset>
          </>
        ) : inp('price', 'Price ৳')}
        <button className="btn">Add to menu</button>
      </form>
      <p className="hint">Sizes, crusts and extra toppings are set in <code>server/utils/menuConfig.js</code>.</p>
      <div className="alist">
        {list.map((p) => {
          const pz = (p.kind || 'pizza') === 'pizza';
          return (
            <div key={p._id} className={'arow' + (p.available ? '' : ' off')}>
              <div><b>{p.name}</b><span className="hint"> · {pz ? p.cat : p.kind}</span><div className="hint">{p.desc}</div></div>
              {pz ? (
                <div className="pp">{SZ.map((z) => <label key={z} className="inl" title={z}>{z[0].toUpperCase()}৳<input className="pr" inputMode="numeric" defaultValue={p.prices[z]} aria-label={`${z} price of ${p.name}`}
                  onBlur={(e) => Number(e.target.value) !== p.prices[z] && save(p._id, { prices: { ...p.prices, [z]: e.target.value } })} /></label>)}</div>
              ) : (
                <label className="inl">৳<input className="pr" inputMode="numeric" defaultValue={p.price} aria-label={`Price of ${p.name}`} onBlur={(e) => Number(e.target.value) !== p.price && save(p._id, { price: e.target.value })} /></label>
              )}
              <label className="chk"><input type="checkbox" checked={p.available} onChange={(e) => save(p._id, { available: e.target.checked })} />On menu</label>
              <Danger label="Delete" onConfirm={() => send('DELETE', `/pizzas/${p._id}`, null, token).then(load).catch((e) => setErr(e.message))} />
            </div>
          );
        })}
      </div>
    </>
  );
}

function Offers({ token, setErr }) {
  const [list, setList] = useState([]);
  const blank = { title: '', text: '', big: '', code: '' };
  const [f, setF] = useState(blank);
  const load = () => get('/offers/all', token).then(setList).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const add = async (e) => {
    e.preventDefault();
    if (!f.title.trim() || !f.code.trim()) return setErr('Offer title and code are required.');
    try { await post('/offers', f, token); setF(blank); setErr(''); load(); } catch (x) { setErr(x.message); }
  };
  return (
    <>
      <p className="hint">The card is for the website. The code only gives a discount if it is one the server knows (FIRST30, BOGO, FREEDEL). New codes need a rule in <code>server/utils/pricing.js</code>.</p>
      <form className="aform" onSubmit={add} noValidate>
        <h3>Add an offer</h3>
        <div className="r2"><label>Title<input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>Big text<input value={f.big} onChange={(e) => setF({ ...f, big: e.target.value })} placeholder="20% off" /></label></div>
        <label>Details<input value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
        <label>Code<input value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></label>
        <button className="btn">Add offer</button>
      </form>
      <div className="alist">
        {list.map((o) => (
          <div key={o._id} className={'arow' + (o.active ? '' : ' off')}>
            <div><b>{o.title}</b> <span className="hint">· {o.big} · code {o.code}</span><div className="hint">{o.text}</div></div>
            <label className="chk"><input type="checkbox" checked={o.active} onChange={(e) => send('PUT', `/offers/${o._id}`, { active: e.target.checked }, token).then(load).catch((x) => setErr(x.message))} />Showing</label>
            <Danger label="Delete" onConfirm={() => send('DELETE', `/offers/${o._id}`, null, token).then(load).catch((x) => setErr(x.message))} />
          </div>
        ))}
      </div>
    </>
  );
}

export default function Admin() {
  const [token, setToken] = useState(store.get());
  const [tab, setTab] = useState('sales');
  const [err, setErr] = useState('');
  const login = (t) => { store.set(t); setToken(t); };
  const out = () => { store.set(null); setToken(null); };
  useEffect(() => { if (/log in|admin|token|expired/i.test(err) && /Please log in|Admins only/.test(err)) out(); }, [err]);
  if (!token) return <Login onDone={login} />;
  const T = { sales: Sales, orders: Orders, pizzas: Pizzas, offers: Offers }[tab];
  return (
    <div className="admin">
      <header className="nav"><span className="logo">Cheesy Crust · Admin</span>
        <div className="who"><a href="#">View website</a><button onClick={out}>Log out</button></div></header>
      <div className="abody">
        <div className="tabs">{['sales', 'orders', 'pizzas', 'offers'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setErr(''); }}>{t === 'pizzas' ? 'Menu' : t[0].toUpperCase() + t.slice(1)}</button>)}</div>
        {err && <p className="err banner" role="alert">{err}</p>}
        <T key={tab} token={token} setErr={setErr} />
      </div>
    </div>
  );
}
