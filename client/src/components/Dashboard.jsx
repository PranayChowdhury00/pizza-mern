const day = (d) => new Date(d).toDateString();

export default function Dashboard({ orders }) {
  const ok = orders.filter((o) => o.status !== 'cancelled');
  const sum = (l) => l.reduce((s, o) => s + o.total, 0);
  const today = ok.filter((o) => day(o.createdAt) === day(Date.now()));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    return { label: d.toLocaleDateString('en', { weekday: 'short' }), value: sum(ok.filter((o) => day(o.createdAt) === d.toDateString())) };
  });
  const max = Math.max(1, ...week.map((w) => w.value));
  const count = {};
  ok.forEach((o) => o.items.forEach((i) => { count[i.name] = (count[i.name] || 0) + i.qty; }));
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const stats = [['Orders today', today.length], ['Order value today', `৳${sum(today)}`], ['Last 7 days', `৳${week.reduce((s, w) => s + w.value, 0)}`]];
  return (
    <div className="dash">
      <div className="stats">{stats.map(([l, v]) => <div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
      <h3>Sales by day</h3>
      <div className="bars">{week.map((w, i) => <div key={i}><small>৳{w.value}</small><i style={{ height: `${(w.value / max) * 120}px` }} /><span>{w.label}</span></div>)}</div>
      <h3>Best sellers, last 7 days</h3>
      {top.length ? <ol>{top.map(([n, q]) => <li key={n}>{n} <b>{q} sold</b></li>)}</ol> : <p className="hint">No sales yet.</p>}
    </div>
  );
}
