/*!
 * Furniro — Blog  (blog_page/blog.js)
 * Nav / search / mobile-menu wiring + sidebar search filtering
 * + scroll reveal. Cart & wishlist panels come from the shared
 * scripts loaded before this file.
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

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  window.showToast = window.showToast || showToast;

  function closeMenu() {
    navLinks && navLinks.classList.remove('open');
    backdrop && backdrop.classList.remove('show');
    if (hamburger) {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  }

  hamburger && hamburger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    backdrop && backdrop.classList.toggle('show', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  backdrop && backdrop.addEventListener('click', closeMenu);
  window.addEventListener('resize', function () {
    if (window.innerWidth > 992) closeMenu();
  });

  searchBtn && searchBtn.addEventListener('click', function () {
    var open = searchBox.classList.toggle('open');
    searchBtn.setAttribute('aria-expanded', String(open));
    searchBtn.classList.toggle('active-state', open);
    if (open) setTimeout(function () { searchInput && searchInput.focus(); }, 150);
  });
  searchClose && searchClose.addEventListener('click', function () {
    searchBox.classList.remove('open');
    searchBtn.setAttribute('aria-expanded', 'false');
    searchBtn.classList.remove('active-state');
    searchInput.value = '';
  });
  searchInput && searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = '../shop/shop.html?q=' + encodeURIComponent(searchInput.value.trim());
    }
  });

  window.addEventListener('scroll', function () {
    navbar && navbar.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  /* ── Newsletter ────────────────────────────────────────────────── */
  var newsletterBtn = document.getElementById('newsletterSubscribeBtn');
  var newsletterInput = document.getElementById('newsletterEmail');
  newsletterBtn && newsletterBtn.addEventListener('click', function () {
    var value = (newsletterInput && newsletterInput.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      showToast('Please enter a valid email address.');
      return;
    }
    newsletterInput.value = '';
    showToast('Thanks for subscribing!');
  });

  /* ── Sidebar search: filter the posts on this page ─────────────── */
  var blogSearch = document.getElementById('blogSearchInput');
  var blogSearchBtn = document.getElementById('blogSearchBtn');
  var posts = Array.prototype.slice.call(document.querySelectorAll('.blog-post'));
  var noResults = document.getElementById('blogNoResults');

  function filterPosts() {
    var q = (blogSearch && blogSearch.value || '').trim().toLowerCase();
    var shown = 0;

    posts.forEach(function (post) {
      var text = (post.textContent || '').toLowerCase();
      var tags = (post.getAttribute('data-tags') || '').toLowerCase();
      var match = !q || text.indexOf(q) !== -1 || tags.indexOf(q) !== -1;
      post.hidden = !match;
      if (match) shown++;
    });

    if (noResults) noResults.hidden = shown !== 0;
  }

  /* Pre-fill from ?tag= (arriving from an article page or a category link) */
  var tagParam = new URLSearchParams(window.location.search).get('tag');
  if (tagParam && blogSearch) {
    blogSearch.value = tagParam;
    filterPosts();
  }

  blogSearch && blogSearch.addEventListener('input', filterPosts);
  blogSearchBtn && blogSearchBtn.addEventListener('click', filterPosts);
  blogSearch && blogSearch.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      filterPosts();
    }
  });

  /* Category links filter too */
  document.querySelectorAll('[data-category]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      if (blogSearch) blogSearch.value = link.getAttribute('data-category');
      filterPosts();
      var top = document.querySelector('.blog-page');
      top && top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── Scroll reveal ─────────────────────────────────────────────── */
  var targets = document.querySelectorAll('.blog-post, .blog-widget, .blog-search');
  targets.forEach(function (el) { el.classList.add('blog-reveal'); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('visible'); });
  }
})();
