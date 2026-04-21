/**
 * Nexus 9 Bite & Bounce Cafe & Grill — app.js
 * Production-Grade JavaScript
 * Security: XSS-safe DOM manipulation, input validation/sanitisation,
 *           honeypot anti-spam, CSP-compatible (no eval/innerHTML with user data)
 */

'use strict';

/* ============================================================
   SECURITY HELPERS
============================================================ */
const Security = (() => {
  /** Escape HTML to prevent XSS */
  function escHtml(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  /** Strip all HTML tags (for safe display of user-supplied text) */
  function stripTags(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/<[^>]*>/g, '').trim();
  }

  /** Sanitise and validate a phone number */
  function sanitisePhone(phone) {
    const cleaned = phone.replace(/[^\d+\s\-().]/g, '').trim();
    return cleaned;
  }

  /** Validate email with RFC-5322-inspired regex (no eval) */
  function isValidEmail(email) {
    return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(email);
  }

  /** Validate phone number (support African formats) */
  function isValidPhone(phone) {
    return /^[+]?[\d\s\-().]{7,20}$/.test(phone.trim());
  }

  /** Limit text length */
  function clamp(str, max) {
    return String(str).substring(0, max);
  }

  return { escHtml, stripTags, sanitisePhone, isValidEmail, isValidPhone, clamp };
})();

/* ============================================================
   DATA — Menu Items (in a real system this comes from an API / CMS)
============================================================ */
const MENU_DATA = [

  // ── FEATURED (shown on home page as Customer Favourites) ──────────────────
  { id:1, featured:true,  category:'lunch',    price:85,  oldPrice:null,
    name:'Goat Jollof Rice',
    desc:'The Accra Lounge showstopper. Party-style Jollof slow-cooked with tender goat meat in a smoky tomato-pepper base. S: ₵85 | L: ₵125',
    tags:['best','hot'],   img:'media__1776653816382.jpg', sizes:{S:85,L:125} },

  { id:2, featured:true,  category:'lunch',    price:105, oldPrice:null,
    name:'Banku & Tilapia',
    desc:'A true Ghanaian icon. Soft fermented banku + charcoal-grilled whole tilapia with spicy pepper sauce, fresh onions & tomatoes. S: ₵105 | L: ₵145',
    tags:['best','spicy'], img:'media__1776652075427.jpg', sizes:{S:105,L:145} },

  { id:3, featured:true,  category:'lunch',    price:65,  oldPrice:null,
    name:'Ghanaian Style Noodles',
    desc:'Stir-fried Indomie the Accra way — tossed with cabbage, peppers, carrots, egg & your choice of chicken, beef, or sausage. S: ₵65 | L: ₵105',
    tags:['best','new'],   img:'media__1776653468801.jpg', sizes:{S:65,L:105} },

  { id:4, featured:true,  category:'lunch',    price:85,  oldPrice:null,
    name:'Chicken Fried Rice',
    desc:'Ghanaian fried rice with ginger, garlic, spring onions, carrots & flame-grilled chicken breast. Served with coleslaw & shito. S: ₵85 | L: ₵115',
    tags:['best'],         img:'media__1776651726710.jpg', sizes:{S:85,L:115} },

  { id:20, featured:false, category:'breakfast', price:45,  oldPrice:null,
    name:'Yam Chips',
    desc:'Crispy thick-cut Ghanaian yam chips served with spicy glazed chicken wings and a side of fresh pepper sauce.',
    tags:['hot'],          img:'media__1776654207320.jpg', sizes:null },
  // ── BREAKFAST AND LUNCH ──────────────────────────────────────────────────────────────
  { id:11, featured:false, category:'lunch',    price:65,  oldPrice:null,
    name:'Chicken & Fries',
    desc:'Crispy golden fries with juicy flame-grilled chicken seasoned with Ghanaian spice blend. Served with coleslaw & spicy dipping sauce. S: ₵65 | L: ₵85',
    tags:['hot'],          img:'chicken_fries.jpg', sizes:{S:65,L:85} },

  { id:12, featured:false, category:'lunch',    price:70,  oldPrice:null,
    name:'Chicken Grills',
    desc:'Juicy grilled chicken leg and thigh. Smoky and rich in flavour, perfect for a hearty lunch or evening meal.',
    tags:['best'],         img:'media__1776655093723.jpg', sizes:null },


  { id:17, featured:false, category:'dinner',   price:90,  oldPrice:null,
    name:'Sausage Kebabs',
    desc:'Juicy grilled sausage and vegetable skewers. Glazed with a smoky barbecue dipping sauce. A fantastic evening treat!',
    tags:['spicy','new'],  img:'media__1776654137633.jpg', sizes:null },
  // ── LOCAL DRINKS ─────────────────────────────────────────────────────────
  { id:21, featured:false, category:'local_drinks',   price:25,  oldPrice:null,
    name:'Pineapple Mint Juice',
    desc:'Cold-pressed fresh pineapple blended with garden mint leaves. Cool, tropical, and utterly refreshing. No added sugar. Served iced.',
    tags:['new','best'],   img:'pineapple_mint.jpg', sizes:null },

  { id:22, featured:false, category:'local_drinks',   price:25,  oldPrice:null,
    name:'Pineapple Orange Juice',
    desc:'A bright citrus blend of fresh pineapple and sweet oranges. Naturally energising and full of tropical flavour. Served chilled.',
    tags:['new'],          img:'pineapple_orange.jpg', sizes:null },

  { id:23, featured:false, category:'local_drinks',   price:20,  oldPrice:null,
    name:'Fresh Pineapple Juice',
    desc:'Pure cold-pressed pineapple with a hint of natural ginger. 100% fresh, zero sugar. Ghana\'s favourite daily refreshment.',
    tags:[],               img:'pineapple_juice.jpg', sizes:null },

  { id:24, featured:false, category:'local_drinks',   price:15,  oldPrice:null,
    name:'Sobolo (Hibiscus)',
    desc:'Traditional Ghanaian hibiscus flower drink brewed with ginger, cloves & spices. Deep red, tart & incredibly refreshing over ice.',
    tags:['best'],         img:'local_drink_sobolo.png', sizes:null },

  { id:25, featured:false, category:'local_drinks',   price:30,  oldPrice:null,
    name:'Chapman',
    desc:'The West African mocktail icon — Fanta + Sprite + Ribena + Angostura bitters, fresh lime, cucumber slices & mint. Served in a tall iced glass.',
    tags:['new','hot'],    img:'chapman.jpg', sizes:null },

  { id:26, featured:false, category:'local_drinks',   price:18,  oldPrice:null,
    name:'Fresh Coconut Water',
    desc:'Chilled, pure coconut water straight from the coconut. Naturally sweet, hydrating & perfect on a warm Accra afternoon.',
    tags:[],               img:'coconut_water.jpg', sizes:null },

  { id:27, featured:false, category:'local_drinks',   price:22,  oldPrice:null,
    name:'Watermelon & Ginger Juice',
    desc:'Fresh blended watermelon with a zing of ginger root. Bright pink, sweet, slightly spicy and deeply refreshing — a summer favourite.',
    tags:['new'],          img:'watermelon_ginger.jpg', sizes:null },

  // ── INTERNATIONAL DRINKS ────────────────────────────────────────────────
  { id:271, featured:false, category:'intl_drinks',   price:15,  oldPrice:null,
    name:'Coca-Cola / Fanta / Sprite',
    desc:'Chilled 330ml glass bottle or can. The classic international refreshment.',
    tags:[],               img:'soda_cans.jpg', sizes:null },

  { id:272, featured:false, category:'intl_drinks',   price:25,  oldPrice:null,
    name:'Malta Guinness',
    desc:'Rich, dark and heavily malted non-alcoholic beverage packed with vitamins. Served ice cold.',
    tags:['best'],         img:'malta_guinness.jpg', sizes:null },

  { id:273, featured:false, category:'intl_drinks',   price:30,  oldPrice:null,
    name:'Heineken Beer',
    desc:'Classic premium Dutch lager. Crisp, clean, and served freezing cold.',
    tags:[],               img:'https://images.unsplash.com/photo-1612528443702-f6741f70a049?auto=format&fit=crop&q=80&w=400', sizes:null },

  { id:274, featured:false, category:'intl_drinks',   price:85,  oldPrice:null,
    name:'Hennessy VS (Shot)',
    desc:'A shot of the world-famous smooth cognac, perfect for rounding off a rich Ghanaian meal.',
    tags:['new'],          img:'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&q=80&w=400', sizes:null },

  // ── DESSERTS ────────────────────────────────────────────────────────────
  { id:28, featured:false, category:'desserts', price:15,  oldPrice:null,
    name:'Bofrot (Donuts)',
    desc:'Warm, fluffy Ghanaian donuts — soft inside, golden outside, dusted with sugar. Made fresh daily. Order them while they last!',
    tags:['best'],         img:'bofrot.jpg', sizes:null },


  { id:30, featured:false, category:'desserts', price:20,  oldPrice:null,
    name:'Kelewele (Spicy Plantains)',
    desc:'Deep-fried ripe plantain cubes loaded with ginger, cloves, cayenne & anise. Spicy, sweet & impossibly moreish.',
    tags:['spicy','new'],  img:'media__1776656654490.jpg', sizes:null },

  { id:301, featured:false, category:'desserts', price:25,  oldPrice:null,
    name:'Sweet Potato Fries',
    desc:'Crispy sweet potato fries served with a tantalizing dipping sauce. The perfect sweet and savoury treat.',
    tags:['new'],          img:'media__1776654833532.jpg', sizes:null },


  // ── COMBOS ──────────────────────────────────────────────────────────────
  { id:33, featured:false, category:'combos',   price:155, oldPrice:180,
    name:'Banku & Tilapia Combo',
    desc:'Large Banku & charcoal-grilled Tilapia + 1 fresh juice of your choice. The ultimate full Ghanaian meal experience at Nexus 9.',
    tags:['deal','hot'],   img:'media__1776652075427.jpg', sizes:null },

  { id:34, featured:false, category:'combos',   price:120, oldPrice:140,
    name:'Noodles + Drink Deal',
    desc:'Large Ghanaian-style noodles + any fresh juice. Quick, big, satisfying — perfect for a working lunch. Available all day.',
    tags:['deal'],         img:'media__1776653468801.jpg', sizes:null },

];

const SPECIALS_DATA = [
  {
    id: 's1',
    name: "Goat Jollof Special",
    desc: 'Large Goat Jollof + Pineapple & Mint Juice. Our most-loved combo at a special price. Grab it before it runs out!',
    price: 100,
    oldPrice: 140,
    discount: '29% OFF',
    img: 'media__1776653816382.jpg',
    tags: ['hot', 'best'],
  },
  {
    id: 's2',
    name: 'Banku & Tilapia Day Deal',
    desc: 'Large Banku & charcoal-grilled Tilapia + fresh Sobolo drink. The ultimate Ghanaian combo experience!',
    price: 130,
    oldPrice: 175,
    discount: '26% OFF',
    img: 'media__1776652075427.jpg',
    tags: ['hot', 'spicy'],
  },
  {
    id: 's3',
    name: 'Noodles Power Deal',
    desc: 'Large Ghanaian Noodles + Pineapple & Orange Juice. Quick, satisfying, and value-packed. Available all day!',
    price: 80,
    oldPrice: 115,
    discount: '30% OFF',
    img: 'media__1776653468801.jpg',
    tags: ['new', 'best'],
  },
];

const REVIEWS_DATA = [
  {
    name: 'Catherine-Louisa Naana Andoh', location: 'Accra, Ghana', stars: 5,
    text: 'Had an amazing time there with my team. Playing games and enjoying the cocktail. I genuinely recommend the Chinese fried rice, it is divine😊',
    avatar: 'C',
  },
  {
    name: 'Faithfulness Chukwurah', location: 'Accra, Ghana', stars: 5,
    text: 'Games were dope. It was a fun enviroment. I highly recommend their spaces. Will be coming back for a picnic soon.',
    avatar: 'F',
  },
  {
    name: 'Kwaku A. Darko', location: 'Accra, Ghana', stars: 5,
    text: 'Games were fun. The boys and i had fun. Had so much to do. Definitely coming back',
    avatar: 'K',
  },
  {
    name: 'Abena Owusu', location: 'East Legon, Accra', stars: 5,
    text: 'The Goat Jollof at Nexus 9 is unreal! That smoky party flavour is exactly what I\'ve been looking for. The vibe is great too — love the lounge setting. 10/10!',
    avatar: 'A',
  },
  {
    name: 'Kwame Asante', location: 'Osu, Accra', stars: 5,
    text: 'Banku and Tilapia here is something else! The fish was perfectly grilled and the banku was soft and tangy. Ordered via WhatsApp — super fast and easy. Will be back!',
    avatar: 'K',
  },
  {
    name: 'Ama Serwaa', location: 'Airport Residential', stars: 5,
    text: 'Had the Ghanaian Noodles and Chapman at Nexus 9 — wow! The noodles were perfectly spiced and the Chapman was refreshing. Great spot for a chill lunch. Highly recommend!',
    avatar: 'A',
  },
];

/* ============================================================
   STATE
============================================================ */
const State = {
  cart: [],          // [{id, name, price, img, qty}]
  wishlist: new Set(),
  currentModal: null,
  reviewIdx: 0,
  reviewsPerPage: 3,
  searchQuery: '',
  activeCategory: 'all',
  priceFilter: 'all',
};

/* ============================================================
   UTILITY FUNCTIONS
============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v; // only used with trusted data
    else e.setAttribute(k, v);
  }
  children.flat().forEach(c => e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
  return e;
}

function formatPrice(p) {
  return `₵${parseFloat(p).toFixed(2)}`;
}

function showToast(msg, type = 'info') {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = Security.stripTags(msg);
  toast.className = `toast ${type} show`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

/* ============================================================
   SCROLL REVEAL
============================================================ */
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) {
    $$('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  $$('.reveal').forEach(el => io.observe(el));
}

/* ============================================================
   NAVIGATION
============================================================ */
function initNav() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');
  const overlay   = $('#mobileOverlay');

  // Scroll styles
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    navbar.classList.toggle('scrolled', s > 40);
    // Show/hide scroll-to-top FAB
    const fab = $('#fabScrollTop');
    if (fab) {
      s > 400 ? fab.removeAttribute('hidden') : fab.setAttribute('hidden', '');
    }
    lastScroll = s;
  }, { passive: true });

  // Hamburger toggle
  function toggleMenu(open) {
    navLinks.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    overlay.classList.toggle('active', open);
    overlay.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMenu(!navLinks.classList.contains('open')));
  overlay.addEventListener('click', () => toggleMenu(false));

  // Close on nav link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      toggleMenu(false);
      closeModal();
    }
  });

  // Active link on scroll
  const sections = ['home','featured','specials','menu','order','location','reviews','contact'];
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        $$('.nav-link').forEach(link => {
          link.classList.toggle('active', link.dataset.section === id || link.dataset.section === id);
        });
      }
    });
  }, { threshold: 0.35, rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))}px 0px 0px 0px` });

  sections.forEach(id => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}

/* ============================================================
   HERO
============================================================ */
function initHero() {
  const bg = $('.hero-bg');
  if (!bg) return;
  const img = new Image();
  img.onload = () => bg.classList.add('loaded');
  img.src = bg.style.backgroundImage.replace(/url\(["']?(.*?)["']?\)/, '$1') || 'hero_bg.png';
  bg.classList.add('loaded');

  $('#footerYear').textContent = new Date().getFullYear();
}

/* ============================================================
   FOOD VISUAL MAP — emoji + gradient per dish + real images
============================================================ */
const FOOD_VISUALS = {
  // Featured / Lunch
  'Goat Jollof Rice':            { img: 'media__1776653816382.jpg', emoji: '🍛', grad: 'linear-gradient(135deg,#8B2500 0%,#C0392B 50%,#E67E22 100%)' },
  'Banku & Tilapia':             { img: 'media__1776652075427.jpg', emoji: '🐟', grad: 'linear-gradient(135deg,#0D4F6C 0%,#0E7B8A 50%,#1ABC9C 100%)' },
  'Ghanaian Style Noodles':      { img: 'media__1776653468801.jpg', emoji: '🍜', grad: 'linear-gradient(135deg,#7B4A00 0%,#C47A00 50%,#E8A000 100%)' },
  'Chicken Fried Rice':          { img: 'media__1776651726710.jpg', emoji: '🍳', grad: 'linear-gradient(135deg,#5C3A00 0%,#A0611A 50%,#D4A017 100%)' },
  'Jollof & Grilled Chicken':    { img: 'media__1776651446365.jpg', emoji: '🍱', grad: 'linear-gradient(135deg,#6B0000 0%,#A0111F 50%,#C85000 100%)' },
  'Chicken & Fries':             { img: 'chicken_fries.jpg', emoji: '🍗', grad: 'linear-gradient(135deg,#1A4A00 0%,#2E7D32 50%,#66BB6A 100%)' },
  'Chicken Grills':              { img: 'media__1776655093723.jpg', emoji: '🍖', grad: 'linear-gradient(135deg,#3E1A00 0%,#7B3600 50%,#BF6000 100%)' },
  // Breakfast
  'Yam Chips':                   { img: 'media__1776654207320.jpg', emoji: '🍠', grad: 'linear-gradient(135deg,#4A3A00 0%,#8B7000 50%,#D4A017 100%)' },
  // Dinner
  'Sausage Kebabs':              { img: 'media__1776654137633.jpg', emoji: '🍢', grad: 'linear-gradient(135deg,#3E0000 0%,#7B1A00 50%,#BF360C 100%)' },
  // Drinks (Local & Int'l)
  'Pineapple Mint Juice':        { img: 'pineapple_mint.jpg', emoji: '🍍', grad: 'linear-gradient(135deg,#1A4700 0%,#33691E 50%,#7CB342 100%)' },
  'Pineapple Orange Juice':      { img: 'pineapple_orange.jpg', emoji: '🍊', grad: 'linear-gradient(135deg,#5C2A00 0%,#9C4B00 50%,#E65100 100%)' },
  'Fresh Pineapple Juice':       { img: 'pineapple_juice.jpg', emoji: '🥤', grad: 'linear-gradient(135deg,#4A3A00 0%,#8B7000 50%,#F9A825 100%)' },
  'Sobolo (Hibiscus)':           { img: 'local_drink_sobolo.png', emoji: '🌺', grad: 'linear-gradient(135deg,#4A0029 0%,#880E4F 50%,#C2185B 100%)' },
  'Chapman':                     { img: 'chapman.jpg', emoji: '🍹', grad: 'linear-gradient(135deg,#004D40 0%,#00695C 50%,#26A69A 100%)' },
  'Fresh Coconut Water':         { img: 'coconut_water.jpg', emoji: '🥥', grad: 'linear-gradient(135deg,#0D3B00 0%,#1B5E20 50%,#A5D6A7 100%)' },
  'Watermelon & Ginger Juice':   { img: 'watermelon_ginger.jpg', emoji: '🍉', grad: 'linear-gradient(135deg,#4A0000 0%,#B71C1C 50%,#EF5350 100%)' },
  'Coca-Cola / Fanta / Sprite':  { img: 'soda_cans.jpg', emoji: '🥤', grad: 'linear-gradient(135deg,#B71C1C 0%,#E53935 50%,#F44336 100%)' },
  'Malta Guinness':              { img: 'malta_guinness.jpg', emoji: '🍺', grad: 'linear-gradient(135deg,#3E2723 0%,#4E342E 50%,#5D4037 100%)' },
  'Heineken Beer':               { img: 'https://images.unsplash.com/photo-1612528443702-f6741f70a049?auto=format&fit=crop&q=80&w=400', emoji: '🍻', grad: 'linear-gradient(135deg,#1B5E20 0%,#2E7D32 50%,#43A047 100%)' },
  'Hennessy VS (Shot)':          { img: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&q=80&w=400', emoji: '🥃', grad: 'linear-gradient(135deg,#5D4037 0%,#8D6E63 50%,#A1887F 100%)' },
  // Desserts
  'Bofrot (Donuts)':             { img: 'bofrot.jpg', emoji: '🍩', grad: 'linear-gradient(135deg,#5C3200 0%,#8D4B00 50%,#D48000 100%)' },
  'Kelewele (Spicy Plantains)':  { img: 'media__1776656654490.jpg', emoji: '🌶️', grad: 'linear-gradient(135deg,#4A0000 0%,#8B0000 50%,#D32F2F 100%)' },
  'Sweet Potato Fries':          { img: 'media__1776654833532.jpg', emoji: '🍟', grad: 'linear-gradient(135deg,#8B3A00 0%,#D46A00 50%,#E68A00 100%)' },

  // Combos
  'Jollof + Drink Deal':         { img: 'https://images.unsplash.com/photo-1567620832903-9fc6eebc257c?auto=format&fit=crop&q=80&w=400', emoji: '🎉', grad: 'linear-gradient(135deg,#7A1500 0%,#B71C1C 50%,#FF8F00 100%)' },
  'Banku & Tilapia Combo':       { img: 'media__1776652075427.jpg', emoji: '🏆', grad: 'linear-gradient(135deg,#004D5C 0%,#00838F 50%,#FFB300 100%)' },
  'Noodles + Drink Deal':        { img: 'media__1776653468801.jpg', emoji: '🍜', grad: 'linear-gradient(135deg,#4A2E00 0%,#8B5E00 50%,#F59F00 100%)' },
  'Group Feast (4 People)':      { img: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&q=80&w=600', emoji: '🥳', grad: 'linear-gradient(135deg,#1A0047 0%,#6200EA 50%,#FF6D00 100%)' },
  // Specials
  'Goat Jollof Special':         { img: 'media__1776653816382.jpg', emoji: '⭐', grad: 'linear-gradient(135deg,#7A1500 0%,#B71C1C 50%,#FF8F00 100%)' },
  'Banku & Tilapia Day Deal':    { img: 'media__1776652075427.jpg', emoji: '🔥', grad: 'linear-gradient(135deg,#004D5C 0%,#00838F 50%,#FFB300 100%)' },
  'Noodles Power Deal':          { img: 'media__1776653468801.jpg', emoji: '💥', grad: 'linear-gradient(135deg,#4A2E00 0%,#8B5E00 50%,#F59F00 100%)' },
};

function getFoodVisual(name) {
  if (FOOD_VISUALS[name]) return FOOD_VISUALS[name];
  // Fallback — match by keyword
  const n = name.toLowerCase();
  if (n.includes('jollof'))    return { emoji:'🍛', grad:'linear-gradient(135deg,#8B2500,#E67E22)' };
  if (n.includes('banku'))     return { emoji:'🐟', grad:'linear-gradient(135deg,#0D4F6C,#1ABC9C)' };
  if (n.includes('noodle'))    return { emoji:'🍜', grad:'linear-gradient(135deg,#7B4A00,#E8A000)' };
  if (n.includes('rice'))      return { emoji:'🍚', grad:'linear-gradient(135deg,#5C3A00,#D4A017)' };
  if (n.includes('chicken'))   return { emoji:'🍗', grad:'linear-gradient(135deg,#3E1A00,#BF6000)' };
  if (n.includes('fish') || n.includes('tilapia')) return { emoji:'🐟', grad:'linear-gradient(135deg,#00363A,#00897B)' };
  if (n.includes('juice') || n.includes('drink') || n.includes('sobolo') || n.includes('chapman') || n.includes('coconut') || n.includes('watermelon'))
                               return { emoji:'🥤', grad:'linear-gradient(135deg,#1B5E20,#43A047)' };
  if (n.includes('donut') || n.includes('bofrot') || n.includes('chin') || n.includes('dessert') || n.includes('cream') || n.includes('kelewele'))
                               return { emoji:'🍰', grad:'linear-gradient(135deg,#4A2800,#BF7200)' };
  if (n.includes('combo') || n.includes('deal') || n.includes('feast'))
                               return { emoji:'🎉', grad:'linear-gradient(135deg,#7A1500,#FF8F00)' };
  return { emoji:'🍽️', grad:'linear-gradient(135deg,#1A1815,#3A2E22)' };
}

/* ============================================================
   MEAL CARD BUILDER
============================================================ */
function buildMealCard(meal, isSpecial = false) {
  const card = el('div', {
    class: isSpecial ? 'special-card reveal' : 'meal-card reveal',
    'data-id': meal.id,
    role: 'article',
    'aria-label': `${Security.escHtml(meal.name)} - ${formatPrice(meal.price)}`,
  });

  // ── Visual header (photo if available, else emoji + gradient) ──
  const visual = getFoodVisual(meal.name);
  const imgWrap = el('div', { class: 'meal-card-img' });
  
  if (visual.img) {
    const photo = el('img', {
      src: visual.img,
      alt: Security.escHtml(meal.name),
      loading: 'lazy',
      width: '400',
      height: '300',
    });
    imgWrap.appendChild(photo);
  } else {
    imgWrap.style.background = visual.grad;
    const emojiEl = el('div', { class: 'meal-card-emoji', 'aria-hidden': 'true' });
    emojiEl.textContent = visual.emoji;
    imgWrap.appendChild(emojiEl);
  }

  // Tags
  const tagsWrap = el('div', { class: 'meal-tags' });
  (meal.tags || []).forEach(t => {
    const tagEl = el('span', { class: `tag tag-${t}`, 'aria-label': t });
    const labels = { hot: '🔥 Hot', best: '⭐ Bestseller', new: '✨ New', spicy: '🌶️ Spicy', deal: '💰 Deal' };
    tagEl.textContent = labels[t] || t;
    tagsWrap.appendChild(tagEl);
  });
  imgWrap.appendChild(tagsWrap);

  // Wishlist btn (only for normal cards)
  if (!isSpecial) {
    const wl = el('button', {
      class: `meal-card-wishlist${State.wishlist.has(meal.id) ? ' active' : ''}`,
      'aria-label': `Save ${Security.escHtml(meal.name)} to wishlist`,
      'data-wishlist': meal.id,
    });
    wl.innerHTML = '<i class="fas fa-heart" aria-hidden="true"></i>';
    wl.addEventListener('click', e => {
      e.stopPropagation();
      toggleWishlist(meal.id, wl);
    });
    imgWrap.appendChild(wl);
  }

  card.appendChild(imgWrap);

  // Body
  if (isSpecial) {
    if (meal.discount) {
      const badge = el('div', { class: 'special-badge', text: meal.discount });
      imgWrap.appendChild(badge);
    }

    const content = el('div', { class: 'special-content' });
    content.appendChild(el('h3', { class: 'special-title', text: meal.name }));
    content.appendChild(el('p', { class: 'special-desc', text: meal.desc }));

    const pricing = el('div', { class: 'special-pricing' });
    pricing.appendChild(el('span', { class: 'special-price-new', text: formatPrice(meal.price) }));
    if (meal.oldPrice) {
      pricing.appendChild(el('span', { class: 'special-price-old', text: formatPrice(meal.oldPrice) }));
      const saved = meal.oldPrice - meal.price;
      pricing.appendChild(el('span', { class: 'special-savings', text: `Save ${formatPrice(saved)}` }));
    }
    content.appendChild(pricing);

    const addBtn = el('button', { class: 'btn btn-primary btn-sm', 'data-id': meal.id });
    addBtn.innerHTML = '<i class="fas fa-cart-plus" aria-hidden="true"></i> Add to Order';
    addBtn.addEventListener('click', e => { e.stopPropagation(); addToCart(meal); });
    content.appendChild(addBtn);
    card.appendChild(content);
  } else {
    const body = el('div', { class: 'meal-card-body' });
    body.appendChild(el('h3', { class: 'meal-card-name', text: meal.name }));
    body.appendChild(el('p', { class: 'meal-card-desc', text: meal.desc }));

    const footer = el('div', { class: 'meal-card-footer' });
    const priceWrap = el('div', {});
    if (meal.oldPrice) {
      priceWrap.appendChild(el('span', { class: 'meal-price-old', text: formatPrice(meal.oldPrice) }));
    }
    priceWrap.appendChild(el('div', { class: 'meal-price', text: formatPrice(meal.price) }));
    footer.appendChild(priceWrap);

    const addBtn = el('button', { class: 'meal-card-add', 'aria-label': `Add ${Security.escHtml(meal.name)} to cart` });
    addBtn.innerHTML = '+';
    addBtn.addEventListener('click', e => { e.stopPropagation(); addToCart(meal); });
    footer.appendChild(addBtn);
    body.appendChild(footer);
    card.appendChild(body);
  }

  card.addEventListener('click', () => openMealModal(meal));
  card.addEventListener('keydown', e => { if (e.key === 'Enter') openMealModal(meal); });
  card.setAttribute('tabindex', '0');

  return card;
}

/* ============================================================
   FEATURED GRID
============================================================ */
function renderFeatured() {
  const grid = $('#featuredGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const featured = MENU_DATA.filter(m => m.featured).slice(0, 4);
  featured.forEach(m => {
    const card = buildMealCard(m, false);
    grid.appendChild(card);
  });

  initScrollReveal();
}

/* ============================================================
   SPECIALS
============================================================ */
function renderSpecials() {
  const grid = $('#specialsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  SPECIALS_DATA.forEach(s => {
    const card = buildMealCard(s, true);
    grid.appendChild(card);
  });

  initScrollReveal();
}

/* ============================================================
   COUNTDOWN TIMER
============================================================ */
function initCountdown() {
  function getEndOfDay() {
    const now = new Date();
    const end = new Date(now);
    end.setHours(22, 0, 0, 0); // Specials end at 10 PM
    if (now >= end) end.setDate(end.getDate() + 1);
    return end;
  }

  function tick() {
    const diff = getEndOfDay() - Date.now();
    if (diff <= 0) {
      ['cdHours','cdMinutes','cdSeconds'].forEach(id => {
        const e = document.getElementById(id);
        if (e) e.textContent = '00';
      });
      return;
    }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2, '0');

    const cdH = document.getElementById('cdHours');
    const cdM = document.getElementById('cdMinutes');
    const cdS = document.getElementById('cdSeconds');
    if (cdH) cdH.textContent = pad(h);
    if (cdM) cdM.textContent = pad(m);
    if (cdS) cdS.textContent = pad(s);
  }

  tick();
  setInterval(tick, 1000);
}

/* ============================================================
   MENU RENDERING & FILTERING
============================================================ */
function getFilteredMenu() {
  const query = State.searchQuery.toLowerCase().trim();
  const category = State.activeCategory;
  const price = State.priceFilter;

  return MENU_DATA.filter(m => {
    // Category
    if (category !== 'all' && m.category !== category) return false;
    // Price filter
    if (price === 'budget'  && m.price >= 30) return false;
    if (price === 'mid'     && (m.price < 30 || m.price > 60)) return false;
    if (price === 'premium' && m.price <= 60) return false;
    // Search (safe: we're working on static data, not user-provided HTML)
    if (query) {
      const haystack = `${m.name} ${m.desc} ${m.category} ${m.tags.join(' ')}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function renderMenu() {
  const grid  = $('#menuGrid');
  const empty = $('#menuEmpty');
  if (!grid || !empty) return;

  const items = getFilteredMenu();
  grid.innerHTML = '';

  if (items.length === 0) {
    grid.setAttribute('hidden', '');
    empty.removeAttribute('hidden');
    return;
  }

  grid.removeAttribute('hidden');
  empty.setAttribute('hidden', '');

  items.forEach(m => grid.appendChild(buildMealCard(m, false)));
  initScrollReveal();
}

function initMenuControls() {
  // Category tabs
  $$('.menu-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.menu-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      State.activeCategory = tab.dataset.category;
      renderMenu();
    });
  });

  // Search
  const searchInput = $('#menuSearch');
  const clearBtn    = $('#searchClear');

  let searchTimer;
  searchInput.addEventListener('input', () => {
    // Sanitise search input — only display-safe characters
    const raw = Security.clamp(searchInput.value, 100);
    State.searchQuery = Security.stripTags(raw);
    clearBtn.hidden = !State.searchQuery;

    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderMenu, 250);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    State.searchQuery = '';
    clearBtn.hidden = true;
    renderMenu();
    searchInput.focus();
  });

  // Price filter
  const priceFilter = $('#priceFilter');
  priceFilter.addEventListener('change', () => {
    State.priceFilter = priceFilter.value;
    renderMenu();
  });
}

/* ============================================================
   CART
============================================================ */
function addToCart(meal) {
  const existing = State.cart.find(i => i.id === meal.id);
  if (existing) {
    existing.qty = Math.min(existing.qty + 1, 20);
    showToast(`${Security.stripTags(meal.name)} qty updated (${existing.qty})`, 'info');
  } else {
    State.cart.push({
      id: meal.id,
      name: Security.stripTags(meal.name),
      price: meal.price,
      img: meal.img,
      qty: 1,
    });
    showToast(`${Security.stripTags(meal.name)} added to order!`, 'success');
  }
  renderCart();
  // Auto-scroll to order section if user is on mobile clicking "Add"
  // (optional ergonomic feature – only if order is below)
}

function removeFromCart(id) {
  const idx = State.cart.findIndex(i => i.id === id);
  if (idx !== -1) {
    showToast(`${State.cart[idx].name} removed`, 'info');
    State.cart.splice(idx, 1);
  }
  renderCart();
}

function updateQty(id, delta) {
  const item = State.cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, Math.min(20, item.qty + delta));
  if (item.qty === 0) removeFromCart(id);
  else renderCart();
}

function renderCart() {
  const cartEmpty    = $('#cartEmpty');
  const cartItemsEl  = $('#cartItems');
  const cartSummary  = $('#cartSummary');
  const orderActions = $('#orderActions');
  const orderTypeSelector = $('#orderTypeSelector');
  const orderFormPanel    = $('#orderFormPanel');

  if (!cartEmpty || !cartItemsEl) return;

  const hasItems = State.cart.length > 0;
  cartEmpty.hidden = hasItems;
  cartItemsEl.style.display = hasItems ? 'flex' : 'none';
  if (cartSummary)       cartSummary.hidden = !hasItems;
  if (orderActions)      orderActions.hidden = !hasItems;
  if (orderTypeSelector) orderTypeSelector.hidden = !hasItems;

  if (!hasItems) {
    if (orderFormPanel) orderFormPanel.hidden = true;
    return;
  }

  // Render items
  cartItemsEl.innerHTML = '';
  let subtotal = 0;

  State.cart.forEach(item => {
    subtotal += item.price * item.qty;

    const row = el('div', { class: 'cart-item', 'data-id': item.id });

    const img = el('img', { class: 'cart-item-img', src: item.img, alt: item.name, loading: 'lazy' });
    row.appendChild(img);

    const info = el('div', { class: 'cart-item-info' });
    info.appendChild(el('div', { class: 'cart-item-name', text: item.name }));
    info.appendChild(el('div', { class: 'cart-item-price', text: formatPrice(item.price * item.qty) }));
    row.appendChild(info);

    // Qty control
    const qtyWrap = el('div', { class: 'cart-item-qty' });
    const minus = el('button', { class: 'cart-qty-btn', 'aria-label': `Decrease ${item.name} quantity` });
    minus.innerHTML = '−';
    minus.addEventListener('click', () => updateQty(item.id, -1));
    const val = el('span', { class: 'cart-qty-val', text: String(item.qty) });
    const plus = el('button', { class: 'cart-qty-btn', 'aria-label': `Increase ${item.name} quantity` });
    plus.innerHTML = '+';
    plus.addEventListener('click', () => updateQty(item.id, 1));
    qtyWrap.append(minus, val, plus);
    row.appendChild(qtyWrap);

    // Remove
    const remove = el('button', { class: 'cart-item-remove', 'aria-label': `Remove ${item.name}` });
    remove.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i> <span>Remove</span>';
    remove.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFromCart(item.id);
    });
    row.appendChild(remove);

    cartItemsEl.appendChild(row);
  });

  // Update summary
  const delivery = 5;
  const total    = subtotal + delivery;
  const subEl    = $('#cartSubtotal');
  const totEl    = $('#cartTotal');
  if (subEl) subEl.textContent = formatPrice(subtotal);
  if (totEl) totEl.textContent = formatPrice(total);

  // Show form if delivery selected
  const orderType = $('input[name="orderType"]:checked');
  if (orderFormPanel) {
    orderFormPanel.hidden = !(orderType && orderType.value === 'delivery');
  }
}

function initCart() {
  // Clear cart
  const clearBtn = $('#clearCartBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      State.cart = [];
      renderCart();
      showToast('Cart cleared', 'info');
    });
  }

  // Order type radio
  $$('input[name="orderType"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const fp = $('#orderFormPanel');
      if (fp) fp.hidden = radio.value !== 'delivery';
    });
  });

  // WhatsApp order button
  const waBtn = $('#whatsappOrderBtn');
  if (waBtn) {
    waBtn.addEventListener('click', () => {
      if (State.cart.length === 0) { showToast('Your cart is empty!', 'error'); return; }

      // Validate delivery form if visible
      const orderType = $('input[name="orderType"]:checked');
      const isDelivery = orderType && orderType.value === 'delivery';
      if (isDelivery && !validateDeliveryForm()) {
        showToast('Please fill in all delivery details', 'error');
        return;
      }

      const lines = State.cart.map(i => `• ${i.name} x${i.qty} = ${formatPrice(i.price * i.qty)}`);
      const subtotal = State.cart.reduce((s, i) => s + i.price * i.qty, 0);
      const total    = subtotal + 5;

      let msg = `🍽️ *New Order — Nexus 9 Bite & Bounce*\n\n`;
      msg += lines.join('\n');
      msg += `\n\n📦 *Subtotal:* ${formatPrice(subtotal)}`;
      msg += `\n🚚 *Delivery:* ₵5.00`;
      msg += `\n💰 *Total:* ${formatPrice(total)}`;
      msg += `\n📌 *Type:* ${isDelivery ? 'Delivery' : 'Pickup'}`;

      if (isDelivery) {
        const name    = Security.stripTags($('#custName').value.trim());
        const phone   = Security.sanitisePhone($('#custPhone').value.trim());
        const address = Security.stripTags($('#custAddress').value.trim());
        const notes   = Security.stripTags($('#custNotes').value.trim());
        msg += `\n\n👤 *Name:* ${name}`;
        msg += `\n📞 *Phone:* ${phone}`;
        msg += `\n🏠 *Address:* ${address}`;
        if (notes) msg += `\n📝 *Notes:* ${notes}`;
      }

      const encoded = encodeURIComponent(msg);
      const url     = `https://wa.me/233504399821?text=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
}

/* ============================================================
   DELIVERY FORM VALIDATION
============================================================ */
function validateDeliveryForm() {
  let valid = true;

  function setError(id, errId, msg) {
    const input = document.getElementById(id);
    const errEl = document.getElementById(errId);
    if (!input || !errEl) return;
    if (msg) {
      input.classList.add('invalid');
      errEl.textContent = msg;
      valid = false;
    } else {
      input.classList.remove('invalid');
      errEl.textContent = '';
    }
  }

  const name    = Security.stripTags($('#custName')?.value?.trim() || '');
  const phone   = Security.sanitisePhone($('#custPhone')?.value?.trim() || '');
  const address = Security.stripTags($('#custAddress')?.value?.trim() || '');

  setError('custName', 'custNameErr', !name || name.length < 2 ? 'Please enter your full name.' : '');
  setError('custPhone', 'custPhoneErr', !Security.isValidPhone(phone) ? 'Enter a valid phone number.' : '');
  setError('custAddress', 'custAddressErr', !address || address.length < 5 ? 'Enter your delivery address.' : '');

  return valid;
}

/* ============================================================
   MEAL MODAL
============================================================ */
let _currentModalMeal = null;

function openMealModal(meal) {
  const modal   = $('#mealModal');
  const imgEl   = $('#modalMealImg');
  const nameEl  = document.getElementById('modalMealName');
  const descEl  = $('#modalMealDesc');
  const priceEl = $('#modalMealPrice');
  const tagsEl  = $('#modalTags');
  const qtyInput = document.getElementById('modalQty');

  if (!modal) return;

  _currentModalMeal = meal;

  imgEl.src  = meal.img;
  imgEl.alt  = Security.escHtml(meal.name);
  nameEl.textContent  = meal.name;
  descEl.textContent  = meal.desc;
  priceEl.textContent = formatPrice(meal.price);

  // Tags
  tagsEl.innerHTML = '';
  const tagLabels = { hot: '🔥 Hot', best: '⭐ Bestseller', new: '✨ New', spicy: '🌶️ Spicy', deal: '💰 Deal' };
  (meal.tags || []).forEach(t => {
    const span = el('span', { class: `tag tag-${t}`, text: tagLabels[t] || t });
    tagsEl.appendChild(span);
  });

  qtyInput.value = 1;
  modal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';

  // Focus trap
  setTimeout(() => {
    const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal);
    if (focusable.length) focusable[0].focus();
  }, 100);

  State.currentModal = meal;
}

function closeModal() {
  const modal = $('#mealModal');
  if (!modal) return;
  modal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  _currentModalMeal = null;
  State.currentModal = null;
}

function initModal() {
  const modal     = $('#mealModal');
  const closeBtn  = $('#modalClose');
  const qtyMinus  = $('#qtyMinus');
  const qtyPlus   = $('#qtyPlus');
  const addToCart = $('#modalAddToCart');
  const waBtn     = $('#modalWhatsApp');
  const qtyInput  = document.getElementById('modalQty');

  if (!modal) return;

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  qtyMinus.addEventListener('click', () => {
    const v = parseInt(qtyInput.value);
    if (v > 1) qtyInput.value = v - 1;
  });
  qtyPlus.addEventListener('click', () => {
    const v = parseInt(qtyInput.value);
    if (v < 20) qtyInput.value = v + 1;
  });

  addToCart.addEventListener('click', () => {
    if (!_currentModalMeal) return;
    const qty = parseInt(qtyInput.value) || 1;
    for (let i = 0; i < qty; i++) addToCartFn(_currentModalMeal);
    closeModal();
  });

  // Helper to add multiple
  function addToCartFn(meal) {
    const existing = State.cart.find(i => i.id === meal.id);
    if (existing) existing.qty = Math.min(existing.qty + 1, 20);
    else State.cart.push({ id: meal.id, name: Security.stripTags(meal.name), price: meal.price, img: meal.img, qty: 1 });
    renderCart();
  }

  waBtn.addEventListener('click', () => {
    if (!_currentModalMeal) return;
    const qty = parseInt(qtyInput.value) || 1;
    const meal = _currentModalMeal;
    const msg = `🍽️ *Order from Nexus 9 Bite & Bounce*\n\n• ${meal.name} x${qty} = ${formatPrice(meal.price * qty)}\n\nI would like to order this meal. Please confirm availability and delivery details.`;
    window.open(`https://wa.me/233504399821?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  });
}

/* ============================================================
   WISHLIST
============================================================ */
function toggleWishlist(id, btnEl) {
  if (State.wishlist.has(id)) {
    State.wishlist.delete(id);
    btnEl.classList.remove('active');
    showToast('Removed from wishlist', 'info');
  } else {
    State.wishlist.add(id);
    btnEl.classList.add('active');
    showToast('Saved to wishlist! ❤️', 'success');
  }
}

/* ============================================================
   REVIEWS CAROUSEL
============================================================ */
function initReviews() {
  const track     = $('#reviewsTrack');
  const dotsWrap  = $('#reviewsDots');
  const prevBtn   = $('#reviewsPrev');
  const nextBtn   = $('#reviewsNext');

  if (!track) return;

  // Render review cards
  REVIEWS_DATA.forEach(r => {
    const card = el('div', { class: 'review-card reveal', role: 'article', 'aria-label': `Review by ${r.name}` });

    const stars = el('div', { class: 'review-stars', 'aria-label': `${r.stars} out of 5 stars` });
    stars.textContent = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);

    const text  = el('p', { class: 'review-text', text: r.text });
    const reviewer = el('div', { class: 'reviewer' });

    const avatar = el('div', { class: 'reviewer-avatar', 'aria-hidden': 'true', text: r.avatar });
    const info   = el('div', {});
    info.appendChild(el('div', { class: 'reviewer-name', text: r.name }));
    info.appendChild(el('div', { class: 'reviewer-location', text: r.location }));
    reviewer.append(avatar, info);

    card.append(stars, text, reviewer);
    track.appendChild(card);
  });

  // Dots
  const totalPages = Math.ceil(REVIEWS_DATA.length / getItemsPerPage());
  for (let i = 0; i < totalPages; i++) {
    const dot = el('button', {
      class: `carousel-dot${i === 0 ? ' active' : ''}`,
      role: 'tab',
      'aria-selected': i === 0 ? 'true' : 'false',
      'aria-label': `Go to review page ${i + 1}`,
    });
    dot.addEventListener('click', () => goToPage(i));
    dotsWrap.appendChild(dot);
  }

  function getItemsPerPage() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
  }

  function goToPage(idx) {
    const per   = getItemsPerPage();
    const cards = $$('.review-card', track);
    const cardW = cards[0]?.offsetWidth || 300;
    const gap   = 24;
    const offset = idx * per * (cardW + gap);
    track.style.transform = `translateX(-${offset}px)`;
    State.reviewIdx = idx;

    $$('.carousel-dot', dotsWrap).forEach((d, i) => {
      d.classList.toggle('active', i === idx);
      d.setAttribute('aria-selected', String(i === idx));
    });
  }

  function goNext() {
    const per   = getItemsPerPage();
    const pages = Math.ceil(REVIEWS_DATA.length / per);
    goToPage((State.reviewIdx + 1) % pages);
  }
  function goPrev() {
    const per   = getItemsPerPage();
    const pages = Math.ceil(REVIEWS_DATA.length / per);
    goToPage((State.reviewIdx - 1 + pages) % pages);
  }

  if (prevBtn) prevBtn.addEventListener('click', goPrev);
  if (nextBtn) nextBtn.addEventListener('click', goNext);

  // Auto-rotate
  let autoTimer = setInterval(goNext, 5000);
  track.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.addEventListener('mouseleave', () => { autoTimer = setInterval(goNext, 5000); });

  // Touch support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? goNext() : goPrev();
  });

  // Resize recalculate
  window.addEventListener('resize', () => {
    goToPage(0);
    State.reviewIdx = 0;
  }, { passive: true });

  initScrollReveal();
}

/* ============================================================
   CONTACT FORM — Validation & Submission
============================================================ */
function initContactForm() {
  const form       = $('#contactForm');
  const submitBtn  = $('#contactSubmitBtn');
  const msgArea    = $('#contactMessage');
  const charCount  = $('#contactMessageCount');

  if (!form) return;

  // Character counter
  if (msgArea && charCount) {
    msgArea.addEventListener('input', () => {
      charCount.textContent = `${msgArea.value.length} / 1000`;
    });
  }

  function clearErrors() {
    $$('.field-error', form).forEach(e => { e.textContent = ''; });
    $$('.invalid', form).forEach(i => i.classList.remove('invalid'));
  }

  function setError(fieldId, errId, msg) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errId);
    if (field) field.classList.toggle('invalid', !!msg);
    if (err)   err.textContent = msg || '';
    if (msg)   return false;
    return true;
  }

  function validateForm() {
    clearErrors();
    let ok = true;

    // Name
    const name = Security.stripTags($('#contactName')?.value?.trim() || '');
    if (!name || name.length < 2) {
      setError('contactName', 'contactNameErr', 'Please enter your full name.');
      ok = false;
    }

    // Phone
    const phone = Security.sanitisePhone($('#contactPhone')?.value?.trim() || '');
    if (!Security.isValidPhone(phone)) {
      setError('contactPhone', 'contactPhoneErr', 'Enter a valid phone number.');
      ok = false;
    }

    // Email (optional, but validate if filled)
    const email = ($('#contactEmail')?.value?.trim() || '');
    if (email && !Security.isValidEmail(email)) {
      setError('contactEmail', 'contactEmailErr', 'Enter a valid email address.');
      ok = false;
    }

    // Subject
    const subject = $('#contactSubject')?.value || '';
    if (!subject) {
      setError('contactSubject', 'contactSubjectErr', 'Please select a subject.');
      ok = false;
    }

    // Message
    const msg = Security.stripTags(msgArea?.value?.trim() || '');
    if (!msg || msg.length < 10) {
      setError('contactMessage', 'contactMessageErr', 'Please write a message (at least 10 characters).');
      ok = false;
    }

    return ok;
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Honeypot check (anti-bot)
    const hp = document.getElementById('_hp_name');
    if (hp && hp.value.trim() !== '') {
      // Bot detected — silently reject
      showFormSuccess();
      return;
    }

    if (!validateForm()) return;

    // Show loading state
    const btnText    = $('.btn-text', submitBtn);
    const btnLoading = $('.btn-loading', submitBtn);
    submitBtn.disabled = true;
    if (btnText)    btnText.hidden = true;
    if (btnLoading) btnLoading.hidden = false;

    // Simulate async submit (replace with real API call in production)
    await new Promise(r => setTimeout(r, 1500));

    submitBtn.disabled = false;
    if (btnText)    btnText.hidden = false;
    if (btnLoading) btnLoading.hidden = true;

    // Build WhatsApp fallback message
    const name    = Security.stripTags($('#contactName').value.trim());
    const phone   = Security.sanitisePhone($('#contactPhone').value.trim());
    const subject = $('#contactSubject').value;
    const msg     = Security.stripTags(msgArea.value.trim());

    const waMsg = `📩 *Customer Inquiry — Nexus 9 Bite & Bounce*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n📌 *Subject:* ${subject}\n\n💬 *Message:*\n${msg}`;
    const waUrl = `https://wa.me/233504399821?text=${encodeURIComponent(waMsg)}`;

    showFormSuccess();
    form.reset();
    if (charCount) charCount.textContent = '0 / 1000';

    // Open WhatsApp with message as backup channel
    setTimeout(() => window.open(waUrl, '_blank', 'noopener,noreferrer'), 800);
  });

  function showFormSuccess() {
    const successEl = $('#contactSuccess');
    if (successEl) {
      successEl.removeAttribute('hidden');
      setTimeout(() => successEl.setAttribute('hidden', ''), 6000);
    }
    showToast('Message sent successfully! 🎉', 'success');
  }
}

/* ============================================================
   FLOATING BUTTONS
============================================================ */
function initFABs() {
  const scrollTop = $('#fabScrollTop');
  if (scrollTop) {
    scrollTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ============================================================
   LAZY LOADING IMAGES (IntersectionObserver)
============================================================ */
function initLazyImages() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          delete img.dataset.src;
        }
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  $$('img[data-src]').forEach(img => io.observe(img));
}

/* ============================================================
   NAVIGATION SMOOTH SCROLL (polyfill for older browsers)
============================================================ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').substring(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 70;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 8;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   ACCESSIBILITY — Skip link, focus management
============================================================ */
function initA11y() {
  // Add skip-link dynamically
  const skip = el('a', {
    href: '#menu',
    class: 'sr-only',
    style: 'position:fixed;top:1rem;left:1rem;z-index:9999;background:var(--clr-primary);color:white;padding:0.5rem 1rem;border-radius:4px;',
  });
  skip.textContent = 'Skip to menu';
  skip.addEventListener('focus', () => { skip.style.clip = 'unset'; skip.style.width = 'auto'; skip.style.height = 'auto'; });
  skip.addEventListener('blur', () => { skip.style.clip = ''; });
  document.body.prepend(skip);
}

/* ============================================================
   INIT
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initA11y();
  initNav();
  initHero();
  renderFeatured();
  renderSpecials();
  initCountdown();
  renderMenu();
  initMenuControls();
  initCart();
  initModal();
  initReviews();
  initReviewsForm();
  initContactForm();
  initFABs();
  initSmoothScroll();
  initLazyImages();
  initScrollReveal();

  // Performance: preload hero image
  const heroLink = el('link', { rel: 'preload', as: 'image', href: 'hero_bg.png', fetchpriority: 'high' });
  document.head.appendChild(heroLink);

  console.log('%c🔥 Nexus 9 Bite & Bounce — Loaded Successfully', 'color: #F57C00; font-size: 16px; font-weight: bold;');
});

/**
 * ============================================================
 * CUSTOMER REVIEW FORM
 * ============================================================
 */
function initReviewsForm() {
  const openBtn = $('#openReviewFormBtn');
  const closeBtn = $('#closeReviewFormBtn');
  const container = $('#reviewFormContainer');
  const form = $('#customerReviewForm');

  if (!openBtn || !form) return;

  openBtn.addEventListener('click', () => {
    container.hidden = false;
    openBtn.style.display = 'none';
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  closeBtn.addEventListener('click', () => {
    container.hidden = true;
    openBtn.style.display = 'inline-flex';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const ratingInput = form.querySelector('input[name="rating"]:checked');
    const nameInput = $('#revName');
    const textInput = $('#revText');
    
    // Clear errors
    $$('.field-error').forEach(el => el.textContent = '');

    let hasError = false;
    if (!ratingInput) { $('#ratingErr').textContent = 'Please choose a rating.'; hasError = true; }
    if (!nameInput.value.trim()) { $('#revNameErr').textContent = 'Name is required.'; hasError = true; }
    if (textInput.value.length < 5) { $('#revTextErr').textContent = 'Review is too short.'; hasError = true; }

    if (hasError) return;

    const submitBtn = $('#submitReviewBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Submitting...';

    // Simulate backend submission
    await new Promise(r => setTimeout(r, 1200));

    const name = Security.escHtml(nameInput.value.trim());
    const rating = ratingInput.value;
    
    showToast(`🌟 Thank you, ${name}! Your review has been submitted.`);
    
    // Optional: Share via WhatsApp
    const waMsg = `📢 *New Review for Nexus 9*\n\nRating: ${rating}/5 ⭐\nFrom: ${name}\n\n"${textInput.value.trim()}"`;
    const waUrl = `https://wa.me/233504399821?text=${encodeURIComponent(waMsg)}`;
    
    setTimeout(() => {
      if (confirm('Review sent! Would you like to share it on WhatsApp too?')) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
      form.reset();
      container.hidden = true;
      openBtn.style.display = 'inline-flex';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Review';
    }, 500);
  });
}
