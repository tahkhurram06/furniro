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

// wishlistBtn click is handled by like.js (opens the wishlist panel)
// cartBtn click is handled by cart.js (opens the cart panel)

const buyNowBtn = document.getElementById('buyNowBtn');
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
  link.addEventListener('click', (e) => {
    navLinkItems.forEach((l) => l.classList.remove('active'));
    e.currentTarget.classList.add('active');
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

// ============ Cart / Buy now ============
// Cart icon toggle is handled by cart.js (wires #cartBtn automatically).
buyNowBtn.addEventListener('click', () => {
  window.location.href = './shop/shop.html';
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
  }
});

// ============ Browse The Range: scroll-reveal ============
const revealCards = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window && revealCards.length) {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = Array.from(revealCards).indexOf(entry.target);
          entry.target.style.transitionDelay = `${index * 90}ms`;
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealCards.forEach((card) => revealObserver.observe(card));
} else {
  revealCards.forEach((card) => card.classList.add('in-view'));
}

// ============ Browse The Range / Our Products / Rooms slider: friendly missing-image placeholder ============
document.querySelectorAll('.range-img-wrap img, .product-img-wrap img, .slider-img-wrap img, .gallery-img-wrap img').forEach((img) => {
  img.addEventListener(
    'error',
    () => {
      img.closest('.range-img-wrap, .product-img-wrap, .slider-img-wrap')?.classList.add('img-missing');
    },
    { once: true }
  );
});

// ============ Our Products: card interactions ============
const productsGrid = document.querySelector('.products-grid');
const showMoreBtn = document.getElementById('showMoreBtn');

if (productsGrid) {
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
        const shareData = {
          title: `Furniro — ${name}`,
          text: `Check out ${name} on Furniro`,
          url: window.location.href
        };

        if (navigator.share) {
          navigator.share(shareData).catch(() => {
            /* user cancelled the native share sheet — nothing to do */
          });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(shareData.url)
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
}

// ============ Our Products: Show More ============
if (showMoreBtn) {
  showMoreBtn.addEventListener('click', () => {
    if (showMoreBtn.disabled) return;

    const originalText = showMoreBtn.textContent;
    showMoreBtn.disabled = true;
    showMoreBtn.textContent = 'Loading…';

    setTimeout(() => {
      showMoreBtn.textContent = originalText;
      showMoreBtn.disabled = false;
      showToast("You're all caught up — new arrivals coming soon");
    }, 900);
  });
}

// ============ 50+ Beautiful Rooms: slider ============
const roomsSlider = document.querySelector('.rooms-slider');
const roomsTrack = document.getElementById('roomsTrack');
const roomsNext = document.getElementById('roomsNext');
const roomsDotsWrap = document.getElementById('roomsDots');
const roomIndexEl = document.getElementById('roomIndex');
const roomTitleEl = document.getElementById('roomTitle');

if (roomsSlider && roomsTrack && roomsNext && roomsDotsWrap) {
  const slides = Array.from(roomsTrack.children);

  // One entry per slide, same order as the markup in index.html
  const roomsData = [
    { room: 'Bed Room', title: 'Inner Peace' },
    { room: 'Dining Room', title: 'Simple Is Better' },
    { room: 'Living Room', title: 'Bright & Comfy' },
    { room: 'Study Room', title: 'Focus Space' }
  ];

  // Build the dot buttons once, straight from roomsData
  roomsData.forEach((data, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'room-dot';
    dot.dataset.slide = String(i);
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to ${data.room} slide`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    if (i === 0) dot.classList.add('active');
    roomsDotsWrap.appendChild(dot);
  });

  const dots = Array.from(roomsDotsWrap.querySelectorAll('.room-dot'));
  let currentIndex = 0;
  let autoplayTimer = null;

  function readCssPixelOrPercent(varName, fallback) {
    const value = getComputedStyle(roomsSlider).getPropertyValue(varName);
    const parsed = parseFloat(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  }

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;

    const widthPercent = readCssPixelOrPercent('--slide-width', 64);
    const gapPx = readCssPixelOrPercent('--slide-gap', 24);

    roomsTrack.style.transform =
      `translateX(calc(-${currentIndex} * (${widthPercent}% + ${gapPx}px)))`;

    dots.forEach((dot, i) => {
      const isActive = i === currentIndex;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const data = roomsData[currentIndex];
    roomIndexEl.innerHTML = `${String(currentIndex + 1).padStart(2, '0')} <em>—</em> ${data.room}`;
    roomTitleEl.textContent = data.title;
  }

  function stopAutoplay() {
    clearInterval(autoplayTimer);
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => goToSlide(currentIndex + 1), 5000);
  }

  roomsNext.addEventListener('click', () => {
    goToSlide(currentIndex + 1);
    startAutoplay();
  });

  roomsDotsWrap.addEventListener('click', (e) => {
    const dot = e.target.closest('.room-dot');
    if (!dot) return;
    goToSlide(Number(dot.dataset.slide));
    startAutoplay();
  });

  roomsSlider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      goToSlide(currentIndex + 1);
      startAutoplay();
    } else if (e.key === 'ArrowLeft') {
      goToSlide(currentIndex - 1);
      startAutoplay();
    }
  });

  let touchStartX = 0;
  roomsTrack.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  roomsTrack.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) < 40) return;
    goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
    startAutoplay();
  });

  roomsSlider.addEventListener('mouseenter', stopAutoplay);
  roomsSlider.addEventListener('mouseleave', startAutoplay);

  window.addEventListener('resize', () => goToSlide(currentIndex));

  // ---- "Pop up" the active photo in a lightbox ----
  const roomZoomBtn = document.getElementById('roomZoomBtn');
  const roomLightbox = document.getElementById('roomLightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxIndex = document.getElementById('lightboxIndex');
  const lightboxTitle = document.getElementById('lightboxTitle');

  if (roomZoomBtn && roomLightbox && lightboxBackdrop && lightboxClose && lightboxImg) {
    function openLightbox() {
      const activeImg = slides[currentIndex]?.querySelector('img');
      if (!activeImg) return;

      lightboxImg.src = activeImg.currentSrc || activeImg.src;
      lightboxImg.alt = activeImg.alt;
      lightboxIndex.innerHTML = roomIndexEl.innerHTML;
      lightboxTitle.textContent = roomTitleEl.textContent;

      roomLightbox.hidden = false;
      stopAutoplay();
    }

    function closeLightbox() {
      roomLightbox.hidden = true;
      startAutoplay();
    }

    roomZoomBtn.addEventListener('click', openLightbox);
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxBackdrop.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !roomLightbox.hidden) closeLightbox();
    });
  }

  goToSlide(0);
  startAutoplay();
}

// ============ 50+ Beautiful Rooms: Explore More button ============
const exploreMoreBtn = document.getElementById('exploreMoreBtn');
if (exploreMoreBtn) {
  exploreMoreBtn.addEventListener('click', () => {
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
    showToast('Browse our full room gallery below');
  });
}
// ============ Share your setup: gallery lightbox ============
const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
const galleryLightbox = document.getElementById('galleryLightbox');
const galleryLightboxBackdrop = document.getElementById('galleryLightboxBackdrop');
const galleryLightboxClose = document.getElementById('galleryLightboxClose');
const galleryLightboxImg = document.getElementById('galleryLightboxImg');
const galleryLightboxIndex = document.getElementById('galleryLightboxIndex');
const galleryPrev = document.getElementById('galleryPrev');
const galleryNext = document.getElementById('galleryNext');

if (
  galleryItems.length &&
  galleryLightbox &&
  galleryLightboxBackdrop &&
  galleryLightboxClose &&
  galleryLightboxImg &&
  galleryPrev &&
  galleryNext
) {
  let galleryIndex = 0;
  let lastFocusedEl = null;

  function renderGallerySlide(index) {
    galleryIndex = (index + galleryItems.length) % galleryItems.length;
    const activeImg = galleryItems[galleryIndex].querySelector('img');
    if (!activeImg) return;

    galleryLightboxImg.src = activeImg.currentSrc || activeImg.src;
    galleryLightboxImg.alt = activeImg.alt;
    galleryLightboxIndex.textContent = `${galleryIndex + 1} / ${galleryItems.length}`;
  }

  function openGalleryLightbox(index) {
    lastFocusedEl = document.activeElement;
    renderGallerySlide(index);
    galleryLightbox.hidden = false;
    document.body.classList.add('no-scroll');
    galleryLightboxClose.focus();
  }

  function closeGalleryLightbox() {
    galleryLightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openGalleryLightbox(index));
  });

  galleryLightboxClose.addEventListener('click', closeGalleryLightbox);
  galleryLightboxBackdrop.addEventListener('click', closeGalleryLightbox);
  galleryNext.addEventListener('click', () => renderGallerySlide(galleryIndex + 1));
  galleryPrev.addEventListener('click', () => renderGallerySlide(galleryIndex - 1));

  document.addEventListener('keydown', (e) => {
    if (galleryLightbox.hidden) return;

    if (e.key === 'Escape') closeGalleryLightbox();
    if (e.key === 'ArrowRight') renderGallerySlide(galleryIndex + 1);
    if (e.key === 'ArrowLeft') renderGallerySlide(galleryIndex - 1);
  });

  let galleryTouchStartX = 0;
  galleryLightboxImg.addEventListener(
    'touchstart',
    (e) => {
      galleryTouchStartX = e.touches[0].clientX;
    },
    { passive: true }
  );

  galleryLightboxImg.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - galleryTouchStartX;
    if (Math.abs(deltaX) < 40) return;
    renderGallerySlide(deltaX < 0 ? galleryIndex + 1 : galleryIndex - 1);
  });
}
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
