/*!
 * Furniro — Product Comparison page  (comparison_page/comparison.js)
 * Reads the shared compare selection (window.Compare / localStorage
 * "furniro_compare") and renders a spec-by-spec comparison table.
 * Requires ../product/products-data.js and ../compare.js first.
 */
(function () {
  'use strict';

  /* ── Navbar: mobile menu + search + toast ──────────────────────── */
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

  /* ── Helpers ───────────────────────────────────────────────────── */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function rupiah(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }

  function slugify(name) {
    return String(name).toLowerCase().trim().replace(/\s+/g, '-');
  }

  // Small deterministic hash so every product always gets the same
  // spec values (no real spec sheet exists in products-data.js yet).
  function hash(str) {
    var h = 0;
    for (var i = 0; i < String(str).length; i++) {
      h = (h * 31 + String(str).charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function pick(seed, list) { return list[seed % list.length]; }

  // Finds the catalog entry behind a stored compare item.
  function resolve(item) {
    var byId = PRODUCTS.filter(function (p) { return String(p.id) === String(item.id); })[0];
    var byName = PRODUCTS.filter(function (p) {
      return slugify(p.name) === slugify(item.name || item.id);
    })[0];
    var base = byId || byName || null;

    var merged = {
      id: item.id,
      name: (base && base.name) || item.name || 'Product',
      desc: (base && base.desc) || '',
      price: item.price || (base && base.price) || 0,
      img: item.img || (base && base.img) || '',
      rating: (base && base.rating) || 4.3,
      reviews: (base && base.reviews) || 12,
      productId: base ? base.id : null,
      category: (base && base.category) || 'living'
    };
    merged.specs = buildSpecs(merged);
    return merged;
  }

  function buildSpecs(p) {
    var s = hash(p.name + '|' + p.category);
    return {
      general: {
        'Sales Package': pick(s, ['1 sectional sofa', '1 Three Seater, 2 Single Seater', '1 chair', '1 set']),
        'Model Number': (p.name.slice(0, 3) + 'BL').toUpperCase() + (s % 900 + 100) + 'SRHS',
        'Secondary Material': pick(s + 1, ['Solid Wood', 'Engineered Wood', 'Metal']),
        Configuration: pick(s + 2, ['L-shaped', 'Straight', 'Modular']),
        'Upholstery Material': pick(s + 3, ['Fabric + Cotton', 'Leatherette', 'Linen blend']),
        'Upholstery Color': pick(s + 4, ['Bright Grey & Lion', 'Charcoal & Oak', 'Sand & Walnut'])
      },
      product: {
        'Filling Material': pick(s + 5, ['Foam', 'High-density foam', 'Fibre']),
        'Finish Type': pick(s + 6, ['Matte', 'Bright Grey & Lion', 'Natural']),
        'Adjustable Headrest': pick(s + 7, ['Yes', 'No']),
        'Maximum Load Capacity': (260 + (s % 5) * 10) + ' KG',
        'Origin of Manufacture': 'India'
      },
      dimensions: {
        Width: (120 + (s % 150)) + '.32 cm',
        Height: (70 + (s % 20)) + ' cm',
        Depth: (90 + (s % 80)) + '.76 cm',
        Weight: (35 + (s % 35)) + ' KG',
        'Seat Height': (38 + (s % 8)) + '.52 cm',
        'Leg Height': (4 + (s % 4)) + '.46 cm'
      },
      warranty: {
        'Warranty Summary': pick(s + 8, ['1 Year Manufacturing Warranty', '1.2 Year Manufacturing Warranty', '2 Year Manufacturing Warranty']),
        'Warranty Service Type': 'For Warranty Claims or Any Product Related Issues Please Email at support@furniro.com',
        'Covered in Warranty': pick(s + 9, ['Warranty Against Manufacturing Defect', 'Warranty of the product is limited to manufacturing defects only.']),
        'Not Covered in Warranty': 'The Warranty Does Not Cover Damages Due To Usage Of The Product Beyond Its Intended Use And Wear & Tear In The Natural Course Of Product Usage.',
        'Domestic Warranty': pick(s + 10, ['1 Year', '3 Months', '2 Years'])
      }
    };
  }

  function starsHtml(rating) {
    var full = Math.round(rating);
    var out = '';
    for (var i = 1; i <= 5; i++) out += i <= full ? '★' : '☆';
    return out;
  }

  /* ── Elements ──────────────────────────────────────────────────── */
  var headEl = document.getElementById('compareHeadProducts');
  var specsEl = document.getElementById('compareSpecs');
  var emptyEl = document.getElementById('compareEmpty');
  var selectEl = document.getElementById('compareAddSelect');
  var clearEl = document.getElementById('compareClear');
  var pageEl = document.querySelector('.compare-inner');

  var GROUPS = [
    { key: 'general', title: 'General' },
    { key: 'product', title: 'Product' },
    { key: 'dimensions', title: 'Dimensions' },
    { key: 'warranty', title: 'Warranty' }
  ];

  function fillSelect() {
    var seen = {};
    var opts = ['<option value="">Choose a Product</option>'];
    PRODUCTS.forEach(function (p) {
      if (seen[p.name]) return;
      seen[p.name] = true;
      opts.push('<option value="' + p.id + '">' + esc(p.name) + '</option>');
    });
    selectEl.innerHTML = opts.join('');
  }

  function render() {
    var items = (window.Compare ? Compare.list() : []).map(resolve);

    pageEl.style.setProperty('--compare-cols', String(Math.max(items.length, 1)));
    emptyEl.hidden = items.length > 0;
    specsEl.innerHTML = '';

    headEl.innerHTML = items.map(function (p) {
      var link = p.productId ? '../product/product.html?id=' + p.productId : '../shop/shop.html';
      return (
        '<div class="compare-col-head">' +
          '<button class="compare-remove" type="button" data-remove="' + esc(p.id) + '" aria-label="Remove ' + esc(p.name) + ' from comparison">&times;</button>' +
          '<a class="compare-thumb" href="' + link + '">' +
            (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' : '') +
          '</a>' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p class="compare-col-price">' + rupiah(p.price) + '</p>' +
          '<p class="compare-col-rating">' + p.rating.toFixed(1) +
            '<span class="stars">' + starsHtml(p.rating) + '</span>' +
            '<span>' + p.reviews + ' Review</span>' +
          '</p>' +
        '</div>'
      );
    }).join('');

    if (!items.length) return;

    var html = GROUPS.map(function (group) {
      var labels = Object.keys(items[0].specs[group.key]);
      var rows = labels.map(function (label) {
        var values = items.map(function (p) {
          return '<span>' + esc(p.specs[group.key][label]) + '</span>';
        }).join('');
        return (
          '<div class="compare-row">' +
            '<span class="compare-row-label">' + esc(label) + '</span>' +
            '<div class="compare-row-values">' + values + '</div>' +
            '<span></span>' +
          '</div>'
        );
      }).join('');

      return '<div class="compare-group"><h3>' + group.title + '</h3>' + rows + '</div>';
    }).join('');

    html +=
      '<div class="compare-actions"><div class="compare-actions-inner">' +
        items.map(function (p) {
          return '<button class="compare-add-cart" type="button" data-add-cart="' + esc(p.id) + '">Add To Cart</button>';
        }).join('') +
      '</div></div>';

    specsEl.innerHTML = html;
  }

  /* ── Events ────────────────────────────────────────────────────── */
  selectEl.addEventListener('change', function () {
    var id = selectEl.value;
    if (!id) return;
    var p = PRODUCTS.filter(function (x) { return String(x.id) === id; })[0];
    selectEl.value = '';
    if (!p) return;

    if (Compare.has(p.id)) {
      showToast(p.name + ' is already in the comparison');
      return;
    }
    if (Compare.list().length >= Compare.MAX) {
      showToast('You can compare up to ' + Compare.MAX + ' products');
      return;
    }
    Compare.add({ id: p.id, name: p.name, price: p.price, img: p.img });
    showToast(p.name + ' added to comparison');
  });

  clearEl.addEventListener('click', function () {
    Compare.clear();
    showToast('Comparison cleared');
  });

  document.addEventListener('click', function (e) {
    var removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) {
      Compare.remove(removeBtn.dataset.remove);
      showToast('Removed from comparison');
      return;
    }

    var cartBtn = e.target.closest('[data-add-cart]');
    if (cartBtn) {
      var item = Compare.list().filter(function (i) {
        return String(i.id) === cartBtn.dataset.addCart;
      })[0];
      if (!item) return;
      Cart.add({ id: item.id, name: item.name, price: item.price, img: item.img });
      showToast(item.name + ' added to cart');
    }
  });

  document.addEventListener('compare:change', render);

  fillSelect();
  render();
})();
