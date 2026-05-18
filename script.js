// ── MENU DATA ──────────────────────────────────────────────────────────────
const menuData = [
  { id:1, name:"Classic Cheeseburger", desc:"Juicy beef patty with cheddar, lettuce & secret sauce.", price:199, emoji:"🍔", category:"Burgers", badge:"Bestseller" },
  { id:2, name:"Spicy Chicken Burger", desc:"Crispy chicken fillet with fiery jalapeño mayo.", price:219, emoji:"🌶️", category:"Burgers" },
  { id:3, name:"Veg Whopper", desc:"Double veggie patty with fresh veggies & chipotle.", price:179, emoji:"🥗", category:"Burgers", badge:"Veg" },
  { id:4, name:"Pepperoni Pizza", desc:"Hand-tossed 10″ pizza loaded with pepperoni & mozzarella.", price:349, emoji:"🍕", category:"Pizza", badge:"Popular" },
  { id:5, name:"Margherita Pizza", desc:"Classic tomato base, fresh mozzarella & basil.", price:299, emoji:"🍕", category:"Pizza", badge:"Veg" },
  { id:6, name:"BBQ Chicken Pizza", desc:"Smoky BBQ sauce, grilled chicken & red onions.", price:379, emoji:"🍕", category:"Pizza" },
  { id:7, name:"Butter Chicken", desc:"Tender chicken in rich, creamy tomato gravy.", price:269, emoji:"🍛", category:"Indian", badge:"Chef's Pick" },
  { id:8, name:"Paneer Tikka Masala", desc:"Grilled cottage cheese in spiced onion-tomato masala.", price:249, emoji:"🧀", category:"Indian", badge:"Veg" },
  { id:9, name:"Dal Makhani", desc:"Slow-cooked black lentils with butter and cream.", price:199, emoji:"🫘", category:"Indian", badge:"Veg" },
  { id:10, name:"Hakka Noodles", desc:"Stir-fried noodles with veggies and soy-chilli sauce.", price:179, emoji:"🍜", category:"Chinese", badge:"Veg" },
  { id:11, name:"Chicken Fried Rice", desc:"Wok-tossed rice with egg, chicken & spring onions.", price:209, emoji:"🍚", category:"Chinese" },
  { id:12, name:"Spring Rolls (6 pcs)", desc:"Crispy golden rolls stuffed with veggies & glass noodles.", price:149, emoji:"🥟", category:"Chinese", badge:"Veg" },
  { id:13, name:"French Fries", desc:"Golden crispy fries with your choice of dipping sauce.", price:99, emoji:"🍟", category:"Snacks", badge:"Popular" },
  { id:14, name:"Chicken Wings (6 pcs)", desc:"Tangy buffalo or BBQ glazed wings.", price:229, emoji:"🍗", category:"Snacks" },
  { id:15, name:"Onion Rings", desc:"Beer-battered onion rings, perfectly crunchy.", price:119, emoji:"🧅", category:"Snacks", badge:"Veg" },
  { id:16, name:"Chocolate Brownie", desc:"Warm fudgy brownie with vanilla ice cream.", price:139, emoji:"🍫", category:"Desserts", badge:"Sweet" },
  { id:17, name:"Mango Shake", desc:"Fresh Alfonso mango blended thick & chilled.", price:129, emoji:"🥭", category:"Drinks", badge:"Seasonal" },
  { id:18, name:"Cold Coffee", desc:"Rich espresso blended with chilled milk & ice.", price:109, emoji:"☕", category:"Drinks" },
];

const categories = ["All", ...new Set(menuData.map(i => i.category))];
let activeCategory = "All";
let cart = [];

// ── LOCAL STORAGE ──────────────────────────────────────────────────────────
function saveCart() {
  localStorage.setItem('qb_cart', JSON.stringify(cart));
}
function loadCart() {
  const saved = localStorage.getItem('qb_cart');
  if (saved) {
    cart = JSON.parse(saved);
    updateCartUI();
    if (cart.length > 0) showToast("🛒 Your previous cart has been restored!");
  }
}

// ── RENDER CATEGORIES ──────────────────────────────────────────────────────
function renderCategories() {
  const el = document.getElementById('categories');
  el.innerHTML = categories.map(c => `
    <button class="cat-btn${c === activeCategory ? ' active' : ''}" onclick="setCategory('${c}')">
      ${c}
    </button>
  `).join('');
}
function setCategory(cat) {
  activeCategory = cat;
  document.getElementById('searchInput').value = '';
  renderCategories();
  renderMenu();
}

// ── RENDER MENU ────────────────────────────────────────────────────────────
function renderMenu(filter = '') {
  const grid = document.getElementById('menuGrid');
  const noRes = document.getElementById('noResults');
  let items = activeCategory === 'All'
    ? menuData
    : menuData.filter(i => i.category === activeCategory);
  if (filter) {
    const q = filter.toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
  }
  if (!items.length) {
    grid.innerHTML = '';
    noRes.style.display = 'block';
    return;
  }
  noRes.style.display = 'none';
  grid.innerHTML = items.map((item, idx) => `
    <div class="food-card" style="animation-delay:${idx*0.05}s">
      <div class="food-img">${item.emoji}</div>
      <div class="food-info">
        ${item.badge ? `<div class="food-badge">${item.badge}</div>` : ''}
        <div class="food-name">${item.name}</div>
        <div class="food-desc">${item.desc}</div>
        <div class="food-footer">
          <div class="food-price">₹${item.price}</div>
          <button class="add-btn" onclick="addToCart(${item.id})" title="Add to cart">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterMenu() {
  activeCategory = 'All';
  renderCategories();
  renderMenu(document.getElementById('searchInput').value.trim());
}

// ── CART LOGIC ─────────────────────────────────────────────────────────────
function addToCart(id) {
  const item = menuData.find(i => i.id === id);
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...item, qty: 1 });
  saveCart();
  updateCartUI();
  showToast(`✅ ${item.emoji} ${item.name} added to cart!`);
  bumpCount();
}

function changeQty(id, delta) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = count;

  const body = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');

  if (!cart.length) {
    body.innerHTML = `
      <div class="empty-cart">
        <div class="big-emoji">🍽️</div>
        <p>Your cart is empty.<br>Add something delicious!</p>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  body.innerHTML = `<div class="cart-items">${cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price} × ${item.qty} = ₹${item.price * item.qty}</div>
      </div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <div class="qty-num">${item.qty}</div>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('')}</div>`;

  document.getElementById('cartTotal').textContent = `₹${total}`;
  footer.style.display = 'block';
}

function bumpCount() {
  const el = document.getElementById('cartCount');
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 400);
}

// ── CART SIDEBAR ───────────────────────────────────────────────────────────
function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('open');
}

// ── ORDER ──────────────────────────────────────────────────────────────────
function placeOrder() {
  if (!cart.length) return;
  cart = [];
  saveCart();
  updateCartUI();
  toggleCart();
  setTimeout(() => {
    document.getElementById('modalBg').classList.add('open');
  }, 400);
}
function closeModal() {
  document.getElementById('modalBg').classList.remove('open');
}

// ── TOAST ──────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ── INIT ───────────────────────────────────────────────────────────────────
renderCategories();
renderMenu();
loadCart();