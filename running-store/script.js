/* ==========================================================
   RUNNING PRODUCT PAGE — SCRIPT
   Plain JS, no framework/build step. Organized as:
     1. Data
     2. State
     3. Render helpers (build DOM from data)
     4. Feature modules (each wires up one piece of the page)
     5. Bootstrap
   ========================================================== */

/* ---------------------------------------------------------
   1. DATA
--------------------------------------------------------- */

// Local catalog images can be replaced with a client's licensed photography.
const GALLERY_VIEWS = ['side', 'angle', 'top', 'sole'];
const PRODUCT_IMAGE_IDS = GALLERY_VIEWS.map((view) => `black-${view}`);

function thumbUrl(id) { return `./${id}.webp`; }
function heroUrl(id) { return thumbUrl(id); }

const COLORWAYS = [
  { style: 'CZ1884-001', label: 'Black/Dark Smoke Grey/White', id: 'grey-side',
    price: 84.97, originalPrice: 100, discount: '15% off', reviewCount: 0, rating: 0, highlyRated: false },
  { style: 'CZ1884-006', label: 'Black/Dark Smoke Grey/Black', id: 'black-side', current: true,
    price: 84.97, originalPrice: 100, discount: '15% off', reviewCount: 6, rating: 4.5, highlyRated: true },
  { style: 'CZ1884-007', label: 'Anthracite/Medium Ash/Kumquat/Blackened Blue', id: 'ash-side',
    price: 84.97, originalPrice: 100, discount: '15% off', reviewCount: 0, rating: 0, highlyRated: false },
  { style: 'CZ1884-010', label: 'Phantom/Sail/Black', id: 'sail-side',
    price: 79.97, originalPrice: 100, discount: '20% off', reviewCount: 0, rating: 0, highlyRated: false },
];

// Real size run for this style, including which sizes are out of stock.
const SIZES = [
  { value: '6', label: 'M 6 / W 7.5', disabled: true },
  { value: '6.5', label: 'M 6.5 / W 8', disabled: true },
  { value: '7', label: 'M 7 / W 8.5' },
  { value: '7.5', label: 'M 7.5 / W 9' },
  { value: '8', label: 'M 8 / W 9.5' },
  { value: '8.5', label: 'M 8.5 / W 10' },
  { value: '9', label: 'M 9 / W 10.5' },
  { value: '9.5', label: 'M 9.5 / W 11' },
  { value: '10', label: 'M 10 / W 11.5' },
  { value: '10.5', label: 'M 10.5 / W 12' },
  { value: '11', label: 'M 11 / W 12.5' },
  { value: '11.5', label: 'M 11.5 / W 13' },
  { value: '12', label: 'M 12 / W 13.5' },
  { value: '12.5', label: 'M 12.5 / W 14', disabled: true },
  { value: '13', label: 'M 13 / W 14.5', disabled: true },
  { value: '14', label: 'M 14 / W 15.5', disabled: true },
  { value: '15', label: 'M 15 / W 16.5', disabled: true },
];

const REVIEWS = [
  { author: 'Demo Runner A', date: 'Oct 12', rating: 5, title: 'Flexible forefoot', text: 'Comfortable during short weekday runs and warm-ups.' },
  { author: 'Demo Runner B', date: 'Oct 8', rating: 4, title: 'Close fit', text: 'The knit upper fits snugly. Check the size guide if you usually buy a wider shoe.' },
  { author: 'Demo Runner C', date: 'Oct 2', rating: 5, text: 'The flexible sole feels light on short pavement runs.' },
  { author: 'Demo Runner D', date: 'Sep 28', rating: 4, text: 'Worked best for an easy session, not a long-distance run.' },
  { author: 'Demo Runner E', date: 'Sep 25', rating: 4, text: 'The heel tab makes these easy to slip on.' },
  { author: 'Demo Runner F', date: 'Sep 19', rating: 5, text: 'Easy to pack for a trip and comfortable to walk in.' },
].map((review) => ({ ...review, style: 'CZ1884-006' }));

const GALLERY_VIEW_LABELS = ['Side profile', 'Three-quarter view', 'Top view', 'Outsole'];

const EPDP_BLOCKS = [
  {
    view: 'angle',
    alt: 'Three-quarter view of the selected running shoe',
    heading: 'Built for easy runs',
    text: 'A low profile and flexible construction make this shoe suited to easy runs and warm-ups.',
  },
  {
    view: 'sole',
    alt: 'Underside of the shoe showing the sole grooves',
    heading: 'Flexible cushioning',
    text: 'Deep grooves let the sole bend as you move.',
  },
  {
    view: 'top',
    alt: 'Overhead view of the knit upper and laces',
    heading: 'A breathable knit upper',
    text: 'A close fit with room to move.',
  },
];

const OUTFITS = [
  { label: 'Run + Recover', items: ['Tee', 'Shorts', 'Socks', 'Shoes'] },
  { label: 'Track to Street', items: ['Jacket', 'Joggers', 'Socks', 'Shoes'] },
  { label: 'Rest Day Fit', items: ['Hoodie', 'Sweatpants', 'Slides'] },
  { label: 'Trail Ready', items: ['Vest', 'Tights', 'Socks', 'Shoes', 'Cap'] },
  { label: 'Weekend Errands', items: ['Tee', 'Shorts', 'Shoes', 'Bag'] },
];

// Standard US/UK/EU/CM men's (and equivalent women's) shoe-size conversion —
// matches the table structure shown in the recording (toggleable in/cm,
// horizontal scroll). Conversion values are the standard published ones.
const SIZE_CHART = {
  rows: ['US Men', 'US Women', 'UK', 'EU', 'Foot Length'],
  columns: [
    { men: '6', women: '7.5', uk: '5', eu: '38.5', in: '9 3/16', cm: '23.5' },
    { men: '6.5', women: '8', uk: '5.5', eu: '39', in: '9 3/8', cm: '24' },
    { men: '7', women: '8.5', uk: '6', eu: '40', in: '9 9/16', cm: '24.5' },
    { men: '7.5', women: '9', uk: '6.5', eu: '40.5', in: '9 3/4', cm: '25' },
    { men: '8', women: '9.5', uk: '7', eu: '41', in: '9 15/16', cm: '25.5' },
    { men: '8.5', women: '10', uk: '7.5', eu: '42', in: '10 1/8', cm: '26' },
    { men: '9', women: '10.5', uk: '8', eu: '42.5', in: '10 5/16', cm: '26.5' },
    { men: '9.5', women: '11', uk: '8.5', eu: '43', in: '10 1/2', cm: '27' },
    { men: '10', women: '11.5', uk: '9', eu: '44', in: '10 11/16', cm: '27.5' },
    { men: '10.5', women: '12', uk: '9.5', eu: '44.5', in: '10 7/8', cm: '28' },
    { men: '11', women: '12.5', uk: '10', eu: '45', in: '11', cm: '28.5' },
    { men: '11.5', women: '13', uk: '10.5', eu: '45.5', in: '11 3/16', cm: '29' },
    { men: '12', women: '13.5', uk: '11', eu: '46', in: '11 3/8', cm: '29.5' },
    { men: '12.5', women: '14', uk: '11.5', eu: '47', in: '11 9/16', cm: '30' },
    { men: '13', women: '14.5', uk: '12', eu: '47.5', in: '11 3/4', cm: '30.5' },
    { men: '14', women: '15.5', uk: '13', eu: '48.5', in: '12 3/16', cm: '31' },
    { men: '15', women: '16.5', uk: '14', eu: '49.5', in: '12 9/16', cm: '32' },
  ],
};
let sizeChartUnit = 'in';

const SECTION_LINKS = [
  { label: 'Running Shoe', href: '#product' },
  { label: 'Shipping & Returns', href: '#shipping' },
  { label: 'Complete the Look', href: '#looks' },
  { label: 'More views', href: '#related' },
];
const LOCATIONS = [
  { continent: 'Africa', countries: ['Egypt', 'Morocco', 'Maroc', 'South Africa'] },
  { continent: 'Americas', countries: ['Argentina', 'Brasil', 'Canada', 'Canada (Français)', 'Chile', 'Colombia', 'México', 'Peru', 'Puerto Rico', 'United States', 'Uruguay', 'Latin America'] },
  { continent: 'Asia Pacific', countries: ['Hong Kong', '香港', 'India', 'Japan', '日本', 'Malaysia', 'New Zealand', 'Singapore', 'Vietnam', '中国大陆', 'Thailand'] },
  { continent: 'Europe', countries: ['Austria', 'Belgique', 'België', 'Croatia', 'Czech Republic', 'Danmark', 'España', 'Finland', 'France', 'Ελλάδα', 'Hungary', 'Ireland', 'Italia', 'Luxembourg', 'Nederland', 'Norge', 'Portugal', 'Romania', 'Россия', 'Slovenia', 'Sverige', 'Svizzera', 'Switzerland', 'Türkiye'] },
  { continent: 'Middle East', countries: ['الكويت', 'دولة قطر', 'Saudi Arabia', 'الإمارات العربية المتحدة'] },
];

/* ---------------------------------------------------------
   2. STATE
--------------------------------------------------------- */
const state = {
  images: PRODUCT_IMAGE_IDS.slice(),   // current gallery set (swaps with colorway)
  imageIndex: 0,
  selectedColorway: 'CZ1884-006',
  selectedSize: null,
  isFavorited: false,
  bannerIndex: 0,
  reviewRatingPick: 0,
};

/* ---------------------------------------------------------
   3. RENDER HELPERS
--------------------------------------------------------- */

const STAR_PATH = 'm2.56 10.346 5.12 3.694-1.955 5.978c-.225.688.568 1.261 1.157.836L12 17.159l5.12 3.695c.587.425 1.381-.148 1.155-.836l-1.954-5.978 5.118-3.694c.589-.425.286-1.352-.442-1.352H14.67l-.166-.507-1.789-5.47c-.225-.69-1.205-.69-1.43 0L9.33 8.993H3.003c-.728 0-1.03.927-.442 1.352Z';
let starGradientCounter = 0;

// Five real star icons rather than an abstract bar, using a per-star
// linear-gradient fill so a star can be partially lit (e.g. rating 4.5).
function starsInnerMarkup(rating, size = 16) {
  return Array.from({ length: 5 }, (_, i) => {
    const fillAmount = Math.max(0, Math.min(1, rating - i)); // 0..1 for this star
    const gradId = `star-grad-${starGradientCounter++}`;
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}">
            <stop offset="${fillAmount * 100}%" stop-color="#111111"/>
            <stop offset="${fillAmount * 100}%" stop-color="#d8d8d8"/>
          </linearGradient>
        </defs>
        <path fill="url(#${gradId})" d="${STAR_PATH}"/>
      </svg>`;
  }).join('');
}
function starsMarkup(rating, size = 16) {
  return `<span class="stars" role="img" aria-label="Rated ${rating} out of 5 stars">${starsInnerMarkup(rating, size)}</span>`;
}

function money(n) {
  return `$${n.toFixed(2)}`;
}

function renderSizeChart() {
  const lengthLabel = sizeChartUnit === 'in' ? 'Foot Length (in)' : 'Foot Length (cm)';
  const rows = [
    { label: 'US - Men', key: 'men' },
    { label: 'US - Women', key: 'women' },
    { label: 'UK', key: 'uk' },
    { label: 'EU', key: 'eu' },
    { label: lengthLabel, key: sizeChartUnit },
  ];
  const head = `<tr><th></th>${SIZE_CHART.columns.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr>`;
  const body = rows.map((row) => `
    <tr><th>${row.label}</th>${SIZE_CHART.columns.map((col) => `<td>${col[row.key]}</td>`).join('')}</tr>`).join('');
  document.getElementById('size-chart-table').innerHTML = head + body;
}

// Keeps price, the Highly Rated badge, "Shown/Style" text, and reviews
// availability in sync with whichever colorway is selected. On the real site
// each colorway is technically its own page with its own price/review pool
// (confirmed by checking the live CZ1884-001/006/010 PDPs); this reproduces
// that within our single-page clone.
function updateBuyBoxForColorway(colorway) {
  document.getElementById('buybox-price-row').innerHTML = `
    <span class="price price--current">$${colorway.price.toFixed(2)}</span>
    <span class="price price--original">$${colorway.originalPrice}</span>
    <span class="price price--off">${colorway.discount}</span>`;

  document.getElementById('highly-rated-badge').hidden = !colorway.highlyRated;

  document.getElementById('shown-style-list').innerHTML = `
    <li>Shown: ${colorway.label}</li>
    <li>Style: ${colorway.style}</li>`;

  const summary = document.getElementById('reviews-accordion-summary');
  const content = document.getElementById('reviews-accordion-content');
  const reviews = reviewsFor(colorway.style);
  if (reviews.length) {
    const average = Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1));
    summary.innerHTML = `
      <span class="accordion__summary-left">
        <span>Sample Reviews (${reviews.length})</span>
        <span class="stars stars--sm js-avg-stars" role="img" aria-label="Average Rating ${average} of 5" data-rating="${average}"></span>
      </span>
      <svg class="accordion__chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.5" d="M18.966 8.476L12 15.443 5.033 8.476"/></svg>`;
    content.innerHTML = `
      <header class="reviews-summary-header">
        <span class="stars js-avg-stars" role="img" aria-label="Average Rating ${average} of 5" data-rating="${average}"></span>
        <p>${average} Stars</p>
      </header>
      <ul class="reviews-list" id="reviews-preview-list"></ul>
      <button class="btn btn--secondary" id="see-reviews-btn">See Reviews</button>`;
    renderReviewsPreview(colorway.style);
    document.getElementById('see-reviews-btn').addEventListener('click', () => openModal('reviews-modal'));
  } else {
    summary.innerHTML = `
      <span class="accordion__summary-left"><span>Reviews</span></span>
      <svg class="accordion__chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.5" d="M18.966 8.476L12 15.443 5.033 8.476"/></svg>`;
    content.innerHTML = `
      <p>No sample reviews for this color.</p>
      <p class="section-note" style="padding:8px 0 0;">Be the first to share your experience with this colorway.</p>`;
  }
  renderStaticStars();
}

function renderMainNav() {
  document.getElementById('main-nav-list').innerHTML = SECTION_LINKS.map(({ label, href }) =>
    `<li class="main-nav__item"><a class="main-nav__link" href="${href}">${label}</a></li>`
  ).join('');
}

function renderGallery() {
  const thumbList = document.getElementById('thumb-list');
  thumbList.innerHTML = state.images.map((id, i) => `
    <button class="thumb ${i === state.imageIndex ? 'is-active' : ''}" data-index="${i}" aria-label="View image ${i + 1}" aria-pressed="${i === state.imageIndex}">
      <img src="${thumbUrl(id)}" alt="">
    </button>`).join('');

  const colorway = COLORWAYS.find((c) => c.style === state.selectedColorway);
  const heroImg = document.getElementById('hero-image');
  heroImg.src = heroUrl(state.images[state.imageIndex]);
  const view = ['side profile', 'front angle', 'top view', 'outsole'][state.imageIndex];
  heroImg.alt = `Sample running shoe in ${colorway.label}, ${view}`;
  document.getElementById('gallery-live').textContent = `image ${state.imageIndex + 1} of ${state.images.length}`;
}

function renderColorwayPicker() {
  const el = document.getElementById('colorway-picker');
  el.innerHTML = COLORWAYS.map((c) => `
    <button class="colorway-chip ${c.style === state.selectedColorway ? 'is-selected' : ''}"
            data-style="${c.style}" aria-label="${c.label}" aria-pressed="${c.style === state.selectedColorway}">
      <img src="${thumbUrl(c.id)}" alt="">
    </button>`).join('');
}

function renderSizeGrid() {
  const el = document.getElementById('size-grid');
  el.innerHTML = SIZES.map((s) => `
    <label class="size-chip ${s.disabled ? 'is-disabled' : ''} ${state.selectedSize === s.value ? 'is-selected' : ''}">
      <input type="radio" name="shoe-size" value="${s.value}" ${s.disabled ? 'disabled' : ''} ${state.selectedSize === s.value ? 'checked' : ''}>
      ${s.label}
    </label>`).join('');
}

function escapeText(value) {
  const span = document.createElement('span');
  span.textContent = value;
  return span.innerHTML;
}

function reviewItemMarkup(review) {
  const title = review.title ? `<p class="review-item__title">${escapeText(review.title)}</p>` : '';
  const more = review.hasMore ? `<button class="review-item__more" data-toggle-review>More</button>` : '';
  const clampClass = review.hasMore ? 'is-clamped' : '';
  return `
    <li class="review-item">
      <div class="review-item__header">
        ${title}
        ${starsMarkup(review.rating)}
        <p class="review-item__meta">${escapeText(review.author)} - ${review.date}</p>
      </div>
      <p class="review-item__text ${clampClass}">${escapeText(review.text)}</p>
      ${more}
    </li>`;
}

function renderStaticStars() {
  document.querySelectorAll('.js-avg-stars').forEach((el) => {
    const rating = Number(el.dataset.rating);
    const size = el.classList.contains('stars--lg') ? 22 : el.classList.contains('stars--sm') ? 13 : 16;
    el.innerHTML = starsInnerMarkup(rating, size);
  });
}

function reviewsFor(style) {
  return REVIEWS.filter((review) => review.style === style);
}

function renderReviewsPreview(style = state.selectedColorway) {
  const preview = document.getElementById('reviews-preview-list');
  if (preview) preview.innerHTML = reviewsFor(style).slice(0, 3).map(reviewItemMarkup).join('');
}

const REVIEWS_PER_PAGE = 4;
let reviewPage = 0;

function renderReviewsFull() {
  const reviews = reviewsFor(state.selectedColorway);
  const start = reviewPage * REVIEWS_PER_PAGE;
  const end = Math.min(reviews.length, start + REVIEWS_PER_PAGE);
  document.getElementById('reviews-full-list').innerHTML =
    reviews.slice(start, end).map(reviewItemMarkup).join('');
  const pagination = document.getElementById('reviews-pagination');
  const [previous, next] = pagination.querySelectorAll('button');
  previous.disabled = reviewPage === 0;
  next.disabled = end >= reviews.length;
  document.getElementById('pagination-list').innerHTML =
    `<li aria-live="polite">${reviews.length ? start + 1 : 0}–${end} of ${reviews.length}</li>`;
}

function initReviewPagination() {
  const [previous, next] = document.querySelectorAll('#reviews-pagination button');
  previous.addEventListener('click', () => { reviewPage--; renderReviewsFull(); });
  next.addEventListener('click', () => { reviewPage++; renderReviewsFull(); });
}

function renderAlternateViews() {
  document.getElementById('selected-views-color').textContent = currentColorway().label;
  document.getElementById('rec-list').innerHTML = state.images.map((id, index) => `
    <li class="rec-card">
      <a href="#product-gallery" data-view-index="${index}">
        <div class="rec-card__image"><img src="${thumbUrl(id)}" alt="" loading="lazy" width="680" height="453"></div>
        <p class="rec-card__title">${GALLERY_VIEW_LABELS[index]}</p>
      </a>
    </li>`).join('');
}

const ITEM_ICONS = {
  Tee: 'M8 4h8l2 4-3 2v10H9V10L6 8z',
  Shorts: 'M6 4h12l1 6-2 1v9h-4v-7h-2v7H7v-9l-2-1z',
  Socks: 'M9 3h6v9l4 6a3 3 0 0 1-3 3H9a2 2 0 0 1-2-2V3z',
  Shoes: 'M3 17h17a2 2 0 0 0 2-2c-3 0-5-1-7-3l-3-3H8L5 12H3z',
  Jacket: 'M7 4l5 2 5-2 3 5-3 2v11H7V11L4 9z',
  Joggers: 'M7 4h10l1 8-2 1v8h-3v-8h-2v8H8v-8l-2-1z',
  Hoodie: 'M12 3c-3 0-5 2-5 2l-4 3 2 3 2-1v11h10V10l2 1 2-3-4-3s-2-2-5-2z',
  Sweatpants: 'M7 4h10l1 9-2 1v7h-3v-7h-2v7H8v-7l-2-1z',
  Slides: 'M3 15h18v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M6 15c1-4 3-6 6-6s5 2 6 6',
  Vest: 'M8 4l4 2 4-2 2 5-2 1v10H8V10L6 9z',
  Tights: 'M8 4h8l1 15h-3l-1-8-1 8H9z',
  Cap: 'M4 14a8 6 0 0 1 16 0z M4 14h17v2H4z',
  Bag: 'M8 8V6a4 4 0 0 1 8 0v2h3l1 12H4L5 8z',
};

let outfitIndex = 0;
function renderOutfits() {
  const look = OUTFITS[outfitIndex];
  document.getElementById('outfit-items').innerHTML = look.items.map((item) => `
    <div class="outfit-card">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.2" d="${ITEM_ICONS[item] || ITEM_ICONS.Tee}"/></svg>
      <span>${item}</span>
    </div>`).join('');
  document.getElementById('outfit-counter').textContent = `${look.label} — Look ${outfitIndex + 1} of ${OUTFITS.length}`;
  document.getElementById('outfit-prev').disabled = outfitIndex === 0;
  document.getElementById('outfit-next').disabled = outfitIndex === OUTFITS.length - 1;
}

function renderEpdp() {
  document.getElementById('epdp-blocks').innerHTML = EPDP_BLOCKS.map(({ view, alt, heading, text }) => `
    <section class="epdp-block">
      <img src="${heroUrl(state.images[GALLERY_VIEWS.indexOf(view)])}" alt="${alt}" width="680" height="453" loading="lazy">
      <div class="epdp-block__text">
        <h3>${heading}</h3>
        <p>${text}</p>
      </div>
    </section>
  `).join('');
}

function renderFooter() {
  document.getElementById('footer-columns').innerHTML = `
    <div class="footer-col">
      <h4>Explore this demo</h4>
      <ul>${SECTION_LINKS.map(({ label, href }) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
    </div>`;
}

function renderLocationModal() {
  document.getElementById('location-list').innerHTML = LOCATIONS.map((group) => `
    <div class="location-group">
      <h3>${group.continent}</h3>
      <div class="location-group__grid">
        ${group.countries.map((c) => `<button type="button">${c}</button>`).join('')}
      </div>
    </div>`).join('');
}

function buildStarPicker() {
  const el = document.getElementById('star-picker');
  el.innerHTML = [5, 4, 3, 2, 1].map((n) => `
    <button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">
      <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor"><path d="m2.56 10.346 5.12 3.694-1.955 5.978c-.225.688.568 1.261 1.157.836L12 17.159l5.12 3.695c.587.425 1.381-.148 1.155-.836l-1.954-5.978 5.118-3.694c.589-.425.286-1.352-.442-1.352H14.67l-.166-.507-1.789-5.47c-.225-.69-1.205-.69-1.43 0L9.33 8.993H3.003c-.728 0-1.03.927-.442 1.352Z"/></svg>
    </button>`).join('');
}

/* ---------------------------------------------------------
   4. FEATURE MODULES
--------------------------------------------------------- */

// Search links to the actual colorways instead of dead suggestions.
function initSearch() {
  const wrap = document.getElementById('header-search');
  const toggle = document.getElementById('search-toggle');
  const input = document.getElementById('search-input');
  const panel = document.getElementById('search-panel');
  const results = document.getElementById('search-results');

  function renderResults() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = COLORWAYS.filter(({ label, style }) =>
      words.every((word) => `free run 5.0 road running shoe ${label} ${style}`.toLowerCase().includes(word))
    );
    results.innerHTML = matches.length
      ? matches.map(({ label, style }) =>
        `<li><a href="#product" data-pick-color="${style}">${label}</a></li>`
      ).join('')
      : '<li>No matches. Try “black”, “sail”, or “running”.</li>';
  }

  function setOpen(open) {
    wrap.classList.toggle('is-active', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) { renderResults(); input.focus(); }
  }

  toggle.setAttribute('aria-controls', 'search-panel');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  input.addEventListener('input', () => { if (panel.hidden) setOpen(true); renderResults(); });
  input.addEventListener('focus', () => { if (panel.hidden) { panel.hidden = false; wrap.classList.add('is-active'); toggle.setAttribute('aria-expanded', 'true'); renderResults(); } });
  wrap.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
    if (event.key === 'Enter' && event.target === input) results.querySelector('a')?.click();
  });
  results.addEventListener('click', (event) => {
    if (event.target.closest('a')) { setOpen(false); document.getElementById('product').focus(); }
  });
  document.addEventListener('click', (event) => { if (!wrap.contains(event.target)) setOpen(false); });
}

// ---- promo banner: auto-rotate + manual prev/next -------------------------
function initBanner() {
  const slides = Array.from(document.querySelectorAll('.promo-banner__slide'));

  function show(i) {
    state.bannerIndex = (i + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === state.bannerIndex);
      slide.hidden = index !== state.bannerIndex;
    });
  }

  show(0);
  // Manual navigation avoids constantly rotating text and respects reading time.

  document.getElementById('banner-next').addEventListener('click', () => { show(state.bannerIndex + 1); });
  document.getElementById('banner-prev').addEventListener('click', () => { show(state.bannerIndex - 1); });
}

// ---- image gallery: thumbnail click + prev/next arrows --------------------
function initGallery() {
  function goTo(i) {
    state.imageIndex = (i + state.images.length) % state.images.length;
    renderGallery();
  }
  document.getElementById('thumb-list').addEventListener('click', (e) => {
    const btn = e.target.closest('.thumb');
    if (btn) {
      goTo(Number(btn.dataset.index));
      document.querySelector(`.thumb[data-index="${state.imageIndex}"]`)?.focus();
    }
  });
  document.getElementById('rec-list').addEventListener('click', (event) => {
    const link = event.target.closest('[data-view-index]');
    if (link) goTo(Number(link.dataset.viewIndex));
  });
  document.getElementById('gallery-prev').addEventListener('click', () => goTo(state.imageIndex - 1));
  document.getElementById('gallery-next').addEventListener('click', () => goTo(state.imageIndex + 1));
  const hero = document.querySelector('.pdp-gallery__hero');
  let startX = 0;
  let startY = 0;
  hero.addEventListener('touchstart', (event) => {
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) goTo(state.imageIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

// ---- colorway swap ----------------------------------------------------------
function selectColorway(style) {
  const colorway = COLORWAYS.find((item) => item.style === style);
  if (!colorway) return;
  state.selectedColorway = style;
  const prefix = colorway.id.replace('-side', '');
  state.images = GALLERY_VIEWS.map((view) => `${prefix}-${view}`);
  state.imageIndex = 0;
  renderGallery();
  renderColorwayPicker();
  renderAlternateViews();
  renderEpdp();
  updateBuyBoxForColorway(colorway);
}

function initColorwayPicker() {
  document.getElementById('colorway-picker').addEventListener('click', (event) => {
    const button = event.target.closest('.colorway-chip');
    if (!button) return;
    selectColorway(button.dataset.style);
    document.querySelector('.colorway-chip.is-selected')?.focus();
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-pick-color]');
    if (link) selectColorway(link.dataset.pickColor);
  });
}

// ---- size selection ---------------------------------------------------------
function initSizeSelector() {
  const grid = document.getElementById('size-grid');
  const warning = document.getElementById('size-warning');
  grid.addEventListener('change', (e) => {
    if (e.target.name === 'shoe-size') {
      state.selectedSize = e.target.value;
      warning.hidden = true;
      grid.querySelectorAll('.size-chip').forEach((chip) => {
        chip.classList.toggle('is-selected', chip.contains(e.target));
      });
    }
  });
}

// ---- reviews "More" toggle ---------------------------------------------------
// Delegated from document (rather than the list itself) so it keeps working
// after the list's innerHTML is regenerated — e.g. when a colorway swap
// rebuilds the reviews accordion, or a new review is submitted.
function initReviewToggles() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toggle-review]');
    if (!btn) return;
    const text = btn.previousElementSibling;
    const nowClamped = text.classList.toggle('is-clamped');
    btn.textContent = nowClamped ? 'More' : 'Less';
  });
}

// ---- generic modal open/close -------------------------------------------------
function currentColorway() {
  return COLORWAYS.find((c) => c.style === state.selectedColorway);
}
function priceRowMarkup(colorway) {
  return `
    <span class="price price--current">$${colorway.price.toFixed(2)}</span>
    <span class="price price--original">$${colorway.originalPrice}</span>
    <span class="price price--off">${colorway.discount}</span>`;
}
let lastModalTrigger;

function openModal(id) {
  const colorway = currentColorway();
  document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
  if (id === 'details-modal') {
    document.getElementById('details-modal-price-row').innerHTML = priceRowMarkup(colorway);
    document.getElementById('details-modal-shown-style').innerHTML = `
      <li>Heel pull tab</li>
      <li>Not intended for use as Personal Protective Equipment (PPE)</li>
      <li>Shown: ${colorway.label}</li>
      <li>Style: ${colorway.style}</li>`;
  }
  if (id === 'reviews-modal') {
    reviewPage = 0;
    renderReviewsFull();
    document.getElementById('reviews-modal-img').src = heroUrl(colorway.id);
    document.getElementById('reviews-modal-price-row').innerHTML = priceRowMarkup(colorway);
  }
  const modal = document.getElementById(id);
  modal.hidden = false;
  lastModalTrigger = document.activeElement;
  modal.querySelector('.modal__close')?.focus();
  document.body.style.overflow = 'hidden';
}
function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = '';
  lastModalTrigger?.focus();
}
function initModals() {
  document.getElementById('view-details-btn').addEventListener('click', () => openModal('details-modal'));
  document.getElementById('write-review-btn').addEventListener('click', () => openReviewForm());
  document.getElementById('write-review-btn-2').addEventListener('click', () => openReviewForm());
  document.getElementById('location-btn').addEventListener('click', () => openModal('location-modal'));
  document.getElementById('size-guide-link').addEventListener('click', (e) => {
    e.preventDefault();
    openModal('size-guide-modal');
  });

  const chartToggle = document.querySelector('.size-chart__toggle');
  chartToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    sizeChartUnit = btn.dataset.unit;
    chartToggle.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderSizeChart();
  });

  document.querySelectorAll('.modal').forEach((modal) => {
    modal.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => closeModal(modal));
    });
  });
  document.addEventListener('keydown', (event) => {
    const modal = document.querySelector('.modal:not([hidden])');
    if (!modal) return;
    if (event.key === 'Escape') closeModal(modal);
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button, a[href], input, textarea, select')]
      .filter((control) => !control.disabled && control.getClientRects().length);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });

  // location picker: clicking a country just closes the modal (demo only)
  document.getElementById('location-list').addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
      document.querySelector('.location-btn').lastChild.textContent = ` ${e.target.textContent}`;
      closeModal(document.getElementById('location-modal'));
    }
  });
}

// ---- write-a-review form (adds the new review to the top of the list, demo only) --
function openReviewForm() {
  document.getElementById('review-success').hidden = true;
  openModal('write-review-modal');
}

function initWriteReviewForm() {
  buildStarPicker();
  const picker = document.getElementById('star-picker');
  picker.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    state.reviewRatingPick = Number(btn.dataset.star);
    picker.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('is-filled', Number(b.dataset.star) <= state.reviewRatingPick);
    });
  });

  const form = document.getElementById('write-review-form');
  const success = document.getElementById('review-success');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const body = data.get('body').toString().trim();
    if (!body) return;
    REVIEWS.unshift({
      style: state.selectedColorway,
      author: (data.get('nickname') || 'You').toString() || 'You',
      date: 'Just now',
      rating: state.reviewRatingPick || 5,
      title: (data.get('title') || '').toString(),
      text: body,
    });
    const colorway = currentColorway();
    updateBuyBoxForColorway(colorway);
    reviewPage = 0;
    renderReviewsFull();
    form.reset();
    state.reviewRatingPick = 0;
    picker.querySelectorAll('button').forEach((b) => b.classList.remove('is-filled'));
    success.hidden = false;
    // Leave the confirmation visible until the visitor closes the dialog.
  });
}

// ---- "Complete the Look" prev/next (one full outfit at a time) -----------------
function initOutfitViewer() {
  document.getElementById('outfit-prev').addEventListener('click', () => {
    if (outfitIndex > 0) { outfitIndex -= 1; renderOutfits(); }
  });
  document.getElementById('outfit-next').addEventListener('click', () => {
    if (outfitIndex < OUTFITS.length - 1) { outfitIndex += 1; renderOutfits(); }
  });
}

// ---- horizontal-scroll carousel (recommendations) ------------------------------
function initScrollCarousel(prevBtn, nextBtn, track) {
  const scrollAmount = () => track.clientWidth * 0.8;
  prevBtn.addEventListener('click', () => track.scrollBy({ left: -scrollAmount(), behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => track.scrollBy({ left: scrollAmount(), behavior: 'smooth' }));
}
function initCarousels() {
  initOutfitViewer();
  initScrollCarousel(
    document.getElementById('rec-prev'),
    document.getElementById('rec-next'),
    document.getElementById('rec-list'),
  );
}

/* ---------------------------------------------------------
   5. BOOTSTRAP
--------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // render
  renderMainNav();
  renderGallery();
  renderColorwayPicker();
  renderSizeGrid();
  renderStaticStars();
  renderReviewsPreview();
  renderReviewsFull();
  renderAlternateViews();
  renderOutfits();
  renderEpdp();
  renderFooter();
  renderLocationModal();
  renderSizeChart();

  // wire up interactivity
  initSearch();
  initBanner();
  initGallery();
  initColorwayPicker();
  initSizeSelector();
  initModals();
  initWriteReviewForm();
  initCarousels();
  initReviewToggles();
  initReviewPagination();
  updateBuyBoxForColorway(currentColorway());
});
