import { L } from '../i18n.js';
import { describe } from '../menu.js';

const FREE_OVER = Number(import.meta.env.VITE_FREE_DELIVERY_OVER ?? 999);
const WA = import.meta.env.VITE_WHATSAPP || '';

export function FreeBar({ total }) {
  const left = FREE_OVER - total;
  return (
    <div className="freebar">
      <span>{left > 0 ? L(`Add ৳${left} more for free delivery`, `ফ্রি ডেলিভারির জন্য আর ৳${left} যোগ করুন`) : L('You get free delivery 🎉', 'ডেলিভারি ফ্রি 🎉')}</span>
      <progress max={FREE_OVER} value={Math.min(total, FREE_OVER)} aria-label="Progress to free delivery" />
    </div>
  );
}

export function WhatsAppOrder({ cart, opts, total }) {
  if (!WA && !import.meta.env.VITE_DEMO) return null;
  const lines = cart.map((i) => `${i.qty} x ${i.name}${describe(i, opts) ? ` (${describe(i, opts)})` : ''} - ৳${i.unit * i.qty}`);
  const text = ['Hello, I want to order:', ...lines, `Subtotal: ৳${total}`, 'Name:', 'Address:'].join('\n');
  return <a className="wa" href={`https://wa.me/${WA}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">{L('Order on WhatsApp', 'WhatsApp-এ অর্ডার করুন')}</a>;
}
