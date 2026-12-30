const paths = {
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  search: '<circle cx="10.7" cy="10.7" r="7.6"/><path d="m16.5 16.5 5 5"/>',
  heart:
    '<path d="M20.7 4.9a5.55 5.55 0 0 0-7.85 0L12 5.8l-.9-.9a5.55 5.55 0 0 0-7.85 7.85L12 21.3l8.7-8.55a5.55 5.55 0 0 0 0-7.85Z"/>',
  bag: '<path d="M4 7.5h16l1 14H3l1-14Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M2 6h20M2 12h20M2 18h20"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
  bin: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
const logo = `<a class="brand" href="#home" aria-label="STRYDE home"><img src="assets/mark.svg" width="36" height="26" alt=""><span>STRYDE</span></a>`;
const navigation =
  `<a href="#shop">Shop All</a>` + departments.map((d) => `<a href="#shop/${d}">${d}</a>`).join('');
const money = (amount, currency = 'inr') =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: amount % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount / 100);
function action(name, label, symbol, extra = '') {
  return `<button type="button" class="icon ${name}" data-action="${name}" aria-label="${label}">${icon(symbol)}${extra}</button>`;
}
function header() {
  return `${logo}<nav aria-label="Shop">${navigation}</nav>
    <div class="tools">${action('search', 'Search products', 'search')}
    ${action('account', 'My account', 'person')}
    ${action('wishlist', 'Wishlist', 'heart', '<i hidden></i>')}
    ${action('bag', 'Shopping bag', 'bag', '<b>0</b>')}
    ${action('menu', 'Menu', 'menu')}</div>`;
}
function footer() {
  return `<div class="footer-grid">
    <div>${logo}<p>IndraPallem, Kakinada, India</p></div>
    <div><h3>Shop</h3>${navigation}</div>
    <div><h3>Customer care</h3><button data-action="account">Account &amp; orders</button><a href="#payments">Payment history</a><a href="#returns">Returns &amp; refunds</a><button data-action="guide">Size guide</button>
    <button data-action="wishlist">Wishlist</button><button data-action="bag">Shopping bag</button>
    <a href="#fit">Find your fit</a><a href="#studio">STRYDE Studio</a><a href="#compare">Compare</a></div></div>
    <div class="legal"><span>© ${new Date().getFullYear()} STRYDE</span><span><span id="store-mode">INR</span></span></div>`;
}
function heroText(slide) {
  const p = byId(slide.id);
  if (!p)
    return `<div class="eyebrow">STRYDE</div><h1>${slide.heading}<span>.</span></h1><a class="pill" href="#shop">Shop All</a>`;
  return `<div class="eyebrow">${slide.label}</div>
    <h1>${slide.heading}<span>.</span></h1>
    <p>${p.brand} ${p.name}</p>
    <button class="pill" data-product="${p.id}">Shop Now ${icon('arrow')}</button>`;
}
function heroControls() {
  return `<div class="progress"><span>01</span><div class="track"><div></div></div>03</div>
    <div class="controls">${action('prev', 'Previous slide', 'back')}${action('next', 'Next slide', 'arrow')}</div>`;
}
function categoryTiles() {
  return `<h2>Shop by Category</h2><div class="tiles">${departments
    .map(
      (d, i) =>
        `<a href="#shop/${d}"><img loading="lazy" src="assets/${['r', 'f1', 'p', 'tee'][i]}.webp" alt=""><span>${d}${icon('up')}</span></a>`,
    )
    .join('')}</div>`;
}
function photo(p, alternate = false) {
  if (p.art) return `assets/${p.art}.webp#tone${p.tone}`;
  return `assets/${p.image || p.id}${alternate || p.apparel ? '' : '_LT'}.webp`;
}
function heart(p) {
  return `<button data-favorite="${p.id}" class="icon favorite" aria-pressed="${favorites.includes(p.id)}" aria-label="Save ${p.name} in ${p.color} to wishlist">${icon('heart')}</button>`;
}
function card(p) {
  return `<article class="card"><button class="card-link" data-product="${p.id}">
    <span class="cover ${p.apparel ? 'clothing' : ''}">
    ${p.stock === 0 ? '<span class="tag">Sold out</span>' : p.badge ? `<span class="tag">${p.badge}</span>` : ''}
    <img loading="lazy" src="${photo(p)}" alt="${p.color}">
    ${p.art || p.apparel ? '' : `<img class="alternate" loading="lazy" src="${photo(p, true)}" alt="">`}
    <span class="quick">Quick view ${icon('plus')}</span></span>
    <span class="caption"><strong>${p.name}</strong><span>${money(p.price)}</span></span>
    <span class="muted">${p.department} · ${p.color}</span>
    </button>${swatches(p)}${heart(p)}
    <div class="card-foot">${discover.compareButton(p)}<a href="#product/${p.id}">Details ${icon('up')}</a></div></article>`;
}
function listItem(p, suffix = '') {
  return `<div class="row"><button class="mini" data-product="${p.id}">
    <span class="thumb"><img src="${photo(p)}" alt=""></span>
    <span><strong>${p.name}</strong><small>${p.color}</small>${money(p.price)}</span></button>${suffix}</div>`;
}
function panelTitle(title, back = false) {
  return `<div class="panel-head">${back ? action('return', 'Go back', 'back') : ''}
    <h2 id="panel-title">${title}</h2>${action('close', 'Close', 'close')}</div>`;
}
function empty(message, symbol) {
  return `<div class="empty">${icon(symbol)}<p>${message}</p><a class="pill dark" href="#shop">Shop All ${icon('arrow')}</a></div>`;
}
function productView(p, returnTo) {
  const variants = products.filter((other) => other.name === p.name);
  return `<div class="product-nav">${returnTo ? action('return', 'Go back', 'back') : ''}${action('close', 'Close', 'close')}</div>
    <div class="product-grid">
    <div class="gallery">
      <img id="product-photo" src="${photo(p)}" alt="${p.name} in ${p.color}">
      ${p.apparel || p.art ? '' : `<div class="thumbnails">${[false, true].map((side, i) => `<button data-side="${i}" aria-label="${i ? 'Right' : 'Left'} shoe" aria-pressed="${!side}"><img src="${photo(p, side)}" alt=""></button>`).join('')}</div>`}
    </div>
    <div class="details"><span class="muted">${p.brand} / ${p.department}</span>
      <h2 id="panel-title">${p.name}</h2><strong>${money(p.price)}</strong>
      <p>${p.description}</p>
      <div>Colour <b>${p.color}</b></div>
      ${variants.length < 2 ? '' : `<div class="variants">${variants.map((v) => `<button data-product="${v.id}" aria-pressed="${v === p}" aria-label="${v.color}"><img src="${photo(v)}" alt=""></button>`).join('')}</div>`}
      <div class="size-title"><b>Select size${p.apparel ? '' : ' (US M)'}</b><button class="link" data-action="guide">Size guide</button></div>
      <div class="sizes">${p.sizes.map((s) => `<button data-size="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
      <div class="error" role="alert"></div>
      <div class="buy"><button class="pill dark" data-action="add" ${p.stock === 0 ? 'disabled' : ''}>${p.stock === 0 ? 'Sold out' : 'Add to Bag'} ${icon('bag')}</button>${heart(p)}</div>
    <div class="card-foot">${discover.compareButton(p)}<a href="#product/${p.id}">Full details ${icon('up')}</a></div>
    </div></div>`;
}
function sizeGuide(clothing) {
  const rows = clothing
    ? clothingSizes.map((s, i) => [
        s,
        ['79–86', '86–94', '94–102', '102–109', '109–117', '117–124'][i],
        ['66–73', '73–81', '81–89', '89–97', '97–105', '105–113'][i],
      ])
    : shoeSizes.map((s) => [s, Number(s) + 1.5, Number(s) + 18]);
  return `<div class="guide"><div class="switcher">
    <button data-guide="shoe" aria-pressed="${!clothing}">Footwear</button><button data-guide="apparel" aria-pressed="${clothing}">Apparel</button></div>
    <p>${clothing ? 'Measure around the fullest part of your chest and your natural waist.' : 'Measure from your heel to your longest toe. The size buttons use US men’s sizing.'} These measurements are approximate. Fit varies by style.</p>
    <label class="measure">${clothing ? 'Chest' : 'Foot length'} in cm <input type="number" inputmode="decimal" id="measure" min="${clothing ? 79 : 23}" max="${clothing ? 124 : 31}" step="0.1" placeholder="${clothing ? '95' : '27'}"></label>
    <output id="suggestion" for="measure"></output>
    <table><thead><tr>${(clothing ? ['Size', 'Chest (cm)', 'Waist (cm)'] : ['US Men', 'US Women', 'Length (cm)']).map((t) => `<th>${t}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function bagRow(line, index, checkout) {
  const p = byId(line.id);
  return `<div class="row cart-line">
    <span class="thumb"><img src="${photo(p)}" alt=""></span>
    <div class="line-text"><strong>${p.name}</strong><small>${p.color}</small>
    <small>Size ${p.apparel ? '' : 'US M '}${line.size}${checkout ? ' · Qty ' + line.qty : ''}</small>
    ${
      checkout
        ? ''
        : `<div class="counter">
      <button data-change="-1" data-line="${index}" aria-label="Decrease quantity of ${p.name}" ${line.qty === 1 ? 'disabled' : ''}>${icon('minus')}</button>
      ${line.qty}<button data-change="1" data-line="${index}" aria-label="Increase quantity of ${p.name}">${icon('plus')}</button></div>`
    }</div>
    <div class="line-price">${money(line.qty * p.price)}
    ${checkout ? '' : `<button class="icon" data-change="remove" data-line="${index}" aria-label="Remove ${p.name}">${icon('bin')}</button>`}</div>
    </div>`;
}
function bagView(checkout = false) {
  const count = bagCount();
  const total = subtotal();
  const delivery = checkout && express ? 14900 : 0;
  const title = panelTitle(checkout ? 'Checkout' : `Shopping Bag (${count})`, checkout);
  if (!count) return title + undoButton() + empty('Your bag is empty.', 'bag');
  return (
    title +
    `<div class="rows">
    ${checkout ? checkoutInfo() : undoButton()}
    ${bag.map((line, i) => bagRow(line, i, checkout)).join('')}
    ${
      checkout
        ? `<fieldset><legend>Delivery</legend>
      <label><input type="radio" name="delivery" value="standard" ${express ? '' : 'checked'}> Standard <b>Free</b></label>
      <label><input type="radio" name="delivery" value="express" ${express ? 'checked' : ''}> Express <b>₹149</b></label>
    </fieldset>`
        : complements()
    }</div>
    <div class="summary">
      ${checkout ? `<div>Subtotal <span>${money(total)}</span></div><div>Delivery <span>${money(delivery)}</span></div>` : ''}
      <div class="total" aria-live="polite">${checkout ? 'Total' : 'Subtotal'}<span>${money(total + delivery)}</span></div>
      <button class="pill dark" data-action="${checkout ? 'confirm' : 'checkout'}">${checkout ? (paymentMode === 'demo' ? 'Place order' : 'Continue to Stripe') : 'Checkout'} ${icon('arrow')}</button>
      ${checkout ? '' : '<button class="link" data-action="close">Continue shopping</button>'}
    </div>`
  );
}
function maxPrice() {
  return Math.ceil(Math.max(2500000, ...products.map((p) => p.price)) / 10000) * 100;
}
function catalogView(department) {
  const sizes = [
    ...new Set(
      products.filter((p) => !department || p.department === department).flatMap((p) => p.sizes),
    ),
  ];
  return `<a class="crumb" href="#home">Home</a> / ${department || 'Shop All'}
    <div class="section-heading"><h1>${department || 'Shop All'}</h1><span class="result-count" role="status"></span></div>
    <div class="filters">
      <label>Size <select id="size-filter" aria-label="Filter by size"><option value="">All</option>${sizes.map((s) => `<option value="${s}">${isNaN(s) ? s : 'US M ' + s}</option>`).join('')}</select>${icon('down')}</label>
      <label>Price <select id="price" aria-label="Filter by price"><option value="">All</option><option value="low">Under ₹4,000</option><option value="mid">₹4,000 – ₹7,999</option><option value="high">₹8,000+</option></select>${icon('down')}</label>
      <label>Colour <select id="colour" aria-label="Filter by colour"><option value="">All</option>${['Red', 'Blue', 'Green', 'Orange', 'Purple', 'Grey', 'White', 'Black', 'Pink', 'Silver', 'Mint', 'Cream'].map((c) => '<option>' + c + '</option>').join('')}</select>${icon('down')}</label>
      <label>Sort <select id="sort" aria-label="Sort products"><option value="">Featured</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option><option value="new">Newest</option></select>${icon('down')}</label>
    </div>
    <div class="limits"><label for="ceiling">Up to <output id="limit"></output></label>
      <input type="range" id="ceiling" min="0" max="${maxPrice()}" value="${maxPrice()}" step="100">
      <button class="link" data-action="reset">Clear filters</button></div>
    <div class="grid"></div>`;
}
