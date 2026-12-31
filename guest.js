// A browser-only sandbox. No identity, payment or inventory requests leave this module.
const key = 'stryde:guest:v1';
const guest = { name: 'Guest runner', email: 'Guest profile · Saved on this device', guest: true };
let session;
function read() {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(session));
  } catch {
    notice('Changes saved in this tab only.');
  }
}
function order(items, delivery, days = 0) {
  const lines = items.map((line) => {
    const { name, color, price, department } = byId(line.id);
    return { ...line, name, color, price, department };
  });
  return {
    items: lines,
    delivery,
    customer: guest.name,
    email: 'Guest checkout',
    currency: 'inr',
    payment: 'Demo',
    status: days ? 'Delivered' : 'Placed',
    created: Date.now() - days * 86400000,
    id: days ? 'GUEST-1001' : crypto.randomUUID(),
    total: lines.reduce((sum, i) => sum + i.qty * i.price, delivery),
  };
}
export function resume() {
  session = read();
  if (session?.active && Array.isArray(session.orders)) {
    me = { ...guest, interest: session.interest };
    purchases = session.orders;
    paymentMode = 'demo';
    return true;
  }
  return false;
}
export function enter(target) {
  const p = highlights()[0];
  if (!session?.orders)
    session = { orders: [order([{ id: p.id, size: p.sizes[6] || p.sizes[0], qty: 1 }], 0, 5)] };
  session.active = true;
  save();
  me = { ...guest, interest: session.interest };
  paymentMode = 'demo';
  purchases = session.orders;
  dashboard = null;
  pageLabels();
  renderPicks();
  if (!$('#service').hidden) renderService(location.hash.slice(1));
  if (target === 'checkout' && bag.length) return startCheckout();
  if (['returns', 'payments', 'refunds'].includes(target)) {
    location.hash = target;
    return;
  }
  openAccount();
}
export function purchase() {
  if (
    bag.some(
      (l) =>
        !byId(l.id)?.sizes.includes(l.size) ||
        bag.filter((x) => x.id === l.id).reduce((n, x) => n + x.qty, 0) >
          Math.min(25, byId(l.id).stock ?? 25),
    )
  )
    return panelMessage('Check the quantities in your bag and try again.');
  const receipt = order(bag, express ? 14900 : 0);
  receipt.discount = shopping.discount();
  receipt.total -= receipt.discount;
  shopping.clearOffer();
  session.orders.unshift(receipt);
  save();
  finishOrder(receipt.id);
}
export function request({ id, reason }) {
  const o = purchases.find((x) => x.id === id);
  if (!o || o.status !== 'Delivered' || o.state || !reason.trim())
    throw Error('Choose a delivered order and enter a reason.');
  Object.assign(o, { state: 'Requested', reason, changed: Date.now() });
  save();
}
export function controls(o) {
  if (!me?.guest) return '';
  const step = stages.indexOf(o.status);
  const next =
    step >= 0 && step < 3
      ? stages[step + 1]
      : { Requested: 'Approve return', Approved: 'Issue refund' }[o.state];
  return next
    ? `<button class="link simulate" data-advance="${esc(o.id)}">Simulate · ${next}</button>`
    : '';
}
function advance(id) {
  const o = purchases.find((x) => x.id === id);
  if (!o || !me?.guest) return;
  if (o.state) {
    o.changed = Date.now();
    if (o.state === 'Requested') o.state = 'Approved';
    else if (o.state === 'Approved') {
      o.state = 'Refunded';
      o.refund_id = 'GUEST-' + o.id.slice(0, 8);
      o.payment = 'Demo refunded';
    }
  } else {
    o.status = stages[stages.indexOf(o.status) + 1] || 'Delivered';
    if (o.status === 'Shipped') o.tracking = 'STRYDE-' + o.id.slice(0, 6);
  }
  save();
  if (!$('#service').hidden) renderService(location.hash.slice(1));
  if (panel.open) showOrders();
  else notice(o.state || o.status);
}
function dashboardView(period = 7) {
  // Fixed sample data plus the visitor's simulated orders, in paise.
  const totals = [18600, 12700, 9400, 4800].map((v) => v * 100 * (period === 7 ? 1 : 4));
  const periodOrders = purchases.filter(
    (o) => o.created > Date.now() - period * 86400000 && o.state !== 'Refunded',
  );
  for (const line of periodOrders.flatMap((o) => o.items)) {
    totals[departments.indexOf(line.department)] += line.qty * line.price;
  }
  const sum = totals.reduce((a, b) => a + b, 0);
  const count = (period === 7 ? 12 : 48) + periodOrders.length;
  openPanel(
    'sample',
    titleBack('Sales analytics') +
      `<div class="rows dashboard">
    <p>Sample sales plus your guest orders, excluding delivery and refunds. Only visible on this device.</p>
    <div class="switcher">${[7, 30].map((n) => `<button data-period="${n}" aria-pressed="${n === period}">Last ${n} days</button>`).join('')}</div>
    <div class="metrics">${[
      ['Sales', money(sum)],
      ['Orders', count],
      ['Average order', money(Math.round(sum / count))],
      ['Your orders', periodOrders.length],
    ]
      .map(([k, v]) => `<div><small>${k}</small><strong>${v}</strong></div>`)
      .join('')}</div>
    <h3>Sales by category</h3>${departments.map((d, i) => `<div class="bar-label">${d}<b>${money(totals[i])}</b></div><progress aria-label="${d} sales" max="${Math.max(...totals)}" value="${totals[i]}"></progress>`).join('')}
    <button class="link" data-store="orders">View guest orders</button></div>`,
  );
}
export function accountTools() {
  return `<button class="account-row" data-guest="dashboard">Sample admin dashboard ${icon('down')}</button>
    <div class="guest-help">Try a checkout or request a return on the included delivery. Use “Simulate” to move each step forward.</div>
    <button class="account-row" data-guest="leave">Exit guest mode ${icon('arrow')}</button>
    <button class="link signout" data-guest="reset">Reset guest data</button>`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { guest: action, period, advance: id } = b.dataset;
  if (action === 'start') return me?.guest ? openAccount() : enter(b.dataset.target || 'account');
  if (!me?.guest) return;
  if (id) return advance(id);
  if (action === 'dashboard' || period) return dashboardView(Number(period) || 7);
  if (action === 'leave' || action === 'reset') {
    if (action === 'reset') {
      if (
        !confirm(
          'Clear guest orders, bag, wishlist, history, comparisons and saved designs on this device?',
        )
      )
        return;
      shopping.reset();
      try {
        for (const k of [
          key,
          storageKey,
          'shoooz:recent',
          'stryde:compare',
          'stryde:designs',
          'stryde:fit',
        ])
          localStorage.removeItem(k);
      } catch {}
    } else {
      session.active = false;
      save();
    }
    location.replace(location.pathname + '#home');
    location.reload();
  }
});
