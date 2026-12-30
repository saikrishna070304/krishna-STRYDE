// Every match can be explained from the catalogue. These are editorial
// attributes, not measured performance claims or a medical fit assessment.
const comfortTypes = ['Soft', 'Balanced', 'Responsive'];
const colours = [
  'Red',
  'Blue',
  'Green',
  'Orange',
  'Purple',
  'Grey',
  'White',
  'Black',
  'Pink',
  'Silver',
  'Mint',
  'Cream',
];
function profile(p) {
  const text = p.description.toLowerCase();
  if (p.apparel) return { comfort: '—', cushion: '—', terrain: 'Training' };
  const fast = /race|racing|racer|responsive|quick|fast|speed|stud/.test(text);
  const soft = /padded|deep|soft|plush|cushion/.test(text);
  const terrain = /trail|lugs/.test(text)
    ? 'Trail'
    : /court/.test(text)
      ? 'Court'
      : /stud|pitch/.test(text)
        ? 'Grass'
        : /gym/.test(text)
          ? 'Gym'
          : p.department === 'Sportstyle'
            ? 'Street'
            : 'Road';
  return {
    terrain,
    comfort: fast ? 'Responsive' : soft ? 'Soft' : 'Balanced',
    cushion: fast ? 'Low profile' : soft ? 'Plush' : 'Moderate',
  };
}
export function matches(list, answers) {
  const scores = list
    .filter(
      (p) =>
        !p.apparel &&
        p.stock !== 0 &&
        p.sizes.includes(answers.size) &&
        p.price <= Number(answers.budget) * 100,
    )
    .map((p) => {
      const { comfort } = profile(p);
      const activity = p.department === answers.activity;
      const feel = comfort === answers.comfort;
      const colour =
        !answers.colour ||
        p.color.toLowerCase().replace('gray', 'grey').includes(answers.colour.toLowerCase());
      const score = 40 + Number(activity) * 30 + Number(feel) * 20 + Number(colour) * 10;
      const reasons = [
        activity ? p.department : 'Also suited to ' + p.department.toLowerCase(),
        comfort + ' ride',
        colour && answers.colour ? 'Your colour' : p.color,
        'US M ' + answers.size,
      ];
      return { p, score, reasons };
    })
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price);
  const seen = new Set();
  return scores.filter(({ p }) => !seen.has(p.name) && seen.add(p.name)).slice(0, 3);
}
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('stryde:' + key)) || fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem('stryde:' + key, JSON.stringify(value));
  } catch {}
}
let selected = read('compare', [])
  .filter((id) => byId(id))
  .slice(0, 4);
let answers = read('fit', {});
const root = document.querySelector('#experience');
export function heading(kicker, title, description = '') {
  return `<div class="intro"><div class="eyebrow">${kicker}</div><h1>${title}<span>.</span></h1>${description ? `<p>${description}</p>` : ''}</div>`;
}
function quiz() {
  const fields = [
    ['activity', 'How will you use them?', departments.slice(0, 3)],
    ['comfort', 'How should they feel?', comfortTypes],
    ['size', 'Shoe size (US men’s)', shoeSizes, '9'],
    ['budget', 'Maximum spend', [4000, 5000, 8000, 15000, 25000], 8000],
    ['colour', 'Preferred colour', ['', ...colours]],
  ];
  root.innerHTML = `<div class="quiz-layout"><div>${heading('STRYDE fit finder', 'Find your fit', 'Five choices. Three picks, ranked by how you move.')}<button data-action="guide" class="link">Check my size</button></div>
    <form id="quiz">${fields.map(([name, title, options, initial], i) => `<label><span>0${i + 1}</span>${title}<select name="${name}">${options.map((v) => `<option value="${v}" ${String(answers[name] ?? initial) === String(v) ? 'selected' : ''}>${name === 'budget' ? money(v * 100) : v || 'Any colour'}</option>`).join('')}</select></label>`).join('')}
    <button class="pill dark">Find my matches ${icon('arrow')}</button></form></div>
    <div id="matches" tabindex="-1"></div>`;
  $('#quiz').onsubmit = (e) => {
    e.preventDefault();
    answers = Object.fromEntries(new FormData(e.target));
    store('fit', answers);
    const top = matches(products, answers);
    const results = $('#matches');
    results.innerHTML = top.length
      ? `<div class="section-heading"><h2>Your matches</h2><button class="link" data-compare-matches>Compare picks</button></div>
      <div class="match-grid">${top.map(({ p, score, reasons }) => `<div><div class="rank"><strong>${score}% match</strong>${reasons.join(' · ')}</div>${card(p)}</div>`).join('')}</div>
      <p class="method">We filter by size and budget first. Those earn 40 points. Activity adds 30, ride feel 20 and colour 10. Any colour gives full colour points. Scores describe preferences, not a fit guarantee.</p>`
      : empty('Try a higher budget or another size.', 'search');
    if (top.length)
      $('[data-compare-matches]').onclick = () => {
        selected = top.map((x) => x.p.id);
        sync();
        location.hash = 'compare';
      };
    results.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'start' });
  };
}
export function compareButton(p) {
  const yes = selected.includes(p.id);
  return `<button data-compare="${p.id}" aria-label="Compare ${p.name} in ${p.color}" class="compare-btn" aria-pressed="${yes}">${icon(yes ? 'check' : 'plus')}${yes ? 'Added' : 'Compare'}</button>`;
}
export function sync() {
  selected = selected.filter(byId);
  store('compare', selected);
  $$('[data-count]').forEach((e) => (e.textContent = selected.length));
  $$('[data-compare]').forEach((b) => {
    const yes = selected.includes(b.dataset.compare);
    if (yes !== (b.getAttribute('aria-pressed') === 'true')) {
      b.innerHTML = icon(yes ? 'check' : 'plus') + (yes ? 'Added' : 'Compare');
      b.setAttribute('aria-pressed', yes);
    }
  });
  $('#compare-link').hidden = !selected.length || location.hash === '#compare';
}
function comparison() {
  const items = selected.map(byId).filter(Boolean);
  const rows = [
    ['Price', (p) => money(p.price)],
    ['Best for', (p) => p.department],
    ['Surface', (p) => profile(p).terrain],
    ['Ride feel', (p) => profile(p).comfort],
    ['Cushioning', (p) => profile(p).cushion],
    ['Colour', (p) => p.color],
    ['Sizes', (p) => (p.stock === 0 ? 'Sold out' : p.sizes.join(' · '))],
    ['Details', (p) => p.description],
  ];
  root.innerHTML =
    heading('Side by side', 'Compare', 'Select up to four products using Compare on any card.') +
    (items.length
      ? `<div class="table-scroll" tabindex="0" aria-label="Product comparison"><table class="compare-table"><thead><tr><td><a href="#shop" class="link">Add items</a></td>
      ${items.map((p) => `<th scope="col"><button data-compare="${p.id}" aria-label="Remove ${p.name}" class="icon" aria-pressed="true">${icon('close')}</button><a href="#product/${p.id}"><img src="${photo(p)}" alt="">${p.name}</a></th>`).join('')}</tr></thead>
      <tbody>${rows.map(([name, fn]) => `<tr><th scope="row">${name}</th>${items.map((p) => `<td>${fn(p)}</td>`).join('')}</tr>`).join('')}
      <tr><th scope="row">Shop</th>${items.map((p) => `<td><button class="link" data-product="${p.id}">Quick view</button></td>`).join('')}</tr></tbody></table></div><p class="method">Ride and cushioning labels are estimates based on the product descriptions.</p>`
      : empty('Select a pair to start comparing.', 'plus'));
}
function detail(id) {
  const p = byId(id);
  if (!p) {
    root.innerHTML = empty('This style is unavailable.', 'search');
    return;
  }
  document.title = p.name + ' | STRYDE';
  rememberProduct(id);
  const variants = products.filter((x) => x.name === p.name);
  const { comfort, terrain } = profile(p);
  root.innerHTML = `<div class="breadcrumb"><a href="#shop">Shop</a> / <a href="#shop/${p.department}">${p.department}</a> / ${p.name}</div>
    <div class="detail-page"><div class="photo-well"><button data-zoom aria-label="Zoom product image" aria-pressed="false"><img src="${photo(p)}" alt="${p.name} in ${p.color}"></button>
      <div class="angles"><button data-angle="0" aria-pressed="true">Side</button>${!p.apparel && !p.art ? '<button data-angle="1" aria-pressed="false">Alternate</button>' : ''}<button data-angle="2" aria-pressed="false">Detail</button></div>
    </div><div class="detail-info"><div class="eyebrow">${p.brand} / ${p.department}</div><h1>${p.name}</h1>
      <strong>${money(p.price)}</strong><p>${p.description}</p>
      <b>${p.color}</b><div class="variants">${variants.map((v) => `<a href="#product/${v.id}" aria-label="${v.color}" ${v === p ? 'aria-current="true"' : ''}><img src="${photo(v)}" alt=""></a>`).join('')}</div>
      <div class="size-title"><b>${p.apparel ? 'Size' : 'US men’s size'}</b><button class="link" data-detail-guide>Size guide</button></div>
      <div class="sizes">${p.sizes.map((s) => `<button data-detail-size="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
      <div class="size-error" role="alert"></div>
      <div class="buy"><button class="pill dark" data-detail-add ${p.stock === 0 ? 'disabled' : ''}>${p.stock === 0 ? 'Sold out' : 'Add to Bag'} ${icon('bag')}</button>${heart(p)}</div>
      <div class="card-foot">${compareButton(p)}<button class="link" data-share="product/${p.id}">Share product</button></div>
      ${p.apparel ? '' : `<small>${terrain} · ${comfort} ride</small>`}
    </div></div>`;
  const zoom = $('[data-zoom]');
  zoom.onclick = () => zoom.setAttribute('aria-pressed', zoom.getAttribute('aria-pressed') !== 'true');
  zoom.onpointermove = (e) => {
    const r = zoom.getBoundingClientRect();
    $('img', zoom).style.transformOrigin =
      `${(100 * (e.clientX - r.left)) / r.width}% ${(100 * (e.clientY - r.top)) / r.height}%`;
  };
  $$('[data-angle]').forEach(
    (b) =>
      (b.onclick = () => {
        $('img', zoom).src = photo(p, b.dataset.angle === '1');
        zoom.setAttribute('aria-pressed', b.dataset.angle === '2');
        $('img', zoom).style.transformOrigin = 'center';
        $$('[data-angle]').forEach((v) => v.setAttribute('aria-pressed', v === b));
      }),
  );
  $('[data-detail-guide]').onclick = () =>
    openPanel('guide', panelTitle('Size guide') + sizeGuide(p.apparel));
  let choice = '';
  $$('[data-detail-size]').forEach(
    (b) =>
      (b.onclick = () => {
        choice = b.dataset.detailSize;
        $('.size-error').textContent = '';
        $$('[data-detail-size]').forEach((v) => v.setAttribute('aria-pressed', v === b));
      }),
  );
  $('[data-detail-add]').onclick = () => {
    if (!choice || limitReached(id)) {
      $('.size-error').textContent = !choice ? 'Choose your size.' : 'No more units available.';
      return $('[data-detail-size]').focus();
    }
    current = p;
    size = choice;
    addItem();
  };
}
export function display(section, id = '') {
  const views = {
    fit: quiz,
    compare: comparison,
    product: () => detail(id),
    shared: () => {
      const shared = [...new Set(id.split(','))].map(byId).filter(Boolean);
      root.innerHTML =
        heading('Shared with you', 'Wishlist') +
        (shared.length
          ? `<div class="grid">${shared.map(card).join('')}</div>`
          : empty('No available styles in this list.', 'heart'));
    },
  };
  if (!Object.hasOwn(views, section)) return false;
  document.title =
    { fit: 'Find your fit', compare: 'Compare', product: 'Product', shared: 'Shared wishlist' }[
      section
    ] + ' | STRYDE';
  views[section]();
  return true;
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { compare: id, share } = b.dataset;
  if (id) {
    if (selected.includes(id)) selected = selected.filter((v) => v !== id);
    else if (selected.length < 4) selected.push(id);
    else return panelMessage('Compare up to four. Remove one to continue.');
    if (location.hash === '#compare') comparison();
    sync();
  }
  if (share) {
    const url = new URL(location.pathname, location.origin);
    url.hash = share === 'list' ? 'shared/' + favorites.join(',') : share;
    try {
      await navigator.clipboard.writeText(url.href);
      b.textContent = 'Link copied';
      setTimeout(() => (b.textContent = share === 'list' ? 'Share wishlist' : 'Share product'), 2000);
    } catch {
      window.prompt('Copy this link', url.href);
    }
  }
});
