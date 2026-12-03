import { box, diamond, fill, group, line, mirror, poly, range, turned, zigzag } from "./shapes.js";

// A column of nested diamonds.
const column = (color, x, rx, ry, width, opacity = 1) => range(Math.ceil(700 / (ry * 2)) + 1).map((i) => {
  const y = 319 + (i - Math.ceil(350 / (ry * 2))) * ry * 2;
  return [line(diamond(x, y, rx, ry), color, width, opacity), fill(diamond(x, y, rx * 0.34, ry * 0.34), color, opacity)];
});

// Triangle teeth along the corner line x + y = k.
const teeth = (k, depth, n) => range(n).map((i) => {
  const x0 = (k / n) * i, x1 = (k / n) * (i + 1), m = (x0 + x1) / 2;
  return poly([[x0, k - x0], [m + depth, k - m + depth], [x1, k - x1]]);
}).join("");

const corner = (c) => [
  line("M140 0L0 140", c.t, 7), fill(teeth(162, 30, 7), c.t), line("M242 0L0 242", c.t, 20), line("M285 0L0 285", c.a, 9), line("M308 0L0 308", c.t, 4),
];

// A curved band with teeth pointing toward its corner.
const bend = (c, [p0, p1, p2], [cx, cy], shift) => {
  const at = (t) => [0, 1].map((n) => (1 - t) ** 2 * p0[n] + 2 * (1 - t) * t * p1[n] + t * t * p2[n]);
  const curve = (by) => `M${p0[0] + shift[0] * by} ${p0[1] + shift[1] * by}Q${p1[0] + shift[0] * by} ${p1[1] + shift[1] * by} ${p2[0] + shift[0] * by} ${p2[1] + shift[1] * by}`;
  const points = range(13).map((i) => {
    const a = at(i / 13), b = at((i + 1) / 13), m = at((i + 0.5) / 13);
    const length = Math.hypot(cx - m[0], cy - m[1]) || 1;
    return poly([a, [m[0] + ((cx - m[0]) / length) * 42, m[1] + ((cy - m[1]) / length) * 42], b]);
  }).join("");
  return [
    fill(`${curve(0)}L${cx} ${cy}Z`, c.a, 0.28), line(curve(0), c.t, 14, 0.95), fill(points, c.t, 0.95),
    line(curve(34), c.a, 24, 0.9), line(curve(64), c.t, 7, 0.9),
  ];
};
const waveCorners = (c) => [
  bend(c, [[0, 300], [90, 555], [420, 638]], [0, 638], [1, -1]),
  bend(c, [[590, 0], [920, 80], [1011, 330]], [1011, 0], [-1, 1]),
];

const stalk = (c, x, width, shift) => range(6).map((i) => [
  box(x, i * 132 - shift, width, 118, { rx: 7, fill: c.a, fillOpacity: 0.85 }),
  box(x - 5, i * 132 - shift + 119, width + 10, 9, { rx: 4, fill: c.a }),
]);
const leaf = (color, [x, y, angle, size], opacity = 0.9) =>
  group(`translate(${x} ${y}) rotate(${angle})`, fill(`M0 0Q${size * 0.42} ${-size * 0.15} ${size} 0Q${size * 0.42} ${size * 0.15} 0 0Z`, color, opacity));

const chain = (color, x) => [
  line(`M${x - 36} 0V638M${x + 36} 0V638`, color, 7),
  range(14).map((i) => [line(diamond(x, i * 50 + 6, 22, 24), color, 8), fill(diamond(x, i * 50 + 6, 6, 7), color)]),
];

const slashes = (c) => [
  line("M-20 525L265 240", c.t, 34, 0.11), line("M-20 605L345 240", c.t, 9, 0.12), line("M-20 665L200 445", c.a, 8, 0.95), line("M18 668L238 448", c.a, 3, 0.7),
  line("M775 668L1035 408", c.a, 8, 0.95), line("M815 668L1035 448", c.a, 3, 0.7), line("M860-30L1035 145", c.t, 30, 0.11), line("M935-30L1035 70", c.a, 4, 0.5),
];

export default {
  id: "tribal",
  name: "Tribal",
  designs: [
    {
      id: "tribal-modern", name: "Modern Tribal", note: "Bold tribal pattern with a clean look.", tag: "Connect · Grow · Thrive", style: "obsidian", mark: "mountain", zone: [0, 0, 0, 25],
      front: (c) => [line("M20 0V638M232 0V638", c.a, 9), line(zigzag(36, 34, 64), c.a, 11), column(c.a, 126, 44, 53, 13), line(zigzag(216, -34, 64), c.a, 11)],
      back: (c) => mirror(line("M16 0V638M152 0V638", c.t, 6, 0.16), column(c.t, 84, 46, 58, 14, 0.16)),
    },
    {
      id: "tribal-lines", name: "Tribal Lines", note: "Clean geometric tribal accents.", tag: "Build Better Together", style: "ivory", mark: "mountain",
      front: (c) => [corner(c), turned(corner(c))],
      back: (c) => [corner(c), turned(corner(c))],
    },
    {
      id: "tribal-dark", name: "Tribal Dark", note: "Minimal yet powerful.", tag: "Innovate. Inspire.", style: "obsidian", mark: "mountain", zone: [0, 0, 0, 28],
      front: (c) => [range(3).map((i) => line(diamond(78, 319, 48 + i * 66, 62 + i * 86), c.t, 28, 0.16)), fill(diamond(78, 319, 18, 24), c.t, 0.2), line(zigzag(-8, 52, 118), c.t, 16, 0.1)],
      back: (c) => mirror(range(3).map((i) => line(diamond(30, 319, 40 + i * 50, 56 + i * 70), c.t, 22, 0.15)), line(zigzag(150, 34, 92), c.t, 12, 0.1)),
    },
    {
      id: "tribal-bamboo", name: "Bamboo Tribal", note: "Nature-inspired tribal design.", tag: "Grow Naturally", style: "mint", mark: "mountain", zone: [0, 0, 0, 28],
      front: (c) => [stalk(c, 38, 24, 40), stalk(c, 100, 40, 0), [[135, 118, -38, 165], [135, 134, 4, 140], [135, 255, 34, 170], [100, 300, 150, 105], [135, 385, -34, 165], [135, 402, 12, 135], [62, 520, -145, 95], [135, 522, 32, 150]].map((v) => leaf(c.a, v))],
      back: (c) => [[1030, 640, -112, 230], [1030, 640, -140, 210], [1030, 640, -170, 180], [1030, 0, 112, 200], [1030, 0, 142, 175], [1030, 0, 170, 140]].map((v) => leaf(c.a, v, 0.45)),
    },
    {
      id: "tribal-accent", name: "Tribal Accent", note: "Simple design with a cultural touch.", tag: "Be Greater", style: "ivory", mark: "mountain", zone: [0, 15, 0, 15],
      front: (c) => [line("M20 0V638M132 0V638M879 0V638M991 0V638", c.t, 6), column(c.t, 76, 46, 70, 19), column(c.t, 935, 46, 70, 19)],
      back: (c) => [line("M879 0V638M991 0V638", c.t, 6), column(c.t, 935, 46, 70, 19)],
    },
    {
      id: "tribal-ethnic", name: "Ethnic Minimal", note: "Subtle tribal lines for a timeless feel.", tag: "Together Forward", style: "snow", mark: "mountain", zone: [0, 22, 0, 0],
      front: (c) => [line("M838 0V638M956 0V638M820 0V638M974 0V638", c.t, 5), range(12).map((i) => [line(diamond(897, i * 58 + 10, 34, 27), c.t, 8), fill(diamond(897, i * 58 + 10, 10, 8), c.a), fill(diamond(897, i * 58 + 39, 8, 7), c.t)])],
      back: (c) => range(3).map((i) => column(c.t, 20 + i * 55, 26, 56, 10, 0.09)),
    },
    {
      id: "tribal-heritage", name: "Heritage Tribal", note: "Traditional inspired with a modern twist.", tag: "Rooted in Progress", style: "shinku", mark: "knot", accentText: true, zone: [0, 0, 0, 32],
      front: (c) => [box(0, 0, 270, 638, { fill: c.t, fillOpacity: 0.05 }), range(5).map((i) => line(diamond(20, 319, 46 + i * 62), c.a, 20, 0.4)), line(zigzag(212, 36, 74), c.a, 8, 0.35), line("M290 0V638", c.a, 26, 0.55)],
      back: (c) => [range(4).map((i) => line(diamond(95, 319, 35 + i * 46, 45 + i * 60), c.a, 17, 0.28)), line("M20 0V638", c.a, 10, 0.28)],
    },
    {
      id: "tribal-wave", name: "Tribal Wave", note: "Fluid tribal flow for a modern brand.", tag: "Move Forward", style: "ivory", mark: "mountain",
      front: (c) => waveCorners(c),
      back: (c) => waveCorners(c),
    },
    {
      id: "tribal-frame", name: "Tribal Frame", note: "Minimal card with a tribal border.", tag: "Dream. Plan. Achieve", style: "obsidian", mark: "mountain", zone: [0, 15, 0, 15],
      front: (c) => [chain(c.a, 86), chain(c.a, 925)],
      back: (c) => [chain(c.a, 86), chain(c.a, 925)],
    },
    {
      id: "tribal-fusion", name: "Tribal Fusion", note: "Modern look, tribal soul.", tag: "Reach Further", style: "obsidian", mark: "mountain", accentText: false,
      front: (c) => slashes(c),
      back: (c) => mirror(slashes(c)),
    },
  ],
};
