const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ---------- In-memory "database" ----------
let users = [];         // {id, name, email, password}
let products = [
  { id: 1, name: 'Wireless Headphones', price: 1999, image: '🎧', desc: 'Noise-cancelling over-ear headphones with 30hr battery life.' },
  { id: 2, name: 'Smart Watch', price: 3499, image: '⌚', desc: 'Fitness tracking, heart rate monitor, 7-day battery.' },
  { id: 3, name: 'Mechanical Keyboard', price: 2799, image: '⌨️', desc: 'RGB backlit mechanical keyboard with blue switches.' },
  { id: 4, name: 'Backpack', price: 1299, image: '🎒', desc: 'Water-resistant laptop backpack with USB charging port.' },
  { id: 5, name: 'Bluetooth Speaker', price: 1599, image: '🔊', desc: 'Portable speaker with deep bass and 12hr playtime.' },
  { id: 6, name: 'Webcam 1080p', price: 999, image: '📷', desc: 'Full HD webcam with built-in mic, great for calls.' },
];
let orders = []; // {id, userId, items, total, status, date}
let nextUserId = 1, nextOrderId = 1;

// ---------- Auth ----------
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already registered' });
  const user = { id: nextUserId++, name, email, password };
  users.push(user);
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ id: user.id, name: user.name, email: user.email });
});

// ---------- Products ----------
app.get('/api/products', (req, res) => res.json(products));
app.get('/api/products/:id', (req, res) => {
  const p = products.find(p => p.id === +req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// ---------- Orders ----------
app.post('/api/orders', (req, res) => {
  const { userId, items } = req.body; // items: [{productId, qty}]
  if (!userId || !items || !items.length) return res.status(400).json({ error: 'Invalid order' });
  let total = 0;
  const detailedItems = items.map(it => {
    const p = products.find(p => p.id === it.productId);
    total += p.price * it.qty;
    return { productId: p.id, name: p.name, price: p.price, qty: it.qty };
  });
  const order = { id: nextOrderId++, userId, items: detailedItems, total, status: 'Processing', date: new Date().toISOString() };
  orders.push(order);
  res.json(order);
});

app.get('/api/orders/:userId', (req, res) => {
  res.json(orders.filter(o => o.userId === +req.params.userId));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`E-commerce server running on port ${PORT}`));
