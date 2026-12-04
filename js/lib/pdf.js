// Writes a small PDF with one picture filling each page. The pictures are stored without any quality loss.
const POINTS_PER_MM = 72 / 25.4;

// PDF has no transparency in a plain picture, so see-through pixels are laid on white.
function toRgb(rgba) {
  const rgb = new Uint8Array((rgba.length / 4) * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    const a = rgba[i + 3] / 255;
    for (let k = 0; k < 3; k++) rgb[j + k] = Math.round(rgba[i + k] * a + 255 * (1 - a));
  }
  return rgb;
}

const compress = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());

/** pages: [{ rgba, width, height, widthMm, heightMm }]. Each page gets exactly the size given in millimetres. */
export async function pdfFromPictures(pages) {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [];
  let length = 0;
  const add = (part) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };
  const object = (id, entries, stream) => {
    offsets[id] = length;
    add(`${id} 0 obj\n<< ${entries}${stream ? ` /Length ${stream.length}` : ""} >>\n`);
    if (stream) {
      add("stream\n");
      add(stream);
      add("\nendstream\n");
    }
    add("endobj\n");
  };
  // Objects 1 and 2 are the document and its page list. Each page then takes three: page, drawing and picture.
  const ids = pages.map((_, i) => 3 + i * 3);

  add("%PDF-1.6\n");
  add(new Uint8Array([37, 226, 227, 207, 211, 10])); // tells programs the file is binary
  // PrintScaling None asks PDF readers to print at real size.
  object(1, "/Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >>");
  object(2, `/Type /Pages /Count ${pages.length} /Kids [${ids.map((id) => `${id} 0 R`).join(" ")}]`);
  for (const [i, p] of pages.entries()) {
    const id = ids[i];
    const w = (p.widthMm * POINTS_PER_MM).toFixed(3);
    const h = (p.heightMm * POINTS_PER_MM).toFixed(3);
    object(id, `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Card ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R`);
    object(id + 1, "", encoder.encode(`q ${w} 0 0 ${h} 0 0 cm /Card Do Q`));
    object(id + 2, `/Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode`, await compress(toRgb(p.rgba)));
  }

  const table = length;
  add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let id = 1; id < offsets.length; id++) add(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}
