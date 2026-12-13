import { useEffect, useMemo, useState } from 'react';
import AuthModal from './components/AuthModal.jsx';
import Admin from './pages/Admin.jsx';
import Checkout from './components/Checkout.jsx';
import MyOrders from './components/MyOrders.jsx';
import Track from './components/Track.jsx';
import Wheel from './components/Wheel.jsx';
import PizzaSVG, { PizzaPic } from './components/PizzaSVG.jsx';
import Customize from './components/Customize.jsx';
import { menu as fallbackMenu, offers as fallbackOffers, optionsFallback } from './data.js';
import { norm, isPizza, makeLine, describe, EMOJI } from './menu.js';
import { FreeBar, WhatsAppOrder } from './components/CartExtras.jsx';
import Combos from './components/Combos.jsx';
import { L, getLang, setLang } from './i18n.js';
import { fly, useScrollFx } from './fx.jsx';
import { get, post } from './api.js';

function Site() {
  const [menu, setMenu] = useState(fallbackMenu);
  const [opts, setOpts] = useState(optionsFallback);
  const [custom, setCustom] = useState(null);
  const [offers, setOffers] = useState(fallbackOffers);
  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState([]);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('cc_user')); } catch { return null; } });
  const token = () => { try { return localStorage.getItem('cc_token'); } catch { return null; } };
  const onAuth = ({ token: t, user: u }) => { try { localStorage.setItem('cc_token', t); localStorage.setItem('cc_user', JSON.stringify(u)); } catch {} setUser(u); setAuthOpen(false); setMsg(`You're logged in.`); };
  const logout = () => { try { localStorage.removeItem('cc_token'); localStorage.removeItem('cc_user'); } catch {} setUser(null); };

  useEffect(() => {
    get('/pizzas').then((d) => d.length && setMenu(d.map(norm))).catch(() => {});
    get('/menu/options').then(setOpts).catch(() => {});
    get('/offers').then((d) => d.length && setOffers(d)).catch(() => {});
  }, []);

  const addLine = (line) => setCart((c) => { const x = c.find((i) => i.key === line.key); return x ? c.map((i) => i.key === line.key ? { ...i, qty: i.qty + line.qty } : i) : [...c, line]; });
  const [lang, setL] = useState(getLang);
  const [code, setCode] = useState('');
  const addCombo = (lines, c) => { lines.forEach(addLine); setCode(c || ''); setOpen(true); };
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('');
  const pick = (p, e) => { setMsg(''); if (isPizza(p)) return setCustom(p); fly(e?.currentTarget.closest('.card')?.querySelector('.thumb')); addLine(makeLine(p, opts)); };
  const reorder = (items) => {
    const missing = [];
    items.forEach((i) => { const p = menu.find((x) => String(x._id) === String(i.pizza)); p ? addLine(makeLine(p, opts, { size: i.size || 'medium', crust: i.crustId || 'classic', extras: i.extraIds || [], qty: i.qty })) : missing.push(i.name); });
    setMsg(missing.length ? `${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} not on the menu anymore, so we left ${missing.length > 1 ? 'them' : 'it'} out.` : '');
    setOrdersOpen(false); setOpen(true);
  };
  const change = (key, d) => setCart((c) => c.map((i) => i.key === key ? { ...i, qty: i.qty + d } : i).filter((i) => i.qty > 0));
  const total = cart.reduce((s, i) => s + i.unit * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const CATS = ['All', 'Veg', 'Non-veg', 'Bread & sides', 'Drinks', 'Desserts'];
  const shown = useMemo(() => menu.filter((p) => ({ All: true, Veg: isPizza(p) && p.cat === 'Veg', 'Non-veg': isPizza(p) && p.cat === 'Non-veg', 'Bread & sides': p.kind === 'side', Drinks: p.kind === 'drink', Desserts: p.kind === 'dessert' })[cat]), [cat, menu]);
  const price = (p) => (isPizza(p) ? p.prices.small : p.price);
  const list = useMemo(() => {
    const l = shown.filter((p) => `${p.name} ${p.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
    return sort ? l.sort((a, b) => (price(a) - price(b)) * (sort === 'low' ? 1 : -1)) : l;
  }, [shown, q, sort]);
  useScrollFx(list);
  const pizzas = useMemo(() => menu.filter(isPizza), [menu]);

  const featured = useMemo(() => pizzas.filter((_, i) => i % Math.ceil(pizzas.length / 8) === 0), [pizzas]);
  const addOns = ['side', 'drink', 'drink'].reduce((l, k) => { const x = menu.find((p) => p.kind === k && !l.includes(p) && !cart.some((c) => c._id === p._id)); return x ? [...l, x] : l; }, []);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [track, setTrack] = useState(null); // null = closed, else { orderNo, phone }
  const lastOrder = () => { try { return JSON.parse(localStorage.getItem('cc_last_order')) || {}; } catch { return {}; } };
  const openTrack = (orderNo, phone) => { setCheckoutOpen(false); setTrack(orderNo ? { orderNo, phone } : lastOrder()); };

  return (
    <>
      <div className="ticker"><div>{[0, 1].map((k) => <span key={k} aria-hidden={k === 1}>{Array(2).fill('Free delivery above ৳999 · Buy 1 Get 1 on Tuesdays · At your door in 30 minutes').join(' · ')}</span>)}</div></div>
      <header className="nav">
        <a className="logo" href="#top">Cheesy Crust</a>
        <nav><a href="#menu">{L("Menu", "মেনু")}</a><a href="#offers">{L("Offers", "অফার")}</a><a href="#how">{L("How it works", "যেভাবে কাজ করে")}</a><button onClick={() => openTrack()}>{L("Track order", "অর্ডার ট্র্যাক")}</button></nav>
        <div className="who">{user ? <><span className="hi">Hi, {user.name ? user.name.split(' ')[0] : '0' + user.phone.slice(1, 4) + '…' + user.phone.slice(-3)}</span><button onClick={() => setOrdersOpen(true)}>{L("My orders", "আমার অর্ডার")}</button><button onClick={logout}>{L("Log out", "লগ আউট")}</button></> : <button onClick={() => setAuthOpen(true)}>{L("Log in", "লগ ইন")}</button>}</div>
        <button className="lang" onClick={() => { const n = lang === 'bn' ? 'en' : 'bn'; setLang(n); setL(n); }}>{lang === 'bn' ? 'EN' : 'বাংলা'}</button>
        <button className="cartBtn" onClick={() => setOpen(true)}>{L('Cart', 'কার্ট')} <b key={count}>{count}</b></button>
      </header>

      <main id="top">
        <section className="hero">
          {['🌿 6% 12% .12', '🫒 90% 18% .2', '🌶️ 12% 62% .25', '🍅 84% 58% .1', '🍄 76% 6% .16'].map((t) => { const [e, x, y, s] = t.split(' '); return <span key={e} className="float" aria-hidden="true" style={{ left: x, top: y, '--s': s }}>{e}</span>; })}
          <h1>{L("Hot, cheesy and at your door in 30 minutes.", "গরম, চিজে ভরা পিজ্জা ৩০ মিনিটে আপনার দরজায়।")}</h1>
          <Wheel pizzas={featured} onAdd={pick} />
        </section>

        <section id="offers" className="sec">
          <h2 className="h">{L("Today's offers", "আজকের অফার")}</h2>
          <div className="offers">
            {offers.map((o) => (
              <article key={o._id} className="offer">
                <div className="big">{o.big}</div>
                <h3>{o.title}</h3><p>{o.text}</p>
                <button className="code" onClick={() => navigator.clipboard?.writeText(o.code)}>Copy code {o.code}</button>
              </article>
            ))}
          </div>
        </section>

        <Combos menu={menu} opts={opts} onAdd={addCombo} />

        <section id="menu" className="sec">
          <h2 className="h">{L("Our menu", "আমাদের মেনু")}</h2>
          <div className="tabs">{CATS.map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{L(c, { All: 'সব', Veg: 'ভেজ', 'Non-veg': 'নন-ভেজ', 'Bread & sides': 'ব্রেড ও সাইড', Drinks: 'ড্রিংক', Desserts: 'ডেজার্ট' }[c])}</button>)}</div>
          <div className="tools">
            <input type="search" aria-label="Search the menu" placeholder={L('Search pizza, topping or drink', 'পিজ্জা, টপিং বা ড্রিংক খুঁজুন')} value={q} onChange={(e) => setQ(e.target.value)} />
            <select aria-label="Sort by price" value={sort} onChange={(e) => setSort(e.target.value)}><option value="">{L("Recommended", "প্রস্তাবিত")}</option><option value="low">{L("Price: low to high", "দাম: কম থেকে বেশি")}</option><option value="high">{L("Price: high to low", "দাম: বেশি থেকে কম")}</option></select>
          </div>
          {list.length === 0 && <p className="empty">Nothing matches. Try another word or category.</p>}
          <div className="grid">
            {list.map((p, i) => (
              <article key={p._id} className="card" style={{ '--d': `${(i % 4) * 90}ms` }}>
                {(p.tag === 'Bestseller' || p.tag === 'Hot') && <span className="badge">{p.tag === 'Hot' ? 'Spicy 🌶' : p.tag}</span>}
                <div className="thumb">{isPizza(p) ? <PizzaPic p={p} /> : <span className="em big">{EMOJI[p.kind]}</span>}</div>
                <h3>{isPizza(p) && <span className={'veg' + (p.cat === 'Non-veg' ? ' non' : '')} role="img" aria-label={p.cat} />}{p.name}</h3><p>{p.desc}</p>
                <div className="row2"><b>{isPizza(p) ? `from ৳${p.prices.small}` : `৳${p.price}`}</b><button className="btn sm" onClick={(e) => pick(p, e)}>{isPizza(p) ? L('Customize', 'কাস্টমাইজ') : L('Add', 'যোগ করুন')}</button></div>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="sec how">
          <h2 className="h">{L("From oven to door", "ওভেন থেকে দরজায়")}</h2>
          <ol>
            <li><b>{L("Pick", "বাছুন")}</b><span>{L("Choose a pizza or grab an offer code.", "পিজ্জা বাছুন বা অফার কোড নিন।")}</span></li>
            <li><b>{L("Bake", "বেক")}</b><span>{L("Dough is stretched and baked after you order.", "অর্ডারের পর ডো বানিয়ে বেক করা হয়।")}</span></li>
            <li><b>{L("Ride", "ডেলিভারি")}</b><span>{L("A rider brings it in an insulated bag.", "রাইডার গরম রাখার ব্যাগে পৌঁছে দেন।")}</span></li>
          </ol>
        </section>
      </main>

      <footer className="foot"><span>Cheesy Crust</span><span>Open daily 11am – 12am · Dhaka</span></footer>

      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open}>
        <div className="dh"><h3>{L("Your cart", "আপনার কার্ট")}</h3><button onClick={() => setOpen(false)} aria-label="Close cart">✕</button></div>
        {cart.length === 0 && <p className="empty">{L("Your cart is empty. Add a pizza to start.", "কার্ট খালি। একটা পিজ্জা যোগ করুন।")}</p>}
        {cart.map((i) => (
          <div key={i.key} className="line">
            <div className="lt">{i.kind === 'pizza' ? <PizzaSVG toppings={i.toppings} /> : <span className="em">{EMOJI[i.kind]}</span>}</div>
            <div><b>{i.name}</b><div className="hint">{describe(i, opts)}</div><div>৳{i.unit}</div></div>
            <div className="qty"><button onClick={() => change(i.key, -1)} aria-label="Fewer">−</button>{i.qty}<button onClick={() => change(i.key, 1)} aria-label="More">+</button></div>
          </div>
        ))}
        {cart.length > 0 && addOns.length > 0 && <div className="addons"><span className="hint">{L("Add bread or a drink", "ব্রেড বা ড্রিংক যোগ করুন")}</span>{addOns.map((p) => <button key={p._id} onClick={() => addLine(makeLine(p, opts))}><span>{EMOJI[p.kind]} {p.name}</span><b>+ ৳{p.price}</b></button>)}</div>}
        {msg && <p className="msg">{msg}</p>}
        {cart.length > 0 && <div className="co"><FreeBar total={total} /><div className="tot"><span>{L("Total", "মোট")}</span><b>৳{total}</b></div><button className="btn" onClick={() => { setOpen(false); setCheckoutOpen(true); }}>{L("Checkout", "চেকআউট")}</button><WhatsAppOrder cart={cart} opts={opts} total={total} /></div>}
      </aside>
      {count > 0 && !open && <button className="bar" onClick={() => setCheckoutOpen(true)}><span>{count} {count > 1 ? 'items' : 'item'} · ৳{total}</span><span>{L('Checkout', 'চেকআউট')}</span></button>}
      {custom && <Customize p={custom} opts={opts} onClose={() => setCustom(null)} onAdd={(sel) => { fly(document.querySelector('.czPizza')); addLine(makeLine(custom, opts, sel)); setCustom(null); }} />}
      {checkoutOpen && <Checkout code={code} cart={cart} user={user} token={token()} onClose={() => setCheckoutOpen(false)} onPlaced={(o, phone) => { setCart([]); try { localStorage.setItem('cc_last_order', JSON.stringify({ orderNo: o.orderNo, phone })); } catch {} }} onTrack={openTrack} />}
      {ordersOpen && <MyOrders token={token()} user={user} onClose={() => setOrdersOpen(false)} onReorder={reorder} onTrack={(no, ph) => { setOrdersOpen(false); openTrack(no, ph); }} />}
      {track && <Track init={track} onClose={() => setTrack(null)} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onDone={onAuth} />}
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
    </>
  );
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => { const h = () => setHash(window.location.hash); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  return hash === '#admin' ? <Admin /> : <Site />;
}
