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
