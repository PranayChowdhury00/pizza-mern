// Test er jonno: order er status ek dhap egiye dao (admin panel asar age)
// Use:  npm run advance -- CC-7K2P9D            -> porer dhap e jabe
//       npm run advance -- CC-7K2P9D delivered   -> sorasori oi status e
import 'dotenv/config';
import mongoose from 'mongoose';
import { Order } from './models/index.js';

const FLOW = ['placed', 'baking', 'on-the-way', 'delivered'];
const [orderNo, to] = process.argv.slice(2);
await mongoose.connect(process.env.MONGO_URI);
const o = await Order.findOne({ orderNo: (orderNo || '').toUpperCase() });
if (!o) { console.log('Order not found'); process.exit(1); }
const next = to || FLOW[FLOW.indexOf(o.status) + 1];
if (!next) { console.log(`Already ${o.status}`); process.exit(0); }
o.status = next; o.history.push({ status: next }); await o.save();
console.log(`${o.orderNo}: ${next}`);
process.exit(0);
