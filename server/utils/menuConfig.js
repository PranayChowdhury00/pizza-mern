// Sizes, crusts and extra toppings. Server hi shotti – client eta /api/menu/options theke nibe.
export const SIZES = [
  { id: 'small', label: 'Small', note: '8 inch' },
  { id: 'medium', label: 'Medium', note: '10 inch' },
  { id: 'large', label: 'Large', note: '12 inch' },
];
export const CRUSTS = [
  { id: 'classic', label: 'Classic hand-tossed', charge: { small: 0, medium: 0, large: 0 } },
  { id: 'thin', label: 'Thin crust', charge: { small: 0, medium: 0, large: 0 } },
  { id: 'cheese-burst', label: 'Cheese burst', charge: { small: 60, medium: 90, large: 120 } },
];
export const EXTRAS = [
  { id: 'cheese', label: 'Extra cheese', price: 50 },
  { id: 'pepperoni', label: 'Pepperoni', price: 70 },
  { id: 'chicken', label: 'Grilled chicken', price: 70 },
  { id: 'mushroom', label: 'Mushroom', price: 40 },
  { id: 'olive', label: 'Black olives', price: 40 },
  { id: 'pepper', label: 'Capsicum', price: 30 },
  { id: 'onion', label: 'Onion', price: 30 },
];
export const derivePrices = (m) => ({ small: Math.round((m * 0.75) / 10) * 10, medium: m, large: Math.round((m * 1.35) / 10) * 10 });
// Old pizzas (before sizes) only have `price` -> treat it as the medium price
export const pizzaPrices = (p) => (p.prices?.medium ? { small: p.prices.small, medium: p.prices.medium, large: p.prices.large } : derivePrices(p.price));
