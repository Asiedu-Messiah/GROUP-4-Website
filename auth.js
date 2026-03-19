/**
 * auth.js — HiXeX Ghana Authentication Module (Enhanced)
 * + My Orders, Wishlist, Account Settings navigation
 */

window.currentUser = null;

/* ── OPEN / CLOSE ── */
function openAuth(tab) {
  tab = tab || 'login';
  document.getElementById('auth-overlay').classList.add('open');
  switchAuthTab(tab);
  clearAuthAlerts();
}

function closeAuth() {
  document.getElementById('auth-overlay').classList.remove('open');
  clearAuthAlerts();
  clearAuthFields();
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(function(t) {
    t.classList.toggle('active', t.dataset.tab === tab);
  });
  document.querySelectorAll('.auth-panel').forEach(function(p) {
    p.classList.toggle('active', p.id === 'panel-' + tab);
  });
  clearAuthAlerts();
}

/* ── VALIDATION HELPERS ── */
function showFieldError(inputEl, msgEl, message) {
  inputEl.classList.add('error');
  inputEl.classList.remove('success');
  msgEl.textContent = message;
  msgEl.classList.add('show');
}
function clearFieldError(inputEl, msgEl) {
  inputEl.classList.remove('error');
  msgEl.classList.remove('show');
}
function markFieldSuccess(inputEl) {
  inputEl.classList.remove('error');
  inputEl.classList.add('success');
}
function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function isValidGhanaPhone(phone) { return /^(0[235][0-9]{8}|[235][0-9]{8})$/.test(phone.replace(/\s/g, '')); }
function clearAuthAlerts() { document.querySelectorAll('.auth-alert').forEach(function(a) { a.classList.remove('show'); }); }
function clearAuthFields() {
  document.querySelectorAll('.auth-input').forEach(function(i) { i.value = ''; i.classList.remove('error','success'); });
  document.querySelectorAll('.auth-error-msg').forEach(function(m) { m.classList.remove('show'); });
  var fill = document.getElementById('pw-fill');
  if (fill) fill.style.width = '0%';
  var lbl = document.getElementById('pw-label');
  if (lbl) lbl.textContent = '';
}
function showAuthAlert(panelId, type, message) {
  var alert = document.querySelector('#panel-' + panelId + ' .auth-alert');
  if (!alert) return;
  alert.className = 'auth-alert ' + type + ' show';
  alert.querySelector('.alert-msg').textContent = message;
}

/* ── PASSWORD STRENGTH ── */
function checkPasswordStrength(pw) {
  var score = 0;
  if (pw.length >= 8)           score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  var fill  = document.getElementById('pw-fill');
  var label = document.getElementById('pw-label');
  if (!fill || !label) return;
  var levels = [
    { width:'0%',   color:'transparent', text:'' },
    { width:'25%',  color:'#ff3d6b',     text:'Weak' },
    { width:'50%',  color:'#ffa040',     text:'Fair' },
    { width:'75%',  color:'#d4af37',     text:'Good' },
    { width:'100%', color:'#2e7d32',     text:'Strong 🔒' },
  ];
  var level = levels[score] || levels[0];
  fill.style.width      = level.width;
  fill.style.background = level.color;
  label.textContent     = level.text;
  label.style.color     = level.color;
}

/* ── TOGGLE PW VISIBILITY ── */
function togglePw(eyeId, inputId) {
  var input = document.getElementById(inputId);
  var eye   = document.getElementById(eyeId);
  if (!input || !eye) return;
  if (input.type === 'password') { input.type = 'text'; eye.textContent = '🙈'; }
  else { input.type = 'password'; eye.textContent = '👁️'; }
}

/* ── REGISTER ── */
function handleRegister() {
  clearAuthAlerts();
  var firstName = document.getElementById('reg-firstname');
  var lastName  = document.getElementById('reg-lastname');
  var email     = document.getElementById('reg-email');
  var phone     = document.getElementById('reg-phone');
  var password  = document.getElementById('reg-password');
  var confirm   = document.getElementById('reg-confirm');
  var fnErr = document.getElementById('reg-fn-err');
  var lnErr = document.getElementById('reg-ln-err');
  var emErr = document.getElementById('reg-em-err');
  var phErr = document.getElementById('reg-ph-err');
  var pwErr = document.getElementById('reg-pw-err');
  var cfErr = document.getElementById('reg-cf-err');
  var valid = true;

  if (!firstName.value.trim()) { showFieldError(firstName, fnErr, 'First name is required.'); valid = false; }
  else { clearFieldError(firstName, fnErr); markFieldSuccess(firstName); }
  if (!lastName.value.trim()) { showFieldError(lastName, lnErr, 'Last name is required.'); valid = false; }
  else { clearFieldError(lastName, lnErr); markFieldSuccess(lastName); }
  if (!email.value.trim()) { showFieldError(email, emErr, 'Email address is required.'); valid = false; }
  else if (!isValidEmail(email.value.trim())) { showFieldError(email, emErr, 'Please enter a valid email address.'); valid = false; }
  else {
    var users = JSON.parse(localStorage.getItem('hixex_users') || '[]');
    if (users.find(function(u) { return u.email === email.value.trim().toLowerCase(); })) {
      showFieldError(email, emErr, 'This email is already registered. Please log in.'); valid = false;
    } else { clearFieldError(email, emErr); markFieldSuccess(email); }
  }
  if (!phone.value.trim()) { showFieldError(phone, phErr, 'Phone number is required for Mobile Money.'); valid = false; }
  else if (!isValidGhanaPhone(phone.value.trim())) { showFieldError(phone, phErr, 'Enter valid Ghana number (e.g., 024XXXXXXX)'); valid = false; }
  else { clearFieldError(phone, phErr); markFieldSuccess(phone); }
  if (!password.value) { showFieldError(password, pwErr, 'Password is required.'); valid = false; }
  else if (password.value.length < 8) { showFieldError(password, pwErr, 'Password must be at least 8 characters.'); valid = false; }
  else { clearFieldError(password, pwErr); markFieldSuccess(password); }
  if (!confirm.value) { showFieldError(confirm, cfErr, 'Please confirm your password.'); valid = false; }
  else if (confirm.value !== password.value) { showFieldError(confirm, cfErr, 'Passwords do not match.'); valid = false; }
  else { clearFieldError(confirm, cfErr); markFieldSuccess(confirm); }
  if (!valid) return;

  var btn = document.getElementById('reg-btn');
  btn.classList.add('loading'); btn.disabled = true;
  setTimeout(function() {
    btn.classList.remove('loading'); btn.disabled = false;
    var users = JSON.parse(localStorage.getItem('hixex_users') || '[]');
    var newUser = {
      firstName: firstName.value.trim(),
      lastName:  lastName.value.trim(),
      email:     email.value.trim().toLowerCase(),
      phone:     phone.value.trim(),
      password:  btoa(password.value),
      joinDate:  new Date().toISOString(),
    };
    users.push(newUser);
    localStorage.setItem('hixex_users', JSON.stringify(users));
    window.currentUser = newUser;
    localStorage.setItem('hixex_session', JSON.stringify(newUser));
    showAuthAlert('register', 'success', 'Account created! Akwaaba, ' + newUser.firstName + '! 🇬🇭');
    setTimeout(function() {
      closeAuth();
      updateNavForUser();
      showToast('success', 'Akwaaba, ' + newUser.firstName + '! 🇬🇭');
      if (typeof updateCartCheckoutState === 'function') updateCartCheckoutState();
      if (typeof cart !== 'undefined' && cart.length > 0) {
        setTimeout(function() {
          if (typeof closeCart === 'function') closeCart();
          openCheckout();
        }, 500);
      }
    }, 900);
  }, 1000);
}

/* ── LOGIN ── */
function handleLogin() {
  clearAuthAlerts();
  var email    = document.getElementById('login-email');
  var password = document.getElementById('login-password');
  var emErr    = document.getElementById('login-em-err');
  var pwErr    = document.getElementById('login-pw-err');
  var valid    = true;
  if (!email.value.trim()) { showFieldError(email, emErr, 'Email address is required.'); valid = false; }
  else if (!isValidEmail(email.value.trim())) { showFieldError(email, emErr, 'Please enter a valid email address.'); valid = false; }
  else { clearFieldError(email, emErr); markFieldSuccess(email); }
  if (!password.value) { showFieldError(password, pwErr, 'Password is required.'); valid = false; }
  else { clearFieldError(password, pwErr); }
  if (!valid) return;

  var btn = document.getElementById('login-btn');
  btn.classList.add('loading'); btn.disabled = true;
  setTimeout(function() {
    btn.classList.remove('loading'); btn.disabled = false;
    var users = JSON.parse(localStorage.getItem('hixex_users') || '[]');
    var match = users.find(function(u) {
      return u.email === email.value.trim().toLowerCase() && u.password === btoa(password.value);
    });
    if (!match) {
      showAuthAlert('login', 'error', 'Incorrect email or password. Please try again.');
      password.classList.add('error'); return;
    }
    window.currentUser = match;
    localStorage.setItem('hixex_session', JSON.stringify(match));
    showAuthAlert('login', 'success', 'Akwaaba, ' + match.firstName + '! Logging you in…');
    setTimeout(function() {
      closeAuth();
      updateNavForUser();
      showToast('success', 'Akwaaba back, ' + match.firstName + '! 🇬🇭');
      if (typeof updateCartCheckoutState === 'function') updateCartCheckoutState();
      if (typeof updateWishButtons === 'function') updateWishButtons();
      // Page-specific: render orders if on my-orders page
      if (typeof renderOrders === 'function') renderOrders();
      // Page-specific: render wishlist if on wishlist page
      if (typeof renderWishlist === 'function') renderWishlist();
      // Page-specific: load account data if on settings page
      if (typeof loadUserData === 'function') loadUserData();
      // If cart has items, close cart drawer and open checkout
      if (typeof cart !== 'undefined' && cart && cart.length > 0) {
        setTimeout(function() {
          if (typeof closeCart === 'function') closeCart();
          if (typeof openCheckout === 'function') openCheckout();
        }, 500);
      }
    }, 900);
  }, 1000);
}

/* ── LOGOUT ── */
function handleLogout() {
  window.currentUser = null;
  localStorage.removeItem('hixex_session');
  closeUserDropdown();
  updateNavForUser();
  showToast('success', 'You have been logged out. Yaa da yie!');
  var protectedPages = ['track-my-order.html','returns-policy.html','payment-security.html','privacy-policy.html','contact-us.html'];
  var currentPage = window.location.pathname.split('/').pop();
  if (protectedPages.includes(currentPage)) window.location.href = 'index.html';
}

/* ── UPDATE NAV ── */
function updateNavForUser() {
  var authBtn = document.getElementById('auth-nav-btn');
  if (!authBtn) return;

  if (window.currentUser) {
    var initials = (window.currentUser.firstName[0] + window.currentUser.lastName[0]).toUpperCase();
    var wishCount = (JSON.parse(localStorage.getItem('hixex_wishlist') || '[]')).length;
    var orderCount = (JSON.parse(localStorage.getItem('hixex_orders') || '[]'))
      .filter(function(o) { return o.userEmail === window.currentUser.email; }).length;
    authBtn.outerHTML =
      '<div class="user-menu-wrap" id="user-menu-wrap">' +
        '<button class="btn-auth-in" id="auth-nav-btn" onclick="toggleUserDropdown()">' +
          '<div class="user-avatar">' + initials + '</div>' +
          '<span>' + window.currentUser.firstName + '</span>' +
          '<span style="font-size:10px;color:var(--muted)">▼</span>' +
        '</button>' +
        '<div class="user-dropdown" id="user-dropdown">' +
          '<div class="user-dropdown-header">' +
            '<div class="user-dropdown-name">' + window.currentUser.firstName + ' ' + window.currentUser.lastName + '</div>' +
            '<div class="user-dropdown-email">' + window.currentUser.email + '</div>' +
            '<div class="user-dropdown-email" style="font-size:11px">📱 ' + window.currentUser.phone + '</div>' +
          '</div>' +
          '<div style="padding:8px 12px 4px;"><span style="color:var(--accent);font-size:11px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;">👤 MY ACCOUNT</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'my-orders.html\')">' +
            '<span>📦</span><span>My Orders</span>' + (orderCount > 0 ? '<span style="background:var(--accent);color:#000;font-size:9px;padding:2px 6px;border-radius:12px;margin-left:auto;font-weight:700">' + orderCount + '</span>' : '') +
          '</div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'wishlist.html\')">' +
            '<span>❤️</span><span>Wishlist</span>' + (wishCount > 0 ? '<span style="background:var(--accent);color:#000;font-size:9px;padding:2px 6px;border-radius:12px;margin-left:auto;font-weight:700">' + wishCount + '</span>' : '') +
          '</div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'account-settings.html\')">' +
            '<span>⚙️</span><span>Account Settings</span>' +
          '</div>' +
          '<div style="height:1px;background:var(--border);margin:8px 0;"></div>' +
          '<div style="padding:4px 12px 4px;"><span style="color:var(--accent);font-size:11px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;">🛟 SUPPORT</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'track-my-order.html\')"><span>📍</span><span>Track My Order</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'returns-policy.html\')"><span>🔄</span><span>Returns Policy</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'payment-security.html\')"><span>🔒</span><span>Payment Security</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'privacy-policy.html\')"><span>🔐</span><span>Privacy Policy</span></div>' +
          '<div class="user-dropdown-item" onclick="navigateTo(\'contact-us.html\')"><span>📞</span><span>Contact Us</span></div>' +
          '<div style="height:1px;background:var(--border);margin:8px 0;"></div>' +
          '<div class="user-dropdown-item danger" onclick="handleLogout()"><span>🚪</span><span>Sign Out</span></div>' +
        '</div>' +
      '</div>';
  } else {
    var wrap = document.getElementById('user-menu-wrap');
    if (wrap) {
      wrap.outerHTML = '<button class="btn btn-primary btn-auth-out" id="auth-nav-btn" onclick="openAuth(\'login\')">Sign In</button>';
    } else {
      authBtn.className = 'btn btn-primary btn-auth-out';
      authBtn.textContent = 'Sign In';
      authBtn.onclick = function() { openAuth('login'); };
    }
  }
}

function toggleUserDropdown() {
  var dd = document.getElementById('user-dropdown');
  if (dd) dd.classList.toggle('open');
}
function closeUserDropdown() {
  var dd = document.getElementById('user-dropdown');
  if (dd) dd.classList.remove('open');
}
document.addEventListener('click', function(e) {
  var wrap = document.getElementById('user-menu-wrap');
  if (wrap && !wrap.contains(e.target)) closeUserDropdown();
});

function navigateTo(page) {
  closeUserDropdown();
  window.location.href = page;
}

function forgotPassword() {
  var email = document.getElementById('login-email').value.trim();
  if (!email || !isValidEmail(email)) {
    showAuthAlert('login', 'error', 'Enter your email address above first, then click Forgot Password.');
    return;
  }
  showAuthAlert('login', 'success', '📧 Password reset link sent to ' + email + ' (demo only).');
}

function socialLogin(provider) {
  clearAuthAlerts();
  var panelId = document.querySelector('.auth-panel.active').id.replace('panel-', '');
  var alert = document.querySelector('#panel-' + panelId + ' .auth-alert');
  if (alert) {
    alert.className = 'auth-alert success show';
    alert.querySelector('.alert-msg').textContent =
      'Redirecting to ' + provider + '… (OAuth integration available in production version)';
  }
  // Simulate a brief redirect experience then dismiss
  setTimeout(function() {
    if (alert) alert.classList.remove('show');
    showToast('success', provider + ' sign-in available in the full production build 🇬🇭');
  }, 2200);
}

function restoreSession() {
  var saved = localStorage.getItem('hixex_session');
  if (saved) {
    try {
      window.currentUser = JSON.parse(saved);
      updateNavForUser();
      if (typeof updateWishButtons === 'function') updateWishButtons();
      if (typeof renderRecentlyViewed === 'function') renderRecentlyViewed();
      if (typeof updateCartCheckoutState === 'function') updateCartCheckoutState();
    } catch(e) { localStorage.removeItem('hixex_session'); }
  }
}

document.addEventListener('keydown', function(e) {
  if (!document.getElementById('auth-overlay').classList.contains('open')) return;
  if (e.key === 'Escape') closeAuth();
  if (e.key === 'Enter') {
    var activePanel = document.querySelector('.auth-panel.active');
    if (activePanel && activePanel.id === 'panel-login')    handleLogin();
    if (activePanel && activePanel.id === 'panel-register') handleRegister();
  }
});

function isUserLoggedIn() {
  return window.currentUser !== null && window.currentUser !== undefined;
}
