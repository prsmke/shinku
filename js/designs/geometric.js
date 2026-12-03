import { box, diamond, disc, fill, hexagon, line, mirror, poly, range, ring, group } from "./shapes.js";

// An isometric cube, solid or as an outline.
const faces = (x, y, r) => {
  const w = r * 0.866;
  return [
    poly([[x, y - r], [x + w, y - r / 2], [x, y], [x - w, y - r / 2]]),
    poly([[x - w, y - r / 2], [x, y], [x, y + r], [x - w, y + r / 2]]),
    poly([[x + w, y - r / 2], [x, y], [x, y + r], [x + w, y + r / 2]]),
  ];
};
const cube = (c, x, y, r) => { const [top, left, right] = faces(x, y, r); return [fill(top, c.a, 0.6), fill(left, c.t, 0.95), fill(right, c.t, 0.22)]; };
const wire = (c, x, y, r) => faces(x, y, r).map((d) => line(d, c.t, 2.5, 0.28));

const pixels = (c, list) => list.map(([x, y, s, o]) => box(x, y, s, s, { fill: c.a, fillOpacity: o }));

const waves = (c) => [
  fill("M0 470C180 380 330 560 540 530S860 340 1011 380V638H0Z", c.a, 0.35),
  fill("M0 515C190 435 340 600 560 570S870 415 1011 450V505C860 475 770 615 560 625S190 500 0 580Z", c.t, 0.92),
  fill("M0 600C200 540 380 660 620 640S900 520 1011 545V638H0Z", c.a, 0.6),
];

export default {
  id: "geometric",
  name: "Geometric",
  designs: [
    {
      id: "geo-lines", name: "Geometric Lines", note: "Clean shapes. Strong presence.", tag: "Connect · Grow · Thrive", style: "obsidian", mark: "peak",
      front: (c) => [
        range(4).map((i) => line(diamond(50, 20, 95 + i * 68), i % 2 ? c.t : c.a, 17, i % 2 ? 0.25 : 0.75)),
        range(4).map((i) => line(`M${690 + i * 80} 660L1040 ${310 + i * 80}`, i % 2 ? c.t : c.a, 17, i % 2 ? 0.25 : 0.75)),
      ],
      back: (c) => range(4).map((i) => line(`M${740 + i * 72} 660L1040 ${360 + i * 72}`, i % 2 ? c.t : c.a, 16, i % 2 ? 0.25 : 0.75)),
    },
    {
      id: "geo-triangle", name: "Triangular Flow", note: "Dynamic angles. Forward motion.", tag: "Move Forward", style: "ivory", mark: "peak",
      front: (c) => [
        fill("M0 0H300L0 300Z", c.a, 0.35), fill("M300 0H385L0 385V300Z", c.t), line("M420 0L0 420", c.a, 12, 0.8),
        fill("M1011 320V638H693Z", c.t), line("M1011 275L648 638", c.a, 14, 0.8), fill("M0 455L183 638H0Z", c.a, 0.3),
      ],
      back: (c) => [
        fill("M0 420L218 638H0Z", c.t), line("M0 372L266 638", c.a, 14, 0.8),
        fill("M1011 320V638H790L868 462Z", c.t, 0.92), fill("M0 0H185L0 185Z", c.a, 0.3),
      ],
    },
    {
      id: "geo-diamond", name: "Diamond Pattern", note: "Timeless shape. Distinctive look.", tag: "Be Greater", style: "obsidian", mark: "peak", zone: [0, 0, 0, 30],
      front: (c) => [range(4).map((i) => line(diamond(40, 319, 72 + i * 76), c.t, 26, 0.24 - i * 0.03)), fill(diamond(40, 319, 34), c.a, 0.85)],
      back: (c) => range(3).map((i) => line(diamond(985, 319, 55 + i * 62), c.t, 22, 0.2)),
    },
    {
      id: "geo-pixel", name: "Pixel Blocks", note: "Modern squares. Digital edge.", tag: "Build the Future", style: "cobalt", mark: "peak", zone: [0, 0, 0, 22],
      front: (c) => pixels(c, [[0, 0, 72, 0.8], [72, 0, 72, 0.3], [144, 72, 72, 0.16], [0, 72, 72, 0.45], [72, 144, 72, 0.7], [0, 216, 72, 0.2], [112, 258, 36, 0.55], [0, 362, 72, 0.65], [72, 434, 72, 0.28], [0, 506, 72, 0.4], [72, 566, 72, 0.6], [150, 530, 36, 0.35]]),
      back: (c) => mirror(pixels(c, [[0, 566, 72, 0.7], [72, 494, 72, 0.3], [0, 422, 50, 0.45], [100, 580, 58, 0.5], [0, 100, 40, 0.6], [56, 150, 40, 0.25], [0, 220, 56, 0.35]])),
    },
    {
      id: "geo-iso", name: "Isometric Shapes", note: "3D illusion. Modern depth.", tag: "Think Ahead", style: "ivory", mark: "peak", zone: [0, 0, 0, 32],
      front: (c) => [[46, 139], [254, 139], [46, 499], [254, 499], [-58, 319]].map(([x, y]) => wire(c, x, y, 120)).concat([cube(c, 150, 319, 120)]),
      back: (c) => [[905, 139], [1009, 319], [905, 499], [801, 319]].map(([x, y]) => wire(c, x, y, 120)),
    },
    {
      id: "geo-hex", name: "Hexagon Pattern", note: "Modern shapes. Endless possibilities.", tag: "Innovate Together", style: "ivory", mark: "hex",
      front: (c) => [
        line(hexagon(60, 60, 108), c.t, 3, 0.55), fill(hexagon(215, 38, 62), c.t, 0.94), line(hexagon(30, 262, 70), c.t, 2.5, 0.3),
        fill(hexagon(968, 560, 118), c.t, 0.94), line(hexagon(815, 615, 82), c.t, 3, 0.4), fill(hexagon(1002, 365, 55), c.a, 0.55), line(hexagon(862, 468, 44), c.a, 7, 0.9),
      ],
      back: (c) => [
        line(hexagon(35, 425, 82), c.t, 2.5, 0.28), line(hexagon(122, 560, 62), c.t, 2.5, 0.28), line(hexagon(70, 70, 70), c.a, 3, 0.45),
        fill(hexagon(978, 532, 108), c.t, 0.94), fill(hexagon(935, 42, 70), c.a, 0.4),
      ],
    },
    {
      id: "geo-circle", name: "Circular Accent", note: "Soft curves. Modern appeal.", tag: "Grow Together", style: "mint", mark: "peak",
      front: (c) => [
        ring(0, 0, 140, c.a, 55, 0.7), ring(0, 0, 235, c.a, 20, 0.35), disc(1011, 638, 232, c.a, 0.45), disc(1011, 638, 152, c.b), disc(1011, 638, 100, c.a, 0.75),
        ring(40, 665, 150, c.t, 4, 0.45), ring(985, 5, 112, c.t, 3, 0.3),
      ],
      back: (c) => [disc(0, 638, 200, c.a, 0.55), disc(0, 638, 112, c.b), ring(1011, 0, 150, c.a, 42, 0.5), ring(1011, 0, 235, c.t, 3, 0.45)],
    },
    {
      id: "geo-wave", name: "Wave Pattern", note: "Fluid shapes. A lasting impression.", tag: "Flow with Purpose", style: "ivory", mark: "peak", zone: [0, 0, 20, 0],
      front: (c) => [fill("M0 0H300C210 70 120 20 0 130Z", c.a, 0.35), line("M0 172C130 55 225 128 350-4", c.t, 13, 0.9), waves(c)],
      back: (c) => [group("translate(0 112)", waves(c))],
    },
    {
      id: "geo-chevron", name: "Chevron Pattern", note: "Sharp shapes. Bold direction.", tag: "Aim Higher", style: "obsidian", mark: "peak", zone: [0, 0, 0, 25],
      front: (c) => range(6).map((i) => line(`M-10 ${i * 128 + 95}L112 ${i * 128 - 27}L234 ${i * 128 + 95}`, i % 2 ? c.a : c.t, 48, i % 2 ? 0.95 : 0.22)),
      back: (c) => mirror(range(8).map((i) => line(`M-10 ${i * 92 + 85}L78 ${i * 92 - 3}L166 ${i * 92 + 85}`, i % 2 ? c.a : c.t, 32, i % 2 ? 0.9 : 0.2))),
    },
    {
      id: "geo-abstract", name: "Abstract Geometry", note: "Creative shapes. Unique identity.", tag: "Create. Innovate.", style: "obsidian", mark: "peak",
      front: (c) => [
        fill("M0 0H215A215 215 0 0 1 0 215Z", c.t, 0.26), fill("M0 638V420A218 218 0 0 1 218 638Z", c.t, 0.12), disc(262, 650, 95, c.a, 0.35),
        fill("M1011 638H778A233 233 0 0 1 1011 405Z", c.t, 0.18), disc(962, 72, 70, c.a, 0.85), ring(1011, 0, 190, c.t, 3, 0.35),
      ],
      back: (c) => [disc(975, 150, 120, c.t, 0.13), disc(975, 430, 120, c.t, 0.22), fill("M0 638V448A190 190 0 0 1 190 638Z", c.a, 0.45), ring(0, 0, 160, c.t, 3, 0.3)],
    },
  ],
};
