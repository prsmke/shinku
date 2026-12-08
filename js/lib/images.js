// Pictures are shrunk in the browser before they are saved.
import { ART_HEIGHT, ART_MAX_CHARS, ART_WIDTH } from "./themes.js";

const LOGO_MAX_CHARS = 300_000; // supabase/schema.sql checks the same limit

export const LINK_LOGO_MAX_CHARS = 15_000; // up to 12 per page
export const PROJECT_LOGO_MAX_CHARS = 30_000; // up to 8 per page, and a whole page must stay under 600 KB

export const isLogo = (v, max = LOGO_MAX_CHARS) => typeof v === "string" && v.startsWith("data:image/png;base64,") && v.length <= max;

const canvas = (width, height) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });

/**
 * Makes a logo's plain background see-through. It starts from the edges and clears every
 * connected pixel close to the most common edge color, so the logo itself is left alone.
 * Returns false when there was no solid background to clear.
 */
function clearBackground(g, width, height) {
  const image = g.getImageData(0, 0, width, height);
  const p = image.data;
  const edges = [];
  for (let x = 0; x < width; x++) edges.push(x, (height - 1) * width + x);
  for (let y = 1; y < height - 1; y++) edges.push(y * width, y * width + width - 1);

  // The background color is the most common opaque color along the edges.
  const buckets = new Map();
  for (const i of edges) {
    const o = i * 4;
    if (p[o + 3] < 200) continue;
    const key = ((p[o] >> 4) << 8) | ((p[o + 1] >> 4) << 4) | (p[o + 2] >> 4);
    const b = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    b.n++; b.r += p[o]; b.g += p[o + 1]; b.b += p[o + 2];
    buckets.set(key, b);
  }
  if (!buckets.size) return false;
  const top = [...buckets.values()].sort((a, b) => b.n - a.n)[0];
  if (top.n < edges.length * 0.3) return false; // edges are mostly logo or a busy photo
  const bg = [top.r / top.n, top.g / top.n, top.b / top.n];
  const diff = (i) => Math.max(Math.abs(p[i * 4] - bg[0]), Math.abs(p[i * 4 + 1] - bg[1]), Math.abs(p[i * 4 + 2] - bg[2]));
  const CLEAR = 48, SOFT = 110;

  const cleared = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0, tail = 0;
  for (const i of edges) if (!cleared[i] && diff(i) < CLEAR) { cleared[i] = 1; queue[tail++] = i; }
  while (head < tail) {
    const i = queue[head++];
    p[i * 4 + 3] = 0;
    const x = i % width;
    for (const n of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (n >= 0 && n < cleared.length && !cleared[n] && diff(n) < CLEAR) { cleared[n] = 1; queue[tail++] = n; }
    }
  }
  if (!tail) return false;
  // Soften the outline: pixels next to the cleared area fade by how close they are to the background.
  for (let i = 0; i < cleared.length; i++) {
    if (cleared[i]) continue;
    const x = i % width;
    const near = (x > 0 && cleared[i - 1]) || (x < width - 1 && cleared[i + 1]) || cleared[i - width] || cleared[i + width];
    const d = diff(i);
    if (near && d < SOFT) p[i * 4 + 3] = Math.min(p[i * 4 + 3], Math.round((255 * (d - CLEAR / 2)) / (SOFT - CLEAR / 2)));
  }
  g.putImageData(image, 0, 0);
  return true;
}

/**
 * Trims the empty space around a logo and keeps its transparency.
 * hasBackground is true when the picture is still solid right to its edges.
 * removeBackground first clears a plain background; removed says whether it found one.
 */
export async function prepareLogo(file, { removeBackground = false, maxSide = 600, maxChars = LOGO_MAX_CHARS } = {}) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Upload your logo as a PNG, JPG or WebP picture.");
  if (file.size > 15_000_000) throw new Error("That file is over 15 MB. Export a smaller one.");
  const img = await createImageBitmap(file).catch(() => { throw new Error("That file is not a readable picture."); });
  const shrink = Math.min(1, 1000 / Math.max(img.width, img.height));
  const source = canvas(img.width * shrink, img.height * shrink);
  const g = source.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, source.width, source.height);

  const { width, height } = source;
  const removed = removeBackground && clearBackground(g, width, height);
  const pixels = g.getImageData(0, 0, width, height).data;
  let left = width, top = height, right = -1, bottom = -1, solidEdge = 0, edge = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = pixels[(y * width + x) * 4 + 3];
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        edge++;
        if (alpha > 40) solidEdge++;
      }
      if (alpha > 12) {
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = Math.max(bottom, y);
      }
    }
  }
  if (right < 0) throw new Error("That picture is completely transparent.");

  const w = right - left + 1, h = bottom - top + 1;
  const note = Math.max(w, h) < Math.min(300, maxSide) ? "This logo is small, so it may print blurry. Use a bigger file if you have one." : "";
  for (let scale = Math.min(1, maxSide / Math.max(w, h)), tries = 0; tries < 8; tries++, scale *= 0.8) {
    const out = canvas(w * scale, h * scale);
    const o = out.getContext("2d");
    o.imageSmoothingQuality = "high";
    o.drawImage(source, left, top, w, h, 0, 0, out.width, out.height);
    const url = out.toDataURL("image/png");
    if (isLogo(url, maxChars)) return { url, note, removed, hasBackground: solidEdge / edge > 0.9 };
  }
  throw new Error("That picture is too detailed to use as a logo. Try a simpler file.");
}

/** Crops a customer's own card design to card shape. */
export async function prepareArtwork(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Upload a PNG, JPG or WebP picture.");
  if (file.size > 15_000_000) throw new Error("That file is over 15 MB. Export a smaller one.");
  const img = await createImageBitmap(file).catch(() => { throw new Error("That file is not a readable picture."); });
  const cv = document.createElement("canvas");
  cv.width = ART_WIDTH;
  cv.height = ART_HEIGHT;
  const g = cv.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, ART_WIDTH, ART_HEIGHT);
  const scale = Math.max(ART_WIDTH / img.width, ART_HEIGHT / img.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(img, (ART_WIDTH - img.width * scale) / 2, (ART_HEIGHT - img.height * scale) / 2, img.width * scale, img.height * scale);
  const notes = [];
  if (scale > 1.01) notes.push("This picture is small, so it may print blurry.");
  if (Math.abs(img.width / img.height - ART_WIDTH / ART_HEIGHT) > 0.03) notes.push("Its shape differs from the card, so the edges were cropped. Check the preview.");
  for (const quality of [0.92, 0.82, 0.7, 0.55]) {
    const url = cv.toDataURL("image/jpeg", quality);
    if (url.length <= ART_MAX_CHARS) return { url, note: notes.join(" ") };
  }
  throw new Error("That picture is too detailed to upload. Try a simpler export.");
}
