/*!
 * Furniro — Article page (blog_page/article.js)
 * Renders a single post from posts-data.js using ?id=
 */
(function () {
  'use strict';

  /* ── Shared navbar behaviour ───────────────────────────────────── */
  var navbar = document.getElementById('navbar');
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  var backdrop = document.getElementById('mobileBackdrop');
  var searchBtn = document.getElementById('searchBtn');
  var searchBox = document.getElementById('searchBox');
  var searchInput = document.getElementById('searchInput');
  var searchClose = document.getElementById('searchClose');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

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

  /* ── Render the article ────────────────────────────────────────── */
  var posts = window.BLOG_POSTS || [];
  var params = new URLSearchParams(window.location.search);
  var id = parseInt(params.get('id'), 10);
  var index = posts.findIndex(function (p) { return p.id === id; });
  if (index === -1) index = 0;
  var post = posts[index];
  if (!post) return;

  function set(elId, text) {
    var el = document.getElementById(elId);
    if (el) el.textContent = text;
  }

  document.title = post.title + ' — Furniro';
  set('articleBannerTitle', 'Blog');
  set('articleCrumb', post.title);
  set('articleTitle', post.title);
  set('articleAuthor', post.author);
  set('articleDate', post.date);
  set('articleCategory', post.category);
  set('articleRead', post.read);

  var img = document.getElementById('articleImage');
  if (img) {
    img.src = post.image;
    img.alt = post.title;
  }

  var body = document.getElementById('articleBody');
  if (body) {
    body.innerHTML = '';
    post.body.forEach(function (para, i) {
      var p = document.createElement('p');
      p.textContent = para;
      if (i === 0) p.className = 'article-lead';
      body.appendChild(p);
    });
  }

  var tagWrap = document.getElementById('articleTags');
  if (tagWrap) {
    post.tags.forEach(function (tag) {
      var a = document.createElement('a');
      a.className = 'article-tag';
      a.href = './blog.html?tag=' + encodeURIComponent(tag);
      a.textContent = tag;
      tagWrap.appendChild(a);
    });
  }

  var prev = posts[index - 1];
  var next = posts[index + 1];
  var prevEl = document.getElementById('articlePrev');
  var nextEl = document.getElementById('articleNext');
  if (prevEl) {
    if (prev) {
      prevEl.href = './article.html?id=' + prev.id;
      prevEl.textContent = '← ' + prev.title;
    } else {
      prevEl.style.visibility = 'hidden';
    }
  }
  if (nextEl) {
    if (next) {
      nextEl.href = './article.html?id=' + next.id;
      nextEl.textContent = next.title + ' →';
    } else {
      nextEl.style.visibility = 'hidden';
    }
  }

  /* Sidebar: categories + recent */
  var catWrap = document.getElementById('articleCategories');
  if (catWrap) {
    var counts = {};
    posts.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    Object.keys(counts).sort().forEach(function (cat) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = './blog.html?tag=' + encodeURIComponent(cat.toLowerCase());
      a.innerHTML = cat + '<span>' + counts[cat] + '</span>';
      li.appendChild(a);
      catWrap.appendChild(li);
    });
  }

  var recentWrap = document.getElementById('articleRecent');
  if (recentWrap) {
    posts.slice().reverse().slice(0, 5).forEach(function (p) {
      var li = document.createElement('li');
      li.innerHTML =
        '<a href="./article.html?id=' + p.id + '">' +
        '<img src="' + p.image + '" alt="' + p.title + '" loading="lazy">' +
        '<div><h4>' + p.title + '</h4><time>' + p.date + '</time></div></a>';
      recentWrap.appendChild(li);
    });
  }

  /* Sidebar search → blog list */
  var blogSearch = document.getElementById('blogSearchInput');
  var blogSearchBtn = document.getElementById('blogSearchBtn');
  function goSearch() {
    var q = (blogSearch && blogSearch.value || '').trim();
    window.location.href = './blog.html' + (q ? '?tag=' + encodeURIComponent(q) : '');
  }
  blogSearchBtn && blogSearchBtn.addEventListener('click', goSearch);
  blogSearch && blogSearch.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); goSearch(); }
  });

  /* Share */
  var shareBtn = document.getElementById('articleShareBtn');
  shareBtn && shareBtn.addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: post.title, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('Link copied to clipboard');
      }).catch(function () { showToast('Could not copy the link'); });
    } else {
      showToast('Copy this link: ' + url);
    }
  });
})();
