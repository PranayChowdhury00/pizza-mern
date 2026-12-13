// Adds the new menu without deleting anything. Safe to run again: existing items are not overwritten.
import 'dotenv/config';
import mongoose from 'mongoose';
import { Pizza } from './models/index.js';
import { menu } from '../client/src/data.js';

await mongoose.connect(process.env.MONGO_URI);
for (const { _id, ...item } of menu) await Pizza.updateOne({ name: item.name }, { $setOnInsert: item }, { upsert: true });
// Old pizzas are only hidden; turn them back on from the admin panel.
const r = await Pizza.updateMany({ kind: { $in: ['pizza', null] }, name: { $nin: menu.map((m) => m.name) } }, { available: false });
console.log(`Menu imported. Hidden old pizzas: ${r.modifiedCount}`);
process.exit(0);
