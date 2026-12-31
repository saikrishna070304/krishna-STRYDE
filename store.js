const accountOrigin = 'https://shoooz-run-store.m-saimohan070304.chatgpt.site';
const pages = location.hostname.endsWith('.github.io') || location.protocol === 'file:';
const originalProducts = products.slice();
let me = null,
  purchases = [],
  paymentMode = 'demo',
  available = false,
  draft = {},
  orderKey = '',
  busy = false;
const esc = (input) =>
  String(input ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const dateLabel = (ms) =>
  new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
function limitReached(id) {
  return (
    bag.filter((x) => x.id === id).reduce((n, x) => n + x.qty, 0) >= Math.min(25, byId(id).stock ?? 25)
  );
}
async function call(route, data) {
  if (me?.guest && route !== 'catalog') throw Error('Exit guest mode to use your signed-in account.');
  const options = data
    ? { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } }
    : {};
  const res = await fetch((pages ? accountOrigin : '') + '/api/' + route, {
    ...options,
    cache: 'no-store',
    signal: AbortSignal.timeout(14000),
  });
  const result = await res.json();
  if (!res.ok) throw Error(result.error || 'Please try again.');
  return result;
}
function panelMessage(message) {
  if (!panel.open) return notice(message);
  let alert = $('.feedback', panel);
  if (!alert) {
    alert = document.createElement('p');
    alert.setAttribute('role', 'alert');
    alert.className = 'feedback';
    ($('.panel-head', panel) || $('.product-nav', panel))?.after(alert);
  }
  alert.textContent = message;
}
function highlights() {
  const pool = [
    ...['ember', 'glacier', 'volt', 'rose'].map((key) => byId('drift-' + key)),
    ...featured.map((p) => byId(p.id)),
    ...products,
  ].filter(Boolean);
  return [...new Set(pool)].slice(0, 4);
}
async function loadProducts() {
  const data = await call('catalog');
  if (!me?.guest) paymentMode = data.checkout;
  products.splice(
    0,
    products.length,
    ...data.products.map((p) => ({
      ...p,
      brand: p.brand === 'ASICS' ? 'ASICS' : 'STRYDE',
      name: esc(p.name),
      description: esc(p.description),
      color: esc(p.color),
    })),
  );
  catalogue = merch.groupStyles(products);
  available = true;
  shopping.check();
  window.refreshDrift?.();
}
async function refreshUser() {
  if (me?.guest) return;
  const state = await call('me');
  if (me?.guest) return;
  me = state.user;
  purchases = state.orders || [];
  paymentMode = state.checkout;
}
function pageLabels() {
  $('#guest-entry').textContent = me?.guest ? 'Guest account' : 'Guest access';
  const label = $('#store-mode');
  if (label)
    label.textContent =
      paymentMode === 'live'
        ? 'INR'
        : paymentMode === 'test'
          ? 'Stripe test mode · INR'
          : 'Simulated checkout · INR';
  $('.tools .account')?.classList.toggle('connected', !!me);
}
function recent() {
  try {
    return JSON.parse(localStorage.getItem('shoooz:recent')) || [];
  } catch {
    return [];
  }
}
function rememberProduct(id) {
  try {
    localStorage.setItem(
      'shoooz:recent',
      JSON.stringify([id, ...recent().filter((v) => v !== id)].slice(0, 12)),
    );
  } catch {}
  renderPicks();
}
function renderPicks() {
  const viewed = recent(),
    purchased = purchases
      .filter((o) => ['Paid', 'Test', 'Demo'].includes(o.payment))
      .flatMap((o) => o.items.map((i) => i.id));
  const history = viewed.map(byId).filter(Boolean).slice(0, 4);
  $('#recent').innerHTML = history.length
    ? `<div class="section-heading"><h2>Recently viewed</h2><button class="link" data-action="clearRecent">Clear history</button></div><div class="grid">${history.map(card).join('')}</div>`
    : '';
  const signal = [...favorites, ...purchased, ...viewed.slice(0, 6)].map(byId).filter(Boolean);
  const score = (p) =>
    signal.reduce(
      (n, s, i) =>
        n +
        ((p.department === s.department ? 6 : 0) +
          (p.color.split(' / ')[0] === s.color.split(' / ')[0] ? 2 : 0) +
          (Math.abs(s.price - p.price) < 204000 ? 1 : 0)) /
          (1 + i * 0.15),
      0,
    ) +
    (p.department === me?.interest ? 15 : 0) +
    (p.badge === 'New' ? 1 : 0);
  const taken = new Set([...highlights(), ...signal].map((p) => p.name));
  const picks = products
    .filter((p) => p.stock !== 0 && !taken.has(p.name))
    .sort((a, b) => score(b) - score(a))
    .filter((p) => {
      if (taken.has(p.name)) return false;
      taken.add(p.name);
      return true;
    })
    .slice(0, 4);
  const personalized = !!(signal.length || me?.interest);
  $('#picks').innerHTML = picks.length
    ? `<div class="section-heading"><h2>${personalized ? 'Picked for You' : 'New Arrivals'}</h2><a href="#shop">View All</a></div>
 <div class="grid">${picks.map(card).join('')}</div>`
    : '';
}
function handoff(target) {
  const state = encodeURIComponent(JSON.stringify({ target, bag, favorites, recent: recent() }));
  location.href = accountOrigin + '/#from-store=' + state;
}
function readTransfer() {
  if (!location.hash.startsWith('#from-store=')) return '';
  let incoming;
  try {
    incoming = JSON.parse(decodeURIComponent(location.hash.slice(12)));
  } catch {
    return '';
  }
  history.replaceState(null, '', location.pathname);
  if (!Array.isArray(incoming?.bag) || !Array.isArray(incoming.favorites)) return '';
  const lines = incoming.bag
    .filter(
      (l) => byId(l?.id)?.sizes.includes(l.size) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= 25,
    )
    .map(({ id, size, qty }) => ({ id, size, qty }))
    .slice(0, 40);
  if (lines.length && JSON.stringify(lines) !== JSON.stringify(bag)) {
    if (!bag.length || confirm('Replace this account site’s current bag with the bag from GitHub?'))
      bag = lines;
  }
  favorites = [...new Set([...favorites, ...incoming.favorites.filter(byId)])];
  if (Array.isArray(incoming.recent))
    try {
      localStorage.setItem(
        'shoooz:recent',
        JSON.stringify([...new Set([...incoming.recent.filter(byId), ...recent()])].slice(0, 12)),
      );
    } catch {}
  persist();
  renderPicks();
  return incoming.target;
}
async function launchStore() {
  const params = new URLSearchParams(location.search);
  const target = params.get('open');
  const resumed =
    !target &&
    !params.has('verified') &&
    !params.has('cancelled') &&
    !location.hash.startsWith('#from-store=') &&
    guestMode.resume();
  renderStore();
  pageLabels();
  const accountReady = !resumed && !pages ? refreshUser().catch(() => {}) : Promise.resolve();
  accountReady.then(() => {
    if (!me?.guest) {
      pageLabels();
      if (!$('#service').hidden) renderService(location.hash.slice(1));
    }
  });
  // Keep the bundled catalogue interactive even on slow connections.
  const loading = loadProducts()
    .then(() => {
      bag = bag.filter((l) => byId(l.id));
      favorites = favorites.filter(byId);
      if (!panel.open && !shop.hidden && !shop.contains(document.activeElement)) filterCatalog();
      if (!panel.open && location.hash.startsWith('#product/') && !$('.detail-page')) route();
      if (!panel.open && $('#trending .grid') && ['', '#home'].includes(location.hash)) {
        const next = highlights();
        if (next.some((p, i) => $$('#trending .card-link')[i]?.dataset.product !== p.id)) {
          $('#trending .grid').innerHTML = next.map(card).join('');
        }
        updateIndicators();
      }
      pageLabels();
    })
    .catch(() => {});
  if (pages || resumed) return;
  await accountReady;
  if (target || location.hash.startsWith('#from-store=')) await loading;
  const view = readTransfer() || target;
  if (target || params.has('verified') || params.has('cancelled'))
    history.replaceState(null, '', location.pathname);
  if (params.has('verified') && me) {
    try {
      const id = params.get('verified');
      const r = await call('verify', { id });
      await refreshUser();
      if (r.ok) return finishOrder(id);
    } catch (error) {
      notice(error.message);
    }
    return showOrders();
  }
  if (params.has('cancelled') && me) return showOrders();
  if (['returns', 'refunds', 'payments'].includes(view)) {
    if (me) location.hash = view;
    else login(view);
    return;
  }
  if (view === 'checkout' && bag.length) return startCheckout();
  if (view === 'account' || location.hash === '#account') return openAccount();
}
let afterLogin = 'account';
function login(target) {
  afterLogin = target;
  panel.close();
  if (location.hash === '#login') renderService('login');
  else location.hash = 'login';
}
function itemButton(key, text) {
  return `<button class="account-row" data-store="${key}">${text}${icon('down')}</button>`;
}
function openAccount() {
  if (!me) return login('account');
  openPanel(
    'account',
    panelTitle('My Account') +
      `<div class="account-body">
 <div class="identity">${esc(me.name[0]?.toUpperCase())}</div>
 <h3>${esc(me.name)}</h3><p>${esc(me.email)}</p>
 ${itemButton('orders', 'Orders & tracking (' + purchases.length + ')')}
 <a class="account-row" href="#payments">Payment history ${icon('down')}</a>
 <a class="account-row" href="#returns">Returns &amp; refunds ${icon('down')}</a>
 ${me.guest ? '' : itemButton('profile', 'Edit profile')}
 ${itemButton('wishlist', 'Wishlist (' + favorites.length + ')')}
 ${me.admin ? itemButton('admin', 'Admin dashboard') : ''}
 ${me.claim ? '<details><summary>Set up store owner</summary><form id="claim" class="fields"><label>One-time owner code<input type="password" required autocomplete="off" name="code"></label><button class="pill dark">Claim owner access</button></form></details>' : ''}
 ${me.guest ? guestMode.accountTools() : '<a class="link signout" target="_top" href="/signout-with-chatgpt?return_to=/">Sign out</a>'}</div>`,
  );
}
function titleBack(title, back = 'account') {
  return panelTitle(title, true).replace('data-action="return"', 'data-store="' + back + '"');
}
function profileView() {
  openPanel(
    'profile',
    titleBack('Edit profile') +
      `<form id="profile" class="account-body fields">
 <label>Name<input required name="name" autocomplete="name" maxlength="70" value="${esc(me.name)}"></label>
 <label>Favorite category<select name="interest"><option value="">All categories</option>${departments.map((d) => `<option ${d === me.interest ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
 <label>Delivery address (optional)<textarea name="address" rows="4" maxlength="350" autocomplete="street-address">${esc(me.address)}</textarea></label>
 <p>For simulated orders, leave the address empty. Your category helps personalize the homepage.</p>
 <button class="pill dark">Save changes</button></form>`,
  );
}
function checkoutInfo() {
  const demo = paymentMode === 'demo';
  const note = demo
    ? 'Simulated checkout. No payment or shipment. This order will appear in your history.'
    : paymentMode === 'test'
      ? 'Stripe test checkout. Use test details only. No shipment.'
      : 'Stripe securely processes your payment. Review the total before continuing.';
  return `<p class="notice">${note}</p>${
    demo
      ? ''
      : `<div class="fields"><label>Full name<input id="recipient" maxlength="70" value="${esc(draft.name ?? me.name)}"></label>
 <label>Delivery address including city, postcode and country<textarea id="destination" maxlength="350" rows="3">${esc(draft.address ?? me.address)}</textarea></label></div>`
  }`;
}
function saveDraft() {
  if ($('#recipient')) draft = { name: $('#recipient').value, address: $('#destination').value };
}
function startCheckout() {
  shopping.clearOffer();
  if (!me) return login('checkout');
  if (me.guest) {
    express = false;
    draft = {};
    return showBag(true);
  }
  if (!available) return panelMessage('Stock is still loading. Try again or use guest access.');
  orderKey = crypto.randomUUID();
  express = false;
  draft = {};
  showBag(true);
}
async function placeOrder() {
  if (busy || !me || !bag.length) return;
  if (me.guest) return guestMode.purchase();
  saveDraft();
  if (paymentMode !== 'demo' && (!draft.name?.trim() || !draft.address?.trim()))
    return panelMessage('Enter a recipient and delivery address.');
  const button = $('[data-action=confirm]');
  busy = true;
  button.disabled = true;
  try {
    const r = await call('order', {
      key: orderKey,
      currency: 'inr',
      mode: paymentMode,
      express,
      name: draft.name ?? me.name,
      address: draft.address || '',
      items: bag.map((l) => ({ ...l, price: byId(l.id).price })),
    });
    if (r.url) {
      location.assign(r.url);
      return;
    }
    await refreshUser();
    finishOrder(r.id);
  } catch (e) {
    panelMessage(e.message);
  } finally {
    busy = false;
    button.disabled = false;
  }
}
function finishOrder(id) {
  lastRemoval = null;
  const order = purchases.find((o) => o.id === id);
  if (!order || !['Demo', 'Paid', 'Test'].includes(order.payment)) return showOrders();
  for (const line of order.items) {
    const item = bag.find((i) => i.id === line.id && i.size === line.size);
    if (item) item.qty -= line.qty;
  }
  bag = bag.filter((i) => i.qty > 0);
  persist();
  renderPicks();
  openPanel(
    'done',
    panelTitle(order.payment === 'Demo' ? 'Order complete' : 'Order confirmed') +
      `<div class="empty">${icon('check')}<h3>${money(order.total, order.currency)} · #${esc(id.slice(0, 10))}</h3>
   <p>${order.payment === 'Paid' ? 'Your payment was received.' : 'No payment was taken. No items will ship.'}</p>
   <button class="pill dark" data-store="orders">View order history</button></div>`,
  );
}
const stages = ['Placed', 'Packing', 'Shipped', 'Delivered'];
function orderCard(o, admin = false) {
  const stage = stages.indexOf(o.status);
  return `<article class="receipt"><header><b>#${esc(o.id.slice(0, 10))}</b><b>${money(o.total, o.currency)}</b></header>
 <small>${dateLabel(o.created)} · ${paymentLabel(o.payment)} · ${o.delivery ? 'Express' : 'Standard'}</small>
 ${admin ? `<p>${esc(o.customer)} · ${esc(o.email)}</p><p>${esc(o.address)}</p>` : ''}
 ${o.items.map((i) => `<div class="purchase"><span>${i.qty} × ${esc(i.name)}<small>${esc(i.color)} · Size ${esc(i.size)}</small></span>${money(i.price * i.qty, o.currency)}</div>`).join('')}
 ${o.discount ? `<div class="purchase">STRYDE10 <span>−${money(o.discount)}</span></div>` : ''}${o.delivery ? `<div class="purchase">Delivery <span>${money(o.delivery, o.currency)}</span></div>` : ''}
 ${stage < 0 ? `<b>${esc(o.status)}</b>` : `<ol class="timeline">${stages.map((s, i) => `<li class="${stage >= i ? 'passed' : ''}" ${i === stage ? 'aria-current="step"' : ''}>${s}</li>`).join('')}</ol>`}
 ${o.tracking ? `<p>Tracking · ${esc(o.tracking)}</p>` : ''}
 ${
   admin && stage >= 0 && stage < 3
     ? `<form class="ship fields" data-id="${o.id}"><input type="hidden" name="status" value="${stages[stage + 1]}">
 ${stage === 1 ? '<label>Carrier and tracking ID<input required name="tracking" maxlength="90"></label>' : ''}
 <button class="pill dark">Mark as ${stages[stage + 1].toLowerCase()}</button></form>`
     : ''
 }
 ${returnControls(o, admin)}${guestMode.controls(o)}
 ${!admin && o.payment === 'Pending' ? `<button class="link" data-payment="${o.id}">Check or resume payment</button><br><button class="link" data-cancel="${o.id}">Cancel unpaid order</button>` : ''}
 </article>`;
}
async function showOrders() {
  await refreshUser();
  openPanel(
    'orders',
    titleBack('Order history') +
      (purchases.length
        ? `<div class="rows history"><button class="link" data-store="orders">Refresh tracking</button>${purchases.map((o) => orderCard(o)).join('')}</div>`
        : empty('Your orders will appear here.', 'bag')),
  );
}

let dashboard;
function analytics() {
  const paid = dashboard.orders.filter(
    (o) => o.payment === 'Paid' && o.currency === 'inr' && o.state !== 'Refunded',
  );
  const totals = new Map();
  for (const order of paid)
    for (const line of order.items)
      totals.set(line.department, (totals.get(line.department) || 0) + line.qty * line.price);
  const revenue = paid.reduce((sum, o) => sum + o.total, 0);
  const kpis = [
    ['Net INR sales', money(revenue)],
    ['Paid orders', paid.length],
    ['Average order', money(paid.length ? Math.round(revenue / paid.length) : 0)],
    ['Simulated orders', dashboard.orders.filter((o) => o.payment === 'Demo').length],
  ];
  const top = Math.max(1, ...totals.values());
  return `<div class="metrics">${kpis.map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>
 <h3>Sales by category</h3><small>INR sales excluding delivery and refunds.</small>
 ${departments.map((d) => `<div class="bar-label">${d}<b>${money(totals.get(d) || 0)}</b></div><progress aria-label="${d} sales" max="${top}" value="${totals.get(d) || 0}"></progress>`).join('')}
 <h3>Low stock</h3>${
   dashboard.products
     .filter((p) => p.active && p.stock <= 5)
     .map(stockButton)
     .join('') || '<p>All active products have more than five units.</p>'
 }`;
}
function stockButton(p) {
  return `<button class="mini stock" data-edit="${p.id}"><span class="thumb"><img src="${photo(p)}" alt=""></span>
 <span>${esc(p.name)}<small>${esc(p.color)} · ${money(p.price)}</small></span><small>${p.active ? p.stock + ' left' : 'Hidden'}</small></button>`;
}
async function adminView(tab = 'admin') {
  dashboard = await call('admin');
  const tabs = { admin: 'Overview', inventory: 'Products', fulfill: 'Orders' };
  const content =
    tab === 'admin'
      ? analytics()
      : tab === 'inventory'
        ? `<button class="pill dark" data-edit="">Add product</button><div>${dashboard.products.map(stockButton).join('')}</div>`
        : dashboard.orders
            .slice()
            .sort((a, b) => Number(!!b.state) - Number(!!a.state))
            .map((o) => orderCard(o, true))
            .join('') || '<p>No orders yet.</p>';
  openPanel(
    tab,
    titleBack('Admin dashboard') +
      `<div class="rows dashboard">
 <div class="switcher">${Object.entries(tabs)
   .map(([key, label]) => `<button data-store="${key}" aria-pressed="${key === tab}">${label}</button>`)
   .join('')}</div>${content}</div>`,
  );
}
function editor(id) {
  const p = dashboard.products.find((p) => p.id === id) || {
    active: true,
    department: 'Running',
    image: originalProducts[0].id,
    stock: 0,
  };
  openPanel(
    'editor',
    titleBack(id ? 'Edit product' : 'New product', 'inventory') +
      `<form class="account-body fields" id="edit-product" data-id="${id}">
 <label>Name<input required name="name" maxlength="75" value="${esc(p.name)}"></label>
 <label>Color<input required name="color" maxlength="55" value="${esc(p.color)}"></label>
 <label>Category<select name="department">${departments.map((d) => `<option ${p.department === d ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
 <label>Photo from library<select name="image">${originalProducts.map((v) => `<option value="${v.id}" ${p.image === v.id ? 'selected' : ''}>${esc(v.name)} · ${esc(v.color)}</option>`).join('')}</select></label>
 <img class="sample" alt="Selected product" src="${photo(originalProducts.find((v) => v.id === p.image))}">
 <label>Price in INR<input name="price" type="number" min="0.50" step=".01" required value="${p.price ? (p.price / 100).toFixed(2) : ''}"></label>
 <label>Stock across sizes<input name="stock" type="number" min="0" max="100000" required value="${p.stock}"></label>
 <label>Description<textarea name="description" maxlength="500" required rows="3">${esc(p.description)}</textarea></label>
 <label>Label<select name="badge"><option value="">None</option><option ${p.badge === 'New' ? 'selected' : ''}>New</option><option ${p.badge === 'Bestseller' ? 'selected' : ''}>Bestseller</option></select></label>
 <label><input type="checkbox" name="active" ${p.active ? 'checked' : ''}> Visible in store</label>
 <button class="pill dark">Save product</button></form>`,
  );
}
document.addEventListener('change', (e) => {
  if (e.target.name === 'image')
    $('.sample').src = photo(originalProducts.find((p) => p.id === e.target.value));
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.matches('#quiz, .pin-check')) return;
  if (e.target.matches('.return-form')) return handleReturn(e);
  const form = e.target,
    button = $('button', form);
  if (button.disabled) return;
  button.disabled = true;
  const data = Object.fromEntries(new FormData(form));
  try {
    if (form.classList.contains('ship')) {
      await call('ship', { ...data, tracking: data.tracking || '', id: form.dataset.id });
      await refreshUser();
      await adminView('fulfill');
    } else if (form.id === 'edit-product') {
      const id = form.dataset.id;
      await call('product', {
        ...data,
        id,
        rev: dashboard.products.find((p) => p.id === id)?.rev,
        active: !!data.active,
        stock: Number(data.stock),
        price: Math.round(Number(data.price) * 100),
      });
      await loadProducts();
      renderStore();
      pageLabels();
      await adminView('inventory');
    } else {
      await call(form.id, data);
      await refreshUser();
      renderPicks();
      openAccount();
    }
  } catch (err) {
    panelMessage(err.message);
  } finally {
    button.disabled = false;
  }
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { store, edit, payment, cancel } = b.dataset;
  try {
    if (store === 'account') openAccount();
    if (store === 'profile') profileView();
    if (store === 'orders') await showOrders();
    if (store === 'wishlist') showFavorites();
    if (['inventory', 'admin', 'fulfill'].includes(store)) await adminView(store);
    if (edit !== undefined) editor(edit);
    if (cancel) {
      await call('cancel', { id: cancel });
      await showOrders();
    }
    if (payment) {
      const result = await call('verify', { id: payment });
      if (result.url) location.assign(result.url);
      else await showOrders();
    }
  } catch (error) {
    panelMessage(error.message);
  }
});

function paymentLabel(value) {
  return value === 'Demo refunded' ? 'Refunded · Simulated' : esc(value).replace('Demo', 'Simulated');
}
