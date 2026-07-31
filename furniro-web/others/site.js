/*!
 * Furniro — Shared site behaviour (others/site.js)
 * Load LAST on every page. Wires up the buttons and links that are
 * shared across the whole site: footer help links, the account button,
 * back-to-top, social icons and any remaining placeholder links.
 */
(function () {
  'use strict';

  /* Work out the site root from this script's own URL so the same file
     works from /index.html and from /blog_page/blog.html alike. */
  var self = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    return s[s.length - 1];
  })();
  var BASE = (self && self.src ? self.src : '').replace(/others\/site\.js.*$/, '');

  function toast(msg) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  /* ── Info modal ────────────────────────────────────────────────── */
  var INFO = {
    'payment options': {
      title: 'Payment Options',
      html:
        '<p>We accept all major cards, and every payment is processed over an encrypted connection.</p>' +
        '<ul><li>Visa, Mastercard, American Express</li><li>Apple Pay and Google Pay</li><li>PayPal</li>' +
        '<li>Interest-free instalments on orders over $500</li></ul>' +
        '<p>Your card is only charged once your order leaves our workshop.</p>'
    },
    'returns': {
      title: 'Returns &amp; Exchanges',
      html:
        '<p>Changed your mind? You have <strong>30 days</strong> from delivery to return anything in its original condition.</p>' +
        '<ul><li>Free collection on furniture over $150</li><li>Refunds land within 5 working days of collection</li>' +
        '<li>Made-to-order upholstery is exchange-only</li></ul>' +
        '<p>Start a return by emailing <a href="mailto:support@furniro.com">support@furniro.com</a> with your order number.</p>'
    },
    'privacy policies': {
      title: 'Privacy Policy',
      html:
        '<p>We collect only what we need to fulfil your order and improve the store.</p>' +
        '<ul><li>We never sell your personal data</li><li>Cart and wishlist data stays in your browser</li>' +
        '<li>You can request deletion of your account at any time</li></ul>' +
        '<p>Questions? Write to <a href="mailto:privacy@furniro.com">privacy@furniro.com</a>.</p>'
    },
    'account': {
      title: 'Your Account',
      html:
        '<p>Accounts are coming soon to Furniro. In the meantime your cart, wishlist and comparison list are saved safely in this browser.</p>' +
        '<ul><li>Track an order: email <a href="mailto:orders@furniro.com">orders@furniro.com</a></li>' +
        '<li>Need help choosing? Our team replies within one working day</li></ul>'
    }
  };

  var modal = null;

  function buildModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'site-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="site-modal-backdrop" data-close></div>' +
      '<div class="site-modal-panel" role="document">' +
      '<button class="site-modal-close" type="button" aria-label="Close" data-close>&times;</button>' +
      '<h3 class="site-modal-title"></h3>' +
      '<div class="site-modal-body"></div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) closeModal();
    });
    return modal;
  }

  function openModal(title, html) {
    var m = buildModal();
    m.querySelector('.site-modal-title').innerHTML = title;
    m.querySelector('.site-modal-body').innerHTML = html;
    m.classList.add('open');
    document.body.classList.add('modal-open');
    var closeBtn = m.querySelector('.site-modal-close');
    closeBtn && closeBtn.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  function closeMobileNav() {
    var navLinks = document.getElementById('navLinks');
    var hamburger = document.getElementById('hamburger');
    var backdrop = document.getElementById('mobileBackdrop');
    navLinks && navLinks.classList.remove('open');
    backdrop && backdrop.classList.remove('show');
    if (hamburger) {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeModal();
    closeMobileNav();
  });

  /* ── Footer help links + account button ────────────────────────── */
  document.querySelectorAll('a[href="#"], a[href=""]').forEach(function (link) {
    /* Links that already have their own page-level behaviour. */
    if (link.hasAttribute('data-category') || link.hasAttribute('data-link') ||
        link.hasAttribute('data-filter') || link.closest('.blog-categories')) {
      return;
    }
    var key = (link.textContent || '').trim().toLowerCase().replace(/\s*\d+$/, '');
    if (INFO[key]) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(INFO[key].title, INFO[key].html);
      });
      return;
    }
    /* A logo that points nowhere should go home. */
    if (link.classList.contains('logo')) {
      link.setAttribute('href', BASE + 'index.html');
      return;
    }
    /* Anything else left over: keep it inert but never jump to the top. */
    link.addEventListener('click', function (e) {
      if (link.getAttribute('href') === '#') {
        e.preventDefault();
        toast('Coming soon.');
      }
    });
  });

  var userBtn = document.getElementById('userBtn');
  userBtn && userBtn.addEventListener('click', function () {
    openModal(INFO.account.title, INFO.account.html);
  });

  /* ── Back to top ───────────────────────────────────────────────── */
  var top = document.createElement('button');
  top.type = 'button';
  top.className = 'back-to-top';
  top.setAttribute('aria-label', 'Back to top');
  top.innerHTML =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(top);
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', function () {
    top.classList.toggle('show', window.scrollY > 480);
  }, { passive: true });

  /* ── Keep the mobile menu honest on orientation change ─────────── */
  window.addEventListener('orientationchange', closeMobileNav);

  /* ── Lock body scroll while the mobile menu is open ────────────── */
  var navLinksEl = document.getElementById('navLinks');
  if (navLinksEl && 'MutationObserver' in window) {
    new MutationObserver(function () {
      document.body.classList.toggle('nav-open', navLinksEl.classList.contains('open'));
    }).observe(navLinksEl, { attributes: true, attributeFilter: ['class'] });
  }
})();

/* ================================================================
   Responsive navbar hardening (added last, works on every page)
   - Publishes the real navbar height as --nav-bottom so the
     off-canvas menu always starts exactly under the header.
   - Mirrors the menu state onto the hamburger, the backdrop and
     the body scroll lock, whichever page script opened it.
   - Closes the menu on link tap, Escape and resize to desktop.
   ================================================================ */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    var navbar = document.getElementById('navbar');
    var navLinks = document.getElementById('navLinks');
    var hamburger = document.getElementById('hamburger');
    if (!navLinks) return;

    /* --- Backdrop: create one if the page doesn't ship it --- */
    var backdrop = document.getElementById('mobileBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'mobileBackdrop';
      backdrop.className = 'mobile-backdrop';
      document.body.appendChild(backdrop);
    }

    /* --- Keep --nav-bottom in sync with the real header --- */
    function measure() {
      if (!navbar) return;
      var rect = navbar.getBoundingClientRect();
      var bottom = Math.max(0, Math.round(rect.bottom));
      document.documentElement.style.setProperty('--nav-bottom', bottom + 'px');
    }

    measure();
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('orientationchange', function () {
      setTimeout(measure, 200);
    });
    window.addEventListener('scroll', function () {
      if (navLinks.classList.contains('open')) measure();
    }, { passive: true });
    if (window.ResizeObserver && navbar) {
      new ResizeObserver(measure).observe(navbar);
    }

    /* --- Mirror the open state everywhere --- */
    function sync() {
      var open = navLinks.classList.contains('open');
      if (open) measure();
      backdrop.classList.toggle('show', open);
      document.body.classList.toggle('nav-open', open);
      if (hamburger) {
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      }
    }

    if (window.MutationObserver) {
      new MutationObserver(sync).observe(navLinks, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
    sync();

    function close() {
      navLinks.classList.remove('open');
      sync();
    }

    backdrop.addEventListener('click', close);
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 992) close();
    }, { passive: true });
  });
})();
