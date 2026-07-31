/*!
 * Furniro — Wishlist Sidebar  (wishlist.js)
 * ─────────────────────────────────────────
 * Standalone module in its own /wishlist_popup/ folder.
 *
 *   index.html          → <script src="./wishlist_popup/wishlist.js"></script>
 *   shop/shop.html      → <script src="../wishlist_popup/wishlist.js"></script>
 *
 * Requires cart.js to be loaded FIRST (uses window.Cart for the
 * per-item "Add to Cart" button inside the wishlist panel).
 *
 * Public API:
 *   window.Wishlist.toggleItem({ id, name, price, img }) → bool (true = added)
 *   window.Wishlist.add({ id, name, price, img })
 *   window.Wishlist.remove(id)
 *   window.Wishlist.has(id) → bool
 *   window.Wishlist.open() / .close() / .toggle()
 *   window.Wishlist.syncButtons()
 *   window.Wishlist.getItems() / .getCount()
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'furniro_wishlist';

  /* ── Data helpers ─────────────────────────────────────────────── */
  function getItems() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    refreshUI();
  }
  function getCount() { return getItems().length; }
  function hasItem(id) {
    var items = getItems();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return true;
    }
    return false;
  }
  function formatRupiah(n) {
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  }

  /* ── Wishlist operations ──────────────────────────────────────── */
  function addItem(item) {
    if (hasItem(item.id)) { openWishlist(); return; }
    var items = getItems();
    items.push({ id: item.id, name: item.name, price: item.price, img: item.img });
    saveItems(items);
    openWishlist();
  }
  function removeItem(id) {
    saveItems(getItems().filter(function (i) { return i.id !== id; }));
  }
  function toggleItem(item) {
    if (hasItem(item.id)) {
      removeItem(item.id);
      syncButtons();
      return false;
    } else {
      addItem(item);
      syncButtons();
      return true;
    }
  }

  /* ── Sync product-card like buttons on the page ─────────────── */
  function syncButtons() {
    document.querySelectorAll('[data-action="like"]').forEach(function (btn) {
      var id = btn.getAttribute('data-id');
      if (!id) {
        var card = btn.closest('.product-card');
        if (!card) return;
        var nameEl = card.querySelector('h3');
        if (!nameEl) return;
        id = nameEl.textContent.trim().toLowerCase().replace(/\s+/g, '-');
      }
      btn.classList.toggle('active-state', hasItem(id));
    });
  }

  /* ── Sidebar DOM refs ─────────────────────────────────────────── */
  var sidebarEl, overlayEl, itemsEl;

  /* ── Open / close / toggle ───────────────────────────────────── */
  function openWishlist() {
    if (!sidebarEl) return;
    sidebarEl.classList.add('open');
    overlayEl.classList.add('show');
    document.body.classList.add('wishlist-sidebar-open');
  }
  function closeWishlist() {
    if (!sidebarEl) return;
    sidebarEl.classList.remove('open');
    overlayEl.classList.remove('show');
    document.body.classList.remove('wishlist-sidebar-open');
  }
  function togglePanel() {
    if (sidebarEl && sidebarEl.classList.contains('open')) closeWishlist();
    else openWishlist();
  }

  /* ── Render items ─────────────────────────────────────────────── */
  function renderItems() {
    if (!itemsEl) return;
    var items = getItems();

    if (items.length === 0) {
      itemsEl.innerHTML = '<p class="wishlist-empty">Your wishlist is empty</p>';
      return;
    }

    itemsEl.innerHTML = items.map(function (item) {
      return (
        '<div class="wishlist-item" data-id="' + escapeHtml(item.id) + '">' +
          '<div class="wishlist-item-img">' +
            '<img src="' + escapeHtml(item.img) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
          '</div>' +
          '<div class="wishlist-item-info">' +
            '<span class="wishlist-item-name">' + escapeHtml(item.name) + '</span>' +
            '<span class="wishlist-item-price">' + formatRupiah(item.price) + '</span>' +
            '<button class="wishlist-item-add" type="button" data-add="' + escapeHtml(item.id) + '" aria-label="Add ' + escapeHtml(item.name) + ' to cart">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>' +
                '<path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>' +
              '</svg>' +
              '<span>Add to Cart</span>' +
            '</button>' +
          '</div>' +
          '<button class="wishlist-item-remove" data-remove="' + escapeHtml(item.id) + '" ' +
                  'aria-label="Remove ' + escapeHtml(item.name) + '" type="button">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                 'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
              '<line x1="18" y1="6" x2="6" y2="18"/>' +
              '<line x1="6" y1="6" x2="18" y2="18"/>' +
            '</svg>' +
          '</button>' +
        '</div>'
      );
    }).join('');

    /* Remove buttons */
    itemsEl.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeItem(btn.getAttribute('data-remove'));
        syncButtons();
      });
    });

    /* Add-to-Cart buttons */
    itemsEl.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-add');
        var item = getItems().filter(function (i) { return i.id === id; })[0];
        if (!item) return;
        if (window.Cart && typeof window.Cart.add === 'function') {
          window.Cart.add({ id: item.id, name: item.name, price: item.price, img: item.img });
        }
        btn.classList.add('added');
        btn.querySelector('span').textContent = 'Added';
        setTimeout(function () {
          btn.classList.remove('added');
          btn.querySelector('span').textContent = 'Add to Cart';
        }, 1400);
      });
    });
  }

  function refreshUI() {
    var count = getCount();
    var badgeEl = document.getElementById('wishlistBadge');
    if (badgeEl) {
      badgeEl.textContent = count;
      badgeEl.classList.toggle('show', count > 0);
    }
    var wishlistBtnEl = document.getElementById('wishlistBtn');
    if (wishlistBtnEl) wishlistBtnEl.classList.toggle('active-state', count > 0);
    renderItems();
  }

  /* ── Inject sidebar HTML ──────────────────────────────────────── */
  function injectSidebar() {
    var html = (
      '<div class="wishlist-overlay" id="wishlistOverlay"></div>' +
      '<aside class="wishlist-sidebar" id="wishlistSidebar" aria-label="Wishlist" role="complementary">' +
        '<div class="wishlist-header">' +
          '<h2>Wishlist</h2>' +
          '<button class="wishlist-close" id="wishlistClose" type="button" aria-label="Close wishlist">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
              '<line x1="18" y1="6" x2="6" y2="18"/>' +
              '<line x1="6" y1="6" x2="18" y2="18"/>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<div class="wishlist-header-divider"></div>' +
        '<div class="wishlist-items" id="wishlistItems"></div>' +
        '<div class="wishlist-footer">' +
          '<div class="wishlist-action-btns">' +
            '<button type="button" class="wishlist-action-btn wishlist-action-btn--primary" id="wishlistAddAllBtn">Add All to Cart</button>' +
            '<button type="button" class="wishlist-action-btn wishlist-action-btn--clear" id="wishlistClearBtn">Clear All</button>' +
          '</div>' +
        '</div>' +
      '</aside>'
    );

    document.body.insertAdjacentHTML('beforeend', html);

    sidebarEl = document.getElementById('wishlistSidebar');
    overlayEl = document.getElementById('wishlistOverlay');
    itemsEl   = document.getElementById('wishlistItems');

    document.getElementById('wishlistClose').addEventListener('click', closeWishlist);
    overlayEl.addEventListener('click', closeWishlist);

    document.getElementById('wishlistClearBtn').addEventListener('click', function () {
      saveItems([]);
      syncButtons();
    });

    document.getElementById('wishlistAddAllBtn').addEventListener('click', function () {
      var items = getItems();
      if (!items.length || !window.Cart) return;
      items.forEach(function (item) {
        window.Cart.add({ id: item.id, name: item.name, price: item.price, img: item.img });
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebarEl.classList.contains('open')) closeWishlist();
    });

    var wishlistBtnEl = document.getElementById('wishlistBtn');
    if (wishlistBtnEl) wishlistBtnEl.addEventListener('click', togglePanel);

    refreshUI();
    syncButtons();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectSidebar);
  } else {
    injectSidebar();
  }

  window.Wishlist = {
    add:         addItem,
    remove:      removeItem,
    toggleItem:  toggleItem,
    has:         hasItem,
    open:        openWishlist,
    close:       closeWishlist,
    toggle:      togglePanel,
    syncButtons: syncButtons,
    getItems:    getItems,
    getCount:    getCount
  };
})();
