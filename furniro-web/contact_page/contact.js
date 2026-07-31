// ============ Furniro — Contact page (contact_page/contact.js) ============
// Handles nav/search/mobile-menu wiring shared with the rest of the site,
// plus client-side validation for the contact form.

(function () {
  // ---------- Shared chrome (navbar, search, mobile menu, toast) ----------
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const mobileBackdrop = document.getElementById('mobileBackdrop');
  const searchBtn = document.getElementById('searchBtn');
  const searchBox = document.getElementById('searchBox');
  const searchInput = document.getElementById('searchInput');
  const searchClose = document.getElementById('searchClose');
  const toast = document.getElementById('toast');

  let toastTimer = null;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  window.showToast = window.showToast || showToast;

  function closeMobileMenu() {
    navLinks?.classList.remove('open');
    mobileBackdrop?.classList.remove('show');
    hamburger?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
  }

  hamburger?.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    if (isOpen) {
      closeMobileMenu();
    } else {
      navLinks.classList.add('open');
      mobileBackdrop?.classList.add('show');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
    }
  });
  mobileBackdrop?.addEventListener('click', closeMobileMenu);

  function closeSearch() {
    searchBox?.classList.remove('open');
    searchBtn?.setAttribute('aria-expanded', 'false');
    searchBtn?.classList.remove('active-state');
    if (searchInput) searchInput.value = '';
  }

  searchBtn?.addEventListener('click', () => {
    if (searchBox.classList.contains('open')) {
      closeSearch();
    } else {
      searchBox.classList.add('open');
      searchBtn.setAttribute('aria-expanded', 'true');
      searchBtn.classList.add('active-state');
      setTimeout(() => searchInput?.focus(), 150);
    }
  });
  searchClose?.addEventListener('click', closeSearch);

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim() !== '') {
      window.location.href = `../shop/shop.html?q=${encodeURIComponent(searchInput.value.trim())}`;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeSearch();
    }
  });

  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 4);
  });

  // ---------- Newsletter ----------
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterBtn = document.getElementById('newsletterSubscribeBtn');
  newsletterBtn?.addEventListener('click', () => {
    const email = (newsletterEmail?.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("That email doesn't look right");
      newsletterEmail?.focus();
      return;
    }
    showToast("Subscribed — welcome to Furniro's list");
    newsletterEmail.value = '';
  });

  // ---------- Contact form ----------
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('contactName'),
      error: document.getElementById('contactNameError'),
      validate: (v) => {
        if (!v) return 'Please tell us your name';
        if (v.length > 100) return 'Name must be under 100 characters';
        return '';
      }
    },
    email: {
      input: document.getElementById('contactEmail'),
      error: document.getElementById('contactEmailError'),
      validate: (v) => {
        if (!v) return 'Please enter your email address';
        if (v.length > 255) return 'Email must be under 255 characters';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "That email doesn't look right";
        return '';
      }
    },
    subject: {
      input: document.getElementById('contactSubject'),
      error: document.getElementById('contactSubjectError'),
      validate: (v) => (v.length > 150 ? 'Subject must be under 150 characters' : '')
    },
    message: {
      input: document.getElementById('contactMessage'),
      error: document.getElementById('contactMessageError'),
      validate: (v) => {
        if (!v) return 'Write a short message so we know how to help';
        if (v.length > 1000) return 'Message must be under 1000 characters';
        return '';
      }
    }
  };

  function setFieldError(field, message) {
    field.error.textContent = message;
    field.input.closest('.contact-field')?.classList.toggle('has-error', Boolean(message));
  }

  Object.values(fields).forEach((field) => {
    field.input?.addEventListener('input', () => {
      if (field.error.textContent) setFieldError(field, field.validate(field.input.value.trim()));
    });
  });

  const submitBtn = document.getElementById('contactSubmit');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let firstInvalid = null;
    Object.values(fields).forEach((field) => {
      const message = field.validate(field.input.value.trim());
      setFieldError(field, message);
      if (message && !firstInvalid) firstInvalid = field.input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      showToast('Please fix the highlighted fields');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit';
      form.reset();
      showToast('Thanks — your message is on its way');
    }, 800);
  });
})();
