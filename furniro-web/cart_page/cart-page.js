/*!
 * Furniro — Cart Page  (cart_page/cart-page.js)
 * Renders the full-page cart table from window.Cart (localStorage).
 * Requires ../cart_popup/cart.js to be loaded first.
 */
(function () {
  'use strict';

  /* ── Navbar: mobile menu + search (self-contained) ─────────────── */
  var navbar        = document.getElementById('navbar');
  var hamburger     = document.getElementById('hamburger');
  var navLinks      = document.getElementById('navLinks');
  var backdrop      = document.getElementById('mobileBackdrop');
  var searchBtn     = document.getElementById('searchBtn');
  var searchBox     = document.getElementById('searchBox');
  var searchInput   = document.getElementById('searchInput');
  var searchClose   = document.getElementById('searchClose');
  var toastEl       = document.getElementById('toast');
  var toastTimer    = null;

  function closeMenu() {
    navLinks.classList.remove('open');
    backdrop.classList.remove('show');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    backdrop.classList.toggle('show', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  backdrop.addEventListener('click', closeMenu);
  window.addEventListener('resize', function () {
    if (window.innerWidth > 992) closeMenu();
  });

  searchBtn.addEventListener('click', function () {
    var open = searchBox.classList.toggle('open');
    searchBtn.setAttribute('aria-expanded', String(open));
    searchBtn.classList.toggle('active-state', open);
    if (open) setTimeout(function () { searchInput.focus(); }, 150);
  });
  searchClose.addEventListener('click', function () {
    searchBox.classList.remove('open');
    searchBtn.setAttribute('aria-expanded', 'false');
    searchBtn.classList.remove('active-state');
    searchInput.value = '';
  });

  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ── Cart table ────────────────────────────────────────────────── */
  var bodyEl     = document.getElementById('cartTableBody');
  var emptyEl    = document.getElementById('cartPageEmpty');
  var subtotalEl = document.getElementById('cartPageSubtotal');
  var totalEl    = document.getElementById('cartPageTotal');
  var checkoutEl = document.getElementById('checkoutBtn');

  function rupiah(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function rowHtml(item) {
    var id = esc(item.id);
    return '' +
      '<div class="cart-row" data-id="' + id + '">' +
        '<div class="cart-row-product">' +
          '<img src="' + esc(item.img) + '" alt="' + esc(item.name) + '" loading="lazy">' +
          '<span class="cart-row-name">' + esc(item.name) + '</span>' +
        '</div>' +
        '<span class="cart-row-price">' + rupiah(item.price) + '</span>' +
        '<div class="qty-control">' +
          '<button type="button" data-step="-1" aria-label="Decrease quantity">&minus;</button>' +
          '<input type="number" min="1" value="' + item.qty + '" aria-label="Quantity">' +
          '<button type="button" data-step="1" aria-label="Increase quantity">&plus;</button>' +
        '</div>' +
        '<span class="cart-row-subtotal">' + rupiah(item.price * item.qty) + '</span>' +
        '<button class="cart-row-remove" type="button" aria-label="Remove ' + esc(item.name) + '">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
               'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M3 6h18"/><path d="M8 6V4h8v2"/>' +
            '<path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"/>' +
            '<path d="M10 11v6"/><path d="M14 11v6"/>' +
          '</svg>' +
        '</button>' +
      '</div>';
  }

  function render() {
    var items = window.Cart ? window.Cart.getItems() : [];
    var total = window.Cart ? window.Cart.getTotal() : 0;

    bodyEl.innerHTML = items.map(rowHtml).join('');
    emptyEl.hidden = items.length > 0;

    subtotalEl.textContent = rupiah(total);
    totalEl.textContent = rupiah(total);
  }

  bodyEl.addEventListener('click', function (e) {
    var row = e.target.closest('.cart-row');
    if (!row) return;
    var id = row.getAttribute('data-id');

    if (e.target.closest('.cart-row-remove')) {
      window.Cart.remove(id);
      showToast('Removed from cart');
      render();
      return;
    }

    var stepBtn = e.target.closest('[data-step]');
    if (stepBtn) {
      var input = row.querySelector('.qty-control input');
      var next = Math.max(1, (Number(input.value) || 1) + Number(stepBtn.getAttribute('data-step')));
      window.Cart.setQty(id, next);
      render();
    }
  });

  bodyEl.addEventListener('change', function (e) {
    if (!e.target.matches('.qty-control input')) return;
    var row = e.target.closest('.cart-row');
    window.Cart.setQty(row.getAttribute('data-id'), Math.max(1, Number(e.target.value) || 1));
    render();
  });

  /* "Check Out" is a link to checkout_page/checkout.html — block it when empty. */
  checkoutEl.addEventListener('click', function (e) {
    if (!window.Cart || !window.Cart.getCount()) {
      e.preventDefault();
      showToast('Your cart is empty');
    }
  });

  /* Newsletter (footer) */
  var email = document.getElementById('newsletterEmail');
  var subscribe = document.getElementById('newsletterSubscribeBtn');
  if (subscribe) {
    subscribe.addEventListener('click', function () {
      var v = (email.value || '').trim();
      showToast(/^\S+@\S+\.\S+$/.test(v) ? 'Subscribed!' : 'Enter a valid email');
      if (/^\S+@\S+\.\S+$/.test(v)) email.value = '';
    });
  }

  /* The cart sidebar injects itself on DOMContentLoaded; render after it. */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  window.addEventListener('storage', render);
})();
