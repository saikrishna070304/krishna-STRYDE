// Cross-sections of the Arc last, in millimetres. X runs from heel to toe.
// Each section gives sole width, sole rise, height above the midsole and collar depth.
const last = [
  [-148, 2, 9, 8, 0],
  [-145, 18, 6, 41, 0],
  [-140, 27, 4, 69, 0],
  [-132, 34, 2, 73, 0],
  [-119, 39, 0, 62, 26],
  [-100, 40, 0, 54, 42],
  [-78, 39, 1, 54, 43],
  [-61, 37, 2, 60, 35],
  [-47, 36, 4, 71, 12],
  [-39, 36, 5, 82, 0],
  [-31, 36, 5, 78, 0],
  [-10, 39, 3, 64, 0],
  [15, 45, 1, 47, 0],
  [39, 50, 0, 35, 0],
  [60, 53, 0, 28, 0],
  [85, 52, 1, 23, 0],
  [107, 47, 4, 20, 0],
  [122, 39, 8, 19, 0],
  [135, 27, 13, 16, 0],
  [143, 14, 17, 10, 0],
  [145, 1, 19, 2, 0],
];
const pi = Math.PI;
function shape(x) {
  const i = Math.max(
    1,
    last.findIndex((p) => p[0] >= x),
  );
  const a = last[i - 1],
    b = last[i],
    c = last[Math.max(0, i - 2)],
    d = last[Math.min(last.length - 1, i + 1)];
  const t = (x - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => {
    const slope = (k, l) => ((l[j] - k[j]) / (l[0] - k[0])) * (b[0] - a[0]);
    return (
      v + (b[j] - v) * t * t * (3 - 2 * t) + t * (1 - t) * ((1 - t) * slope(c, b) - t * slope(a, d))
    );
  });
}
function surface(x, a, lift = 0) {
  const [, w, r, h, hole] = shape(x);
  const z = Math.sin(a),
    y = Math.cos(a);
  const cut = Math.max(0, 1 - 1.85 * z * z);
  const height = h * (y < 0 ? 0.35 * (1 + y) : 0.35 + 0.65 * Math.pow(y, 0.85));
  return [
    x,
    r + 28 - 0.043 * x + height + (y > 0 ? lift - hole * cut * cut : 0),
    z * (w * (0.94 - 0.23 * Math.max(0, y)) + lift),
  ];
}
const add = (p, q) => p.map((v, i) => v + q[i]);
const sub = (p, q) => p.map((v, i) => v - q[i]);
const mul = (p, t) => p.map((v) => v * t);
const unit = (p) => mul(p, 1 / (Math.hypot(...p) || 1));
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
// Each last changes the silhouette as well as the upper and outsole construction.
// Width, midsole scale, upper height, ankle rise, forefoot rocker in mm.
const dimensions = {
  arc: [1, 1, 1, 0, 0],
  race: [0.94, 0.65, 0.85, -6, 9],
  knit: [0.96, 1.13, 1, 17, 4],
  trail: [1.05, 0.98, 1.06, 5, 6],
  low: [1, 0.73, 1, -4, -6],
  high: [1.04, 0.8, 1.09, 34, -6],
  street: [1.08, 1.36, 1.03, 1, 2],
  court: [1.06, 0.9, 1, -3, -4],
  boot: [0.9, 0.42, 0.94, -4, 0],
  gym: [1.08, 0.73, 0.97, 0, -7],
  drift: [1.02, 1.32, 1.04, 5, 7],
};

export function arcMesh(kind = 'arc', edition = 0) {
  const [width, stack, height, ankle, rocker] = dimensions[kind];
  const flat = ['high', 'low', 'gym', 'boot'].includes(kind);
  function contour([x, y, z]) {
    if (kind === 'arc') return [x, y, z];
    const base = shape(x)[2];
    const rim = base + 29 - 0.043 * x;
    const atHeel = Math.min(1, Math.max(0, (-x - 10) / 42));
    const laceHeight = Math.max(0, Math.min(1, (y - rim) / 50));
    const ankleLift = (ankle + edition * 1.3) * atHeel * laceHeight;
    const roll = rocker * Math.max(0, (x - 65) / 80) ** 2;
    const sole = (Math.min(rim, y) - base) * (stack + edition * 0.025);
    return [
      x,
      base + sole + height * Math.max(0, y - rim) + ankleLift + roll,
      z * (width + edition * 0.008),
    ];
  }
  const vertices = [],
    indices = [];
  function grid(nx, ny, fn, material) {
    const offset = vertices.length / 7;
    const points = Array.from({ length: nx + 1 }, (_, i) =>
      Array.from({ length: ny + 1 }, (_, j) => contour(fn(i / nx, j / ny))),
    );
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= ny; j++) {
        const row = points[i],
          p = row[j];
        const dx = sub(points[Math.min(i + 1, nx)][j], points[Math.max(0, i - 1)][j]);
        const dy = sub(row[Math.min(ny, j + 1)], row[Math.max(j - 1, 0)]);
        vertices.push(...p, ...unit(cross(dx, dy)), material);
        if (i < nx && j < ny) {
          const k = offset + i * (ny + 1) + j,
            l = k + ny + 1;
          indices.push(k, l, l + 1, k, l + 1, k + 1);
        }
      }
  }
  function tube(fn, radius, material, n = 14) {
    grid(
      n,
      8,
      (u, v) => {
        const tangent = unit(sub(fn(Math.min(1, u + 0.001)), fn(Math.max(0, u - 0.001))));
        const a = unit(cross(tangent, Math.abs(tangent[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]));
        const b = cross(tangent, a);
        return add(
          fn(u),
          add(mul(a, radius * Math.cos(2 * pi * v)), mul(b, radius * Math.sin(2 * pi * v))),
        );
      },
      material,
    );
  }
  // Knitted body, sculpted collar lining and tongue.
  grid(128, 72, (u, v) => surface(-148 + 293 * u, (2 * v - 1) * pi), 0);
  grid(42, 32, (u, v) => surface(-128 + 84 * u, (2 * v - 1) * 0.69, 0.65), 4);
  for (const side of [-1, 1]) {
    tube((t) => surface(-128 + 84 * t, side * 0.69, 0.9), 2.3, 0, 44);
    grid(40, 10, (t, v) => surface(-46 + 109 * t, side * (0.42 + 0.26 * v), 1.6), 6);
    grid(24, 12, (t, v) => surface(-148 + 42 * t + 22 * v, side * (0.93 + 1.34 * v), 1.4), 6);
    // Panels follow the curved upper on both sides.
    function stripe(x1, a1, x2, a2, span, mat, lift = 2) {
      grid(
        10,
        22,
        (u, v) => surface(x1 + (x2 - x1) * v + span * (u - 0.5), side * (a1 + (a2 - a1) * v), lift),
        mat,
      );
    }
    if (kind === 'arc') {
      for (let i = 0; i < 3; i++)
        grid(
          16,
          24,
          (u, v) => surface(-91 + i * 26 + 56 * v + (17 - v * 8) * u, side * (2.22 - 1.38 * v), 1.8),
          3,
        );
    } else if (kind === 'low' || kind === 'high') {
      grid(56, 23, (u, v) => surface(-65 + 112 * u, side * (0.64 + v * 1.88), 1.7), 1);
      stripe(-52, 0.66, -5, 2.53, 21, 4);
      stripe(-30, 0.7, 17, 2.53, 22, 0, 2.6);
      grid(32, 10, (u, v) => surface(-139 + 93 * u, side * (0.75 + 0.43 * v), 2.3), 4);
      if (kind === 'high') stripe(-117, 1.4, -55, 1.05, 27, 1, 2.6);
    } else if (kind === 'trail') {
      for (let j = 0; j < 3; j++) {
        stripe(-72 + 40 * j, 2.35, -40 + 40 * j, 0.73, 10, 3);
        stripe(-39 + 40 * j, 0.73, -27 + 40 * j, 2.35, 9, 4);
      }
      grid(25, 22, (u, v) => surface(98 + 46 * u, side * (0.15 + 2.25 * v), 1.65), 4);
    } else if (['court', 'gym', 'street'].includes(kind)) {
      grid(43, 24, (u, v) => surface(-134 + 84 * u, side * (0.87 + 1.47 * v), 1.8), 4);
      const n = kind === 'street' ? 2 : 1;
      for (let k = 0; k < n; k++) {
        stripe(-34 + k * 40, 0.72, -84 + k * 40, 1.44, 19, 3, 2.6);
        stripe(-84 + k * 40, 1.44, -24 + k * 40, 2.45, 20, 3, 2.6);
      }
      if (kind === 'street') stripe(13, 0.85, 85, 2.33, 16, 4);
    } else if (kind === 'drift') {
      for (let k = 0; k < 4; k++) stripe(-82 + 30 * k, 2.4, -48 + k * 25, 0.7, 7, 6);
      grid(36, 18, (u, v) => surface(-138 + 48 * u, side * (1 + 1.44 * v), 2), 3);
    } else {
      grid(56, 18, (u, v) => surface(-139 + 110 * u, side * (1.07 + 1.4 * v), 2), 4);
      stripe(-119, 0.97, 57, 2.46, 36, 3, 2.7);
      if (kind !== 'boot') stripe(-58, 1.53, 11, 2.48, 23, 4, 3);
    }
    if (kind !== 'arc' && edition > 0) {
      for (let j = 0; j < edition; j++) stripe(58 + j * 9, 1.12, 73 + j * 9, 1.96, 3, 3);
    }
    for (let i = 0; i < 6; i++) {
      const x = -33 + 15 * i;
      tube(
        (t) => surface(x + 3 * Math.sin(2 * pi * t), side * (0.53 + 0.093 * Math.cos(2 * pi * t)), 3),
        1.1,
        4,
      );
      tube(
        (t) =>
          surface(x + 11 * t, side * (0.53 - 1.06 * t), 4 + Math.sin(pi * t) * 2 + (side > 0 ? 1 : 0)),
        1.85,
        2,
      );
    }
    tube((t) => surface(95 + 27 * t, side * (2.3 - 2.3 * t), 0.85), 0.85, 6, 28);
  }
  if (!flat && kind !== 'race' && kind !== 'court')
    tube((t) => [-136 - 9 * Math.sin(t * pi), 94 + 22 * Math.sin(pi * t), 18 * t - 9], 3, 3);
  const bands = [
    [0, 0.91],
    [0.11, 1],
    [0.22, 1.025],
    [0.31, 1.02],
    [0.39, 0.995],
    [0.61, 1.045],
    [0.75, 1.027],
    [0.93, 1],
    [1, 0.96],
  ];
  for (let i = 1; i < bands.length; i++)
    for (const side of [-1, 1]) {
      grid(
        104,
        2,
        (u, v) => {
          const x = -148 + 293 * u,
            [, w, r] = shape(x);
          const [a, wa] = bands[i - 1],
            [b, wb] = bands[i];
          const f = a + (b - a) * v;
          const wave = flat ? 0 : Math.sin(u * (kind === 'street' ? 19 : 9)) * 3.6 * Math.sin(pi * f);
          const flare = kind === 'drift' ? 1 + 0.07 * Math.sin(u * 26) * Math.sin(pi * f) : 1;
          return [x, r + f * (31 - x * 0.043) + wave, side * w * (wa + (wb - wa) * v) * flare];
        },
        i <= 2 && !flat ? 4 : i === 4 && !flat ? 3 : 1,
      );
    }
  for (const top of [false, true])
    grid(
      104,
      2,
      (u, v) => {
        const [x, w, r] = shape(-148 + 293 * u);
        return [x, r + (top ? 31 - 0.043 * x : 0), w * (top ? 0.96 : 0.91) * (v * 2 - 1)];
      },
      top ? 1 : 4,
    );
  if (kind === 'boot') {
    // Studs project below the low-profile plate and have closed tips.
    for (const x of [-116, -80, 17, 51, 85, 110])
      for (const side of [-1, 1]) {
        const [, w, r] = shape(x);
        grid(
          16,
          5,
          (u, v) => {
            const radius = v === 1 ? 0 : 8 - 3 * v;
            return [
              x + radius * Math.cos(2 * pi * u),
              r + 3 - 35 * Math.min(0.8, v),
              side * w * 0.63 + radius * Math.sin(2 * pi * u),
            ];
          },
          4,
        );
      }
  } else
    for (let j = 0; j < 21; j++)
      for (const side of [-1, 1]) {
        grid(
          4,
          6,
          (u, v) => {
            const x = -140 + j * 13.4 + u * 8.6 + v * 3,
              [, w, r] = shape(x);
            return [
              x,
              r - (kind === 'trail' ? 8 : 2.5) * Math.sin(pi * u) ** 0.35,
              side * (v * 0.79 + 0.06) * w,
            ];
          },
          j % 4 === 1 ? 3 : 5,
        );
      }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}
