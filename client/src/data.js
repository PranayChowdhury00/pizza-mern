// Fallback data – backend chalu hole API theke override hobe
const item = (_id, kind, name, desc, price) => ({ _id, kind, name, desc, price });

export const menu = [
  {"_id": "p1", "kind": "pizza", "name": "Margherita", "desc": "Mozzarella cheese, tomato sauce, fresh basil, tomato", "price": 550, "prices": {"small": 350, "medium": 550, "large": 750}, "cat": "Veg", "tag": "Classic", "toppings": ["basil", "cheese"], "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p2", "kind": "pizza", "name": "Double Cheese", "desc": "Mozzarella cheese, cheddar cheese, tomato sauce, oregano", "price": 600, "prices": {"small": 400, "medium": 600, "large": 800}, "cat": "Veg", "tag": "Cheese", "toppings": ["cheese"], "image": "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p3", "kind": "pizza", "name": "Veggie Feast", "desc": "Mozzarella cheese, capsicum, onion, tomato", "price": 650, "prices": {"small": 420, "medium": 650, "large": 850}, "cat": "Veg", "tag": "Vegetarian", "toppings": ["pepper", "onion", "corn", "olive", "mushroom"], "image": "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p4", "kind": "pizza", "name": "Veggie Lover", "desc": "Mozzarella cheese, capsicum, onion, mushroom", "price": 660, "prices": {"small": 430, "medium": 660, "large": 870}, "cat": "Veg", "tag": "Vegetarian", "toppings": ["pepper", "onion", "mushroom", "olive"], "image": "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p5", "kind": "pizza", "name": "Spiced Paneer", "desc": "Mozzarella cheese, paneer, capsicum, onion", "price": 720, "prices": {"small": 480, "medium": 720, "large": 950}, "cat": "Veg", "tag": "Signature", "toppings": ["paneer", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p6", "kind": "pizza", "name": "BBQ Chicken", "desc": "Mozzarella cheese, bbq chicken, onion, capsicum", "price": 680, "prices": {"small": 450, "medium": 680, "large": 900}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["chicken", "onion", "pepper"], "image": "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p7", "kind": "pizza", "name": "Chicken Classic", "desc": "Mozzarella cheese, spiced chicken, tomato, onion", "price": 720, "prices": {"small": 480, "medium": 720, "large": 950}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["chicken", "onion", "pepper", "mushroom", "olive"], "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p8", "kind": "pizza", "name": "Chicken Tikka", "desc": "Mozzarella cheese, chicken tikka, capsicum, onion", "price": 730, "prices": {"small": 480, "medium": 730, "large": 960}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["chicken", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p9", "kind": "pizza", "name": "Tandoori Chicken", "desc": "Mozzarella cheese, tandoori chicken, onion, capsicum", "price": 730, "prices": {"small": 480, "medium": 730, "large": 960}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["chicken", "onion", "pepper"], "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p10", "kind": "pizza", "name": "Ultimate Hot Chicken", "desc": "Mozzarella cheese, spicy chicken, green chili, jalapeno", "price": 730, "prices": {"small": 480, "medium": 730, "large": 960}, "cat": "Non-veg", "tag": "Hot", "toppings": ["chicken", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p11", "kind": "pizza", "name": "Chicken Sausage", "desc": "Mozzarella cheese, chicken sausage, capsicum, onion", "price": 650, "prices": {"small": 430, "medium": 650, "large": 850}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["sausage", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p12", "kind": "pizza", "name": "Chicken Pepperoni", "desc": "Mozzarella cheese, chicken pepperoni, tomato sauce, oregano", "price": 730, "prices": {"small": 480, "medium": 730, "large": 960}, "cat": "Non-veg", "tag": "Chicken", "toppings": ["pepperoni"], "image": "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p13", "kind": "pizza", "name": "Beef Pepperoni", "desc": "Mozzarella cheese, halal beef pepperoni, tomato sauce, oregano", "price": 780, "prices": {"small": 520, "medium": 780, "large": 1020}, "cat": "Non-veg", "tag": "Beef", "toppings": ["pepperoni"], "image": "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p14", "kind": "pizza", "name": "Beef Supremo", "desc": "Mozzarella cheese, seasoned beef, beef sausage, capsicum", "price": 820, "prices": {"small": 550, "medium": 820, "large": 1080}, "cat": "Non-veg", "tag": "Beef", "toppings": ["beef", "sausage", "pepper", "onion", "mushroom"], "image": "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p15", "kind": "pizza", "name": "Beef Keema", "desc": "Mozzarella cheese, spiced minced beef, green chili, onion", "price": 750, "prices": {"small": 500, "medium": 750, "large": 990}, "cat": "Non-veg", "tag": "Hot", "toppings": ["beef", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p16", "kind": "pizza", "name": "Red N Hot", "desc": "Mozzarella cheese, spicy chicken, beef, onion", "price": 820, "prices": {"small": 550, "medium": 820, "large": 1080}, "cat": "Non-veg", "tag": "Hot", "toppings": ["chicken", "beef", "onion", "pepper"], "image": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p17", "kind": "pizza", "name": "Chicken Supreme", "desc": "Mozzarella cheese, grilled chicken, chicken sausage, capsicum", "price": 820, "prices": {"small": 550, "medium": 820, "large": 1080}, "cat": "Non-veg", "tag": "Supreme", "toppings": ["chicken", "sausage", "pepper", "onion", "olive"], "image": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p18", "kind": "pizza", "name": "Mexican Fiesta", "desc": "Mozzarella cheese, seasoned chicken, capsicum, onion", "price": 760, "prices": {"small": 500, "medium": 760, "large": 1000}, "cat": "Non-veg", "tag": "Hot", "toppings": ["chicken", "pepper", "onion"], "image": "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p19", "kind": "pizza", "name": "Hawaiian", "desc": "Mozzarella cheese, chicken ham, pineapple, tomato sauce", "price": 720, "prices": {"small": 480, "medium": 720, "large": 950}, "cat": "Non-veg", "tag": "Classic", "toppings": ["sausage", "pineapple"], "image": "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=80"},
  {"_id": "p20", "kind": "pizza", "name": "Seafood", "desc": "Mozzarella cheese, shrimp, calamari, garlic", "price": 950, "prices": {"small": 650, "medium": 950, "large": 1250}, "cat": "Non-veg", "tag": "Seafood", "toppings": ["shrimp", "onion"], "image": "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=80"},
  item('s1', 'side', 'Garlic Bread', '4 slices, garlic butter', 180),
  item('s2', 'side', 'Cheesy Garlic Bread', '4 slices with melted mozzarella', 240),
  item('s3', 'side', 'Chicken Wings', '6 pieces, hot or BBQ', 320),
  item('d1', 'drink', 'Coke 500ml', 'Chilled bottle', 60),
  item('d2', 'drink', 'Coke 1.5L', 'Family bottle', 110),
  item('d3', 'drink', 'Mineral water', '500ml', 30),
  item('s4', 'side', 'Garlic Bread Sticks', '6 sticks with dip', 200),
  item('s5', 'side', 'Stuffed Garlic Bread', 'Cheese and herb filling', 280),
  item('d4', 'drink', 'Sprite 500ml', 'Chilled bottle', 60),
  item('d5', 'drink', 'Borhani', '250ml glass', 70),
  item('d6', 'drink', 'Mango Juice', '250ml', 80),
  item('t1', 'dessert', 'Chocolate Brownie', 'Warm, with chocolate sauce', 150),
  item('t2', 'dessert', 'Choco Lava Cake', 'Molten chocolate centre', 130),
];
export const pizzas = menu;

export const offers = [
  { _id: 'o1', title: 'Buy 1 Get 1', text: 'Tuesdays: 2 medium pizzas, the cheaper one is free', code: 'BOGO', big: '2 for 1' },
  { _id: 'o2', title: 'First order', text: '30% off, up to ৳300', code: 'FIRST30', big: '30% off' },
  { _id: 'o3', title: 'Family combo', text: '2 large pizzas + 1 side + 1 drink', code: 'FAMILY', big: '৳250 off' },
  { _id: 'o4', title: 'Free delivery', text: 'On orders above ৳999', code: 'FREEDEL', big: '৳0 delivery' },
];

export const optionsFallback = {
  sizes: [{ id: 'small', label: 'Small', note: '8 inch' }, { id: 'medium', label: 'Medium', note: '10 inch' }, { id: 'large', label: 'Large', note: '12 inch' }],
  crusts: [
    { id: 'classic', label: 'Classic hand-tossed', charge: { small: 0, medium: 0, large: 0 } },
    { id: 'thin', label: 'Thin crust', charge: { small: 0, medium: 0, large: 0 } },
    { id: 'cheese-burst', label: 'Cheese burst', charge: { small: 60, medium: 90, large: 120 } },
  ],
  extras: [
    { id: 'cheese', label: 'Extra cheese', price: 50 }, { id: 'pepperoni', label: 'Pepperoni', price: 70 },
    { id: 'chicken', label: 'Grilled chicken', price: 70 }, { id: 'mushroom', label: 'Mushroom', price: 40 },
    { id: 'olive', label: 'Black olives', price: 40 }, { id: 'pepper', label: 'Capsicum', price: 30 }, { id: 'onion', label: 'Onion', price: 30 },
  ],
};
