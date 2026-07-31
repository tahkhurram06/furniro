// Shared id scheme — MUST match shop.js / app.js so the cart + wishlist
// recognise the same product from any page.
function slugify(name) {
  return String(name).trim().toLowerCase().replace(/\s+/g, '-');
}

// ============ Element references (navbar — same as shop.js) ============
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
  link.addEventListener('click', () => closeMobileMenu());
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
  badgeEl.classList.toggle('show', count > 0);
}

// ============ Toast ============
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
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
  }
});

// ============ Share helper (shared by the two share icons) ============
function shareProduct(name) {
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
}

// ============ Star rating ============
function starIcon(filled) {
  return `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3.5l2.6 5.6 6 .7-4.5 4.2 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.2 6-.7z"/></svg>`;
}

function starsHTML(rating) {
  const rounded = Math.round(rating * 2) / 2; // nearest half
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="${i <= rounded ? '' : 'star-empty'}">${starIcon(i <= rounded)}</span>`;
  }
  return html;
}

// ============ Related product card (mini version of shop.js's card) ============
function relatedCardHTML(p, relatedId) {
  return `
    <div class="product-card" data-reveal role="listitem">
      <div class="product-img-wrap" data-file="${p.file}">
        <img src="${p.img}" alt="${p.name} — ${p.desc}" loading="lazy">
        <div class="product-hover">
          <button class="btn-add-cart" type="button" data-action="add-cart">Add to cart</button>
          <a class="btn-view-product" href="./product.html?id=${relatedId}">View Product</a>
          <div class="product-actions">
            <button class="action-btn" type="button" data-action="share" aria-label="Share ${p.name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/></svg><span>Share</span></button>
            <button class="action-btn" type="button" data-action="compare" aria-label="Compare ${p.name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v14"/><path d="M3 7l4-4 4 4"/><path d="M17 21V7"/><path d="M21 17l-4 4-4-4"/></svg><span>Compare</span></button>
            <button class="action-btn" type="button" data-action="like" aria-label="Like ${p.name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg><span>Like</span></button>
          </div>
        </div>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-price">
          <span class="price">${formatRupiah(p.price)}</span>
          ${p.oldPrice ? `<span class="price-old">${formatRupiah(p.oldPrice)}</span>` : ''}
        </div>
      </div>
      <a class="card-link" href="./product.html?id=${relatedId}" aria-label="View ${p.name} details"></a>
    </div>`;
}

function renderRelated(current) {
  const relatedSection = document.getElementById('relatedSection');
  const relatedGrid = document.getElementById('relatedGrid');

  const related = BASE_PRODUCTS
    .map((p, i) => ({ ...p, relatedId: i + 1 }))
    .filter((p) => p.name !== current.name && p.category === current.category)
    .slice(0, 4);

  if (!related.length) return;

  relatedGrid.innerHTML = related.map((p) => relatedCardHTML(p, p.relatedId)).join('');
  relatedSection.hidden = false;

  if (!relatedGrid.dataset.bound) {
    relatedGrid.dataset.bound = '1';
    relatedGrid.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;
      const card = actionBtn.closest('.product-card');
      if (!card) return;
      e.preventDefault();

      const name = card.querySelector('h3').textContent.trim();
      const id = slugify(name);
      const img = card.querySelector('.product-img-wrap img').src;
      const price = parseInt(card.querySelector('.price').textContent.replace(/[^\d]/g, ''), 10);

      switch (actionBtn.dataset.action) {
        case 'add-cart':
          Cart.add({ id, name, price, img });
          showToast(`${name} added to cart`);
          break;
        case 'like': {
          const added = Wishlist.toggleItem({ id, name, price, img });
          actionBtn.classList.toggle('active-state', added);
          showToast(added ? `${name} added to your wishlist` : `${name} removed from wishlist`);
          break;
        }
        case 'compare': {
          showToast(`${name} added to comparison`);
          Compare.open({ id, name, price, img });
          break;
        }
        case 'share':
          shareProduct(name);
          break;
      }
    });
  }

  if (window.Wishlist) Wishlist.syncButtons();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      relatedGrid.querySelectorAll('[data-reveal]').forEach((card) => card.classList.add('in-view'));
    });
  });
}

// ============ Render the product ============
function renderProduct() {
  const id = Number(new URLSearchParams(window.location.search).get('id'));
  const product = getProductById(id);

  const detailWrap = document.getElementById('productDetail');
  const notFound = document.getElementById('productNotFound');

  if (!product) {
    detailWrap.hidden = true;
    notFound.hidden = false;
    return;
  }

  detailWrap.hidden = false;
  notFound.hidden = true;

  document.title = `${product.name} — Furniro`;
  document.getElementById('breadcrumbCurrent').textContent = product.name;

  // Gallery
  const thumbList = document.getElementById('thumbList');
  const mainImage = document.getElementById('mainImage');
  mainImage.src = product.gallery[0];
  mainImage.alt = product.name;

  thumbList.innerHTML = product.gallery
    .map((src, i) => `<button class="thumb-btn${i === 0 ? ' active' : ''}" type="button" aria-label="Show image ${i + 1} of ${product.name}"><img src="${src}" alt=""></button>`)
    .join('');

  thumbList.querySelectorAll('.thumb-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      thumbList.querySelectorAll('.thumb-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mainImage.src = product.gallery[i];
    });
  });

  // Title / price
  document.getElementById('productName').textContent = product.name;
  document.getElementById('productPrice').innerHTML = product.oldPrice
    ? `${formatRupiah(product.price)}<span class="price-old">${formatRupiah(product.oldPrice)}</span>`
    : formatRupiah(product.price);

  // Rating
  document.getElementById('productStars').innerHTML = starsHTML(product.rating);
  document.getElementById('productReviewCount').textContent = `${product.reviews} Customer Review${product.reviews === 1 ? '' : 's'}`;

  // Description
  document.getElementById('productDesc').textContent = product.longDesc;

  // Sizes
  const sizeGroup = document.getElementById('sizeGroup');
  const sizeOptions = document.getElementById('sizeOptions');
  if (product.sizes.length <= 1) {
    sizeGroup.hidden = true;
  } else {
    sizeGroup.hidden = false;
    sizeOptions.innerHTML = product.sizes
      .map((size, i) => `<button class="size-btn${i === 0 ? ' active' : ''}" type="button">${size}</button>`)
      .join('');
    sizeOptions.querySelectorAll('.size-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sizeOptions.querySelectorAll('.size-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  // Colors
  const colorOptions = document.getElementById('colorOptions');
  colorOptions.innerHTML = product.colors
    .map((color, i) => `<button class="color-swatch${i === 0 ? ' active' : ''}" type="button" style="background:${color}" aria-label="Color ${i + 1}"></button>`)
    .join('');
  colorOptions.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      colorOptions.querySelectorAll('.color-swatch').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Quantity stepper
  const qtyInput = document.getElementById('qtyInput');
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');

  function setQty(value) {
    qtyInput.value = Math.min(99, Math.max(1, value));
  }

  qtyMinus.addEventListener('click', () => setQty(Number(qtyInput.value) - 1));
  qtyPlus.addEventListener('click', () => setQty(Number(qtyInput.value) + 1));
  qtyInput.addEventListener('change', () => setQty(Number(qtyInput.value) || 1));

  // Add to cart / compare
  document.getElementById('addToCartBtn').addEventListener('click', () => {
    const qty = Number(qtyInput.value) || 1;
    const mainImg = document.getElementById('mainImage');
    Cart.add({
      id: slugify(product.name),
      name: product.name,
      price: product.price,
      img: mainImg ? mainImg.src : '',
      qty
    });
    showToast(`${qty} × ${product.name} added to cart`);
  });

  const compareBtn = document.getElementById('compareBtn');
  compareBtn.addEventListener('click', () => {
    showToast(`${product.name} added to comparison`);
    Compare.open({
      id: product.id || slugify(product.name),
      name: product.name,
      price: product.price,
      img: document.getElementById('mainImage')?.src || product.img
    });
  });

  // Wishlist toggle (same store as the shop / home cards)
  const wishlistToggleBtn = document.getElementById('wishlistToggleBtn');
  if (wishlistToggleBtn && window.Wishlist) {
    const wishItem = () => ({
      id: slugify(product.name),
      name: product.name,
      price: product.price,
      img: document.getElementById('mainImage')?.src || product.img
    });
    const syncWishBtn = () => {
      const active = Wishlist.has(slugify(product.name));
      wishlistToggleBtn.classList.toggle('active-state', active);
      wishlistToggleBtn.querySelector('span').textContent = active ? 'In Wishlist' : 'Wishlist';
    };
    wishlistToggleBtn.addEventListener('click', () => {
      const added = Wishlist.toggleItem(wishItem());
      syncWishBtn();
      showToast(added ? `${product.name} added to your wishlist` : `${product.name} removed from wishlist`);
    });
    syncWishBtn();
  }

  // Meta
  document.getElementById('metaSku').textContent = product.sku;
  document.getElementById('metaCategory').textContent = product.category.charAt(0).toUpperCase() + product.category.slice(1);
  document.getElementById('metaTags').textContent = product.tags.join(', ');

  document.querySelectorAll('.share-icon-btn[data-action="share"]').forEach((btn) => {
    btn.addEventListener('click', () => shareProduct(product.name));
  });

  // Description / Additional Info / Reviews tabs
  document.getElementById('productTabsSection').hidden = false;

  document.getElementById('tabDescPara1').textContent = product.longDesc;
  document.getElementById('tabDescPara2').textContent =
    `Every ${product.name} is checked by hand before it leaves the workshop, so the piece that reaches you looks exactly like the one in these photos. It's built to earn its place in ${product.category} rooms for years, not seasons.`;

  document.getElementById('tabGalleryImg1').src = product.gallery[0];
  document.getElementById('tabGalleryImg1').alt = `${product.name} in a styled room`;
  document.getElementById('tabGalleryImg2').src = product.gallery[1] || product.gallery[0];
  document.getElementById('tabGalleryImg2').alt = `${product.name}, alternate view`;

  document.getElementById('tabInfoTable').innerHTML = `
    <div><dt>SKU</dt><dd>${product.sku}</dd></div>
    <div><dt>Category</dt><dd>${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</dd></div>
    <div><dt>Available Sizes</dt><dd>${product.sizes.join(', ')}</dd></div>
    <div><dt>Available Colors</dt><dd>${product.colors.length} option${product.colors.length > 1 ? 's' : ''}</dd></div>
    <div><dt>Tags</dt><dd>${product.tags.join(', ')}</dd></div>
  `;

  document.getElementById('tabReviewCount').textContent = `(${product.reviews})`;
  document.getElementById('tabReviewStars').innerHTML = starsHTML(product.rating);
  document.getElementById('tabReviewSummaryText').textContent = product.reviews > 0
    ? `${product.rating.toFixed(1)} out of 5, based on ${product.reviews} customer review${product.reviews === 1 ? '' : 's'}.`
    : 'No reviews yet — be the first to review this product.';

  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = {
    description: document.getElementById('tabPanelDescription'),
    additional: document.getElementById('tabPanelAdditional'),
    reviews: document.getElementById('tabPanelReviews')
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      Object.values(tabPanels).forEach((panel) => {
        panel.classList.remove('active');
        panel.hidden = true;
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const panel = tabPanels[btn.dataset.tab];
      panel.hidden = false;
      panel.classList.add('active');
    });
  });

  // Related products
  renderRelated(product);
}

renderProduct();

// ============ Footer: newsletter subscribe (same as shop.js) ============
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

// ============ Footer: scroll-reveal (same as shop.js) ============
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
