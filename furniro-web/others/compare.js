// ============================================================
// SHARED COMPARE STORE  (compare.js)
// Load this on every page BEFORE the page script:
//   index.html                     -> ./compare.js
//   shop / product / cart_page ... -> ../compare.js
//
// Keeps the compare selection in localStorage under
// "furniro_compare" so any page (and the Product Comparison
// page) can read the same list.
// ============================================================
(function () {
  var KEY = 'furniro_compare';
  var MAX = 4;

  // Works out how many folders deep the current page is so links
  // resolve from index.html, shop/, product/, cart_page/, etc.
  var BASE = (function () {
    var path = window.location.pathname;
    var parts = path.split('/').filter(Boolean);
    var isFile = /\.html?$/i.test(parts[parts.length - 1] || '');
    var dirs = isFile ? parts.slice(0, -1) : parts;
    var known = ['shop', 'product', 'cart_page', 'checkout_page', 'comparison_page', 'blog_page', 'about_page', 'contact_page', 'others'];
    var last = dirs[dirs.length - 1];
    return known.indexOf(last) !== -1 ? '../' : './';
  })();

  function read() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {
      /* storage full or unavailable — selection just won't persist */
    }
    document.dispatchEvent(new CustomEvent('compare:change', { detail: items }));
  }

  var Compare = {
    MAX: MAX,
    url: function () {
      return BASE + 'comparison_page/comparison.html';
    },
    list: function () {
      return read();
    },
    has: function (id) {
      return read().some(function (i) {
        return String(i.id) === String(id);
      });
    },
    add: function (item) {
      var items = read();
      if (this.has(item.id)) return false;
      items.push(item);
      write(items.slice(-MAX));
      return true;
    },
    remove: function (id) {
      write(
        read().filter(function (i) {
          return String(i.id) !== String(id);
        })
      );
    },
    toggle: function (item) {
      if (this.has(item.id)) {
        this.remove(item.id);
        return false;
      }
      return this.add(item);
    },
    clear: function () {
      write([]);
    },
    // Adds the product (if new) and sends the visitor to the
    // Product Comparison page.
    open: function (item) {
      if (item) this.add(item);
      window.location.href = this.url();
    }
  };

  window.Compare = Compare;
})();
