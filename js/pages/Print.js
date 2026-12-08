import { Fragment, html, useRef, useState } from "../react.js";
import QRCode from "qrcode";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { cardLink } from "../lib/links.js";
import { isLogo } from "../lib/images.js";
import { cardPdf, cardPng, saveFile } from "../lib/exportCard.js";
import CardFace from "../components/CardFace.js";
import Nav from "../components/Nav.js";
import { Loading, Message, NotFound, useTitle } from "../components/ui.js";

// PNG 1 is the front and PNG 2 is the back.
const SIDES = [["front", "PNG 1 · Front"], ["back", "PNG 2 · Back"]];

/** Files are named after the customer's page address, for example mike-tancontian_FRONT.png. */
const fileBase = (o) => (o.slug || "").replace(/[^a-z0-9-]/gi, "") || `order-${o.id}`;

export default function Print({ id }) {
  useTitle(`Order ${id} card files`);
  const { data, error, loading } = useData(async () => {
    const o = await api.order(id);
    return { o, qr: o && (await QRCode.toDataURL(cardLink(o.code), { margin: 2, width: 600 })) };
  }, [id]);
  const sheet = useRef(null);
  const action = useAction();
  const [making, setMaking] = useState("");
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  const { o, qr } = data;
  if (!o) return html`<${NotFound} message="Order not found" />`;

  const cardOn = (side) => sheet.current.querySelector(`[data-side="${side}"] .card`);
  const run = (kind, job) => { setMaking(kind); action.run(job); };

  const download = (sides) => run("png", async () => {
    const files = [];
    // Both pictures are made before either is saved, so a failure never leaves only half a card.
    for (const side of sides) {
      const blob = await cardPng(cardOn(side));
      files.push([blob, `${fileBase(o)}_${side.toUpperCase()}.png`]);
    }
    for (const [blob, name] of files) {
      saveFile(blob, name);
      await new Promise((r) => setTimeout(r, 400));
    }
    return files.length > 1 ? "Saved 2 PNG files. If only one arrived, allow multiple downloads or use the single buttons." : "Saved the PNG file.";
  });

  const savePdf = () => run("pdf", async () => {
    saveFile(await cardPdf(SIDES.map(([side]) => cardOn(side))), `${fileBase(o)}_CARD.pdf`);
    return "Saved the PDF. Page 1 is the front and page 2 is the back.";
  });

  return html`<${Fragment}>
    <${Nav} />
    <main ref=${sheet} className="wrap print-sheet">
      <h1 className="h2">Order ${o.id} card files</h1>
      <p className="small">Standard card size, 85.6 × 54 mm</p>
      ${SIDES.map(([side, label]) => html`<figure key=${side} className="print-side">
        <figcaption className="muted small no-print">${label}</figcaption>
        <div className="print-card" data-side=${side}><${CardFace} design=${o.design} side=${side} qr=${qr} /></div>
        <button type="button" className="linklike no-print" disabled=${action.busy} onClick=${() => download([side])}>Download ${fileBase(o)}_${side.toUpperCase()}.png</button>
      </figure>`)}
      <div className="print-actions no-print">
        <button type="button" className="btn btn-primary" disabled=${action.busy} onClick=${() => download(["front", "back"])}>${action.busy && making === "png" ? "Making PNG files…" : "Download card (2 PNG files)"}</button>
        <button type="button" className="btn btn-ghost" disabled=${action.busy} onClick=${savePdf}>${action.busy && making === "pdf" ? "Making the PDF…" : "Save as PDF"}</button>
      </div>
      <div className="no-print"><${Message} state=${action} /></div>
      <p className="xsmall break">NFC link: ${cardLink(o.code)}</p>
      ${o.design.artwork && html`<a href=${o.design.artwork} download=${`order-${o.id}-uploaded-design.jpg`} className="strong-link no-print">Download the uploaded front design</a>`}
      ${isLogo(o.design.logo) && html`<a href=${o.design.logo} download=${`order-${o.id}-logo.png`} className="strong-link no-print">Download the uploaded logo</a>`}
    </main>
  <//>`;
}
