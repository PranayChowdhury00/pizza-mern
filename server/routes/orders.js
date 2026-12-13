import { Router } from 'express';
import crypto from 'crypto';
import { Order, User } from '../models/index.js';
import { optionalAuth, requireAuth, requireAdmin } from '../middleware/auth.js';
import { price, normPhone, validPhone } from '../utils/pricing.js';
const r = Router();
const bad = (m) => Object.assign(new Error(m), { status: 400 });

// Cart total + coupon check (used by the Apply button)
r.post('/quote', async (req, res, next) => { try {
  const { lines, ...totals } = await price({ ...req.body, phone: normPhone(req.body.phone) });
  res.json(totals);
} catch (e) { next(e); } });

r.post('/', optionalAuth, async (req, res, next) => { try {
  const name = String(req.body.name || '').trim(), phone = normPhone(req.body.phone), address = String(req.body.address || '').trim();
  if (name.length < 2) throw bad('Enter your name.');
  if (!validPhone(phone)) throw bad('Enter a valid mobile number, like 017XXXXXXXX.');
  if (address.length < 8) throw bad('Enter your full delivery address.');
  const { lines, subtotal, discount, delivery, total, coupon } = await price({ items: req.body.items, coupon: req.body.coupon, phone });
  const order = await Order.create({
    orderNo: 'CC-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    user: req.user?.id, items: lines, name, phone, address, note: String(req.body.note || '').slice(0, 200),
    subtotal, discount, deliveryFee: delivery, total, coupon, payment: 'cod', history: [{ status: 'placed' }],
  });
  res.status(201).json({ orderNo: order.orderNo, total: order.total, status: order.status });
} catch (e) { next(e); } });

// Public tracking: needs BOTH order number and the phone used for the order
r.get('/track/:orderNo', async (req, res, next) => { try {
  const o = await Order.findOne({ orderNo: req.params.orderNo.trim().toUpperCase(), phone: normPhone(req.query.phone) });
  if (!o) return res.status(404).json({ message: 'We couldn’t find that order. Check the order number and mobile number.' });
  res.json({ orderNo: o.orderNo, status: o.status, history: o.history, items: o.items.map((i) => ({ name: i.name, qty: i.qty, size: i.size, crustId: i.crustId, crust: i.crust, extras: i.extras })),
    subtotal: o.subtotal, discount: o.discount, deliveryFee: o.deliveryFee, total: o.total, createdAt: o.createdAt, etaAt: new Date(+o.createdAt + 40 * 60_000) });
} catch (e) { next(e); } });

// My Orders: orders placed while logged in + earlier guest orders made with the same verified phone
r.get('/mine', requireAuth, async (req, res, next) => { try {
  const me = await User.findById(req.user.id);
  const orders = await Order.find({ $or: [{ user: req.user.id }, ...(me?.phone ? [{ phone: me.phone }] : [])] }).sort('-createdAt').limit(50);
  res.json(orders.map((o) => ({ orderNo: o.orderNo, status: o.status, phone: o.phone, total: o.total, createdAt: o.createdAt,
    items: o.items.map((i) => ({ pizza: i.pizza, name: i.name, price: i.price, qty: i.qty, size: i.size, crustId: i.crustId, crust: i.crust, extraIds: i.extraIds, extras: i.extras })) })));
} catch (e) { next(e); } });
r.get('/recent', requireAdmin, async (_q, res, next) => { try { res.json(await Order.find({ createdAt: { $gte: new Date(Date.now() - 8 * 864e5) } }).select('total status createdAt items.name items.qty')); } catch (e) { next(e); } });
r.get('/', requireAdmin, async (_q, res, next) => { try { res.json(await Order.find().sort('-createdAt').limit(200)); } catch (e) { next(e); } });
const STATUSES = ['placed', 'baking', 'on-the-way', 'delivered', 'cancelled'];
r.patch('/:id/status', requireAdmin, async (req, res, next) => { try {
  if (!STATUSES.includes(req.body.status)) throw bad('Unknown status');
  res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status, $push: { history: { status: req.body.status } } }, { new: true }));
} catch (e) { next(e); } });
export default r;
