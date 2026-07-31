const API = '/api';
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let cart = JSON.parse(localStorage.getItem('cart') || '[]');
let products = [];
let authMode = 'login';

function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); updateCartCount(); }
function updateCartCount() { document.getElementById('cartCount').textContent = cart.reduce((s,i)=>s+i.qty,0); }
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  setTimeout(()=>t.classList.add('hidden'), 1800);
}

function renderAuthArea() {
  const el = document.getElementById('authArea');
  el.innerHTML = currentUser
    ? `Hi, ${currentUser.name} | <a href="#" id="logoutLink" style="color:#fca5a5">Logout</a>`
    : `<span id="loginLink">Login</span>`;
  if (currentUser) document.getElementById('logoutLink').onclick = (e) => { e.preventDefault(); logout(); };
  else document.getElementById('loginLink').onclick = () => showView('auth');
}
function logout() { currentUser = null; localStorage.removeItem('user'); renderAuthArea(); showView('products'); }

async function loadProducts() {
  const res = await fetch(`${API}/products`);
  products = await res.json();
  const grid = document.getElementById('productGrid');
  grid.innerHTML = products.map(p => `
    <div class="card">
      <div class="emoji">${p.image}</div>
      <h3>${p.name}</h3>
      <p class="desc">${p.desc}</p>
      <div class="price">₹${p.price}</div>
      <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>`).join('');
}

function addToCart(id) {
  const existing = cart.find(i => i.productId === id);
  if (existing) existing.qty++;
  else cart.push({ productId: id, qty: 1 });
  saveCart();
  toast('Added to cart!');
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if (!cart.length) { container.innerHTML = '<p>Your cart is empty.</p>'; document.getElementById('cartTotal').textContent = 0; return; }
  let total = 0;
  container.innerHTML = cart.map(item => {
    const p = products.find(p => p.id === item.productId);
    total += p.price * item.qty;
    return `<div class="cart-row">
      <div>${p.image} ${p.name} — ₹${p.price}</div>
      <div>
        <button class="qty-btn" onclick="changeQty(${p.id},-1)">-</button>
        ${item.qty}
        <button class="qty-btn" onclick="changeQty(${p.id},1)">+</button>
        <button class="btn secondary" onclick="removeItem(${p.id})">Remove</button>
      </div>
    </div>`;
  }).join('');
  document.getElementById('cartTotal').textContent = total;
}
function changeQty(id, delta) {
  const item = cart.find(i => i.productId === id);
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.productId !== id);
  saveCart(); renderCart();
}
function removeItem(id) { cart = cart.filter(i => i.productId !== id); saveCart(); renderCart(); }

async function checkout() {
  if (!currentUser) { toast('Please login first'); showView('auth'); return; }
  if (!cart.length) { toast('Cart is empty'); return; }
  const res = await fetch(`${API}/orders`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: currentUser.id, items: cart })
  });
  const order = await res.json();
  cart = []; saveCart();
  toast(`Order #${order.id} placed!`);
  showView('orders');
}

async function loadOrders() {
  if (!currentUser) { document.getElementById('ordersList').innerHTML = '<p>Please login to view orders.</p>'; return; }
  const res = await fetch(`${API}/orders/${currentUser.id}`);
  const orders = await res.json();
  document.getElementById('ordersList').innerHTML = orders.length ? orders.map(o => `
    <div class="order-card">
      <strong>Order #${o.id}</strong> — <span class="order-status">${o.status}</span>
      <p>${new Date(o.date).toLocaleString()}</p>
      <ul>${o.items.map(i => `<li>${i.name} × ${i.qty} — ₹${i.price * i.qty}</li>`).join('')}</ul>
      <p><strong>Total: ₹${o.total}</strong></p>
    </div>`).join('') : '<p>No orders yet.</p>';
}

function showView(name) {
  ['products','cart','orders','auth'].forEach(v => document.getElementById(v+'View').classList.add('hidden'));
  document.getElementById(name+'View').classList.remove('hidden');
  if (name === 'cart') renderCart();
  if (name === 'orders') loadOrders();
}

// Auth handlers
document.getElementById('authSubmit').onclick = async () => {
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const name = document.getElementById('authName').value.trim();
  const errEl = document.getElementById('authError');
  errEl.textContent = '';
  try {
    const endpoint = authMode === 'login' ? 'login' : 'register';
    const body = authMode === 'login' ? { email, password } : { name, email, password };
    const res = await fetch(`${API}/${endpoint}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error; return; }
    currentUser = data;
    localStorage.setItem('user', JSON.stringify(data));
    renderAuthArea();
    showView('products');
    toast(`Welcome, ${data.name}!`);
  } catch (e) { errEl.textContent = 'Something went wrong'; }
};
document.getElementById('authSwitchLink').onclick = (e) => {
  e.preventDefault();
  authMode = authMode === 'login' ? 'register' : 'login';
  document.getElementById('authTitle').textContent = authMode === 'login' ? 'Login' : 'Register';
  document.getElementById('authSubmit').textContent = authMode === 'login' ? 'Login' : 'Register';
  document.getElementById('authName').classList.toggle('hidden', authMode === 'login');
  document.getElementById('authSwitch').innerHTML = authMode === 'login'
    ? `Don't have an account? <a href="#" id="authSwitchLink">Register</a>`
    : `Already have an account? <a href="#" id="authSwitchLink">Login</a>`;
  document.getElementById('authSwitchLink').onclick = arguments.callee;
};

document.getElementById('cartBtn').onclick = () => showView('cart');
document.getElementById('ordersBtn').onclick = () => showView('orders');
document.getElementById('checkoutBtn').onclick = checkout;

renderAuthArea();
updateCartCount();
loadProducts();
