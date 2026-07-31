/*!
 * Furniro — Shared Cart  (cart.js)
 * ─────────────────────────────────
 * Place this file at the site ROOT (next to styles.css / app.js).
 * Each page loads it BEFORE its own script:
 *   index.html    → <script src="./cart.js"></script>
 *   shop/shop.html → <script src="../cart.js"></script>
 *   product/product.html → <script src="../cart.js"></script>
 *
 * Public API: window.Cart.add({ id, name, price, img, qty? })
 *             window.Cart.remove(id)
 *             window.Cart.open()  /  .close()  /  .toggle()
 *             window.Cart.getItems()  /  .getCount()  /  .getTotal()
 */
(function () {
  'use strict';

  /* Resolve the site root from this script's own URL so links work
     from any folder depth (index, /shop, /product, /cart_page). */
  var BASE = (function () {
    var cur = document.currentScript && document.currentScript.src;
    if (!cur) return './';
    return cur.replace(/cart_popup\/cart\.js.*$/, '');
  })();

  var STORAGE_KEY = 'furniro_cart';

  /* ──────────────────────────────────────────────────────────────
     Data helpers
  ────────────────────────────────────────────────────────────── */

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    refreshUI();
  }

  function getCount() {
    return getItems().reduce(function (s, i) { return s + i.qty; }, 0);
  }

  function getTotal() {
    return getItems().reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  }

  function formatRupiah(n) {
    return 'Rp ' + Number(n).toLocaleString('id-ID');
  }

  /* ──────────────────────────────────────────────────────────────
     Cart operations (public)
  ────────────────────────────────────────────────────────────── */

  function addItem(item) {
    /* item: { id, name, price, img, qty? } */
    var items = getItems();
    var found = null;
    for (var j = 0; j < items.length; j++) {
      if (items[j].id === item.id) { found = items[j]; break; }
    }
    if (found) {
      found.qty += (item.qty || 1);
    } else {
      items.push({
        id:    item.id,
        name:  item.name,
        price: item.price,
        img:   item.img,
        qty:   item.qty || 1
      });
    }
    saveItems(items);
    openCart();
  }

  function setQty(id, qty) {
    var items = getItems();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        items[i].qty = Math.max(1, Number(qty) || 1);
        break;
      }
    }
    saveItems(items);
  }

  function clearCart() {
    saveItems([]);
  }

  function removeItem(id) {
    saveItems(getItems().filter(function (i) { return i.id !== id; }));
  }

  /* ──────────────────────────────────────────────────────────────
     Sidebar DOM refs (assigned after inject)
  ────────────────────────────────────────────────────────────── */
  var sidebarEl, overlayEl, itemsEl, totalEl;

  /* ──────────────────────────────────────────────────────────────
     Open / close / toggle
  ────────────────────────────────────────────────────────────── */

  function openCart() {
    if (!sidebarEl) return;
    sidebarEl.classList.add('open');
    overlayEl.classList.add('show');
    document.body.classList.add('cart-sidebar-open');
  }

  function closeCart() {
    if (!sidebarEl) return;
    sidebarEl.classList.remove('open');
    overlayEl.classList.remove('show');
    document.body.classList.remove('cart-sidebar-open');
  }

  function toggleCart() {
    if (sidebarEl && sidebarEl.classList.contains('open')) {
      closeCart();
    } else {
      openCart();
    }
  }

  /* ──────────────────────────────────────────────────────────────
     Render
  ────────────────────────────────────────────────────────────── */

  function renderItems() {
    if (!itemsEl) return;
    var items = getItems();

    if (items.length === 0) {
      itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty</p>';
    } else {
      itemsEl.innerHTML = items.map(function (item) {
        return (
          '<div class="cart-item" data-id="' + escapeHtml(item.id) + '">' +
            '<div class="cart-item-img">' +
              '<img src="' + escapeHtml(item.img) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
            '</div>' +
            '<div class="cart-item-info">' +
              '<span class="cart-item-name">' + escapeHtml(item.name) + '</span>' +
              '<span class="cart-item-qty">' +
                item.qty + ' &times; <span class="cart-item-price">' + formatRupiah(item.price) + '</span>' +
              '</span>' +
            '</div>' +
            '<button class="cart-item-remove" data-id="' + escapeHtml(item.id) + '" ' +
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

      /* Attach remove listeners */
      var removeBtns = itemsEl.querySelectorAll('.cart-item-remove');
      for (var k = 0; k < removeBtns.length; k++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            removeItem(btn.getAttribute('data-id'));
          });
        })(removeBtns[k]);
      }
    }
  }

  function refreshUI() {
    var count = getCount();
    var total = getTotal();

    /* Badge */
    var badgeEl = document.getElementById('cartBadge');
    if (badgeEl) {
      badgeEl.textContent = count;
      badgeEl.classList.toggle('show', count > 0);
    }

    /* Cart button active state */
    var cartBtnEl = document.getElementById('cartBtn');
    if (cartBtnEl) {
      cartBtnEl.classList.toggle('active-state', count > 0);
    }

    renderItems();

    /* Total */
    if (totalEl) {
      totalEl.textContent = formatRupiah(total);
    }
  }

  /* ──────────────────────────────────────────────────────────────
     Inject sidebar HTML into <body>
  ────────────────────────────────────────────────────────────── */

  function injectSidebar() {
    var html = (
      '<div class="cart-overlay" id="cartOverlay"></div>' +
      '<aside class="cart-sidebar" id="cartSidebar" aria-label="Shopping cart" role="complementary">' +
        '<div class="cart-header">' +
          '<h2>Shopping Cart</h2>' +
          '<button class="cart-close" id="cartClose" type="button" aria-label="Close cart">' +
            '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
                 'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
              '<line x1="18" y1="6" x2="6" y2="18"/>' +
              '<line x1="6" y1="6" x2="18" y2="18"/>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<div class="cart-header-divider"></div>' +
        '<div class="cart-items" id="cartItems"></div>' +
        '<div class="cart-footer">' +
          '<div class="cart-subtotal">' +
            '<span>Subtotal</span>' +
            '<span class="cart-total-price" id="cartTotal">Rp 0</span>' +
          '</div>' +
          '<div class="cart-action-btns">' +
            '<a href="' + BASE + 'cart_page/cart.html" class="cart-action-btn">Cart</a>' +
            '<a href="' + BASE + 'checkout_page/checkout.html" class="cart-action-btn">Checkout</a>' +
            '<a href="' + BASE + 'comparison_page/comparison.html" class="cart-action-btn">Comparison</a>' +
          '</div>' +
        '</div>' +
      '</aside>'
    );

    document.body.insertAdjacentHTML('beforeend', html);

    sidebarEl = document.getElementById('cartSidebar');
    overlayEl = document.getElementById('cartOverlay');
    itemsEl   = document.getElementById('cartItems');
    totalEl   = document.getElementById('cartTotal');

    /* Close triggers */
    document.getElementById('cartClose').addEventListener('click', closeCart);
    overlayEl.addEventListener('click', closeCart);

    /* Escape key */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebarEl.classList.contains('open')) {
        closeCart();
      }
    });

    /* Wire up the cart icon button */
    var cartBtnEl = document.getElementById('cartBtn');
    if (cartBtnEl) {
      cartBtnEl.addEventListener('click', toggleCart);
    }

    refreshUI();
  }

  /* ──────────────────────────────────────────────────────────────
     Safety helper
  ────────────────────────────────────────────────────────────── */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ──────────────────────────────────────────────────────────────
     Bootstrap
  ────────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectSidebar);
  } else {
    injectSidebar();
  }

  /* ──────────────────────────────────────────────────────────────
     Public API
  ────────────────────────────────────────────────────────────── */
  window.Cart = {
    add:      addItem,
    remove:   removeItem,
    setQty:   setQty,
    clear:    clearCart,
    refresh:  refreshUI,
    open:     openCart,
    close:    closeCart,
    toggle:   toggleCart,
    getItems: getItems,
    getCount: getCount,
    getTotal: getTotal
  };

})();
