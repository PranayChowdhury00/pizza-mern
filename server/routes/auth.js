import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
const r = Router();
const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role });

r.post('/register', async (req, res, next) => { try {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: pub(u) });
} catch (e) { next(e); } });

r.post('/login', async (req, res, next) => { try {
  const u = await User.findOne({ email: req.body.email });
  if (!u?.password || !(await bcrypt.compare(String(req.body.password || ''), u.password))) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: sign(u), user: pub(u) });
} catch (e) { next(e); } });

// ---------- Phone OTP ----------
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { Otp } from '../models/index.js';
import { sendSms } from '../utils/sms.js';

const normPhone = (p = '') => p.replace(/[\s-]/g, '').replace(/^(\+?88)/, '');
const validPhone = (p) => /^01[3-9]\d{8}$/.test(p);
const hash = (phone, code) => crypto.createHash('sha256').update(`${phone}:${code}:${process.env.JWT_SECRET}`).digest('hex');

r.post('/otp/request', async (req, res, next) => { try {
  const phone = normPhone(req.body.phone);
  if (!validPhone(phone)) return res.status(400).json({ message: 'Enter a valid mobile number, like 017XXXXXXXX' });
  const old = await Otp.findOne({ phone });
  if (old && Date.now() - old.createdAt < 60_000) return res.status(429).json({ message: 'Please wait a minute before asking for a new code' });
  const code = String(crypto.randomInt(100000, 1000000));
  await Otp.findOneAndUpdate({ phone }, { codeHash: hash(phone, code), attempts: 0, createdAt: new Date(), expiresAt: new Date(Date.now() + 5 * 60_000) }, { upsert: true });
  await sendSms(phone, `Your Cheesy Crust code is ${code}. It expires in 5 minutes.`);
  res.json({ ok: true, ...(process.env.SMS_DEV_MODE === 'true' && { devCode: code }) });
} catch (e) { next(e); } });

r.post('/otp/verify', async (req, res, next) => { try {
  const phone = normPhone(req.body.phone), code = String(req.body.code || '');
  const otp = await Otp.findOne({ phone });
  if (!otp || otp.expiresAt < new Date()) return res.status(400).json({ message: 'Code expired. Ask for a new one.' });
  if (otp.attempts >= 5) return res.status(429).json({ message: 'Too many wrong tries. Ask for a new code.' });
  if (otp.codeHash !== hash(phone, code)) { await Otp.updateOne({ phone }, { $inc: { attempts: 1 } }); return res.status(400).json({ message: 'Wrong code. Check the SMS and try again.' }); }
  await Otp.deleteOne({ phone });
  const u = (await User.findOne({ phone })) || (await User.create({ phone }));
  res.json({ token: sign(u), user: pub(u) });
} catch (e) { next(e); } });

// ---------- Google ----------
r.post('/google', async (req, res, next) => { try {
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(501).json({ message: 'Google login is not set up yet' });
  const ticket = await new OAuth2Client().verifyIdToken({ idToken: req.body.credential, audience: process.env.GOOGLE_CLIENT_ID });
  const { sub, email, name } = ticket.getPayload();
  let u = (await User.findOne({ googleId: sub })) || (email && (await User.findOne({ email })));
  if (!u) u = await User.create({ googleId: sub, email, name });
  else if (!u.googleId) { u.googleId = sub; await u.save(); }
  res.json({ token: sign(u), user: pub(u) });
} catch (e) { next(Object.assign(e, { status: 401, message: 'Google sign-in failed. Try again.' })); } });

export default r;
