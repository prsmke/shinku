// Emblems shown above the name, plus the NFC symbol on the back.
import { createElement as h } from "react";
import { diamond, hexagon } from "./shapes.js";

const solid = {
  peak: "M50 8L94 88H72L50 46L28 88H6ZM50 62L64 88H36Z",
  mountain: "M38 18L72 84H56L38 50L21 84H4ZM68 34L97 84H81L68 62L61 74L53 58Z",
  hex: hexagon(50, 50, 47) + hexagon(50, 50, 22),
  square: diamond(50, 50, 46) + diamond(50, 50, 22) + "M54 50L100 28V72Z",
  leaf: "M47 94C15 78 11 42 21 10C25 24 63 50 47 94ZM54 92C53 61 67 44 94 38C95 66 82 86 54 92Z",
  crown: "M8 28L31 50L50 14L69 50L92 28L82 72H18ZM18 80H82V92H18Z",
};
const knot = diamond(50, 27, 19) + diamond(27, 50, 19) + diamond(73, 50, 19) + diamond(50, 73, 19);

export function Mark({ name, size }) {
  const shape = name === "knot"
    ? h("path", { d: knot, fill: "none", stroke: "currentColor", strokeWidth: 8 })
    : h("path", { d: solid[name] ?? solid.peak, fill: "currentColor", fillRule: "evenodd" });
  return h("svg", { viewBox: "0 0 100 100", className: "card-mark", style: { width: size, height: size }, "aria-hidden": true }, shape);
}

export const NfcSymbol = () => h("svg", { viewBox: "0 0 100 100", className: "card-nfc", role: "img", "aria-label": "NFC" },
  h("path", { d: "M20 36Q34 50 20 64M43 23Q68 50 43 77M66 10Q102 50 66 90", fill: "none", stroke: "currentColor", strokeWidth: 10, strokeLinecap: "round" }));
