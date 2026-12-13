import { Router } from 'express';
import { Pizza } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { pick } from '../utils/pick.js';
import { SIZES, pizzaPrices } from '../utils/menuConfig.js';
const r = Router();
const FIELDS = ['name', 'desc', 'kind', 'price', 'prices', 'cat', 'tag', 'toppings', 'image', 'available'];
const bad = (m) => Object.assign(new Error(m), { status: 400 });
const clean = (b) => {
  const d = pick(b, FIELDS);
  if (d.prices) { // pizzas: three prices, medium is also kept in `price`
    const pr = {};
    for (const { id } of SIZES) { pr[id] = Number(d.prices[id]); if (!(pr[id] > 0)) throw bad(`Enter a ${id} price above 0.`); }
    d.prices = pr; d.price = pr.medium;
  } else if (d.price !== undefined) { d.price = Number(d.price); if (!(d.price > 0)) throw bad('Enter a price above 0.'); }
  return d;
};
const out = (doc) => { const o = doc.toObject(); if ((o.kind || 'pizza') === 'pizza') { o.kind = 'pizza'; o.prices = pizzaPrices(o); } return o; };

r.get('/', async (_q, res, next) => { try { res.json((await Pizza.find({ available: true }).sort('price')).map(out)); } catch (e) { next(e); } });
r.get('/all', requireAdmin, async (_q, res, next) => { try { res.json((await Pizza.find().sort('name')).map(out)); } catch (e) { next(e); } });
r.post('/', requireAdmin, async (req, res, next) => { try { if (!String(req.body.name || '').trim()) throw bad('Enter a pizza name.'); res.status(201).json(await Pizza.create(clean(req.body))); } catch (e) { next(e); } });
r.put('/:id', requireAdmin, async (req, res, next) => { try { res.json(await Pizza.findByIdAndUpdate(req.params.id, clean(req.body), { new: true })); } catch (e) { next(e); } });
r.delete('/:id', requireAdmin, async (req, res, next) => { try { await Pizza.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); } });
export default r;
