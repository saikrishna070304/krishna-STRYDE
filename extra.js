style(
  'Novablast 4',
  'Running',
  13999,
  'A bouncy, high-stack daily trainer. The sculpted sole and airy woven upper work well for long, steady miles.',
  { '1011B693_100': 'Mint / White', '1011B693_400': 'Navy / Yellow' },
  'New',
);
style(
  'GEL-Kayano 31',
  'Running',
  16499,
  'An everyday stability trainer with a broad base for extra support and comfort on the road.',
  { '1011B794_001': 'Black / White' },
);
style(
  'GT-2000 13',
  'Running',
  13499,
  'A supportive road shoe with a smooth heel-to-toe transition and flexible mesh upper.',
  { '1011B861_001': 'Black / Orange' },
);
style(
  'GEL-Nimbus 27',
  'Running',
  16999,
  'Deep cushioning and a soft collar for easy days and recovery miles.',
  { '1011B958_100': 'Cloud White' },
  'New',
);
style(
  'GEL-Cumulus 27',
  'Running',
  13999,
  'A balanced road trainer with a flexible forefoot and a breathable upper.',
  { '1011B962_400': 'Teal / White' },
);
style(
  'Metaspeed Edge Paris',
  'Performance',
  24999,
  'A lightweight race shoe for quick strides. A curved sole helps you roll through every toe-off.',
  { '1013A124_400': 'Mint / Black', '1013A124_600': 'Red / Black' },
  'New',
);
style(
  'GEL-Resolution 9',
  'Performance',
  14499,
  'Stable court shoes for baseline play with lateral support and a durable outsole.',
  { '1041A370_001': 'Black / Pink', '1041A370_100': 'White / Black' },
);
style(
  'GEL-Resolution 9 Clay',
  'Performance',
  15499,
  'A court shoe with supportive side panels and a textured sole for slides on clay.',
  { '1041A405_100': 'White / Red' },
);
style(
  'GEL-Lyte III OG',
  'Sportstyle',
  11999,
  'Soft panels and a split tongue give this retro sneaker its distinctive fit.',
  { '1191A202_020': 'Gray / Orange' },
);
style(
  'GEL-Kayano 14',
  'Sportstyle',
  12999,
  'Metallic layers and visible cushioning bring this classic runner to the street.',
  { '1201A019_101': 'White / Blue' },
);
style(
  'GEL-Lyte III',
  'Sportstyle',
  11499,
  'An all-black everyday shoe with layered textures and a low profile.',
  { '1201A050_001': 'Triple Black' },
);
style(
  'GEL-1130',
  'Sportstyle',
  9999,
  'A retro runner with open mesh, metallic overlays and a cushioned heel.',
  { '1201A256_026': 'Graphite / Silver', '1201A256_113': 'White / Bronze' },
  'New',
);
style(
  'GEL-NYC',
  'Sportstyle',
  13999,
  'An archival mesh upper meets a sculpted, cushioned sole for everyday wear.',
  { '1201A789_001': 'Cream / Black', '1201A789_100': 'Cream / Navy' },
);
style(
  'GT-2160',
  'Sportstyle',
  11999,
  'A streamlined early-2010s silhouette with curving lines and a segmented sole.',
  { '1203A320_020': 'Silver / Sand', '1203A320_100': 'White / Gold' },
);
style(
  'Pace Running Tee',
  'Apparel',
  3499,
  'Lightweight performance mesh with raglan sleeves for easy movement.',
  { active0: 'Black' },
);
style(
  'Air Race Singlet',
  'Apparel',
  2999,
  'A sleeveless mesh top for warmer runs and race day.',
  { active1: 'Sky Blue' },
  'New',
);
style(
  'Stride 5″ Shorts',
  'Apparel',
  3999,
  'Elastic-waist running shorts with a loose leg for an unrestricted stride.',
  { active2: 'Forest Green' },
);
style(
  'Track Jacket',
  'Apparel',
  7499,
  'A zipped training layer with a stand collar and comfortable ribbed cuffs.',
  { active3: 'Navy' },
);
style(
  'Rest Day Hoodie',
  'Apparel',
  6499,
  'A soft hooded sweatshirt with a roomy kangaroo pocket and drawstring hood.',
  { active4: 'Cream' },
  'New',
);
style(
  'Studio Joggers',
  'Apparel',
  5499,
  'Tapered pants with zip pockets for the gym and relaxed weekends.',
  { active5: 'Black' },
);

// Indian launch prices in paise. The original 50 prices were USD cents.
for (const p of products) p.price *= 85;
const tones = [
  'Scarlet Red',
  'Ocean Blue',
  'Pine Green',
  'Sunset Orange',
  'Orchid Purple',
  'Carbon Grey',
];
const range = [
  [
    'Aero Shift',
    'Glide Evo',
    'Tempo Flow',
    'Road Surge',
    'Knit Flex',
    'Cloud Step',
    'Mile Drift',
    'Arc Lift',
    'Trail Crest',
    'Summit Grip',
    'Ridge Pro',
    'Alpine Pace',
  ],
  [
    'District Low',
    'Retro Volt',
    'Metro Court',
    'Classic Lane',
    'Block High',
    'Pivot Air',
    'Skyline Mid',
    'Uptown High',
    'Wave Runner',
    'Loop Street',
    'Pulse Max',
    'Flux Urban',
  ],
  [
    'Court Strike',
    'Baseline Pro',
    'Volley Edge',
    'Match Point',
    'Pitch Rush',
    'Strike Elite',
    'Field Control',
    'Sprint Stud',
    'Core Lift',
    'Squad Trainer',
    'Circuit Flex',
    'Power Base',
  ],
  [
    'Relay Tee',
    'Sprint Singlet',
    'Core Long Sleeve',
    'Tempo Vest',
    'Storm Shell',
    'Club Quarter Zip',
    'Transit Hoodie',
    'Arena Track Jacket',
    'Split Run Shorts',
    'Hoop Shorts',
    'Track Pants',
    'Warmup Joggers',
  ],
];
const fit = [
  [
    'Road racer with a curved sole and light mesh for fast sessions.',
    'Knit daily trainer with a soft collar and deep cushioning.',
    'Trail shoe with a reinforced toe and grippy lugs for uneven ground.',
  ],
  [
    'Low-profile street sneaker with panelled uppers and a rubber sole.',
    'A padded high collar and layered panels echo classic basketball shoes.',
    'Sculpted street trainer with pull tabs and an oversized midsole.',
  ],
  [
    'Court shoe with a broad base and side support for quick changes of direction.',
    'Studded football boot for firm natural grass pitches.',
    'Stable cross-trainer for gym circuits and strength work.',
  ],
  [
    'Raglan sleeves and a light crew neck for daily training.',
    'Open arms and a scoop neck for race day.',
    'A close-fitting training layer with long sleeves.',
    'A light sleeveless shell with a full zip.',
    'A hooded jacket with elastic cuffs for windy runs.',
    'High collar and adjustable zip for cool mornings.',
    'A soft pullover with a roomy hood.',
    'A colour-blocked zip jacket with ribbed trim.',
    'Split hems and a stretch waist for easy strides.',
    'Longer, loose-cut shorts with contrast side panels.',
    'Straight legs with contrast side stripes.',
    'Tapered joggers with a soft ankle cuff.',
  ],
];
range.forEach((names, d) =>
  names.forEach((name, n) => {
    const prices =
      d === 3
        ? [1299, 999, 1599, 1899, 2799, 2199, 2499, 2999, 999, 1499, 1799, 1999]
        : [3999, 4899, 5299, 6499, 3799, 4299, 5699, 5999, 4999, 5499, 6799, 7299];
    for (let j = 0; j < tones.length; j++) {
      const tone = (j + n + d) % tones.length;
      const id = `sz-${d}-${n}-${tone}`;
      products.push({
        id,
        brand: 'STRYDE',
        name,
        department: departments[d],
        price: 100 * prices[n],
        color: tones[tone],
        description: fit[d][d === 3 ? n : Math.floor(n / 4)],
        badge: n % 4 === 0 ? 'New' : '',
        apparel: d === 3,
        sizes: d === 3 ? clothingSizes : shoeSizes,
        art: `line${d}-${n}`,
        tone,
      });
    }
  }),
);

// The Drift collection shares its SKUs with the interactive selector.
const driftCollection=[["glacier", "Polar Glide", "Glacier / Blue"], ["aqua", "Wave Shift", "Aqua / Blue"], ["olive", "Moss Trail", "Olive / Green"], ["volt", "Volt Surge", "Volt / Green"], ["sandstone", "Dune Pacer", "Sandstone / Brown"], ["ember", "Aero Drift", "Ember / Orange"], ["coral", "Reef Dash", "Coral / Red"], ["rose", "Bloom Rise", "Rose / Pink"], ["burgundy", "Ruby Pulse", "Burgundy / Red"], ["lavender", "Lilac Float", "Lavender / Purple"], ["navy", "Dusk Racer", "Navy / Blue"], ["panda", "Mono Flux", "Panda / Black"]];
for(const [key,name,color] of driftCollection){
 const id='drift-'+key;
 products.push({id,art:id,tone:0,brand:'STRYDE',name,color,department:'Running',price:749900,apparel:false,sizes:shoeSizes,badge:'New',description:'Featherlight knit upper on a sculpted foam sole. Built for long runs and everyday city miles.'});
}
