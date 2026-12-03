// Sized with container units so the same markup scales from thumbnail to print.
import { createElement } from "react";
import { html } from "../react.js";
import { CARD_STYLES, FONTS } from "../lib/themes.js";
import { findDesign } from "../designs/index.js";
import { isLogo } from "../lib/images.js";
import { Mark, NfcSymbol } from "../designs/marks.js";

const initialsOf = (name) => name.trim().split(/\s+/).map((w) => [...w][0]).slice(0, 2).join("").toUpperCase();

const Qr = ({ qr }) => qr ? html`<img src=${qr} alt="QR code for this profile" className="card-qr" />` : html`<div className="card-qr">QR code</div>`;

const SHINKU_MARK = "assets/shinku-mark.png";
const SHINKU_WORD = "assets/shinku-word.png";
const SHINKU_RED = "#a80a0f";

/** A logo fitted inside a box. With tint, its shape is filled with the given color. */
function CardLogo({ src, tint, color, width, height, align, corner, word, label = "Logo" }) {
  const mask = `url("${src}")`;
  const position = `${align} center`;
  return html`<span className=${`card-logo${corner ? " is-corner" : ""}${word ? " is-word" : ""}`} style=${{ width: `${width}cqw`, height: `${height}cqw` }}>
    ${tint
      ? html`<span role="img" aria-label=${label} style=${{ background: color, maskImage: mask, WebkitMaskImage: mask, maskPosition: position, WebkitMaskPosition: position }}></span>`
      : html`<img src=${src} alt=${label} style=${{ objectPosition: position }} />`}
  </span>`;
}

/** A card drawn from the design catalog, in whichever color the customer picked. */
function Patterned({ design, pattern, side, qr }) {
  const s = CARD_STYLES[design.style] ?? CARD_STYLES[pattern.style];
  const font = (FONTS[design.font] ?? FONTS.sora).family;
  const name = design.name || "Your Name";
  const vertical = pattern.vertical && !design.artwork;
  const [width, height] = vertical ? [638, 1011] : [1011, 638];
  const k = vertical ? 1.5 : 1;
  const logo = design.emblem === "logo" && isLogo(design.logo) ? design.logo : "";
  // Sample cards carry the Shinku logo until a customer's own logo replaces it.
  const sample = !!design.sample && !logo;
  const emblem = sample ? "shinku" : design.emblem === "logo" && !logo ? "mark" : design.emblem ?? "mark";
  const colors = { t: s.text, a: s.accent, b: s.base, initials: initialsOf(name), logo: !!logo || sample };
  const shapes = [(side === "back" ? pattern.back : pattern.front)(colors, width, height)].flat(Infinity);
  const ink = pattern.accentText ? s.accent : s.text;
  const centered = design.layout === "centered";
  const left = !centered && pattern.align === "left";
  const bottom = !centered && pattern.valign === "end";
  const [top, zoneRight, down, start] = vertical ? [0, 0, 0, 0] : pattern.zone ?? [0, 0, 0, 0];
  // Designs with text along the bottom have no room above the name, so the logo goes in the corner.
  const corner = (!!logo || sample) && pattern.valign === "end" && !vertical;
  const right = corner ? Math.max(zoneRight, 40) : zoneRight;
  const size = (design.layout === "bold" ? 7.4 : name.length > 20 ? 4.8 : 5.7) * k;
  const logoImage = logo && html`<${CardLogo} src=${logo} tint=${design.logoTint} color=${ink} corner=${corner}
    width=${(corner ? 30 : 44) * k} height=${(corner ? 15 : 16) * k} align=${corner ? "right" : left ? "left" : "center"} />`;
  // Sunset's pale accent fades into its orange, so the logo stays white there.
  const brandColor = pattern.accentText && design.style !== "sunset" ? s.accent : s.logo;
  const brandMark = sample && html`<${CardLogo} src=${SHINKU_MARK} label="Shinku logo" tint=${!!brandColor} color=${brandColor} corner=${corner}
    width=${(corner ? 24 : 32) * k} height=${(corner ? 18 : 17) * k} align=${corner ? "right" : left ? "left" : "center"} />`;
  const emblemImage = logoImage || brandMark;
  // A sample with no name typed spells "Shinku" in the logo's own lettering.
  const wordWidth = (corner ? 38 : 40) * k;
  const brandWord = sample && !design.name && html`<${CardLogo} src=${SHINKU_WORD} label="Shinku" word=${true} tint=${!!brandColor} color=${brandColor}
    width=${wordWidth} height=${(wordWidth * 108) / 733} align=${left ? "left" : "center"} />`;
  const monogram = emblem === "mark" && pattern.mark === "monogram";
  const sub = [design.title, design.company !== design.name ? design.company : ""].filter(Boolean).join(" · ");

  const card = html`<div className="card-box"><div className=${`card${vertical ? " is-tall" : ""}`} style=${{ background: s.bg, color: s.text, fontFamily: font }}>
    ${createElement("svg", { className: "card-pattern", viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: "xMidYMid slice", "aria-hidden": true }, ...shapes)}
    ${side === "back" ? html`<div className="card-pback" style=${{ color: ink }}>
      <${NfcSymbol} />
      <b>TAP TO CONNECT</b>
      <${Qr} qr=${qr} />
      ${design.website && html`<span>${design.website}</span>`}
    </div>` : html`<div className=${`card-text${left ? " is-left" : ""}${bottom ? " is-bottom" : ""}`} style=${{ top: `${top}%`, right: `${right}%`, bottom: `${down}%`, left: `${start}%`, color: ink }}>
      ${!corner && emblemImage}
      ${(monogram || emblem === "initials") && html`<span className="card-initials" style=${{ fontSize: `${(monogram ? 19 : 11) * k}cqw` }}>${initialsOf(name)}</span>`}
      ${emblem === "mark" && pattern.mark && !monogram && html`<${Mark} name=${pattern.mark} size=${`${12 * k}cqw`} />`}
      ${brandWord || html`<div className="card-title" style=${{ fontSize: `${size}cqw` }}>${name}</div>`}
      ${sub && html`<div className="card-sub" style=${{ fontSize: `${3.3 * k}cqw`, color: s.text }}>${sub}</div>`}
    </div>`}
    ${side !== "back" && corner && emblemImage}
  </div></div>`;
  return vertical ? html`<div className="card-upright">${card}</div>` : card;
}

export default function CardFace({ design, side = "front", qr }) {
  const s = CARD_STYLES[design.style] ?? CARD_STYLES.shinku;
  const font = (FONTS[design.font] ?? FONTS.sora).family;
  const name = design.name || "Your Name";
  const nameStyle = { fontSize: design.layout === "bold" ? "11cqw" : "7.4cqw", lineHeight: 1.05 };
  const centered = design.layout === "centered" ? " is-centered" : "";

  if (side === "front" && design.artwork?.startsWith("data:image/jpeg;base64,")) {
    return html`<div className="card-box"><div className="card" style=${{ fontFamily: font }}>
      <img src=${design.artwork} alt="Uploaded card design" className="card-art" />
      ${design.overlay && html`<div className=${`card-overlay${centered}`}>
        <div className="card-name" style=${nameStyle}>${name}</div>
        <div style=${{ fontSize: "3.8cqw", marginTop: "1.5cqw" }}>${[design.title, design.company].filter(Boolean).join(" · ")}</div>
      </div>`}
    </div></div>`;
  }

  const pattern = findDesign(design.pattern);
  if (pattern) return html`<${Patterned} design=${design} pattern=${pattern} side=${side} qr=${qr} />`;
  const logo = isLogo(design.logo) ? design.logo : "";
  const sample = !!design.sample && !logo;

  return html`<div className="card-box"><div className="card card-pad" style=${{ background: s.bg, color: s.text, fontFamily: font }}>
    <div className="card-ring" style=${{ width: "70cqw", height: "70cqw", right: "-25cqw", top: "-35cqw", border: `0.3cqw solid ${s.accent}55` }}></div>
    <div className="card-ring" style=${{ width: "50cqw", height: "50cqw", right: "-15cqw", top: "-25cqw", border: `0.3cqw solid ${s.accent}33` }}></div>
    ${side === "back" ? html`<div className="card-back">
      <${Qr} qr=${qr} />
      <span style=${{ fontSize: "3.6cqw", color: s.accent }}>Tap the card or scan the code</span>
    </div>` : html`<div className=${`card-front${centered}`}>
      <div className="card-top" style=${{ fontSize: "3.6cqw" }}>
        ${logo
          ? html`<${CardLogo} src=${logo} tint=${design.logoTint} color=${s.text} width=${34} height=${12} align="left" />`
          : sample
            ? html`<${CardLogo} src=${SHINKU_MARK} label="Shinku logo" tint=${!!s.logo} color=${s.logo} width=${20} height=${15} align="left" />`
            : html`<span style=${{ color: s.accent, fontWeight: 600 }}>${design.company}</span>`}
        <span aria-label="NFC" style=${{ fontSize: "5cqw", color: s.accent }}>)))</span>
      </div>
      <div>
        <div className="card-name" style=${nameStyle}>${name}</div>
        <div style=${{ fontSize: "3.8cqw", marginTop: "1.5cqw", opacity: 0.85 }}>${logo ? [design.title, design.company !== design.name ? design.company : ""].filter(Boolean).join(" · ") : design.title}</div>
      </div>
      <span role="img" aria-label="Shinku" className="card-brand" style=${sample ? { background: s.logo || SHINKU_RED, opacity: 1 } : undefined}></span>
    </div>`}
  </div></div>`;
}
