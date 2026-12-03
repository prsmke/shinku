// Small drawing helpers for the card patterns. Everything is drawn in code (SVG), so any design
// can be printed sharply and recolored. A pattern receives colors c = { t: text, a: accent, b: base }.
import { createElement as h } from "react";

export const range = (n) => Array.from({ length: n }, (_, i) => i);
const r1 = (n) => Math.round(n * 10) / 10;

export const fill = (d, color, opacity = 1) => h("path", { d, fill: color, fillOpacity: opacity });
export const line = (d, color, width, opacity = 1) => h("path", { d, fill: "none", stroke: color, strokeWidth: width, strokeOpacity: opacity });
export const disc = (cx, cy, r, color, opacity = 1) => h("circle", { cx, cy, r, fill: color, fillOpacity: opacity });
export const ring = (cx, cy, r, color, width, opacity = 1) => h("circle", { cx, cy, r, fill: "none", stroke: color, strokeWidth: width, strokeOpacity: opacity });
export const box = (x, y, width, height, props) => h("rect", { x, y, width, height, ...props });
export const group = (transform, ...shapes) => h("g", { transform }, ...shapes.flat(Infinity));
export const mirror = (...shapes) => group("translate(1011 0) scale(-1 1)", shapes);
export const turned = (...shapes) => group("rotate(180 505.5 319)", shapes);

export const poly = (points) => `M${points.map((p) => p.map(r1).join(" ")).join("L")}Z`;
export const diamond = (x, y, rx, ry = rx) => poly([[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]]);
export const hexagon = (x, y, r) => poly(range(6).map((i) => [x + r * Math.cos((Math.PI / 3) * i - Math.PI / 2), y + r * Math.sin((Math.PI / 3) * i - Math.PI / 2)]));

/** A vertical zigzag from top to bottom. */
export const zigzag = (x, width, step) => `M${range(Math.ceil(700 / step) * 2 + 1).map((i) => `${x + (i % 2) * width} ${(i * step) / 2 - 20}`).join("L")}`;
