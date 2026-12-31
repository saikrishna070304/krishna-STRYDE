// Pure functions shared by the product grid, the bag and search.
const formats = new Map();
export function money(amount, currency = 'inr') {
  const fraction = amount % 100 ? 2 : 0;
  const key = currency + fraction;
  if (!formats.has(key))
    formats.set(
      key,
      new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        minimumFractionDigits: fraction,
        maximumFractionDigits: 2,
      }),
    );
  return formats.get(key).format(amount / 100);
}
export function photo(p, alternate = false) {
  if (p.art) {
    const finish = p.art.startsWith('line') && p.tone ? '-' + p.tone : '';
    return 'assets/' + p.art + finish + '.webp';
  }
  return 'assets/' + (p.image || p.id) + (alternate || p.apparel ? '' : '_LT') + '.webp';
}
export function groupStyles(variants) {
  const byName = new Map();
  for (const item of variants) {
    if (!byName.has(item.name)) byName.set(item.name, []);
    byName.get(item.name).push(item);
  }
  return byName;
}
const normalize = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
export function searchCatalogue(products, query, featured) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const matches = terms.length
    ? products.filter((p) => {
        const text = normalize(
          [
            p.brand,
            p.name,
            p.department,
            p.color,
            p.badge,
            p.apparel ? 'clothing' : 'shoes sneakers',
          ].join(' '),
        );
        return terms.every((word) => text.includes(word));
      })
    : featured;
  if (!matches.length && terms.some((t) => t.length >= 4 && t.length <= 40)) {
    const near = (a, b) => {
      if (a.length < 4 || a.length > 40 || Math.abs(a.length - b.length) > 1) return false;
      if (a.length < b.length) [a, b] = [b, a];
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      if (a.length !== b.length) return a.slice(i + 1) === b.slice(i);
      return (
        a.slice(i + 1) === b.slice(i + 1) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
      );
    };
    for (const p of products) {
      const words = [p.name, p.color, p.department, p.brand]
        .join(' ')
        .toLowerCase()
        .split(/[^a-z0-9]+/);
      if (terms.every((t) => words.some((w) => w.includes(t) || near(t, w)))) matches.push(p);
    }
  }
  return { terms, matches };
}
export function totals(items, lookup) {
  return items.reduce(
    (out, line) => {
      out.count += line.qty;
      out.subtotal += line.qty * lookup(line.id).price;
      return out;
    },
    { count: 0, subtotal: 0 },
  );
}

// Angle codes map directly to ASICS image identifiers. The vintage pair only
// has the two side views. Never substitute a different colour for a missing shot.
export function galleryImages(p) {
  if (p.apparel || p.art) return [{ src: photo(p), label: 'Product view' }];
  const views = [
    { src: photo(p), label: 'Left profile' },
    { src: photo(p, true), label: 'Right profile' },
  ];
  if (p.id !== '1191A202_020') {
    for (const [key, label] of [
      ['FL', 'Front left'],
      ['FR', 'Front right'],
      ['TP', 'Overhead'],
      ['BK', 'Heel'],
      ['BT', 'Outsole'],
    ]) {
      views.push({ src: `assets/${p.id}_SB_${key}.webp`, label });
    }
  }
  return views;
}
const families = [
  ['race', 'knit', 'trail'],
  ['low', 'high', 'street'],
  ['court', 'boot', 'gym'],
];
const driftTones = {
  glacier: '#a8b7c8',
  aqua: '#419cd8',
  olive: '#83955b',
  volt: '#bfea46',
  sandstone: '#b88462',
  ember: '#db5427',
  coral: '#e85650',
  rose: '#eb8ba8',
  burgundy: '#932840',
  lavender: '#a295da',
  navy: '#213564',
  panda: '#242425',
};
export function productModel(p) {
  if (!p.art || p.apparel) return null;
  if (p.art.startsWith('drift-')) {
    const tint = driftTones[p.art.slice(6)];
    return {
      kind: 'drift',
      name: p.name,
      paint: { upper: '#eee9df', laces: tint, accent: tint, sole: '#fff9f0' },
    };
  }
  const match = /^line([012])-(\d+)$/.exec(p.art);
  if (!match) return null;
  const style = Number(match[2]),
    kind = families[match[1]][Math.floor(style / 4)];
  const upper = ['#d32e27', '#1957bf', '#196042', '#e66b19', '#823ac0', '#4d5259'][p.tone];
  const white = '#f6f5f1',
    black = '#22232a';
  return {
    kind,
    edition: style % 4,
    name: p.name,
    paint: {
      upper,
      sole: white,
      laces: ['low', 'high'].includes(kind) ? white : kind === 'boot' ? upper : black,
      accent: white,
    },
  };
}
