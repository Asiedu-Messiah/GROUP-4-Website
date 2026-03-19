/**
 * ui.js — HiXeX Ghana UI Module
 */

/* ─── PRODUCT MODAL ─── */
function openProductModal(id) {
  var p = products[id];
  trackRecentlyViewed(id);

  document.getElementById('modalImg').innerHTML =
    '<img src="' + p.image + '" alt="' + p.brand + ' ' + p.name + '" ' +
    'style="width:100%;max-height:320px;object-fit:contain;" ' +
    'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'" />' +
    '<span style="display:none;font-size:100px;text-align:center">' + p.emoji + '</span>';

  document.getElementById('modalBrand').textContent    = p.brand;
  document.getElementById('modalName').textContent     = p.name;
  document.getElementById('modalPrice').textContent    = 'GHS ' + p.price.toFixed(2);
  document.getElementById('modalOriginal').textContent = p.original ? 'Was GHS ' + p.original.toFixed(2) : '';

  var stars = '';
  for (var s = 0; s < Math.floor(p.rating); s++) stars += '★';
  document.getElementById('modalRating').innerHTML =
    '<span class="stars">' + stars + '</span>' +
    '<b style="color:var(--white)">' + p.rating + '</b>' +
    '<span style="color:var(--muted)">(' + p.reviews.toLocaleString() + ' reviews)</span>';

  document.getElementById('modalDesc').textContent = p.desc;

  var specsHtml = '<h4>Specifications</h4>';
  for (var i = 0; i < p.specs.length; i++) {
    specsHtml += '<div class="spec-row"><span class="spec-key">' + p.specs[i][0] +
      '</span><span class="spec-val">' + p.specs[i][1] + '</span></div>';
  }
  document.getElementById('modalSpecs').innerHTML = specsHtml;

  document.getElementById('modalAddBtn').onclick = function() { addToCart(id); closeModal(); };

  var wishBtn = document.getElementById('modalWishBtn');
  if (wishBtn) {
    var wished = getWishlist().indexOf(id) !== -1;
    wishBtn.textContent = wished ? '❤️' : '🤍';
    wishBtn.dataset.wishId = id;
    wishBtn.onclick = function() { toggleWishById(id); };
  }

  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

/* ─── DEAL & HERO IMAGES ─── */
function loadDealImage() {
  var p  = products[2];
  var el = document.querySelector('.deal-right');
  if (!el) return;
  el.innerHTML = '<img src="' + p.image + '" alt="' + p.name +
    '" style="width:100%;max-height:340px;object-fit:contain;position:relative;z-index:1;transition:transform .4s ease;"' +
    ' onmouseover="this.style.transform=\'scale(1.04)\'" onmouseout="this.style.transform=\'scale(1)\'"' +
    ' onerror="this.style.display=\'none\'" />';
}

function loadHeroImage() {
  var p  = products[0];
  var el = document.querySelector('.product-img-hero');
  if (!el) return;
  el.innerHTML = '<img src="' + p.image + '" alt="' + p.name +
    '" style="width:100%;height:100%;object-fit:contain;padding:16px;transition:transform .3s;"' +
    ' onmouseover="this.style.transform=\'scale(1.05)\'" onmouseout="this.style.transform=\'scale(1)\'"' +
    ' onerror="this.style.display=\'none\'" />';
}

/* ─── CHECKOUT ─── */
function openCheckout() {
  if (!cart || cart.length === 0) { showToast('error', 'Your cart is empty!'); return; }
  if (!isUserLoggedIn()) { openAuth('login'); return; }

  if (window.currentUser) {
    var fn = document.getElementById('ckFirstName');
    var ln = document.getElementById('ckLastName');
    var em = document.getElementById('ckEmail');
    var ph = document.getElementById('ckPhone');
    if (fn) fn.value = window.currentUser.firstName || '';
    if (ln) ln.value = window.currentUser.lastName  || '';
    if (em) em.value = window.currentUser.email     || '';
    if (ph) ph.value = window.currentUser.phone     || '';
  }
  renderCheckoutSummary();
  document.getElementById('checkout-overlay').classList.add('open');
}

function handleCheckoutClick() {
  if (!cart || cart.length === 0) { showToast('error', 'Your cart is empty!'); return; }
  if (!isUserLoggedIn()) { openAuth('login'); return; }
  closeCart();
  openCheckout();
}

function closeCheckout() {
  document.getElementById('checkout-overlay').classList.remove('open');
}

function selectPayment(el) {
  var methods = document.querySelectorAll('.pay-method');
  for (var i = 0; i < methods.length; i++) methods[i].classList.remove('active');
  el.classList.add('active');
  var txt    = el.textContent || el.innerText;
  var isCard = txt.indexOf('Card') !== -1;
  var isMoMo = txt.indexOf('Mobile Money') !== -1;
  var isPOD  = txt.indexOf('Pay on Delivery') !== -1;
  document.getElementById('cardFields').style.display = isCard ? 'block' : 'none';
  document.getElementById('momoFields').style.display = isMoMo ? 'block' : 'none';
  document.getElementById('podFields').style.display  = isPOD  ? 'block' : 'none';
}

function formatCard(input) {
  var digits = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = digits.replace(/(.{4})/g, '$1 ').trim();
}

/* ─── PLACE ORDER ─── */
function placeOrder() {
  if (!isUserLoggedIn()) {
    showToast('error', 'Your session expired. Please sign in again.');
    closeCheckout(); openAuth('login'); return;
  }

  /* Validate required shipping fields only */
  var required = ['ckFirstName', 'ckLastName', 'ckEmail', 'ckPhone', 'ckAddress', 'ckCity'];
  for (var i = 0; i < required.length; i++) {
    var field = document.getElementById(required[i]);
    if (!field || !field.value.trim()) {
      showToast('error', 'Please fill in all required fields.'); return;
    }
  }

  /* Detect selected payment method */
  var activeMethod = document.querySelector('.pay-method.active');
  var payMethod = activeMethod ? (activeMethod.textContent || activeMethod.innerText).trim() : 'Mobile Money';

  /* Generate order ref & tracking */
  var ref      = 'HX-' + Math.floor(100000 + Math.random() * 900000);
  var tracking = generateTrackingNumber();

  /* Save order BEFORE clearing cart */
  saveOrderToHistory(ref, tracking, payMethod);

  /* Update success modal */
  document.getElementById('orderRef').textContent    = 'ORDER #' + ref;
  document.getElementById('trackingRef').textContent = 'TRACKING: ' + tracking;

  /* WhatsApp share button */
  var waBtn = document.getElementById('whatsappShareBtn');
  if (waBtn) {
    var msg = encodeURIComponent(
      '🇬🇭 My HiXeX order is confirmed!\nOrder: ' + ref +
      '\nTracking: ' + tracking +
      '\nPayment: ' + payMethod
    );
    waBtn.href = 'https://wa.me/233544635571?text=' + msg;
    waBtn.style.display = 'inline-flex';
  }

  /* Clear cart */
  closeCheckout();
  cart = [];
  appliedPromo = null;
  updateCartCount();
  document.getElementById('success-overlay').classList.add('open');
  showToast('success', 'Order placed! Tracking: ' + tracking);
}

function closeSuccess() {
  document.getElementById('success-overlay').classList.remove('open');
}

/* ─── TOAST ─── */
function showToast(type, message) {
  var container = document.getElementById('toast-container');
  if (!container) return;
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<span class="toast-icon">' + (type === 'success' ? '✅' : '❌') + '</span><span>' + message + '</span>';
  container.appendChild(toast);
  setTimeout(function() {
    toast.style.cssText = 'opacity:0;transform:translateX(20px);transition:.3s';
    setTimeout(function() { if (toast.parentNode) toast.remove(); }, 300);
  }, 3000);
}

/* ─── WISHLIST ─── */
function toggleWish(btn) {
  btn.classList.toggle('active');
  var on = btn.classList.contains('active');
  btn.textContent = on ? '❤️' : '🤍';
  showToast('success', on ? 'Added to wishlist! ❤️' : 'Removed from wishlist');
}

/* ─── NEWSLETTER ─── */
/* ─── NEWSLETTER ─── */
function subscribeNewsletter() {
  var email = document.getElementById('nlEmail').value.trim();
  if (!email || email.indexOf('@') === -1) { showToast('error', 'Please enter a valid email address.'); return; }
  var subs = [];
  try { subs = JSON.parse(localStorage.getItem('hixex_newsletter') || '[]'); } catch(e) {}
  var already = false;
  for (var i = 0; i < subs.length; i++) { if (subs[i].email === email.toLowerCase()) { already = true; break; } }
  if (already) {
    showToast('success', 'You are already subscribed! 🎉');
  } else {
    subs.push({ email: email.toLowerCase(), date: new Date().toISOString() });
    localStorage.setItem('hixex_newsletter', JSON.stringify(subs));
    showToast('success', '🎉 Subscribed! Check your inbox for your welcome discount. 🇬🇭');
  }
  document.getElementById('nlEmail').value = '';
}

/* ─── COUNTDOWN TIMER ─── */
var timerSeconds = (8 * 3600) + (34 * 60) + 59;
function updateTimer() {
  timerSeconds--;
  if (timerSeconds < 0) timerSeconds = 86399;
  var h = Math.floor(timerSeconds / 3600);
  var m = Math.floor((timerSeconds % 3600) / 60);
  var s = timerSeconds % 60;
  var dh = document.getElementById('dh');
  var dm = document.getElementById('dm');
  var ds = document.getElementById('ds');
  if (dh) dh.textContent = (h < 10 ? '0' : '') + h;
  if (dm) dm.textContent = (m < 10 ? '0' : '') + m;
  if (ds) ds.textContent = (s < 10 ? '0' : '') + s;
}
setInterval(updateTimer, 1000);

/* ─── SMOOTH SCROLL ─── */
function smoothGo(selector, linkEl) {
  var target = document.querySelector(selector);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (linkEl) {
    var links = document.querySelectorAll('.nav-links a');
    for (var i = 0; i < links.length; i++) links[i].classList.remove('active');
    linkEl.classList.add('active');
  }
}

/* ─── AUTH CHECK ─── */
function isUserLoggedIn() {
  return window.currentUser !== null && window.currentUser !== undefined;
}
