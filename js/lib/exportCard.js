// Saves a card shown on screen as a print-ready PNG or PDF: a full rectangle with no shadow,
// at twice 1011 × 638 px, which is 600 dpi on a standard 85.6 × 54 mm card.
import { pdfFromPictures } from "./pdf.js";

const LONG = 2022;
const SHORT = 1276;

// The copy can measure text a hair wider than the screen does and push its last letter onto a new line.
// Text that sits on one line is told to stay there. Returns a function that undoes this.
function holdSingleLines(card) {
  const range = document.createRange();
  const held = [...card.querySelectorAll("*")].filter((el) => {
    if (!(el instanceof HTMLElement) || el.childElementCount || !el.textContent.trim()) return false;
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size === 1;
  });
  held.forEach((el) => { el.style.whiteSpace = "nowrap"; });
  return () => held.forEach((el) => { el.style.whiteSpace = ""; });
}

async function cardCanvas(card) {
  // Loaded only when someone downloads, so the rest of the site does not wait for it.
  const { domToCanvas } = await import("modern-screenshot");
  const [width, height] = card.classList.contains("is-tall") ? [SHORT, LONG] : [LONG, SHORT];
  await document.fonts.ready;
  const release = holdSingleLines(card);
  let shot;
  try {
    shot = await domToCanvas(card, { scale: width / card.offsetWidth, style: { borderRadius: "0", boxShadow: "none", margin: "0" } });
  } finally {
    release();
  }
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d").drawImage(shot, 0, 0, width, height);
  return canvas;
}

export async function cardPng(card) {
  const canvas = await cardCanvas(card);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The picture could not be made."))), "image/png"));
}

/** One page for each card side, each page exactly the size of the card. */
export async function cardPdf(cards) {
  const pages = [];
  for (const card of cards) {
    const canvas = await cardCanvas(card);
    const { width, height } = canvas;
    const tall = card.classList.contains("is-tall");
    const rgba = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    pages.push({ rgba, width, height, widthMm: tall ? 54 : 85.6, heightMm: tall ? 85.6 : 54 });
  }
  return pdfFromPictures(pages);
}

export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
