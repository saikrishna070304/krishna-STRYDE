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
export function arcMesh() {
  const vertices = [],
    indices = [];
  function grid(nx, ny, fn, material) {
    const offset = vertices.length / 7;
    const points = Array.from({ length: nx + 1 }, (_, i) =>
      Array.from({ length: ny + 1 }, (_, j) => fn(i / nx, j / ny)),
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
    // Three swept ribs taper toward the instep.
    for (let i = 0; i < 3; i++) {
      grid(
        16,
        24,
        (u, v) => surface(-91 + i * 26 + 56 * v + (17 - v * 8) * u, side * (2.22 - 1.38 * v), 1.8),
        3,
      );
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
  for (let i = 1; i < bands.length; i++) {
    grid(
      104,
      2,
      (u, v) => {
        const x = -148 + 293 * u,
          [, w, r] = shape(x);
        const [a, wa] = bands[i - 1],
          [b, wb] = bands[i];
        const f = a + (b - a) * v;
        const wave = Math.sin(u * 9) * 3.6 * Math.sin(pi * f);
        return [x, r + f * (31 - x * 0.043) + wave, w * (wa + (wb - wa) * v)];
      },
      i <= 2 ? 4 : i === 4 ? 3 : 1,
    );
    // Reflect each strip to the far side.
    const start = vertices.length / 7 - 315;
    grid(
      104,
      2,
      (u, v) => {
        const j = (start + Math.round(u * 104) * 3 + Math.round(v * 2)) * 7;
        return [vertices[j], vertices[j + 1], -vertices[j + 2]];
      },
      i <= 2 ? 4 : i === 4 ? 3 : 1,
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
  for (let j = 0; j < 21; j++)
    for (const side of [-1, 1]) {
      grid(
        4,
        6,
        (u, v) => {
          const x = -140 + j * 13.4 + u * 8.6 + v * 3,
            [, w, r] = shape(x);
          return [x, r - 2.5 * Math.sin(pi * u) ** 0.35, side * (v * 0.79 + 0.06) * w];
        },
        j % 4 === 1 ? 3 : 5,
      );
    }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}
