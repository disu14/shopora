/* ───────────────────────────────────────────
   Shopora — Frontend Application
   ─────────────────────────────────────────── */

// ─── State ──────────────────────────────────
const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem('shopora-cart') || '[]'),
  token: localStorage.getItem('shopora-token'),
  user: JSON.parse(localStorage.getItem('shopora-user') || 'null'),
  filter: 'All',
  search: ''
};

const $ = s => document.querySelector(s);
const money = n => `$${Number(n).toFixed(2)}`;

// ─── Toast ──────────────────────────────────
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// Listen for custom toast events (newsletter form etc.)
window.addEventListener('toast', e => toast(e.detail));

// ─── Cart persistence ───────────────────────
function save() {
  localStorage.setItem('shopora-cart', JSON.stringify(state.cart));
  renderCart();
}

// ─── Product loading ────────────────────────
async function load() {
  try {
    const r = await fetch('/api/products');
    state.products = await r.json();
    renderProducts();
  } catch {
    $('#productGrid').innerHTML =
      '<p class="muted" style="grid-column:1/-1;text-align:center;padding:60px 0">We could not load the collection. Start the API server to continue.</p>';
  }
}

// ─── Render products ────────────────────────
function renderProducts() {
  let products = state.filter === 'All'
    ? state.products
    : state.products.filter(p => p.category === state.filter);

  if (state.search) {
    const term = state.search.toLowerCase();
    products = products.filter(p =>
      `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(term)
    );
  }

  $('#resultCount').textContent =
    `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}${state.search ? ` matching "${state.search}"` : ''}`;

  const grid = $('#productGrid');
  grid.innerHTML = products.length
    ? products.map((p, i) => `
        <article class="card" style="--i:${i}">
          <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy">
          <span class="badge">${p.badge || p.category}</span>
          <button class="quick-add" onclick="add('${p._id}')">Add to bag +</button>
          <div class="card-info">
            <div>
              <h3>${p.name}</h3>
              <p>${p.category}</p>
            </div>
            <strong class="price">${money(p.price)}</strong>
          </div>
        </article>`).join('')
    : '<p class="muted" style="grid-column:1/-1;text-align:center;padding:60px 0">No pieces found. Try a different search.</p>';

  // Re-observe cards for stagger animation
  observeStaggerItems();
}

// ─── Add to cart ────────────────────────────
window.add = id => {
  const product = state.products.find(p => p._id === id);
  const line = state.cart.find(i => i._id === id);
  if (line) line.quantity++;
  else state.cart.push({ ...product, quantity: 1 });
  save();
  toast(`${product.name} added to your bag`);
};

// ─── Render cart ────────────────────────────
function renderCart() {
  const n = state.cart.reduce((a, i) => a + i.quantity, 0);
  const total = state.cart.reduce((a, i) => a + i.price * i.quantity, 0);

  $('#cartCount').textContent = n;
  $('#itemText').textContent = `${n} ${n === 1 ? 'item' : 'items'}`;
  $('#cartTotal').textContent = money(total);

  $('#cartItems').innerHTML = n
    ? state.cart.map(i => `
        <div class="cart-row">
          <img src="${i.image}" alt="${i.name}">
          <div>
            <h4>${i.name}</h4>
            <p>${money(i.price)}</p>
            <div class="quantity">
              <button onclick="qty('${i._id}',-1)">−</button>
              <span>${i.quantity}</span>
              <button onclick="qty('${i._id}',1)">+</button>
            </div>
          </div>
          <button class="remove" onclick="removeItem('${i._id}')">Remove</button>
        </div>`).join('')
    : '<p class="muted" style="padding-top:24px">Your bag is empty. Find something worth keeping.</p>';
}

// ─── Cart quantity & remove ─────────────────
window.qty = (id, d) => {
  const x = state.cart.find(i => i._id === id);
  x.quantity += d;
  if (!x.quantity) state.cart = state.cart.filter(i => i._id !== id);
  save();
};
window.removeItem = id => {
  state.cart = state.cart.filter(i => i._id !== id);
  save();
};

// ─── Drawers ────────────────────────────────
function open(id) {
  $('#' + id).classList.add('open');
  $('#overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function close() {
  document.querySelectorAll('.drawer').forEach(x => x.classList.remove('open'));
  $('#overlay').classList.remove('show');
  document.body.style.overflow = '';
}

$('#cartBtn').onclick = () => open('cartDrawer');
$('#accountBtn').onclick = () => open('accountDrawer');
$('#overlay').onclick = close;
document.querySelectorAll('[data-close]').forEach(x => x.onclick = close);

// ─── Search ─────────────────────────────────
$('#searchBtn').onclick = () => {
  $('#searchBar').classList.add('open');
  $('#searchInput').focus();
};
$('#closeSearch').onclick = () => {
  $('#searchBar').classList.remove('open');
  state.search = '';
  $('#searchInput').value = '';
  renderProducts();
};
$('#searchInput').oninput = e => {
  state.search = e.target.value.trim();
  if (state.search) {
    state.filter = 'All';
    document.querySelectorAll('#filters button').forEach(b =>
      b.classList.toggle('active', b.dataset.filter === 'All')
    );
  }
  renderProducts();
};

// ─── Mobile menu ────────────────────────────
$('#menuBtn').onclick = () => {
  const nav = $('#mainNav');
  const isOpen = !nav.classList.contains('open');
  nav.classList.toggle('open', isOpen);
  $('#menuBtn').setAttribute('aria-expanded', isOpen);
};
document.querySelectorAll('#mainNav a').forEach(a =>
  a.onclick = () => {
    $('#mainNav').classList.remove('open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
  }
);

// ─── Filters ────────────────────────────────
$('#filters').onclick = e => {
  if (e.target.dataset.filter) {
    state.filter = e.target.dataset.filter;
    document.querySelectorAll('#filters button').forEach(b =>
      b.classList.toggle('active', b === e.target)
    );
    renderProducts();
  }
};

// ─── API helper ─────────────────────────────
async function api(url, options = {}) {
  const r = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {})
    }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ─── Account ────────────────────────────────
function account() {
  const logged = !!state.user;
  $('#authPanel').hidden = logged;
  $('#userPanel').hidden = !logged;
  $('#accountTitle').textContent = logged
    ? `Hello, ${state.user.name.split(' ')[0]}`
    : 'Welcome back';
  $('#adminPanel').hidden = state.user?.role !== 'admin';
  if (logged) {
    $('#userName').textContent = state.user.email;
    orders();
  }
}

$('#loginForm').onsubmit = async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    const out = await api('/api/auth/login', { method: 'POST', body: JSON.stringify(data) });
    state.token = out.token;
    state.user = out.user;
    localStorage.setItem('shopora-token', out.token);
    localStorage.setItem('shopora-user', JSON.stringify(out.user));
    account();
    toast('Welcome back');
  } catch (err) {
    toast(err.message);
  }
};

$('#showRegister').onclick = () => {
  const f = $('#loginForm');
  f.innerHTML = `
    <label>Name<input name="name" required placeholder="Your name"></label>
    <label>Email<input name="email" type="email" required placeholder="you@example.com"></label>
    <label>Password<input name="password" type="password" required placeholder="Create a password"></label>
    <button class="button full">Create account <span>→</span></button>`;
  f.onsubmit = register;
};

async function register(e) {
  e.preventDefault();
  try {
    const out = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
    });
    state.token = out.token;
    state.user = out.user;
    localStorage.setItem('shopora-token', out.token);
    localStorage.setItem('shopora-user', JSON.stringify(out.user));
    account();
    toast('Your account is ready');
  } catch (err) {
    toast(err.message);
  }
}

// ─── Orders ─────────────────────────────────
async function orders() {
  try {
    const list = await api('/api/orders');
    $('#orders').innerHTML = list.length
      ? `<p class="eyebrow" style="margin-top:28px">Your orders</p>
         ${list.map(o => `
           <div class="order">
             <strong>Order #${o._id.slice(-6).toUpperCase()} · ${money(o.total)}</strong>
             <span>${o.status} · ${new Date(o.createdAt).toLocaleDateString()}</span>
           </div>`).join('')}`
      : '<p class="muted">No orders yet — your next favorite is waiting.</p>';
  } catch { /* silent */ }
}

$('#logoutBtn').onclick = () => {
  state.user = null;
  state.token = null;
  localStorage.removeItem('shopora-user');
  localStorage.removeItem('shopora-token');
  account();
  toast('Signed out');
};

// ─── Admin: add product ─────────────────────
$('#productForm').onsubmit = async e => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  body.price = Number(body.price);
  body.stock = Number(body.stock);
  try {
    await api('/api/products', { method: 'POST', body: JSON.stringify(body) });
    e.target.reset();
    e.target.stock.value = 10;
    await load();
    toast('Product published to the collection');
  } catch (err) {
    toast(err.message);
  }
};

// ─── Checkout ───────────────────────────────
$('#checkoutBtn').onclick = async () => {
  if (!state.cart.length) return toast('Your bag is empty');
  if (!state.token) {
    close();
    open('accountDrawer');
    return toast('Sign in to checkout');
  }
  try {
    await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ items: state.cart.map(i => ({ productId: i._id, quantity: i.quantity })) })
    });
    state.cart = [];
    save();
    close();
    toast('Order placed — thank you!');
  } catch (err) {
    toast(err.message);
  }
};

/* ═══════════════════════════════════════════
   PREMIUM UI ENHANCEMENTS
   ═══════════════════════════════════════════ */

// ─── Header scroll effect ───────────────────
const header = $('#siteHeader') || document.querySelector('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  if (header) {
    header.classList.toggle('scrolled', scrollY > 30);
  }
  lastScroll = scrollY;
}, { passive: true });

// ─── Scroll reveal (IntersectionObserver) ───
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

function initRevealAnimations() {
  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });
}

// ─── Stagger children in .reveal-stagger ────
const staggerObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        staggerObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
);

function observeStaggerItems() {
  document.querySelectorAll('.reveal-stagger > *').forEach((el, i) => {
    el.style.setProperty('--i', i);
    el.classList.remove('visible');
    staggerObserver.observe(el);
  });
}

// ─── Keyboard: Escape closes drawers ────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') close();
});

// ─── Init ───────────────────────────────────
renderCart();
account();
load();

// Start scroll reveal after a tick so DOM is ready
requestAnimationFrame(() => {
  initRevealAnimations();
});
