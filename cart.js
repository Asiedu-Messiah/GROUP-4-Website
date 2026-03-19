/**
 * cart.js — HiXeX Ghana Shopping Cart
 * Fully rewritten: no spread, no arrow functions, no const/let issues
 */

var cart = [];
var appliedPromo = null;

var PROMO_CODES = {
  'GHANA50':   { type: 'fixed',   value: 50,  label: 'GHS 50 off your first order' },
  'KENTE20':   { type: 'percent', value: 20,  label: '20% off your order' },
  'ARTISAN10': { type: 'percent', value: 10,  label: '10% artisan support discount' },
  'HIXEX15':   { type: 'percent', value: 15,  label: '15% off everything' }
};

/* ─── FORMAT ─── */
function formatGHS(amount) {
  return 'GHS ' + parseFloat(amount).toFixed(2);
}

/* ─── PROMO CODES ─── */
function applyPromoCode() {
  var input = document.getElementById('promoInput');
  if (!input) return;
  var code = input.value.trim().toUpperCase();
  if (!code) { showToast('error', 'Please enter a promo code.'); return; }
  var promo = PROMO_CODES[code];
  if (promo) {
    appliedPromo = { code: code, type: promo.type, value: promo.value, label: promo.label };
    showToast('success', 'Code "' + code + '" applied — ' + promo.label + '!');
    input.value = '';
    renderCart();
  } else {
    showToast('error', '"' + code + '" not valid. Try: GHANA50, KENTE20, ARTISAN10, HIXEX15');
  }
}

function removePromo() {
  appliedPromo = null;
  showToast('success', 'Promo code removed.');
  renderCart();
}

/* ─── CART OPERATIONS ─── */
function addToCart(id) {
  var product = products[id];
  var found = false;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) { cart[i].qty++; found = true; break; }
  }
  if (!found) {
    cart.push({
      id: product.id, image: product.image, emoji: product.emoji,
      brand: product.brand, name: product.name, category: product.category,
      tag: product.tag, price: product.price, original: product.original,
      rating: product.rating, reviews: product.reviews,
      desc: product.desc, specs: product.specs, qty: 1
    });
  }
  updateCartCount();
  trackRecentlyViewed(id);
  showToast('success', product.name + ' added to cart! 🇬🇭');
  openCart();
}

function removeFromCart(id) {
  var newCart = [];
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id !== id) newCart.push(cart[i]);
  }
  cart = newCart;
  updateCartCount();
  renderCart();
}

function changeQty(id, delta) {
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      cart[i].qty += delta;
      if (cart[i].qty <= 0) { removeFromCart(id); return; }
      break;
    }
  }
  updateCartCount();
  renderCart();
}

function updateCartCount() {
  var el = document.getElementById('cartCount');
  if (!el) return;
  var total = 0;
  for (var i = 0; i < cart.length; i++) total += cart[i].qty;
  el.textContent = total;
}

/* ─── TOTALS ─── */
function calcTotals() {
  var subtotal = 0;
  for (var i = 0; i < cart.length; i++) subtotal += cart[i].price * cart[i].qty;
  var discount = 0;
  if (appliedPromo) {
    if (appliedPromo.type === 'fixed')   discount = Math.min(appliedPromo.value, subtotal);
    if (appliedPromo.type === 'percent') discount = subtotal * (appliedPromo.value / 100);
  }
  var discounted = subtotal - discount;
  var tax        = discounted * 0.125;
  var shipping   = discounted >= 500 ? 0 : 30;
  var total      = discounted + tax + shipping;
  return { subtotal: subtotal, discount: discount, discounted: discounted, tax: tax, shipping: shipping, total: total };
}

/* ─── RENDER CART ─── */
function renderCart() {
  var cartItemsEl = document.getElementById('cartItems');
  var cartFooter  = document.getElementById('cartFooter');
  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML =
      '<div class="cart-empty">' +
        '<div class="cart-empty-icon">🛒</div>' +
        '<div style="font-size:16px;margin-bottom:6px">Your cart is empty</div>' +
        '<div style="font-size:13px;color:var(--muted)">Add some Ghanaian fashion to get started!</div>' +
      '</div>';
    if (cartFooter) cartFooter.style.display = 'none';
    return;
  }

  var html = '';
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    html +=
      '<div class="cart-item">' +
        '<div class="cart-item-img">' +
          '<img src="' + item.image + '" alt="' + item.name + '" style="width:100%;height:100%;object-fit:contain;padding:6px;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'" />' +
          '<span style="display:none;font-size:28px;line-height:72px;text-align:center;width:100%">' + item.emoji + '</span>' +
        '</div>' +
        '<div class="cart-item-info">' +
          '<div class="cart-item-name">' + item.brand + ' ' + item.name + '</div>' +
          '<div class="cart-item-price">' + formatGHS(item.price * item.qty) + '</div>' +
          '<div class="cart-item-qty">' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ',-1)">−</button>' +
            '<span class="qty-val">' + item.qty + '</span>' +
            '<button class="qty-btn" onclick="changeQty(' + item.id + ',1)">+</button>' +
            '<button class="cart-remove" onclick="removeFromCart(' + item.id + ')">🗑️</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }
  cartItemsEl.innerHTML = html;

  if (cartFooter) {
    cartFooter.style.display = 'block';
    var t = calcTotals();
    document.getElementById('cartSubtotal').textContent = formatGHS(t.subtotal);
    document.getElementById('cartShipping').textContent = t.shipping === 0 ? 'Free' : formatGHS(t.shipping);
    document.getElementById('cartTax').textContent      = formatGHS(t.tax);
    document.getElementById('cartTotal').textContent    = formatGHS(t.total);

    var promoRow = document.getElementById('cartPromoRow');
    if (promoRow) {
      if (t.discount > 0 && appliedPromo) {
        promoRow.innerHTML =
          '<span style="color:var(--success)">✅ ' + appliedPromo.code + '</span>' +
          '<span style="color:var(--success)">−' + formatGHS(t.discount) +
          ' <button onclick="removePromo()" style="background:none;border:none;color:var(--accent2);cursor:pointer;font-size:12px;margin-left:4px">✕</button></span>';
        promoRow.style.display = 'flex';
      } else {
        promoRow.style.display = 'none';
      }
    }
  }
  renderCheckoutSummary();
  updateCartCheckoutState();
}

/* ─── CHECKOUT SUMMARY ─── */
function renderCheckoutSummary() {
  var el = document.getElementById('ckOrderSummary');
  if (!el) return;
  var t = calcTotals();
  var html = '';
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    html +=
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">' +
        '<img src="' + item.image + '" alt="' + item.name + '" style="width:36px;height:36px;object-fit:contain;background:var(--bg3);border-radius:6px;padding:3px;" onerror="this.style.display=\'none\'" />' +
        '<span style="flex:1">' + item.name + ' x' + item.qty + '</span>' +
        '<span style="color:var(--white)">' + formatGHS(item.price * item.qty) + '</span>' +
      '</div>';
  }
  if (t.discount > 0 && appliedPromo) {
    html += '<div style="display:flex;justify-content:space-between;color:var(--success);font-size:13px;margin-bottom:4px"><span>✅ Promo (' + appliedPromo.code + ')</span><span>−' + formatGHS(t.discount) + '</span></div>';
  }
  html +=
    '<div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--border);color:var(--white);font-weight:600">' +
      '<span>Total (incl. VAT)</span><span>' + formatGHS(t.total) + '</span>' +
    '</div>';
  el.innerHTML = html;
}

/* ─── ORDER HISTORY ─── */
function generateTrackingNumber() {
  var ts  = Date.now().toString().slice(-8);
  var rnd = Math.floor(Math.random() * 1000).toString();
  while (rnd.length < 3) rnd = '0' + rnd;
  return 'HX-' + ts + '-' + rnd;
}

function saveOrderToHistory(ref, tracking, payMethod) {
  var orders = JSON.parse(localStorage.getItem('hixex_orders') || '[]');
  var t = calcTotals();
  var items = [];
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    items.push({ id: item.id, name: item.name, brand: item.brand, price: item.price, qty: item.qty, image: item.image, emoji: item.emoji });
  }
  var order = {
    ref: ref,
    tracking: tracking,
    payMethod: payMethod || 'Mobile Money',
    date: new Date().toISOString(),
    items: items,
    total: t.total,
    promoCode: appliedPromo ? appliedPromo.code : null,
    status: 'processing',
    userEmail: window.currentUser ? window.currentUser.email : null
  };
  orders.unshift(order);
  localStorage.setItem('hixex_orders', JSON.stringify(orders));
}

/* ─── WISHLIST ─── */
function getWishlist() {
  return JSON.parse(localStorage.getItem('hixex_wishlist') || '[]');
}
function saveWishlist(list) {
  localStorage.setItem('hixex_wishlist', JSON.stringify(list));
}
function toggleWishById(id) {
  var list = getWishlist();
  var idx  = list.indexOf(id);
  if (idx === -1) {
    list.push(id);
    saveWishlist(list);
    updateWishButtons();
    showToast('success', products[id].name + ' added to wishlist! ❤️');
  } else {
    list.splice(idx, 1);
    saveWishlist(list);
    updateWishButtons();
    showToast('success', 'Removed from wishlist');
  }
}
function updateWishButtons() {
  var list  = getWishlist();
  var btns  = document.querySelectorAll('[data-wish-id]');
  for (var i = 0; i < btns.length; i++) {
    var id = parseInt(btns[i].dataset.wishId);
    btns[i].textContent = list.indexOf(id) !== -1 ? '❤️' : '🤍';
    btns[i].classList.toggle('active', list.indexOf(id) !== -1);
  }
  var badge = document.getElementById('wishlistCount');
  if (badge) {
    badge.textContent   = list.length;
    badge.style.display = list.length > 0 ? 'flex' : 'none';
  }
}
function toggleWish(btn) {
  btn.classList.toggle('active');
  var on = btn.classList.contains('active');
  btn.textContent = on ? '❤️' : '🤍';
  showToast('success', on ? 'Added to wishlist! ❤️' : 'Removed from wishlist');
}

/* ─── RECENTLY VIEWED ─── */
function trackRecentlyViewed(id) {
  var viewed = JSON.parse(localStorage.getItem('hixex_viewed') || '[]');
  var clean  = [];
  for (var i = 0; i < viewed.length; i++) { if (viewed[i] !== id) clean.push(viewed[i]); }
  clean.unshift(id);
  if (clean.length > 6) clean = clean.slice(0, 6);
  localStorage.setItem('hixex_viewed', JSON.stringify(clean));
  renderRecentlyViewed();
}
function renderRecentlyViewed() {
  var section = document.getElementById('recentlyViewedSection');
  var grid    = document.getElementById('recentlyViewedGrid');
  if (!section || !grid) return;
  var viewed = JSON.parse(localStorage.getItem('hixex_viewed') || '[]');
  if (!viewed.length) { section.style.display = 'none'; return; }
  section.style.display = 'block';
  var html = '';
  for (var i = 0; i < viewed.length; i++) {
    var p = products[viewed[i]];
    if (!p) continue;
    html +=
      '<div class="product-card" style="cursor:pointer" onclick="openProductModal(' + p.id + ')">' +
        '<div class="product-img">' +
          '<img src="' + p.image + '" alt="' + p.name + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
          '<span class="img-fallback">' + p.emoji + '</span>' +
        '</div>' +
        '<div class="product-body">' +
          '<div class="product-brand">' + p.brand + '</div>' +
          '<div class="product-name">' + p.name + '</div>' +
          '<div class="product-footer">' +
            '<div class="product-price">' + formatGHS(p.price) + '</div>' +
            '<button class="add-btn" onclick="event.stopPropagation();addToCart(' + p.id + ')">+</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }
  grid.innerHTML = html;
}

/* ─── CART CHECKOUT STATE ─── */
function updateCartCheckoutState() {
  var btn  = document.querySelector('.cart-checkout-btn');
  var hint = document.getElementById('cartLoginHint');
  if (!btn || !hint) return;
  if (!isUserLoggedIn()) {
    btn.style.background   = 'var(--bg3)';
    btn.style.color        = 'var(--muted)';
    btn.style.border       = '1.5px solid var(--border)';
    btn.style.boxShadow    = 'none';
    btn.textContent        = '🔒 Sign In to Checkout';
    hint.style.display     = 'block';
  } else {
    btn.style.background   = 'var(--accent)';
    btn.style.color        = '#000';
    btn.style.border       = 'none';
    btn.style.boxShadow    = '';
    btn.textContent        = 'Proceed to Checkout →';
    hint.style.display     = 'none';
  }
}

/* ─── OPEN / CLOSE CART ─── */
function openCart() {
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-drawer').classList.add('open');
  renderCart();
}
function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-drawer').classList.remove('open');
}

/* ─── AUTH CHECK ─── */
function isUserLoggedIn() {
  return window.currentUser !== null && window.currentUser !== undefined;
}
