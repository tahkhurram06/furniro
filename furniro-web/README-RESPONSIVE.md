# Furniro — responsive update

## What changed
- `others/enhancements.css` — appended a "responsive hardening layer" (loaded last on every page):
  - one unified hamburger (44x44 tap target, clean X animation) for every page
  - off-canvas menu anchored to the real header height, `100dvh` tall, scrollable, safe-area padding
  - proper z-index order: backdrop 1080 < navbar 1085 < wishlist/cart sidebars
  - phone tiers at 680 / 420 / 340px so the logo + icons + burger never collide
  - global grid/padding fallbacks (1 column under 600px), no horizontal scroll anywhere
- `others/site.js` — appended shared nav logic: publishes `--nav-bottom` from the live navbar,
  mirrors the open state onto the burger/backdrop/body scroll-lock (whatever page script opened it),
  and closes on link tap, Escape, backdrop click and resize to desktop.

No page HTML or existing page scripts were modified, so nothing else can regress.

## Note
The `images/` folder is empty — drop your original `images/` contents back in
(logo.png, hero img.png, product *.png, grid*.png, etc.). All paths are unchanged.
