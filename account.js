const serviceTitles = {
  login: 'Sign in',
  payments: 'Payment history',
  returns: 'Returns',
  refunds: 'Refunds',
};
function swatches(p) {
  const variants = catalogue.get(p.name) || [p];
  if (variants.length < 2) return '';
  return `<div class="choices">${variants.map((v) => `<button data-swatch="${v.id}" title="${v.color}" aria-label="Show ${v.name} in ${v.color}" aria-pressed="${v.id === p.id}"><img loading="lazy" src="${photo(v)}" alt=""></button>`).join('')}</div>`;
}
function signLink(target) {
  const guest = `<button class="pill dark" data-guest="start" data-target="${target}">Continue as guest ${icon('arrow')}</button>`;

  if (pages)
    return (
      guest +
      `<button class="link" data-handoff="${target}">Sign in with ChatGPT ${icon('arrow')}</button>`
    );
  return (
    guest +
    `<a class="link" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent('/?open=' + target)}">${location.hostname === '127.0.0.1' ? 'Sign in locally' : 'Sign in with ChatGPT'} ${icon('arrow')}</a>`
  );
}
function renderService(view) {
  const root = $('#service');
  document.title = serviceTitles[view] + ' | STRYDE';
  if (view === 'login') {
    root.innerHTML = `<div class="access"><div class="access-image"></div><div class="access-copy">
   <div class="eyebrow">My STRYDE</div>
   <h1>${me ? 'Welcome back' : afterLogin === 'checkout' ? 'Checkout' : 'Sign in'}</h1>
   <p>${me ? esc(me.name) : 'Track deliveries, manage returns and find your payment history in one place.'}</p>
   ${me ? '<button class="pill dark" data-action="account">My account</button>' : signLink(afterLogin)}
   ${afterLogin === 'checkout' && !me ? '<small>Your bag stays saved while you sign in.</small>' : ''}
   <a class="link" href="#home">Continue shopping</a></div></div>`;
    return;
  }
  const notes = {
    payments:
      'Review your order totals, payment status and receipts. Simulated orders never charge your card.',
    returns:
      'Request a full return after delivery. Wait for approval and instructions before sending anything back.',
    refunds:
      'After the store receives an approved return, the full order amount goes back to the original payment method. Simulated refunds move no money.',
  };
  const entries = purchases.filter(
    (o) => view === 'payments' || (view === 'returns' ? o.status === 'Delivered' : !!o.state),
  );
  root.innerHTML = `<div class="service-page">
 <a class="crumb" href="#home">Home</a> / My account
 <div class="tabs">${['payments', 'returns', 'refunds'].map((k) => `<a href="#${k}" ${view === k ? 'aria-current="page"' : ''}>${serviceTitles[k]}</a>`).join('')}</div>
 <div class="service-head"><h1>${serviceTitles[view]}</h1>${me ? '<button class="link" data-refresh>Refresh</button>' : ''}</div>
 <p>${notes[view]}</p>
 ${
   !me
     ? `<div class="signed-out">${icon(view === 'payments' ? 'bag' : 'person')}<h2>Sign in to view your ${view === 'payments' ? 'payments' : view}</h2>${signLink(view)}</div>`
     : entries.length
       ? entries.map((o) => record(o, view)).join('')
       : `<div class="signed-out">${icon('bag')}<h2>${view === 'returns' ? 'No delivered orders yet' : 'No ' + view + ' yet'}</h2><a href="#shop" class="pill dark">Explore the store</a></div>`
 }
 </div>`;
}
function record(o, view) {
  const p = byId(o.items[0].id);
  const amount = money(o.total, o.currency);
  const summary = o.items.map((i) => i.qty + ' × ' + esc(i.name)).join(', ');
  return `<article class="record"><header>
 ${p ? `<span class="thumb"><img src="${photo(p)}" alt=""></span>` : ''}
 <div class="r-name"><small>#${esc(o.id.slice(0, 10))} · ${dateLabel(o.created)}</small><strong>${summary}</strong>
 <small>${paymentLabel(o.payment)} · ${esc(o.status)}</small></div>
 <b>${amount}</b></header>
 ${
   view === 'payments'
     ? `<details><summary>View receipt</summary>
 <p>${esc(o.customer)} · ${esc(o.email)}</p>
 ${o.items.map((i) => `<div class="purchase">${i.qty} × ${esc(i.name)} · ${esc(i.color)} · ${esc(i.size)}<b>${money(i.price * i.qty, o.currency)}</b></div>`).join('')}
 ${o.discount ? `<div class="purchase">STRYDE10 <b>−${money(o.discount)}</b></div>` : ''}<div class="purchase">Delivery <b>${money(o.delivery, o.currency)}</b></div>
 <div class="purchase">Total <b>${amount}</b></div>
 ${o.payment === 'Demo' ? '<small>Simulated receipt. No money was collected.</small>' : ''}
 <button class="link" data-print>Print or save receipt</button></details>
 ${o.payment === 'Pending' ? `<button class="link" data-payment="${o.id}">Check or resume payment</button>` : ''}
 ${o.state ? `<a class="link" href="#refunds">Return · ${esc(o.state)}</a>` : ''}`
     : returnControls(o, false, true) + guestMode.controls(o)
 }</article>`;
}
function returnControls(o, admin, onPage = false) {
  if (o.status !== 'Delivered') return '';
  if (!o.state) {
    if (admin) return '';
    if (!onPage) return '<a href="#returns" class="link">Request a return</a>';
    return `<details><summary>Request a full return</summary><form class="fields return-form" data-id="${esc(o.id)}">
   <label>Reason for return<textarea name="reason" required maxlength="400" rows="3" placeholder="Tell us what went wrong"></textarea></label>
   <button class="pill dark" value="request">Submit return request</button></form></details>`;
  }
  const info = `<div class="return-info"><b>${esc(o.state)} · ${dateLabel(o.changed)}</b>
 <p>Reason: ${esc(o.reason)}</p>${o.note ? `<p>${esc(o.note)}</p>` : ''}
 ${o.refund_id ? `<small>Refund reference ${esc(o.refund_id)}</small>` : ''}</div>`;
  if (!admin || !['Requested', 'Approved', 'Processing'].includes(o.state)) return info;
  return (
    info +
    `<form class="fields return-form" data-id="${esc(o.id)}">
 ${
   o.state === 'Requested'
     ? `<label>Return instructions or reason for declining<textarea name="note" required maxlength="500"></textarea></label>
 <button class="pill dark" value="approve">Approve return</button><button class="link" value="decline">Decline return</button>`
     : `<button class="pill dark" value="refund">${o.state === 'Approved' ? 'Received · Refund ' + money(o.total, o.currency) : 'Check refund status'}</button>`
 }</form>`
  );
}
async function handleReturn(e) {
  const form = e.target,
    action = e.submitter?.value;
  if (!action || form.dataset.busy) return;
  if (
    action === 'refund' &&
    !confirm('Continue with the full refund? Only proceed if the items have been received.')
  )
    return;
  form.dataset.busy = 'yes';
  try {
    if (me?.guest) guestMode.request({ ...Object.fromEntries(new FormData(form)), id: form.dataset.id });
    else
      await call('return', { ...Object.fromEntries(new FormData(form)), id: form.dataset.id, action });
    await refreshUser();
    if (panel.open) await adminView('fulfill');
    if (!$('#service').hidden) renderService(location.hash.slice(1));
    if (!panel.open) notice('Return updated.');
  } catch (error) {
    panelMessage(error.message);
  } finally {
    delete form.dataset.busy;
  }
}
document.addEventListener('click', async (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.handoff) handoff(button.dataset.handoff);
  if (button.hasAttribute('data-refresh')) {
    try {
      await refreshUser();
      renderService(location.hash.slice(1));
    } catch (error) {
      notice(error.message);
    }
  }
  if (button.hasAttribute('data-print')) {
    const receipt = button.closest('.record');
    receipt.classList.add('printing');
    window.print();
    receipt.classList.remove('printing');
  }
});
