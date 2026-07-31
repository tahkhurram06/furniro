// ============ Element references ============
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const mobileBackdrop = document.getElementById('mobileBackdrop');
const navLinkItems = navLinks.querySelectorAll('a[data-link]');

const searchBtn = document.getElementById('searchBtn');
const searchBox = document.getElementById('searchBox');
const searchInput = document.getElementById('searchInput');
const searchClose = document.getElementById('searchClose');

// wishlistBtn click → handled by like.js (opens wishlist panel)
// cartBtn click     → handled by cart.js (opens cart panel)

const toast = document.getElementById('toast');

let toastTimer = null;

// ============ Mobile nav toggle ============
function openMobileMenu() {
  navLinks.classList.add('open');
  mobileBackdrop.classList.add('show');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  hamburger.setAttribute('aria-label', 'Close menu');
}

function closeMobileMenu() {
  navLinks.classList.remove('open');
  mobileBackdrop.classList.remove('show');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-label', 'Open menu');
}

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.contains('open');
  isOpen ? closeMobileMenu() : openMobileMenu();
});

mobileBackdrop.addEventListener('click', closeMobileMenu);

navLinkItems.forEach((link) => {
  link.addEventListener('click', () => {
    closeMobileMenu();
  });
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 992) closeMobileMenu();
});

// ============ Search toggle ============
function openSearch() {
  searchBox.classList.add('open');
  searchBtn.setAttribute('aria-expanded', 'true');
  searchBtn.classList.add('active-state');
  setTimeout(() => searchInput.focus(), 150);
}

function closeSearch() {
  searchBox.classList.remove('open');
  searchBtn.setAttribute('aria-expanded', 'false');
  searchBtn.classList.remove('active-state');
  searchInput.value = '';
}

searchBtn.addEventListener('click', () => {
  const isOpen = searchBox.classList.contains('open');
  isOpen ? closeSearch() : openSearch();
});

searchClose.addEventListener('click', closeSearch);

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && searchInput.value.trim() !== '') {
    showToast(`Searching for "${searchInput.value.trim()}"…`);
    closeSearch();
  }
});

function updateBadge(badgeEl, count) {
  badgeEl.textContent = count;
  if (count > 0) {
    badgeEl.classList.add('show');
  } else {
    badgeEl.classList.remove('show');
  }
}

// ============ Toast ============
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

// ============ Sticky navbar shadow ============
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 4);
});

// ============ Escape key closes overlays ============
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
    closeSearch();
    closeFilterPanel();
  }
});

// ============ Toolbar: filter panel ============
const filterToggle = document.getElementById('filterToggle');
const filterPanel = document.getElementById('filterPanel');
const filterApply = document.getElementById('filterApply');

function openFilterPanel() {
  filterPanel.hidden = false;
  filterToggle.setAttribute('aria-expanded', 'true');
}

function closeFilterPanel() {
  filterPanel.hidden = true;
  filterToggle.setAttribute('aria-expanded', 'false');
}

filterToggle.addEventListener('click', () => {
  filterPanel.hidden ? openFilterPanel() : closeFilterPanel();
});

filterApply.addEventListener('click', () => {
  state.categories = [...filterPanel.querySelectorAll('input[type="checkbox"]:checked')].map((el) => el.value);
  state.priceRange = filterPanel.querySelector('input[name="price"]:checked').value;
  state.page = 1;

  const summary = state.categories.length ? state.categories.join(', ') : 'all categories';
  showToast(`Filters applied — ${summary}`);
  closeFilterPanel();
  renderProducts();
});

// ============ Toolbar: grid / list view ============
const gridViewBtn = document.getElementById('gridViewBtn');
const listViewBtn = document.getElementById('listViewBtn');
const productsGrid = document.getElementById('productsGrid');

function setView(view) {
  const isGrid = view === 'grid';
  gridViewBtn.classList.toggle('active', isGrid);
  listViewBtn.classList.toggle('active', !isGrid);
  gridViewBtn.setAttribute('aria-pressed', String(isGrid));
  listViewBtn.setAttribute('aria-pressed', String(!isGrid));
  productsGrid.classList.toggle('list-view', !isGrid);
}

gridViewBtn.addEventListener('click', () => setView('grid'));
listViewBtn.addEventListener('click', () => setView('list'));

// ============ Toolbar: show count & sort ============
const showSelect = document.getElementById('showSelect');
const sortSelect = document.getElementById('sortSelect');
const resultsCount = document.getElementById('resultsCount');

showSelect.addEventListener('change', () => {
  state.perPage = Number(showSelect.value);
  state.page = 1;
  renderProducts();
});

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  state.page = 1;
  showToast(`Sorted by ${sortSelect.options[sortSelect.selectedIndex].text}`);
  renderProducts();
});

// ============ Product data ============
// BASE_PRODUCTS, PRODUCTS and formatRupiah now live in ./products-data.js,
// which shop.html loads BEFORE this file.

const state = { page: 1, perPage: 16, sort: 'default', categories: [], priceRange: 'all' };

function matchesPriceRange(price, range) {
  if (range === 'under-1m') return price < 1000000;
  if (range === '1m-5m') return price >= 1000000 && price <= 5000000;
  if (range === '5m-plus') return price > 5000000;
  return true;
}

function getFilteredSorted() {
  let items = PRODUCTS.filter((p) => {
    const categoryOk = state.categories.length === 0 || state.categories.includes(p.category);
    const priceOk = matchesPriceRange(p.price, state.priceRange);
    return categoryOk && priceOk;
  });

  switch (state.sort) {
    case 'price-low':
      items = [...items].sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      items = [...items].sort((a, b) => b.price - a.price);
      break;
    case 'latest':
      items = [...items].sort((a, b) => b.id - a.id);
      break;
    case 'popularity':
      items = [...items].sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
      break;
    default:
      break;
  }

  return items;
}

function actionIcon(type) {
  if (type === 'share') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/></svg>';
  }
  if (type === 'compare') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v14"/><path d="M3 7l4-4 4 4"/><path d="M17 21V7"/><path d="M21 17l-4 4-4-4"/></svg>';
  }
  if (type === 'view') {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
}

function productCardHTML(p) {
  const [badgeType, badgeText] = p.badge ? p.badge.split(':') : [null, null];
  const badgeHTML = p.badge ? `<span class="product-badge ${badgeType}">${badgeText}</span>` : '';
  const oldPriceHTML = p.oldPrice ? `<span class="price-old">${formatRupiah(p.oldPrice)}</span>` : '';

  return `
    <div class="product-card" data-reveal role="listitem">
      <div class="product-img-wrap" data-file="${p.file}">
        <img src="${p.img}" alt="${p.name} — ${p.desc}" loading="lazy">
        ${badgeHTML}
        <div class="product-hover">
          <button class="btn-add-cart" type="button" data-action="add-cart">Add to cart</button>
          <a class="btn-view-product" href="../product/product.html?id=${p.id}">View Product</a>
          <div class="product-actions">
            <button class="action-btn" type="button" data-action="share" aria-label="Share ${p.name}">${actionIcon('share')}<span>Share</span></button>
            <button class="action-btn" type="button" data-action="compare" aria-label="Compare ${p.name}">${actionIcon('compare')}<span>Compare</span></button>
            <button class="action-btn" type="button" data-action="like" aria-label="Like ${p.name}">${actionIcon('like')}<span>Like</span></button>
          </div>
        </div>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-price">
          <span class="price">${formatRupiah(p.price)}</span>
          ${oldPriceHTML}
        </div>
      </div>
      <a class="card-link" href="../product/product.html?id=${p.id}" aria-label="View ${p.name} details"></a>
    </div>`;
}

function attachMissingImageFallback() {
  productsGrid.querySelectorAll('.product-img-wrap img').forEach((img) => {
    img.addEventListener(
      'error',
      () => img.closest('.product-img-wrap')?.classList.add('img-missing'),
      { once: true }
    );
  });
}

function revealNewCards() {
  const cards = productsGrid.querySelectorAll('[data-reveal]');
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 50}ms`;
  });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      cards.forEach((card) => card.classList.add('in-view'));
    });
  });
}

function renderPagination(totalItems) {
  const pagination = document.getElementById('pagination');
  const totalPages = Math.max(1, Math.ceil(totalItems / state.perPage));
  state.page = Math.min(state.page, totalPages);

  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-num${i === state.page ? ' active' : ''}" type="button" data-page="${i}" aria-current="${i === state.page ? 'page' : 'false'}">${i}</button>`;
  }
  html += `<button class="page-next" type="button" id="pageNextBtn" ${state.page >= totalPages ? 'disabled' : ''}>Next</button>`;

  pagination.innerHTML = html;

  pagination.querySelectorAll('.page-num').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.page = Number(btn.dataset.page);
      renderProducts();
      productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const nextBtn = document.getElementById('pageNextBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.page < totalPages) {
        state.page += 1;
        renderProducts();
        productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
}

function renderProducts() {
  const filtered = getFilteredSorted();
  const total = filtered.length;
  const start = (state.page - 1) * state.perPage;
  const pageItems = filtered.slice(start, start + state.perPage);

  productsGrid.innerHTML = pageItems.length
    ? pageItems.map(productCardHTML).join('')
    : '<p class="no-results">No products match those filters — try clearing one.</p>';

  attachMissingImageFallback();
  revealNewCards();
  renderPagination(total);

  const shownEnd = Math.min(start + state.perPage, total);
  resultsCount.textContent = total
    ? `Showing ${start + 1}–${shownEnd} of ${total} results`
    : 'No results found';

  // Sync like-button active states based on localStorage wishlist
  if (window.Wishlist) Wishlist.syncButtons();
}

// ============ Product card interactions (add to cart / like / compare / share) ============
productsGrid.addEventListener('click', (e) => {
  const actionBtn = e.target.closest('[data-action]');
  if (!actionBtn) return;

  const card = actionBtn.closest('.product-card');
  const name = card.querySelector('h3').textContent.trim();
  const action = actionBtn.dataset.action;

  switch (action) {
    case 'add-cart': {
      const img = card.querySelector('.product-img-wrap img').src;
      const priceText = card.querySelector('.price').textContent;
      const price = parseInt(priceText.replace(/[^\d]/g, ''), 10);
      Cart.add({ id: name.toLowerCase().replace(/\s+/g, '-'), name, price, img });
      showToast(`${name} added to cart`);
      break;
    }
    case 'like': {
      const img = card.querySelector('.product-img-wrap img').src;
      const priceText = card.querySelector('.price').textContent;
      const price = parseInt(priceText.replace(/[^\d]/g, ''), 10);
      const id = name.toLowerCase().replace(/\s+/g, '-');
      const wasAdded = Wishlist.toggleItem({ id, name, img, price });
      actionBtn.classList.toggle('active-state', wasAdded);
      showToast(wasAdded ? `${name} added to your wishlist` : `${name} removed from wishlist`);
      break;
    }
    case 'compare': {
      const img = card.querySelector('.product-img-wrap img').src;
      const price = parseInt(card.querySelector('.price').textContent.replace(/[^\d]/g, ''), 10);
      const id = name.toLowerCase().replace(/\s+/g, '-');
      showToast(`${name} added to comparison`);
      Compare.open({ id, name, price, img });
      break;
    }
    case 'share': {
      const shareData = { title: `Furniro — ${name}`, text: `Check out ${name} on Furniro`, url: window.location.href };
      if (navigator.share) {
        navigator.share(shareData).catch(() => {});
      } else if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(shareData.url)
          .then(() => showToast(`Link copied — share ${name} anywhere`))
          .catch(() => showToast(`Share ${name} with your friends`));
      } else {
        showToast(`Share ${name} with your friends`);
      }
      break;
    }
    default:
      break;
  }
});

// ============ Initial render ============
renderProducts();

// ============ Footer: newsletter subscribe ============
const newsletterEmail = document.getElementById('newsletterEmail');
const newsletterSubscribeBtn = document.getElementById('newsletterSubscribeBtn');

if (newsletterEmail && newsletterSubscribeBtn) {
  const handleNewsletterSubscribe = () => {
    const email = newsletterEmail.value.trim();

    if (!email) {
      showToast('Enter your email to subscribe');
      newsletterEmail.focus();
      return;
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isValidEmail) {
      showToast("That email doesn't look right");
      newsletterEmail.focus();
      return;
    }

    showToast("Subscribed — welcome to Furniro's list");
    newsletterEmail.value = '';
  };

  newsletterSubscribeBtn.addEventListener('click', handleNewsletterSubscribe);

  newsletterEmail.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleNewsletterSubscribe();
    }
  });
}

// ============ Footer: scroll-reveal (same fade-up as the home page) ============
const revealBlocks = document.querySelectorAll('.footer-brand[data-reveal], .footer-col[data-reveal]');

if ('IntersectionObserver' in window && revealBlocks.length) {
  const footerRevealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Array.from(revealBlocks).indexOf(entry.target);
          entry.target.style.transitionDelay = `${index * 90}ms`;
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealBlocks.forEach((block) => footerRevealObserver.observe(block));
} else {
  revealBlocks.forEach((block) => block.classList.add('in-view'));
}
