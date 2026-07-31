// ============================================================
// SHARED PRODUCT DATA
// ------------------------------------------------------------
// This is the single source of truth for every product on the
// site. shop.js (the grid/listing) AND product.js (the detail
// page) both load this file before their own script runs.
//
// To add a real 9th product: add ONE object to BASE_PRODUCTS
// below. No new HTML file, no new CSS, no new JS. The shop grid
// picks it up automatically, and it gets its own detail page for
// free at product.html?id=<its id>.
// ============================================================

const BASE_PRODUCTS = [
  {
    name: 'Syltherine',
    desc: 'Stylish cafe chair',
    longDesc: 'A lightweight cafe chair built for small spaces — a slim powder-coated frame and a contoured seat that stays comfortable through long conversations. Stack two or three together when you need the floor space back.',
    price: 2500000,
    oldPrice: null,
    badge: 'discount:-30%',
    category: 'living',
    img: '../images/product 1.png',
    file: 'syltherine.jpg',
    rating: 4.5,
    reviews: 12,
    sizes: ['S', 'M', 'L'],
    colors: ['#B88E2F', '#2A2A2A', '#7C7A70'],
    tags: ['Chair', 'Living', 'Home', 'Shop']
  },
  {
    name: 'Leviosa',
    desc: 'Stylish cafe chair',
    longDesc: 'Leviosa pairs a curved backrest with tapered wooden legs for a cafe chair that looks as good around a dining table as it does on its own. Finished in a soft matte lacquer that resists everyday scuffs.',
    price: 2500000,
    oldPrice: null,
    badge: null,
    category: 'living',
    img: '../images/product 2.webp',
    file: 'leviosa.jpg',
    rating: 4.3,
    reviews: 9,
    sizes: ['S', 'M', 'L'],
    colors: ['#2A2A2A', '#B88E2F', '#E4A853'],
    tags: ['Chair', 'Living', 'Home', 'Shop']
  },
  {
    name: 'Lolito',
    desc: 'Luxury big sofa',
    longDesc: 'A deep, oversized sofa built for sinking into — high-density foam cushions, a solid hardwood frame, and enough width for three to stretch out. Bolster cushions are removable for cleaning.',
    price: 7000000,
    oldPrice: 14000000,
    badge: 'discount:-50%',
    category: 'living',
    img: '../images/product 3.png',
    file: 'lolito.png',
    rating: 4.8,
    reviews: 34,
    sizes: ['L', 'XL'],
    colors: ['#4B4B63', '#2A2A2A', '#B88E2F'],
    tags: ['Sofa', 'Living', 'Home', 'Shop']
  },
  {
    name: 'Respira',
    desc: 'Outdoor bar table and stool',
    longDesc: 'A compact bar table and matching stool made from weather-treated teak that holds up through sun and rain. Sized to fit a balcony or a small patio corner.',
    price: 500000,
    oldPrice: null,
    badge: 'new:New',
    category: 'dining',
    img: '../images/product 4.png',
    file: 'respira.png',
    rating: 4.1,
    reviews: 6,
    sizes: ['Standard'],
    colors: ['#8A6D3B', '#2A2A2A'],
    tags: ['Outdoor', 'Dining', 'Home', 'Shop']
  },
  {
    name: 'Grifo',
    desc: 'Night lamp',
    longDesc: 'Grifo casts a warm, low glow that is easy on the eyes at bedtime, with a dimmer built into the base and a fabric shade that softens the light. Runs cool enough to leave on all night.',
    price: 1500000,
    oldPrice: null,
    badge: null,
    category: 'bedroom',
    img: '../images/product 5.png',
    file: 'grifo.png',
    rating: 4.6,
    reviews: 21,
    sizes: ['One Size'],
    colors: ['#E4A853', '#2A2A2A'],
    tags: ['Lighting', 'Bedroom', 'Home', 'Shop']
  },
  {
    name: 'Muggo',
    desc: 'Small mug',
    longDesc: 'A hand-glazed ceramic mug with a slightly matte finish and a wide handle that is comfortable for any grip. Dishwasher and microwave safe.',
    price: 150000,
    oldPrice: null,
    badge: 'new:New',
    category: 'decor',
    img: '../images/product 6.png',
    file: 'muggo.png',
    rating: 4.7,
    reviews: 48,
    sizes: ['250ml', '350ml'],
    colors: ['#B88E2F', '#2A2A2A', '#FFFFFF'],
    tags: ['Decor', 'Kitchen', 'Home', 'Shop']
  },
  {
    name: 'Pingky',
    desc: 'Cute bed set',
    longDesc: 'A bed set that includes a fitted sheet, duvet cover and two pillowcases in brushed cotton that softens with every wash. A playful print keeps it from feeling too serious.',
    price: 7000000,
    oldPrice: 14000000,
    badge: 'discount:-50%',
    category: 'bedroom',
    img: '../images/product 7.png',
    file: 'pingky.png',
    rating: 4.4,
    reviews: 17,
    sizes: ['Single', 'Queen', 'King'],
    colors: ['#D8B4C0', '#2A2A2A', '#E4A853'],
    tags: ['Bedding', 'Bedroom', 'Home', 'Shop']
  },
  {
    name: 'Potty',
    desc: 'Minimalist flower pot',
    longDesc: 'A simple concrete planter with a drainage hole and rubber stopper, sized for a small succulent or herb. The raw finish ages naturally outdoors.',
    price: 500000,
    oldPrice: null,
    badge: null,
    category: 'decor',
    img: '../images/product 8.png',
    file: 'potty.png',
    rating: 4.2,
    reviews: 15,
    sizes: ['Small', 'Medium'],
    colors: ['#9F9F9F', '#2A2A2A', '#B88E2F'],
    tags: ['Decor', 'Garden', 'Home', 'Shop']
  }
];

// Repeated 6x (48 items total) — same pattern as the reference design, which
// cycles the same product set across every row/page. At 16 per page that's
// exactly 3 full pages, matching the "1 2 3 Next" pagination in the design.
const PRODUCTS = Array.from({ length: 6 }, (_, batch) =>
  BASE_PRODUCTS.map((p, i) => ({ ...p, id: batch * BASE_PRODUCTS.length + i + 1 }))
).flat();

function formatRupiah(n) {
  return 'Rp ' + n.toLocaleString('id-ID');
}

// Looks up a product by its unique id (1-48, whatever ?id= is in the URL)
// and attaches a gallery + SKU derived from that id. This is the one
// function product.js calls to get everything it needs to render a page.
function getProductById(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return null;

  return {
    ...product,
    // Only one real photo exists per product right now, so the gallery
    // reuses it. Drop real angle/detail shots into this array per product
    // (in BASE_PRODUCTS above) whenever you have them — product.js already
    // renders however many images are in `gallery`.
    gallery: [product.img, product.img, product.img, product.img],
    sku: `${product.name.slice(0, 3).toUpperCase()}-${String(id).padStart(3, '0')}`
  };
}
