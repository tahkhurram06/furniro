/*!
 * Furniro — Checkout Page  (checkout_page/checkout.js)
 * Renders the order summary from window.Cart and validates billing details.
 * Requires ../cart_popup/cart.js to be loaded first.
 */
(function () {
  'use strict';

  /* ── Navbar: mobile menu + search + toast ──────────────────────── */
  var navbar      = document.getElementById('navbar');
  var hamburger   = document.getElementById('hamburger');
  var navLinks    = document.getElementById('navLinks');
  var backdrop    = document.getElementById('mobileBackdrop');
  var searchBtn   = document.getElementById('searchBtn');
  var searchBox   = document.getElementById('searchBox');
  var searchInput = document.getElementById('searchInput');
  var searchClose = document.getElementById('searchClose');
  var toastEl     = document.getElementById('toast');
  var toastTimer  = null;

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
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ── Order summary ─────────────────────────────────────────────── */
  var itemsEl    = document.getElementById('summaryItems');
  var emptyEl    = document.getElementById('summaryEmpty');
  var subtotalEl = document.getElementById('summarySubtotal');
  var totalEl    = document.getElementById('summaryTotal');
  var formEl     = document.getElementById('checkoutForm');

  function rupiah(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function render() {
    var items = window.Cart ? window.Cart.getItems() : [];
    var total = window.Cart ? window.Cart.getTotal() : 0;

    itemsEl.innerHTML = items.map(function (item) {
      return '' +
        '<div class="summary-item">' +
          '<span class="si-name">' + esc(item.name) +
            ' <span class="si-qty">x ' + Number(item.qty) + '</span></span>' +
          '<span class="si-price">' + rupiah(item.price * item.qty) + '</span>' +
        '</div>';
    }).join('');

    emptyEl.hidden = items.length > 0;
    subtotalEl.textContent = rupiah(total);
    totalEl.textContent = rupiah(total);
  }

  /* ── Validation ────────────────────────────────────────────────── */
  var RULES = {
    firstName: { label: 'First name', min: 1, max: 60 },
    lastName:  { label: 'Last name',  min: 1, max: 60 },
    street:    { label: 'Street address', min: 3, max: 120 },
    city:      { label: 'Town / City', min: 2, max: 80 },
    zip:       { label: 'ZIP code', min: 3, max: 12, re: /^[0-9A-Za-z\s-]+$/ },
    phone:     { label: 'Phone', min: 7, max: 20, re: /^[0-9+()\s-]+$/ },
    email:     { label: 'Email address', min: 5, max: 255, re: /^\S+@\S+\.\S+$/ }
  };

  function setError(id, msg) {
    var input = document.getElementById(id);
    var slot = document.querySelector('.field-error[data-for="' + id + '"]');
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (slot) {
      slot.textContent = msg || '';
      slot.classList.toggle('show', Boolean(msg));
    }
  }

  function validate() {
    var firstBad = null;

    Object.keys(RULES).forEach(function (id) {
      var rule = RULES[id];
      var value = (document.getElementById(id).value || '').trim();
      var msg = '';

      if (value.length < rule.min) msg = rule.label + ' is required';
      else if (value.length > rule.max) msg = rule.label + ' is too long';
      else if (rule.re && !rule.re.test(value)) msg = 'Enter a valid ' + rule.label.toLowerCase();

      setError(id, msg);
      if (msg && !firstBad) firstBad = id;
    });

    return firstBad;
  }

  Object.keys(RULES).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () { setError(id, ''); });
  });

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!window.Cart || !window.Cart.getCount()) {
      showToast('Your cart is empty');
      return;
    }

    var bad = validate();
    if (bad) {
      var el = document.getElementById(bad);
      el.focus();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Please fix the highlighted fields');
      return;
    }

    var method = document.querySelector('input[name="payment"]:checked').value;
    window.Cart.clear();
    render();
    formEl.reset();
    showToast(method === 'cod'
      ? 'Order placed! Pay on delivery 🎉'
      : 'Order placed! Check your email for payment details 🎉');
  });

  /* Newsletter (footer) */
  var email = document.getElementById('newsletterEmail');
  var subscribe = document.getElementById('newsletterSubscribeBtn');
  if (subscribe) {
    subscribe.addEventListener('click', function () {
      var v = (email.value || '').trim();
      var ok = /^\S+@\S+\.\S+$/.test(v);
      showToast(ok ? 'Subscribed!' : 'Enter a valid email');
      if (ok) email.value = '';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  window.addEventListener('storage', render);
})();
