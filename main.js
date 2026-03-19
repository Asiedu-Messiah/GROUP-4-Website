/**
 * main.js — HiXeX Ghana App Entry Point
 * Handles product grid rendering with real images, filtering, sorting, search.
 * Calls hero and deal image loaders on DOMContentLoaded.
 */

let currentFilter   = 'all';
let currentSort     = 'default';
let currentCategory = 'all';


/* ── Helper: build product image HTML ── */
function productImgHTML(p) {
  return `
    <img
      src="${p.image}"
      alt="${p.brand} ${p.name}"
      onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
    />
    <span class="img-fallback">${p.emoji}</span>
  `;
}

/* ── Format GHS Currency ── */
function formatGHS(amount) {
  return `GHS ${amount.toFixed(2)}`;
}


/* ═══════════════════════════════════════
   RENDER PRODUCTS GRID
═══════════════════════════════════════ */
function renderProducts() {
  let items = [...products];

  // Search
  const query = document.getElementById('searchInput').value.toLowerCase();
  if (query) {
    items = items.filter(p =>
      (p.name + p.brand + p.category).toLowerCase().includes(query)
    );
  }

  // Category
  if (currentCategory !== 'all') {
    items = items.filter(p => p.category === currentCategory);
  }

  // Tag filter
  if (currentFilter === 'sale') items = items.filter(p => p.original !== null);
  if (currentFilter === 'new')  items = items.filter(p => p.tag === 'new');
  if (currentFilter === 'top')  items = items.filter(p => p.rating >= 4.7);

  // Sort
  if (currentSort === 'price-asc')  items.sort((a, b) => a.price - b.price);
  if (currentSort === 'price-desc') items.sort((a, b) => b.price - a.price);
  if (currentSort === 'rating')     items.sort((a, b) => b.rating - a.rating);

  const grid = document.getElementById('productsGrid');

  if (!items.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--muted)">
        <div style="font-size:50px;margin-bottom:14px">🔍</div>
        <div>No products found. Try a different search or filter.</div>
      </div>`;
    return;
  }

  grid.innerHTML = items.map(p => `
    <div class="product-card">

      <div class="product-img" onclick="openProductModal(${p.id})">
        <div class="product-badges">
          ${p.original      ? '<span class="badge badge-red">SALE</span>'    : ''}
          ${p.tag === 'new' ? '<span class="badge badge-purple">NEW</span>'  : ''}
          ${p.tag === 'top' ? '<span class="badge">TOP</span>'               : ''}
          ${p.stock !== undefined && p.stock <= 10 && p.stock > 0 ? '<span class="badge" style="background:var(--accent2);color:#fff">⚡ Only ' + p.stock + ' left</span>' : ''}
          ${p.stock === 0 ? '<span class="badge" style="background:#444;color:var(--muted)">Out of Stock</span>' : ''}
        </div>
        ${productImgHTML(p)}
        <div class="product-wish" onclick="event.stopPropagation(); toggleWish(this)">🤍</div>
      </div>

      <div class="product-body">
        <div class="product-brand">${p.brand}</div>
        <div class="product-name" onclick="openProductModal(${p.id})">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))}</span>
          ${p.rating} <span>(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-footer">
          <div class="product-price">
            ${formatGHS(p.price)}
            ${p.original ? `<s>${formatGHS(p.original)}</s>` : ''}
          </div>
          <button class="add-btn" onclick="${p.stock === 0 ? 'showToast(\'error\',\'This item is out of stock\')' : 'addToCart(' + p.id + ')'}" title="${p.stock === 0 ? 'Out of stock' : 'Add to cart'}" ${p.stock === 0 ? 'style="opacity:.4;cursor:not-allowed"' : ''}>+</button>
        </div>
      </div>

      <div class="quick-add" onclick="addToCart(${p.id})">⚡ Quick Add to Cart</div>
    </div>
  `).join('');
}


/* ── Category Filter ── */
function filterCat(category, clickedEl) {
  currentCategory = category;
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
  clickedEl.classList.add('active');
  renderProducts();
  smoothGo('#products');
}

/* ── Tag Filter ── */
function setFilter(filter, clickedEl) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  clickedEl.classList.add('active');
  renderProducts();
}

/* ── Sort ── */
function sortProducts(value) {
  currentSort = value;
  renderProducts();
}

/* ── Search ── */
function filterProducts() {
  renderProducts();
}


/* ═══════════════════════════════════════
   INITIALISE APP
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();   // product grid
  loadHeroImage();    // hero card image  (ui.js)
  loadDealImage();    // deal section image (ui.js)
});