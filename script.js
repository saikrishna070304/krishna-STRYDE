'use strict';
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const panel = $('#panel');
const shop = $('#shop');
const storageKey = 'shoooz:store-v2';
let bag = [],
  favorites = [],
  express = false;
let slide = 0,
  department = '',
  mode = '',
  returnTo = '',
  query = '',
  current = null,
  size = '';
let noticeTimer, lastRemoval, undoTimer;
let discover, guestMode, studio;
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
function undoButton() {
  return lastRemoval
    ? '<div class="undo">Item removed <button class="link" data-action="undo">Undo</button></div>'
    : '';
}
function undo() {
  if (!lastRemoval) return;
  const { item, index } = lastRemoval;
  lastRemoval = null;
  const other = bag.find((l) => l.size === item.size && l.id === item.id);
  if (
    !byId(item.id) ||
    bag.filter((l) => l.id === item.id).reduce((n, l) => n + l.qty, 0) + item.qty >
      Math.min(byId(item.id).stock ?? 25, 25)
  )
    return panelMessage('This quantity is no longer available.');
  if (other) other.qty += item.qty;
  else bag.splice(index, 0, item);
  persist();
  showBag();
}
function complements() {
  const taken = new Set(bag.map((l) => byId(l.id).name));
  const apparel = !byId(bag[0].id).apparel;
  const items = products
    .filter((p) => p.apparel === apparel && p.stock !== 0 && !taken.has(p.name) && taken.add(p.name))
    .slice(0, 2);
  return items.length
    ? `<div class="pair"><h3>Complete the look</h3>${items.map((p) => listItem(p)).join('')}</div>`
    : '';
}
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('[data-action=theme]').setAttribute('aria-pressed', dark);
  try {
    localStorage.setItem('stryde:theme', document.documentElement.dataset.theme);
  } catch {}
}
function readStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    favorites = (saved.favorites || []).filter((id) => byId(id));
    bag = (saved.bag || []).filter(
      (line) =>
        byId(line.id)?.sizes.includes(line.size) && Number.isSafeInteger(line.qty) && line.qty > 0,
    );
  } catch {
    // Browsers with local storage disabled can still use the in-memory cart.
  }
}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ bag, favorites }));
  } catch {
    notice('Storage unavailable. Changes will last until you reload.');
  }
  updateIndicators();
}
function bagCount() {
  return bag.reduce((sum, line) => sum + line.qty, 0);
}
function subtotal() {
  return bag.reduce((sum, line) => sum + line.qty * byId(line.id).price, 0);
}
function updateIndicators() {
  const count = bagCount();
  $('.bag b').textContent = count;
  $('.bag').setAttribute('aria-label', `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  $('.wishlist i').hidden = !favorites.length;
  $$('[data-favorite]').forEach((button) => {
    const p = byId(button.dataset.favorite);
    if (!p) return;
    const saved = favorites.includes(p.id);
    button.setAttribute('aria-pressed', saved);
    button.setAttribute(
      'aria-label',
      `${saved ? 'Remove' : 'Save'} ${p.name} in ${p.color} ${saved ? 'from' : 'to'} wishlist`,
    );
  });
}
function notice(message) {
  clearTimeout(noticeTimer);
  $('#status').textContent = message;
  noticeTimer = setTimeout(() => ($('#status').textContent = ''), 2200);
}
function showSlide(index) {
  slide = (index + campaigns.length) % campaigns.length;
  $$('.campaign').forEach((image, i) => {
    image.classList.toggle('active', i === slide);
    image.setAttribute('aria-hidden', i !== slide);
  });
  $('.hero-copy').innerHTML = heroText(campaigns[slide]);
  $('.progress span').textContent = '0' + (slide + 1);
  $('.track div').style.transform = `translateX(${slide * 100}%)`;
}
function route() {
  if (location.hash === '#main') return;
  panel.close();
  const [, section, category] = location.hash.match(/^#(shop)(?:\/(\w+))?$/) || [];
  department = departments.includes(category) ? category : '';
  const [page, id] = location.hash.slice(1).split('/');
  const experience = $('#experience');
  experience.replaceChildren();
  const custom = page === 'studio' || discover.display(page, id);
  if (page === 'studio') studio();
  experience.hidden = !custom;
  discover.sync();
  const service = ['#login', '#returns', '#payments', '#refunds'].includes(location.hash);
  $('#service').hidden = !service;
  const shopping = section === 'shop';
  $$('.hero,#trending,#categories,#picks,#recent,#features').forEach(
    (el) => (el.hidden = shopping || service || custom),
  );
  shop.hidden = !shopping;
  $$('nav a').forEach((a) => {
    if (shopping && a.hash === location.hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (custom) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  if (service) {
    renderService(location.hash.slice(1));
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }
  if (shopping) {
    document.title = (department || 'Shop All') + ' | STRYDE';
    shop.innerHTML = catalogView(department);
    filterCatalog();
  } else {
    document.title = 'STRYDE — Running, Sportstyle & Performance';
    if (location.hash === '#cart') showBag();
    renderPicks();
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (['#contact', '#categories', '#trending'].includes(location.hash))
    $(location.hash).scrollIntoView();
}
function filterCatalog() {
  const selected = $('#size-filter').value;
  const price = $('#price').value;
  const sort = $('#sort').value;
  const colour = $('#colour').value.toLowerCase();
  const ceiling = Number($('#ceiling').value) * 100;
  $('#limit').textContent = money(ceiling);
  const filtered = products.filter(
    (p) =>
      p.price <= ceiling &&
      (!department || p.department === department) &&
      (!selected || p.sizes.includes(selected)) &&
      (!colour || p.color.toLowerCase().replace('gray', 'grey').includes(colour)) &&
      (!price || (p.price < 400000 ? 'low' : p.price < 800000 ? 'mid' : 'high') === price),
  );
  if (sort === 'low') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'high') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'new') filtered.sort((a, b) => Number(b.badge === 'New') - Number(a.badge === 'New'));
  const unique = [
    ...new Map(
      filtered
        .slice()
        .reverse()
        .map((p) => [p.name, p]),
    ).values(),
  ].reverse();
  $('.result-count').textContent = `${unique.length} styles · ${filtered.length} variants`;
  $('.grid', shop).innerHTML =
    unique.map(card).join('') ||
    '<div class="empty"><p>No products match these filters.</p><button class="link" data-action="reset">Clear filters</button></div>';
  updateIndicators();
}

function openPanel(name, html, focus = '.close') {
  mode = name;
  panel.className = name === 'product' ? 'product' : 'drawer';
  panel.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $(focus, panel)?.focus({ preventScroll: true });
}
function showProduct(id, preserveSize = false) {
  if (mode !== 'product' && mode !== 'guide')
    returnTo = ['wishlist', 'search'].includes(mode) ? mode : '';
  const next = byId(id);
  if (!next) return panelMessage('This style is unavailable.');
  if (!preserveSize && next.name !== current?.name) size = '';
  current = next;
  openPanel('product', productView(current, returnTo));
  if (size) $('[data-size="' + size + '"]', panel)?.setAttribute('aria-pressed', true);
  updateIndicators();
}
function showFavorites() {
  openPanel(
    'wishlist',
    panelTitle(`Wishlist (${favorites.length})`) +
      (favorites.length
        ? `<div class="rows"><button class="link share-list" data-share="list">Share wishlist</button>${favorites.map((id) => listItem(byId(id), heart(byId(id)))).join('')}</div>`
        : empty('Save your favorites with the heart icon.', 'heart')),
  );
  updateIndicators();
}
function showSearch(restore = false) {
  if (!restore) query = '';
  openPanel(
    'search',
    panelTitle('Search') +
      `<label class="search-box">${icon('search')}<input type="search" aria-label="Search products" placeholder="Search shoes, apparel, colours…" autocomplete="off"></label>
    <div class="rows"><h3 role="status"></h3><div class="results"></div></div>`,
    'input',
  );
  $('input', panel).value = query;
  searchResults();
}
function searchResults() {
  const normalized = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const terms = query.trim().split(/\s+/).map(normalized);
  const matches = query.trim()
    ? products.filter((p) => {
        const text = normalized(
          [
            p.brand,
            p.name,
            p.department,
            p.color,
            p.badge,
            p.apparel ? 'clothing' : 'shoes sneakers',
          ].join(' '),
        );
        return terms.every((term) => text.includes(term));
      })
    : highlights();
  $('h3', panel).textContent = !query.trim()
    ? 'Trending now'
    : `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
  const host = $('.results', panel);
  const predictions = [...new Set(matches.map((p) => p.name))].slice(0, 3);
  host.innerHTML =
    (query.trim() && predictions.length
      ? `<div class="predictions">${predictions.map((name) => `<button data-predict="${name}">${name}</button>`).join('')}</div>`
      : '') +
      matches
        .slice(0, 40)
        .map((p) => listItem(p))
        .join('') || '<p>Try another name, category or color.</p>';
  if (matches.length > 40)
    host.insertAdjacentHTML('beforeend', '<button class="link expand-search">Show all matches</button>');
  const mark = () => {
    const words = terms.filter(Boolean);
    if (!words.length) return;
    for (const node of $$('strong,small,.predictions button', host)) {
      const chunks = node.textContent.split(new RegExp('(' + words.join('|') + ')', 'ig'));
      node.replaceChildren(
        ...chunks.map((v, i) => {
          if (i % 2 === 0) return v;
          const hit = document.createElement('mark');
          hit.textContent = v;
          return hit;
        }),
      );
    }
  };
  mark();
  const expand = $('.expand-search', host);
  if (expand)
    expand.onclick = () => {
      expand.remove();
      host.insertAdjacentHTML(
        'beforeend',
        matches
          .slice(40)
          .map((p) => listItem(p))
          .join(''),
      );
      mark();
    };
  $('.rows', panel).scrollTop = 0;
}
function showBag(checkout = false, focus) {
  openPanel(checkout && bag.length ? 'checkout' : 'bag', bagView(checkout && bag.length > 0), focus);
}
function updateLine({ line, change }) {
  if (change === 'remove') {
    lastRemoval = { index: Number(line), item: bag.splice(Number(line), 1)[0] };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      lastRemoval = null;
      $('.undo', panel)?.remove();
    }, 10000);
  } else if (change === '1' && limitReached(bag[line].id)) {
    panelMessage('No more units available.');
    return;
  } else bag[line].qty = Math.max(1, bag[line].qty + Number(change));
  persist();
  const top = $('.rows', panel).scrollTop;
  showBag(false, `[data-line="${line}"][data-change="${change}"]:enabled`);
  if ($('.rows', panel)) $('.rows', panel).scrollTop = top;
  if (motion())
    $$('.total span,.counter,.line-price', panel).forEach((el) =>
      el.animate(
        [
          { opacity: 0.35, translate: '0 4px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 240 },
      ),
    );
  if (document.activeElement === document.body || document.activeElement === panel)
    $('.close', panel).focus();
}
function addItem() {
  if (!size) {
    $('.error', panel).textContent = 'Choose a size to add this item.';
    $('[data-size]', panel).focus();
    return;
  }
  if (limitReached(current.id)) {
    $('.error', panel).textContent = 'No more units available.';
    return;
  }
  if (!byId(current.id)) {
    return panelMessage('This style is unavailable.');
  }
  const line = bag.find((item) => item.id === current.id && item.size === size);
  if (line) line.qty++;
  else bag.push({ id: current.id, size, qty: 1 });
  const origin = panel.open ? $('#product-photo') : $('[data-zoom] img');
  const start = origin?.getBoundingClientRect();
  persist();
  showBag();
  if (start && motion()) {
    const ghost = origin.cloneNode();
    ghost.removeAttribute('id');
    ghost.className = 'fly';
    const finish = $('.bag').getBoundingClientRect();
    panel.append(ghost);
    ghost.animate(
      [
        {
          transform: `translate(${start.x + start.width / 2 - 50}px,${start.y + start.height / 2 - 50}px) scale(1.5)`,
        },
        { transform: `translate(${finish.x - 30}px,${finish.y - 32}px) scale(.15)`, opacity: 0 },
      ],
      { duration: 480, easing: 'ease-in' },
    ).onfinish = () => ghost.remove();
  }
}
const actions = {
  undo,
  theme: () => setTheme(document.documentElement.dataset.theme !== 'dark'),
  clearRecent: () => {
    try {
      localStorage.removeItem('shoooz:recent');
    } catch {}
    renderPicks();
  },
  prev: () => showSlide(slide - 1),
  next: () => showSlide(slide + 1),
  menu: () =>
    openPanel(
      'menu',
      panelTitle('Menu') +
        `<nav class="mobile-links">${navigation}<a href="#studio">STRYDE Studio</a><a href="#fit">Find your fit</a><a href="#compare">Compare</a></nav>`,
    ),
  close: () => panel.close(),
  search: () => showSearch(),
  wishlist: showFavorites,
  bag: () => showBag(),
  add: addItem,
  checkout: startCheckout,
  confirm: placeOrder,
  account: openAccount,
  reset: route,
  guide: () => openPanel('guide', panelTitle('Size guide', !!current) + sizeGuide(current?.apparel)),
  return: () => {
    if (mode === 'checkout') showBag();
    else if (mode === 'guide') showProduct(current.id, true);
    else if (returnTo === 'wishlist') showFavorites();
    else showSearch(true);
  },
};
document.addEventListener('click', (event) => {
  const button = event.target.closest('button,a');
  if (!button) return;
  if (button.matches('a[href^="#"]') && panel.open) panel.close();
  if (button.tagName === 'A') {
    if (panel.open) panel.close();
    if (button.hash && button.hash === location.hash) route();
    return;
  }
  const data = button.dataset;
  if (data.action) actions[data.action]?.();
  if (data.predict) {
    query = data.predict;
    const field = $('input[type=search]', panel);
    field.value = query;
    field.focus();
    searchResults();
  }
  if (data.swatch) {
    const box = button.closest('.card');
    const replacement = document.createElement('template');
    replacement.innerHTML = card(byId(data.swatch));
    const next = replacement.content.firstElementChild;
    box.replaceWith(next);
    $('[data-swatch][aria-pressed=true]', next)?.focus({ preventScroll: true });
    updateIndicators();
    return;
  }
  if (data.product) {
    rememberProduct(data.product);
    showProduct(data.product);
  }
  if (data.guide) {
    $('.guide').outerHTML = sizeGuide(data.guide === 'apparel');
    $('[data-guide="' + data.guide + '"]').focus();
  }
  if (data.favorite) {
    if (!byId(data.favorite)) return panelMessage('This style is unavailable.');
    const saved = favorites.includes(data.favorite);
    favorites = saved ? favorites.filter((id) => id !== data.favorite) : [...favorites, data.favorite];
    persist();
    renderPicks();
    if (mode === 'wishlist') showFavorites();
    if (!panel.open) notice(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }
  if (data.size) {
    size = data.size;
    $$('[data-size]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    $('.error', panel).textContent = '';
  }
  if (data.side) {
    $('#product-photo').src = photo(current, data.side === '1');
    $$('[data-side]').forEach((b) => b.setAttribute('aria-pressed', b === button));
  }
  if (data.change) updateLine(data);
});
panel.addEventListener('input', (event) => {
  if (event.target.id === 'measure') {
    const value = event.target.valueAsNumber;
    const apparel = $('[data-guide=apparel]').getAttribute('aria-pressed') === 'true';
    const index = apparel
      ? [86, 94, 102, 109, 117, 124].findIndex((n) => n >= value)
      : shoeSizes.findIndex((s) => Number(s) + 18 >= value);
    $('#suggestion').textContent = !event.target.value
      ? ''
      : event.target.validity.valid && index !== -1
        ? 'Suggested size · ' + (apparel ? clothingSizes[index] : 'US M ' + shoeSizes[index])
        : 'Check the range in the chart below.';
    $$('.guide tbody tr').forEach((r, i) =>
      r.classList.toggle('chosen', event.target.validity.valid && event.target.value && i === index),
    );
  }
  if (event.target.type === 'search') {
    query = event.target.value;
    searchResults();
  }
  if (event.target.name === 'delivery') {
    saveDraft();
    express = event.target.value === 'express';
    const top = $('.rows', panel).scrollTop;
    showBag(true, 'input:checked');
    $('.rows', panel).scrollTop = top;
  }
});
panel.addEventListener('click', (event) => {
  if (event.target !== panel) return;
  const r = panel.getBoundingClientRect();
  if (
    event.clientX < r.left ||
    event.clientX > r.right ||
    event.clientY < r.top ||
    event.clientY > r.bottom
  )
    panel.close();
});
panel.addEventListener('close', () => {
  if (panel.open) return;
  mode = '';
  size = '';
  current = null;
  returnTo = '';
  panel.replaceChildren();
});
shop.addEventListener('change', filterCatalog);
shop.addEventListener('input', (event) => {
  if (event.target.id === 'ceiling') filterCatalog();
});

window.addEventListener('storage', (e) => {
  if (e.key !== storageKey) return;
  readStore();
  updateIndicators();
  if (mode === 'wishlist') showFavorites();
  if (mode === 'bag' || mode === 'checkout') showBag(mode === 'checkout');
});
let swipe;
$('.hero').addEventListener(
  'touchstart',
  (e) => {
    swipe = e.touches[0];
  },
  { passive: true },
);
$('.hero').addEventListener('touchend', (e) => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.clientX;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - swipe.clientY))
    showSlide(slide - Math.sign(dx));
  swipe = null;
});

function renderStore() {
  readStore();
  $('#header').innerHTML = header();
  $('#contact').innerHTML = footer();
  $('.hero-bar').innerHTML = heroControls();
  $('#trending').innerHTML =
    `<div class="section-heading"><h2>Trending Now</h2><a href="#shop">View All ${icon('arrow')}</a></div>
  <div class="grid">${highlights().map(card).join('')}</div>`;
  $('#categories').innerHTML = categoryTiles();
  showSlide(0);
  updateIndicators();
  route();
  renderPicks();
}

// A populated search field can swallow Escape before the dialog handles it.
panel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.isComposing) {
    event.preventDefault();
    panel.close();
  }
});
