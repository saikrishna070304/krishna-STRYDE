'use strict';
// Keep local preferences separate from account and payment records.
const shopping = (() => {
  const key = 'stryde:shopping';
  let recent = [],
    later = [],
    alerts = [],
    coupon = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved) {
      recent = saved.recent.filter((s) => typeof s === 'string').slice(0, 5);
      later = saved.later.filter(
        (i) => byId(i.id)?.sizes.includes(i.size) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 25,
      );
      alerts = saved.alerts.filter((id) => byId(id));
    }
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ recent, later, alerts }));
    } catch {
      notice('Changes will last until you close the page.');
    }
  }
  function remember(q) {
    const word = q.trim().slice(0, 64);
    if (!word) return;
    recent = [word, ...recent.filter((s) => s !== word)].slice(0, 5);
    save();
  }
  function historyView() {
    return recent.length
      ? `<div class="recent-terms"><b>Recent searches</b><button class="link" data-clear-history>Clear</button><div class="predictions">${recent.map((s) => `<button data-predict="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`
      : '';
  }
  function savedView() {
    const rows = later
      .map((item, i) => {
        const p = byId(item.id);
        return p
          ? `<div class="saved-line">${listItem(p)}<small>Size ${esc(item.size)} · Qty ${item.qty}</small><div class="card-foot"><button class="link" data-restore="${i}">Move to bag</button><button class="link" data-discard="${i}">Remove</button></div></div>`
          : '';
      })
      .join('');
    return rows ? `<section class="saved-later"><h3>Saved for later</h3>${rows}</section>` : '';
  }
  function discount() {
    return me?.guest && coupon ? Math.round(subtotal() / 10) : 0;
  }
  function promo() {
    if (!me?.guest) return '';
    return `<div class="promo">${coupon ? '<b>STRYDE10 applied</b><button class="link" data-coupon>Remove</button>' : '<label>Guest offer · 10% off with STRYDE10<input id="offer" autocomplete="off" placeholder="Coupon code" maxlength="20"></label><button class="link" data-coupon>Apply</button>'}</div>`;
  }
  function extras(p) {
    const reviews = p.apparel
      ? ['Comfortable fit for training.', 'Lightweight enough for warm days.']
      : ['Comfortable on long walks.', 'I preferred a half size up.'];
    return `<div class="extras">
    ${p.stock === 0 ? `<button class="link" data-watch="${p.id}">${alerts.includes(p.id) ? 'Cancel alert' : 'Notify me on this device'}</button><small>Stock is checked when you open the store.</small>` : ''}
    <details><summary>Check delivery</summary><form class="pin-check"><label>Indian PIN code<input name="pin" inputmode="numeric" autocomplete="postal-code" pattern="[1-9][0-9]{5}" required maxlength="6"></label><button class="link">Check</button><output aria-live="polite"></output></form></details>
    <details><summary>★ 4.5 · 2 sample reviews</summary><p>★★★★★ &nbsp; ${reviews[0]}</p><p>★★★★☆ &nbsp; ${reviews[1]}</p></details></div>`;
  }
  document.addEventListener('submit', (e) => {
    if (!e.target.matches('.pin-check')) return;
    e.preventDefault();
    const days = /^(110|400|500|560|600|700)/.test(e.target.elements.pin.value) ? 3 : 5;
    const date = (n) =>
      new Date(Date.now() + n * 86400000).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Asia/Kolkata',
      });
    e.target.querySelector('output').textContent =
      `Estimated standard delivery ${date(days)} – ${date(days + 2)}. Illustrative only.`;
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('clearHistory' in d) {
      recent = [];
      save();
      searchResults();
    }
    if (d.watch) {
      alerts = alerts.includes(d.watch) ? alerts.filter((id) => id !== d.watch) : [...alerts, d.watch];
      save();
      b.textContent = alerts.includes(d.watch) ? 'Cancel alert' : 'Notify me on this device';
    }
    if ('coupon' in d && me?.guest) {
      if (!coupon && $('#offer').value.trim().toUpperCase() !== 'STRYDE10')
        return panelMessage('Enter STRYDE10 for this offer.');
      coupon = !coupon;
      showBag(true);
      return;
    }
    if ('later' in d) {
      later.push(bag.splice(+d.later, 1)[0]);
    } else if ('restore' in d) {
      const item = later[+d.restore],
        p = byId(item.id);
      if (
        !p ||
        bag.filter((x) => x.id === p.id).reduce((n, x) => n + x.qty, item.qty) >
          Math.min(p.stock ?? 25, 25)
      )
        return panelMessage('This quantity is unavailable.');
      const line = bag.find((x) => x.id === item.id && x.size === item.size);
      if (line) line.qty += item.qty;
      else bag.push(item);
      later.splice(+d.restore, 1);
    } else if ('discard' in d) later.splice(+d.discard, 1);
    else return;
    save();
    persist();
    showBag();
  });
  return {
    remember,
    historyView,
    savedView,
    extras,
    discount,
    promo,
    clearOffer() {
      coupon = false;
    },
    reset() {
      recent = [];
      later = [];
      alerts = [];
      coupon = false;
      save();
    },
    check() {
      const ready = alerts.filter((id) => byId(id)?.stock > 0);
      if (ready.length) {
        notice('Back in stock · ' + ready.map((id) => byId(id).name).join(', '));
        alerts = alerts.filter((id) => !ready.includes(id));
        save();
      }
    },
  };
})();
