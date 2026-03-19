/**
 * session.js — HiXeX Shared Session Manager
 * Load on EVERY page after auth.js to maintain login across the site.
 */
(function() {
  function initSession() {
    var saved = localStorage.getItem('hixex_session');
    window.currentUser = null;

    if (saved) {
      try {
        window.currentUser = JSON.parse(saved);
      } catch(e) {
        localStorage.removeItem('hixex_session');
        window.currentUser = null;
      }
    }

    // Update navbar user state
    if (typeof updateNavForUser === 'function') updateNavForUser();
    if (typeof updateWishButtons === 'function') updateWishButtons();
    if (typeof updateCartCheckoutState === 'function') updateCartCheckoutState();
    if (typeof renderRecentlyViewed === 'function') renderRecentlyViewed();

    // Page-specific callbacks
    if (typeof renderOrders === 'function') {
      if (window.currentUser) {
        renderOrders();
      } else {
        // Not logged in — show login modal if on a protected page
        var page = window.location.pathname.split('/').pop();
        var protected_pages = ['my-orders.html','wishlist.html','account-settings.html'];
        if (protected_pages.indexOf(page) !== -1) {
          if (typeof openAuth === 'function') openAuth('login');
        }
      }
    }

    if (typeof renderWishlist === 'function') renderWishlist();
    if (typeof loadUserData === 'function' && window.currentUser) loadUserData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSession);
  } else {
    initSession();
  }
})();
