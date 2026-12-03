import { createElement as h } from "react";
import { box, disc, fill, line, range, ring } from "./shapes.js";

// Seigaiha: overlapping wave scales. Rows are [y, from x, to x] and lower rows cover upper ones.
const scales = (rows, r, face, ink, opacity) => rows.map(([y, from, to]) => {
  const odd = Math.round(y / (r / 2)) % 2;
  return range(Math.ceil(1100 / (r * 2)) + 1).map((i) => i * r * 2 + (odd ? r : 0))
    .filter((x) => x >= from - r && x <= to + r)
    .map((x) => [disc(x, y, r, face), [0.94, 0.7, 0.46, 0.22].map((k) => ring(x, y, r * k, ink, r * 0.07, opacity))]);
});
const rowsDown = (from, to, step) => range(Math.floor((to - from) / step) + 1).map((i) => [from + i * step, 0, 1011]);

const grain = (c) => range(17).map((i) => {
  const y = i * 40 + 6, bend = ((i * 37) % 23) - 11;
  return line(`M-10 ${y}C180 ${y + bend} 320 ${y - bend * 1.6} 520 ${y + bend * 0.5}S860 ${y + bend * 1.8} 1021 ${y - bend}`, c.t, 3 + ((i * 7) % 9), 0.035 + (i % 3) * 0.012);
});

// A pine canopy drawn with thin lines.
const pine = (c, x, y) => [
  line(`M${x - 96} ${y}C${x - 104} ${y - 48} ${x - 52} ${y - 56} ${x - 40} ${y - 34}C${x - 36} ${y - 84} ${x + 38} ${y - 84} ${x + 42} ${y - 34}C${x + 56} ${y - 58} ${x + 104} ${y - 46} ${x + 96} ${y}Z`, c.a, 5),
  line(`M${x} ${y}L${x - 52} ${y - 28}M${x} ${y}L${x - 24} ${y - 50}M${x} ${y}V${y - 58}M${x} ${y}L${x + 24} ${y - 50}M${x} ${y}L${x + 52} ${y - 28}`, c.a, 3),
];

const needles = (c, [x, y, angle]) => [
  line(range(11).map((i) => {
    const a = ((angle - 62 + i * 12.4) * Math.PI) / 180;
    return `M${x} ${y}l${Math.round(Math.cos(a) * 105)} ${Math.round(Math.sin(a) * 105)}`;
  }).join(""), c.t, 3.5, 0.3),
  disc(x, y, 8, c.a, 0.8),
];

const seal = (c) => [
  box(842, 452, 108, 108, { rx: 12, fill: "none", stroke: c.a, strokeWidth: 8 }),
  h("text", { x: 896, y: 525, textAnchor: "middle", fill: c.a, fontSize: 54, fontWeight: 700 }, c.initials),
];

export default {
  id: "japanese",
  name: "Japanese",
  designs: [
    {
      id: "jp-kaizen", name: "Kaizen Waves", note: "Quiet embossed waves.", tag: "Designer", style: "obsidian", align: "left", valign: "end", zone: [48, 4, 3, 3],
      front: (c) => scales([[112, 760, 960], [140, 660, 1011], [168, 560, 920], [196, 440, 850], [224, 330, 740], [252, 210, 630], [280, 80, 520], [308, 0, 400], [336, 0, 260]], 56, c.b, c.t, 0.24),
      back: (c) => [scales([[364, 0, 110], [392, 0, 220], [420, 0, 110]], 56, c.b, c.t, 0.24), scales([[336, 920, 1011], [364, 860, 1011], [392, 920, 1011]], 56, c.b, c.t, 0.24)],
    },
    {
      id: "jp-seigaiha", name: "Seigaiha", note: "Classic wave crest with a name seal.", tag: "Artisan", style: "ivory", align: "left", valign: "end", zone: [62, 22, 3, 3],
      front: (c) => [scales(rowsDown(0, 310, 31), 62, c.t, c.b, 0.95), c.logo ? [] : seal(c)], // a logo takes the seal's place
      back: (c) => [scales([[0, 800, 1011], [31, 880, 1011]], 62, c.t, c.b, 0.95), scales([[620, 0, 190], [651, 0, 260]], 62, c.t, c.b, 0.95)],
    },
    {
      id: "jp-moku", name: "Moku Pine", note: "Wood grain with a fine pine line.", tag: "Craftsman", style: "obsidian", align: "left", valign: "end", accentText: true, zone: [55, 20, 4, 3],
      front: (c) => [grain(c), pine(c, 665, 245), pine(c, 860, 178), line("M665 248V278H800L868 348H1020M860 180V278H800M868 348V382H1020", c.a, 5)],
      back: (c) => [grain(c), pine(c, 880, 515), line("M880 518V548H960L995 585H1020", c.a, 5)],
    },
    {
      id: "jp-kodama", name: "Kodama Needles", note: "Pine needles in a calm frame.", tag: "Architect", style: "mint",
      front: (c) => [line("M-10 130Q110 90 215-10M1021 515Q890 555 800 648", c.t, 7, 0.25), [[62, 96, 55], [185, 28, 95], [952, 545, 235], [830, 622, 275], [30, 575, -35], [985, 62, 140]].map((v) => needles(c, v))],
      back: (c) => [[62, 96, 55], [952, 545, 235], [30, 575, -35], [985, 62, 140]].map((v) => needles(c, v)),
    },
    {
      id: "jp-asano", name: "Asano Tech", note: "Tone-on-tone waves with a bright name.", tag: "Engineer", style: "obsidian", accentText: true,
      front: (c) => [scales(rowsDown(0, 700, 37), 74, c.b, c.t, 0.09)],
      back: (c) => [scales(rowsDown(0, 700, 37), 74, c.b, c.t, 0.045)],
    },
  ],
};
