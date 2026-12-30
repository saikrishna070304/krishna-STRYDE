// Price is in USD cents. Each SKU identifies one color of a style.
const departments = ['Running', 'Sportstyle', 'Performance', 'Apparel'];
const shoeSizes = [
  '5',
  '5.5',
  '6',
  '6.5',
  '7',
  '7.5',
  '8',
  '8.5',
  '9',
  '9.5',
  '10',
  '10.5',
  '11',
  '11.5',
  '12',
  '13',
];
const clothingSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const products = [];
function style(name, department, price, description, colors, badge = '') {
  for (const [id, color] of Object.entries(colors)) {
    const apparel = department === 'Apparel';
    products.push({
      id,
      name,
      department,
      price,
      description,
      color,
      badge,
      apparel,
      brand: apparel ? 'STRYDE' : 'ASICS',
      sizes: apparel ? clothingSizes : shoeSizes,
    });
  }
}
style(
  'GEL-Kayano 14',
  'Sportstyle',
  12999,
  'A late-2000s running silhouette with layered overlays, airy mesh and visible GEL cushioning. An easy pick for long days on your feet.',
  { '1201A019_108': 'Cream / Black', '1201A019_006': 'Black / Graphite' },
  'Bestseller',
);
style(
  'GEL-Nimbus 25',
  'Running',
  8999,
  'Soft cushioning and a stretchy knit upper for relaxed runs and long, steady miles. The padded collar wraps around your heel.',
  {
    '1011B547_001': 'Black / White',
    '1011B547_021': 'Gray / Navy',
    '1011B547_100': 'Cream / Mint',
    '1011B547_600': 'Red / White',
  },
);
style(
  'Metaspeed Sky Paris',
  'Performance',
  24999,
  'A lightweight racing shoe for runners who lengthen their stride as they speed up. A carbon plate and responsive foam help drive each toe-off.',
  { '1013A123_600': 'Sunrise Red / Black', '1013A123_400': 'Mint / Black' },
  'New',
);
style(
  'GEL-Kayano 29',
  'Running',
  4999,
  'A stable daily trainer with a supportive heel and soft cushioning. The breathable mesh upper keeps the fit light on longer runs.',
  { '1011B440_100': 'White / Lime', '1011B440_101': 'White / Blue', '1011B440_002': 'Black / Silver' },
);
style(
  'Superblast 2',
  'Running',
  19999,
  'A high stack of responsive foam softens landings and keeps transitions smooth on tempo runs and longer training days.',
  { '1013A142_100': 'White / Ice Blue' },
  'New',
);
style(
  'GEL-Kinsei Blast LE 2',
  'Running',
  9599,
  'A sculpted midsole pairs with a flexible knit upper for cushioned road miles. Pull tabs make it easy to slip on.',
  { '1011B592_400': 'Blue / White' },
);
style(
  'GEL-Quantum 180',
  'Sportstyle',
  7999,
  'Tonal mesh and a sculpted heel give this everyday sneaker a soft feel and a bold side profile.',
  { '1202A380_700': 'Rose / Peach' },
);
style(
  'GEL-Kinsei Blast',
  'Running',
  9999,
  'A smooth road trainer with layers of cushioning under the heel and forefoot, finished with a breathable knit upper.',
  { '1011B203_003': 'Black / Blue' },
);
style(
  'Metaspeed Sky+',
  'Performance',
  17999,
  'A lightweight carbon-plated road racer with a curved sole for quick transitions from landing to push-off.',
  { '1013A115_100': 'White / Red' },
);
style(
  'Solution Swift FF',
  'Performance',
  9799,
  'A flexible court shoe for fast changes of direction. A supportive midfoot and grippy outsole help you move from baseline to net.',
  { '1041A298_002': 'Black / Pink' },
);
style(
  'Noosa Tri 16',
  'Performance',
  13499,
  'A light, quick-transition shoe with a heel loop, breathable upper and bold finish for training and race day.',
  { '1011B872_100': 'White / Coral' },
);
style(
  'Metaspeed Edge+',
  'Performance',
  5999,
  'A carbon-plated racing shoe with a curved sole for runners who pick up their cadence as they accelerate.',
  { '1013A116_001': 'Teal / Green' },
);
style(
  'Magic Speed 2',
  'Performance',
  6999,
  'A lightweight trainer with a propulsive feel for fast intervals, tempo sessions and shorter races.',
  { '1011B443_400': 'Blue / Orange', '1011B443_300': 'Lime / White' },
);
style(
  'Pace Running Tee',
  'Apparel',
  3499,
  'A lightweight mesh tee with a relaxed crew neck and room through the shoulders for an easy arm swing.',
  { apparel0: 'Sunrise Red' },
  'New',
);
style(
  'Stride 5″ Shorts',
  'Apparel',
  3999,
  'A five-inch inseam, side splits and an elastic waistband let you move freely on training runs.',
  { apparel1: 'Black' },
);
style(
  'Wind Shell Jacket',
  'Apparel',
  6999,
  'A full-zip shell with a stand collar, side pockets and elastic cuffs for cool morning starts.',
  { apparel2: 'Stone Gray' },
);

const byId = (id) => products.find((p) => p.id === id);
const featured = ['1201A019_108', '1011B547_001', '1013A123_600', '1011B440_100'].map(byId);
const campaigns = [
  { id: '1013A123_600', heading: 'Built for <br>speed', label: 'New arrival' },
  { id: '1201A019_108', heading: 'City in <br>motion', label: 'Sportstyle' },
  { id: '1011B547_021', heading: 'Go <br>further', label: 'Daily running' },
];
