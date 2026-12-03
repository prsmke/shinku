// Pictures are shrunk in the browser before they are saved.
import { ART_HEIGHT, ART_MAX_CHARS, ART_WIDTH } from "./themes.js";

export async function resizePhoto(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const cv = document.createElement("canvas");
  cv.width = cv.height = 400;
  cv.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 400, 400);
  return cv.toDataURL("image/jpeg", 0.82);
}

const LOGO_MAX_CHARS = 300_000; // supabase/schema.sql checks the same limit

export const isLogo = (v) => typeof v === "string" && v.startsWith("data:image/png;base64,") && v.length <= LOGO_MAX_CHARS;

const canvas = (width, height) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });

/**
 * Trims the empty space around a logo and keeps its transparency.
 * hasBackground is true when the picture is still solid right to its edges.
 */
export async function prepareLogo(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Upload your logo as a PNG, JPG or WebP picture.");
  if (file.size > 15_000_000) throw new Error("That file is over 15 MB. Export a smaller one.");
  const img = await createImageBitmap(file).catch(() => { throw new Error("That file is not a readable picture."); });
  const shrink = Math.min(1, 1000 / Math.max(img.width, img.height));
  const source = canvas(img.width * shrink, img.height * shrink);
  const g = source.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, source.width, source.height);

  const { width, height } = source;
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
  const note = Math.max(w, h) < 300 ? "This logo is small, so it may print blurry. Use a bigger file if you have one." : "";
  for (let scale = Math.min(1, 600 / Math.max(w, h)), tries = 0; tries < 8; tries++, scale *= 0.8) {
    const out = canvas(w * scale, h * scale);
    const o = out.getContext("2d");
    o.imageSmoothingQuality = "high";
    o.drawImage(source, left, top, w, h, 0, 0, out.width, out.height);
    const url = out.toDataURL("image/png");
    if (isLogo(url)) return { url, note, hasBackground: solidEdge / edge > 0.9 };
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
