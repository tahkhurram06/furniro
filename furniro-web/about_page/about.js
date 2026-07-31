/* ================================================================
   Furniro — About Page  (about_page/about.js)
   Scroll reveal + animated stat counters.
   Nav / search / cart / wishlist behaviour comes from the shared
   scripts already loaded on the page.
   ================================================================ */
(function () {
  'use strict';

  /* ---------- Mobile nav + search (shared markup, local wiring) ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const backdrop = document.getElementById('mobileBackdrop');

  function closeMenu() {
    navLinks?.classList.remove('open');
    backdrop?.classList.remove('show');
    hamburger?.classList.remove('active');
    hamburger?.setAttribute('aria-expanded', 'false');
  }

  hamburger?.addEventListener('click', () => {
    const open = navLinks?.classList.toggle('open');
    backdrop?.classList.toggle('show', open);
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', String(Boolean(open)));
  });

  backdrop?.addEventListener('click', closeMenu);
  navLinks?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  const searchBtn = document.getElementById('searchBtn');
  const searchBox = document.getElementById('searchBox');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');

  searchBtn?.addEventListener('click', () => {
    const open = searchBox?.classList.toggle('open');
    searchBtn.setAttribute('aria-expanded', String(Boolean(open)));
    if (open) searchInput?.focus();
  });

  searchClose?.addEventListener('click', () => {
    searchBox?.classList.remove('open');
    searchBtn?.setAttribute('aria-expanded', 'false');
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = '../shop/shop.html?q=' + encodeURIComponent(searchInput.value.trim());
    }
  });

  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll(
    '.about-story-text, .about-story-media, .about-value, .about-step, .about-member, .about-cta-inner, .about-head'
  );

  revealTargets.forEach((el) => el.classList.add('about-reveal'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.about-stat strong[data-count]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateCount(el) {
    const target = Number(el.dataset.count || 0);
    if (!target || reduceMotion) return;
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    }
    el.textContent = '0';
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- Newsletter ---------- */
  const newsletterBtn = document.getElementById('newsletterSubscribeBtn');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const toast = document.getElementById('toast');

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  newsletterBtn?.addEventListener('click', () => {
    const value = (newsletterEmail?.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      showToast('Please enter a valid email address');
      return;
    }
    newsletterEmail.value = '';
    showToast('Subscribed — welcome to Furniro');
  });
})();
