import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: String, email: { type: String, unique: true, sparse: true, lowercase: true },
  password: String, phone: { type: String, unique: true, sparse: true }, googleId: { type: String, unique: true, sparse: true }, address: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true }));

export const Pizza = model('Pizza', new Schema({
  name: { type: String, required: true }, desc: String, price: { type: Number, required: true },
  kind: { type: String, enum: ['pizza', 'side', 'drink', 'dessert'], default: 'pizza' },
  prices: { small: Number, medium: Number, large: Number },
  cat: { type: String, enum: ['Veg', 'Non-veg'], default: 'Veg' }, tag: String, toppings: [String], image: String,
  available: { type: Boolean, default: true },
}, { timestamps: true }));

export const Offer = model('Offer', new Schema({
  title: String, text: String, big: String, code: { type: String, unique: true }, active: { type: Boolean, default: true },
}, { timestamps: true }));

export const Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  items: [{ pizza: { type: Schema.Types.ObjectId, ref: 'Pizza' }, name: String, price: Number, qty: Number,
    size: String, crustId: String, crust: String, extraIds: [String], extras: [String], _id: false }],
  orderNo: { type: String, unique: true }, name: String, phone: String, address: String, note: String,
  subtotal: Number, discount: Number, deliveryFee: Number, total: Number, coupon: String, payment: { type: String, default: 'cod' },
  status: { type: String, enum: ['placed', 'baking', 'on-the-way', 'delivered', 'cancelled'], default: 'placed' },
  history: [{ status: String, at: { type: Date, default: Date.now }, _id: false }],
}, { timestamps: true }));

export const Otp = model('Otp', new Schema({
  phone: { type: String, unique: true }, codeHash: String, attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }, expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
}));
