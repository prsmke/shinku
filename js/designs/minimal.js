import { box, disc, fill, line, mirror } from "./shapes.js";

const bands = (c) => [fill("M760 638L1011 387V525L898 638Z", c.t, 0.08), fill("M590 638L1011 217V325L698 638Z", c.t, 0.05)];
const soft = (c) => [fill("M430 638C660 570 700 330 1011 255V638Z", c.t, 0.045), fill("M640 638C810 590 850 450 1011 415V638Z", c.a, 0.08)];
const dunes = (c) => [fill("M590 638C660 430 830 480 875 275S955 95 1011 70V638Z", c.a, 0.22), fill("M710 638C790 505 905 545 1011 355V638Z", c.a, 0.38)];
const stripe = (c) => [fill("M785 638L1011 335V638Z", c.t, 0.05), line("M645 690L1040 160", c.t, 5, 0.75)];
const gold = (c) => [line("M700 690L1040 105", c.a, 5, 0.95), line("M765 690L1040 218", c.a, 2, 0.55)];
const flow = (c) => [fill("M0 0H520C385 185 165 215 0 300Z", c.t, 0.1), fill("M1011 225C815 330 785 535 535 638H1011Z", c.t, 0.13), disc(905, 55, 205, c.a, 0.14)];
const tall = (c, W, H) => [fill(`M${W * 0.34} ${H}L${W} ${H * 0.63}V${H * 0.75}L${W * 0.56} ${H}Z`, c.t, 0.09), line(`M${W * 0.64} ${H}L${W} ${H * 0.8}`, c.t, 3, 0.35)];
const frost = (c, W, H) => [disc(185, 115, 265, c.t, 0.06), disc(830, 565, 300, c.t, 0.08), disc(665, 85, 150, c.a, 0.12), box(14, 14, W - 28, H - 28, { rx: 36, fill: "none", stroke: c.t, strokeOpacity: 0.18, strokeWidth: 3 })];
const frame = (c, W, H) => [box(32, 32, W - 64, H - 64, { rx: 26, fill: "none", stroke: c.t, strokeWidth: 7 })];
const swoosh = (c) => [fill("M0 0H335C190 90 70 185 0 335Z", c.t, 0.07), line("M1040 290C905 460 760 545 555 668", c.t, 38, 0.07), line("M1040 385C925 515 815 585 685 668", c.a, 3, 0.65)];

export default {
  id: "minimal",
  name: "Minimal",
  designs: [
    { id: "min-black", name: "Classic Black", note: "Timeless. Professional. Versatile.", tag: "Innovate · Grow · Together", style: "obsidian", mark: "peak", front: bands, back: bands },
    { id: "min-white", name: "Pure White", note: "Clean. Simple. Universal.", tag: "Build Better Together", style: "snow", mark: "square", align: "left", zone: [0, 25, 0, 4], front: soft, back: soft },
    { id: "min-beige", name: "Minimal Beige", note: "Elegant. Warm. Approachable.", tag: "Good Ideas. Great Impact.", style: "ivory", mark: "leaf", align: "left", zone: [0, 28, 0, 4], front: dunes, back: dunes },
    { id: "min-navy", name: "Navy Corporate", note: "Trusted. Reliable. Professional.", tag: "Drive Your Success", style: "cobalt", mark: "square", align: "left", zone: [0, 28, 0, 4], front: stripe, back: stripe },
    { id: "min-gold", name: "Gold Accent", note: "Premium. Sophisticated.", tag: "Excellence in Every Detail", style: "obsidian", mark: "crown", accentText: true, zone: [0, 10, 0, 10], front: gold, back: gold },
    { id: "min-gradient", name: "Gradient Modern", note: "Modern. Bold. Innovative.", tag: "Dream. Build. Grow.", style: "sunset", mark: "peak", front: flow, back: (c) => mirror(flow(c)) },
    { id: "min-vertical", name: "Vertical Minimal", note: "Unique. Modern. Stand out.", tag: "Connect Forward", style: "obsidian", mark: "peak", vertical: true, front: tall, back: tall },
    { id: "min-frost", name: "Frosted Glass", note: "Modern. Clean. Contemporary.", tag: "Stay Connected", style: "snow", mark: "peak", front: frost, back: frost },
    { id: "min-outline", name: "Outline Design", note: "Minimal. Balanced. Elegant.", tag: "Make It Happen", style: "snow", mark: "peak", front: frame, back: frame },
    { id: "min-monogram", name: "Monogram Style", note: "Bold. Distinctive. Memorable.", tag: "", style: "obsidian", mark: "monogram", front: swoosh, back: swoosh },
  ],
};
