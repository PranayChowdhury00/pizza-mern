import { Router } from 'express';
import { Offer } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { pick } from '../utils/pick.js';
const r = Router();
const FIELDS = ['title', 'text', 'big', 'code', 'active'];
const clean = (b) => { const d = pick(b, FIELDS); if (d.code) d.code = String(d.code).trim().toUpperCase(); return d; };

r.get('/', async (_q, res, next) => { try { res.json(await Offer.find({ active: true })); } catch (e) { next(e); } });
r.get('/all', requireAdmin, async (_q, res, next) => { try { res.json(await Offer.find().sort('-createdAt')); } catch (e) { next(e); } });
r.post('/', requireAdmin, async (req, res, next) => { try { res.status(201).json(await Offer.create(clean(req.body))); } catch (e) { e.status = e.code === 11000 ? 409 : e.status; if (e.code === 11000) e.message = 'That coupon code already exists.'; next(e); } });
r.put('/:id', requireAdmin, async (req, res, next) => { try { res.json(await Offer.findByIdAndUpdate(req.params.id, clean(req.body), { new: true })); } catch (e) { next(e); } });
r.delete('/:id', requireAdmin, async (req, res, next) => { try { await Offer.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); } });
export default r;
