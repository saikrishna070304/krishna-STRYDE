// Loft cross sections along the shoe, rotate in world space and paint far faces first.
export function renderModel(canvas, colours, degrees, kind = 'arc') {
  const ctx = canvas.getContext('2d');
  const angle = (degrees * Math.PI) / 180;
  const faces = [];
  const stations = [
    // length, half width, sole rise, top, collar
    [-262, 2, 17, 42, 0],
    [-254, 37, 9, 102, 0],
    [-239, 57, 3, 147, 0],
    [-217, 72, 0, 160, 0],
    [-187, 78, 0, 145, 0.54],
    [-150, 80, 0, 130, 0.76],
    [-107, 78, 3, 128, 0.8],
    [-74, 74, 9, 150, 0.62],
    [-51, 72, 12, 173, 0],
    [-29, 74, 12, 158, 0],
    [-7, 78, 10, 144, 0],
    [16, 82, 7, 129, 0],
    [39, 87, 5, 115, 0],
    [62, 91, 3, 103, 0],
    [85, 96, 1, 91, 0],
    [108, 99, 0, 82, 0],
    [139, 100, 0, 76, 0],
    [177, 94, 3, 69, 0],
    [214, 78, 9, 60, 0],
    [244, 51, 18, 48, 0],
    [260, 22, 28, 32, 0],
    [263, 1, 32, 22, 0],
  ];
  // Match key proportions in the low-power canvas view.
  for (const row of stations) {
    if (kind === 'high' && row[0] < -51) row[3] += 52;
    if (kind === 'boot' || kind === 'race') row[1] *= 0.9;
    if (kind === 'trail' || kind === 'gym' || kind === 'court') row[1] *= 1.07;
    if (kind === 'knit' && row[0] < -51) row[3] += 18;
  }
  const project = ([x, y, z]) => {
    const u = x * Math.cos(angle) + z * Math.sin(angle);
    const v = z * Math.cos(angle) - x * Math.sin(angle);
    return [550 + 1.81 * u, 420 - 1.59 * y + v * 0.74, v * 0.91 + y * 0.41];
  };
  function face(points, color, brightness) {
    const coords = points.map(project);
    const rgb = color.match(/\w\w/g).map((c) => Math.min(255, Math.round(parseInt(c, 16) * brightness)));
    faces.push({
      coords,
      color: 'rgb(' + rgb.join(',') + ')',
      z: coords.reduce((n, v) => n + v[2], 0) / coords.length,
    });
  }
  function slice([x, w, r, h, c]) {
    const y = (['drift', 'street'].includes(kind) ? 60 : kind === 'boot' ? 20 : 42) - x * 0.04;
    const edge = [
      [0, 0],
      [0.88, 0],
      [1, 7],
      [1.01, 16],
      [1.04, y - 8],
      [1, y],
      [0.89, y + 4],
      [0.98, h * 0.46 + y * 0.54],
      [0.88, h * 0.78 + y * 0.22],
      [0.69, h - 6],
      [0.46, h],
      [0.29, h - 65 * c],
      [0, h + 2 - 78 * c],
    ];
    return [
      ...edge,
      ...edge
        .slice(1, -1)
        .reverse()
        .map(([t, k]) => [-t, k]),
    ].map(([t, k]) => [x, r + k, w * t]);
  }
  const rings = stations.map(slice);
  rings.slice(1).forEach((ring, i) => {
    const prev = rings[i];
    ring.forEach((pt, j) => {
      const k = (j + 1) % ring.length;
      const level = Math.min(j, ring.length - 1 - j);
      const stripe = level >= 6 && level <= 8 && [5, 7, 9].includes(i - (level - 6));
      const tone =
        level < 2
          ? '#1e2023'
          : level === 4 && i < 8
            ? colours.accent
            : level < 5
              ? colours.sole
              : level >= 10 && i >= 3 && i <= 7
                ? '#232327'
                : stripe || i < 2
                  ? colours.accent
                  : colours.upper;
      face([prev[j], prev[k], ring[k], pt], tone, 0.68 + 0.035 * level + 0.1 * Math.sin(i * 0.37));
    });
    if (i >= 7 && i <= 13) {
      const [x, w, r, h] = stations[i + 1];
      for (const side of [1, -1]) {
        face(
          [
            [x, r + h + 4, 0],
            [x + 8, r + h + 1, 0],
            [x + 14, r + h - 7, side * w * 0.7],
            [x + 6, r + h - 4, side * w * 0.7],
          ],
          colours.laces,
          1,
        );
      }
    }
  });
  ctx.clearRect(0, 0, 1100, 660);
  ctx.save();
  ctx.translate(550, 433);
  ctx.scale(1, 0.42);
  ctx.rotate(-angle);
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = '#0003';
  ctx.beginPath();
  ctx.ellipse(0, 0, 450, 160, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (const { coords, color } of faces.sort((a, b) => a.z - b.z)) {
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.beginPath();
    for (const [x, y] of coords) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
