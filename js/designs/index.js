// The card design catalog. To add a design, add it to one of the collection files.
import { CARD_STYLES } from "../lib/themes.js";
import { isLogo } from "../lib/images.js";
import geometric from "./geometric.js";
import tribal from "./tribal.js";
import minimal from "./minimal.js";
import japanese from "./japanese.js";

export const COLLECTIONS = [geometric, tribal, minimal, japanese];

/** Colors offered in the design gallery. */
export const GALLERY_COLORS = ["shinku", "snow", "obsidian", "sunset", "ivory", "mint", "cobalt"];

const all = new Map(COLLECTIONS.flatMap((group) => group.designs.map((d) => [d.id, { ...d, collection: group.id }])));

/** The design with this id, or undefined for the original Shinku layout. */
export const findDesign = (id) => all.get(id);
export const DESIGN_COUNT = all.size;

// The design picked in the gallery waits here until the customer reaches the card designer.
const KEY = "shinku.design";

export function rememberDesign(pattern, style) {
  try { localStorage.setItem(KEY, JSON.stringify({ pattern, style })); } catch { /* private browsing */ }
}

// The customer's logo is also kept in this browser, so it does not need uploading twice.
const LOGO_KEY = "shinku.logo";

export function rememberLogo({ logo, logoOpaque, logoTint }) {
  try {
    if (logo) localStorage.setItem(LOGO_KEY, JSON.stringify({ logo, logoOpaque, logoTint }));
    else localStorage.removeItem(LOGO_KEY);
  } catch { /* private browsing or storage full */ }
}

export function rememberedLogo() {
  try {
    const v = JSON.parse(localStorage.getItem(LOGO_KEY));
    if (isLogo(v?.logo)) return { logo: v.logo, logoOpaque: !!v.logoOpaque, logoTint: !!v.logoTint };
  } catch { /* nothing saved */ }
  return { logo: undefined, logoOpaque: false, logoTint: false };
}

export function rememberedDesign() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return findDesign(v?.pattern) && Object.hasOwn(CARD_STYLES, v.style) ? { pattern: v.pattern, style: v.style } : null;
  } catch {
    return null;
  }
}
