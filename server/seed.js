import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Pizza, Offer, User } from './models/index.js';
import { menu as pizzas, offers } from '../client/src/data.js';

if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) { console.log('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.'); process.exit(1); }
await mongoose.connect(process.env.MONGO_URI);
// Safe: never wipes real data unless you ask with --force
if ((await Pizza.countDocuments()) && !process.argv.includes('--force')) console.log('Menu already has data, skipping (use --force to reset the menu).');
else {
  await Pizza.deleteMany(); await Offer.deleteMany();
  await Pizza.insertMany(pizzas.map(({ _id, ...p }) => p));
  await Offer.insertMany(offers.map(({ _id, ...o }) => o));
}
if (!(await User.findOne({ role: 'admin' }))) await User.create({ name: 'Admin', email: process.env.ADMIN_EMAIL, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10), role: 'admin' });
console.log(`Seed done. Admin login: ${process.env.ADMIN_EMAIL}`);
process.exit(0);
