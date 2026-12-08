import { Fragment, html, useState } from "../react.js";
import { navigate } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { cleanPage, directUrl } from "../lib/page.js";
import { prepareArtwork } from "../lib/images.js";
import { COURIERS, METHODS, MODE_NOTES, eta, optionsFor } from "../lib/shipping.js";
import { ART_HEIGHT, ART_WIDTH, CARD_LAYOUTS, CARD_STYLES, FONTS, money } from "../lib/themes.js";
import { COLLECTIONS, findDesign, rememberLogo, rememberedDesign, rememberedLogo } from "../designs/index.js";
import CardFace from "../components/CardFace.js";
import LogoUpload from "../components/LogoUpload.js";
import Nav from "../components/Nav.js";
import { Choice, Field, Loading, Message, NotFound, ProvinceOptions, useTitle } from "../components/ui.js";

const FIELDS = [
  ["recipient", "Recipient name", "name", 80],
  ["phone", "Mobile number (09XXXXXXXXX)", "tel", 17],
  ["city", "City or municipality", "address-level2", 60],
  ["barangay", "Barangay", "address-level3", 60],
  ["street", "House number, street, building", "street-address", 120],
  ["postal", "Postal code", "postal-code", 4],
];

function Checkout({ pageId, design, shop }) {
  const [v, setV] = useState({ recipient: design.name, phone: "", province: "", city: "", barangay: "", street: "", postal: "", courier: "standard", method: "" });
  const [rightsFor, setRightsFor] = useState("");
  const action = useAction();
  const set = (k, value) => setV((x) => ({ ...x, [k]: value }));
  const options = optionsFor(shop.rates, v.province);
  const rate = options.find((o) => o.courier === v.courier) ?? options[0];
  // A logo is only sent when it actually appears on the card.
  const usesLogo = !design.artwork && !!design.logo && (!findDesign(design.pattern) || design.emblem === "logo");
  const { logo, logoTint, logoOpaque, ...card } = design;
  const sent = usesLogo ? { ...card, logo, logoTint: !!logoTint } : card;
  // The permission tick belongs to the uploaded pictures and resets when one is replaced.
  const uploads = (sent.artwork ?? "") + (sent.logo ?? "");
  const rights = !!uploads && rightsFor === uploads;

  const submit = (e) => {
    e.preventDefault();
    action.run(async () => {
      // The database works out the price itself; only the choices are sent.
      const id = await api.placeOrder(pageId, sent, { ...v, courier: rate?.courier ?? "", rights: rights ? "yes" : "" });
      navigate(`/orders/${id}`);
    });
  };

  return html`<form onSubmit=${submit} noValidate className="stack">
    <section className="panel stack">
      <h2 className="h3">Delivery address</h2>
      <${Field} label="Province"><select name="province" className="field" autoComplete="address-level1" value=${v.province} onChange=${(e) => set("province", e.target.value)}><${ProvinceOptions} /></select><//>
      ${FIELDS.map(([k, label, auto, max]) => html`<${Field} key=${k} label=${label}>
        <input name=${k} className="field" autoComplete=${auto} maxLength=${max} inputMode=${k === "phone" ? "tel" : k === "postal" ? "numeric" : undefined} value=${v[k]} onChange=${(e) => set(k, e.target.value)} />
      <//>`)}
    </section>

    <section className="panel stack">
      <h2 className="h3">Delivery option</h2>
      ${!v.province && html`<p className="muted small">Choose your province to see the shipping fee.</p>`}
      ${options.map((o) => html`<label key=${o.courier} className="chip option">
        <input type="radio" name="courier" checked=${rate?.courier === o.courier} onChange=${() => set("courier", o.courier)} />
        <span className="grow"><b>${COURIERS[o.courier]}</b><small className="muted">Arrives in about ${eta(o)} after shipping</small></span>
        <b>${money(o.fee)}</b>
      </label>`)}
    </section>

    <section className="panel stack">
      <h2 className="h3">Payment method</h2>
      ${shop.methods.map(({ method, mode }) => html`<label key=${method} className="chip option">
        <input type="radio" name="method" value=${method} checked=${v.method === method} onChange=${() => set("method", method)} />
        <span className="grow"><b>${METHODS[method]}</b><small className="muted">${MODE_NOTES[mode]}</small></span>
      </label>`)}
    </section>

    <section className="panel stack">
      <h2 className="h3">Order summary</h2>
      <dl className="summary">
        <dt>NFC card, printed and encoded</dt><dd>${money(shop.price)}</dd>
        <dt>Shipping${v.province && ` to ${v.province}`}</dt><dd>${rate ? money(rate.fee) : "—"}</dd>
        <dt className="total">Total</dt><dd className="total">${rate ? money(shop.price + rate.fee) : "—"}</dd>
      </dl>
      ${usesLogo && logoOpaque && html`<p role="alert" className="logo-bad"><b>Check your logo.</b> It still has a background and will print as a box.</p>`}
      ${uploads && html`<label className="check"><input type="checkbox" checked=${rights} onChange=${(e) => setRightsFor(e.target.checked ? uploads : "")} />I made this design or have permission to print it, including any pictures, fonts and logos in it.</label>`}
      <p className="muted xsmall">We use your delivery details to make and send your card. By ordering you agree to the <a className="strong-link" href="#/terms" target="_blank">Terms of Service</a>. See the <a className="strong-link" href="#/privacy" target="_blank">Privacy Policy</a>.</p>
      <${Message} state=${action} />
      <button className="btn btn-primary" disabled=${action.busy}>${action.busy ? "Placing order…" : "Place order"}</button>
    </section>
  </form>`;
}

/** Chooses between the original Shinku layout and the design collections. */
function DesignPicker({ d, set }) {
  const chosen = findDesign(d.pattern);
  const [groupId, setGroupId] = useState(chosen?.collection ?? "");
  const group = COLLECTIONS.find((g) => g.id === groupId);
  const original = () => { setGroupId(""); set({ pattern: "" }); };

  return html`<section className="panel stack">
    <h2 className="h3">Card design</h2>
    <div className="tabs" role="group" aria-label="Design collection">
      <${Choice} pressed=${!groupId} onClick=${original}>Shinku original<//>
      ${COLLECTIONS.map((g) => html`<${Choice} key=${g.id} pressed=${g.id === groupId} onClick=${() => setGroupId(g.id)}>${g.name}<//>`)}
    </div>
    ${group && html`<div className="grid g3 keep2 design-picker">
      ${group.designs.map((x) => html`<${Choice} key=${x.id} pressed=${d.pattern === x.id} onClick=${() => set({ pattern: x.id, style: x.style })}>
        <${CardFace} design=${{ ...d, artwork: undefined, pattern: x.id, style: d.pattern === x.id ? d.style : x.style }} />
        <span>${x.name}</span>
      <//>`)}
    </div>`}
    <p className="muted small">${chosen ? `Selected: ${chosen.name}. Change its color below.` : "Pick a collection to see its designs."}</p>
  </section>`;
}

function Designer({ pageId, initial, shop }) {
  const [d, setD] = useState(initial);
  const [flipped, setFlipped] = useState(false);
  const [upload, setUpload] = useState({});
  const set = (p) => setD((x) => ({ ...x, ...p }));
  const pattern = findDesign(d.pattern);
  const changeLogo = ({ logo, logoOpaque, logoTint }) => {
    set({ logo, logoOpaque, logoTint, emblem: logo ? "logo" : "mark" });
    rememberLogo({ logo, logoOpaque, logoTint });
  };
  const onFile = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const { url, note } = await prepareArtwork(file);
      set({ artwork: url, overlay: false });
      setFlipped(false);
      setUpload({ note });
    } catch (err) {
      setUpload({ error: err.message });
    }
    input.value = "";
  };
  const text = (key, max) => ({ className: "field", maxLength: max, value: d[key], onChange: (e) => set({ [key]: e.target.value }) });

  return html`<main className="wrap designer">
    <div className="designer-view">
      <h1>Design your card</h1>
      <div className=${`flipper${flipped ? " flipped" : ""}`}>
        <div className="aura aura-d"></div>
        <div className="flip-inner">
          <div className="face"><${CardFace} design=${d} /></div>
          <div className="face face-back"><${CardFace} design=${d} side="back" /></div>
        </div>
      </div>
      <button type="button" className="btn btn-ghost mt-lg" onClick=${() => setFlipped(!flipped)}>Flip card</button>
    </div>

    <div className="stack min0">
      <section className="panel stack">
        <h2 className="h3">Upload your own card design</h2>
        <p className="muted small">Made it in Canva or another app? Upload the front as PNG, JPG or WebP. Best size: ${ART_WIDTH} × ${ART_HEIGHT} px.</p>
        <div className="row">
          <label className="btn btn-ghost btn-sm">${d.artwork ? "Replace design" : "Upload design"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange=${onFile} /></label>
          ${d.artwork && html`<button type="button" className="linklike" onClick=${() => { set({ artwork: undefined, overlay: false }); setUpload({}); }}>Remove and use our styles</button>`}
        </div>
        ${upload.error && html`<p role="alert" className="error">${upload.error}</p>`}
        ${upload.note && html`<p role="status" className="warn small">${upload.note}</p>`}
        ${d.artwork && html`<label className="check"><input type="checkbox" checked=${!!d.overlay} onChange=${(e) => set({ overlay: e.target.checked })} />Add my name and title on top of the design</label>`}
      </section>
      <${DesignPicker} d=${d} set=${set} />
      <section className="panel stack">
        <h2 className="h3">Your logo</h2>
        ${d.artwork
          ? html`<p className="muted small">Your uploaded design covers the front, so put your logo inside that design.</p>`
          : html`<${LogoUpload} value=${d} onChange=${changeLogo} />`}
      </section>
      <section className="panel stack">
        <h2 className="h3">Text on the card</h2>
        <${Field} label="Name or business"><input ...${text("name", 32)} /><//>
        <${Field} label="Job title or tagline"><input ...${text("title", 40)} /><//>
        <${Field} label="Company (optional)"><input ...${text("company", 40)} /><//>
        ${pattern && html`<${Field} label="Website shown on the back (optional)"><input ...${text("website", 40)} placeholder="yourwebsite.com" /><//>`}
        ${pattern && !d.artwork && html`<${Fragment}>
          <h2 className="h3">Emblem above the name</h2>
          <div className="grid g3 keep">${[...(d.logo ? [["logo", "My logo"]] : []), ...(pattern.mark ? [["mark", "Design emblem"]] : []), ["initials", "My initials"], ["none", "None"]].map(([k, label]) => html`<${Choice} key=${k} pressed=${d.emblem === k || (!pattern.mark && k === "none" && d.emblem === "mark")} onClick=${() => set({ emblem: k })}>${label}<//>`)}</div>
        <//>`}
      </section>
      <section className="panel stack">
        ${d.artwork && html`<p className="muted small">Your design is on the front. The design and color here style the back.</p>`}
        <h2 className="h3">Card color</h2>
        <div className="grid g3 keep">${Object.entries(CARD_STYLES).map(([k, s]) => html`<${Choice} key=${k} pressed=${d.style === k} onClick=${() => set({ style: k })}><span className="swatch" style=${{ background: s.bg }}></span><span>${s.name}</span><//>`)}</div>
        <h2 className="h3">Layout</h2>
        <div className="grid g3 keep">${Object.entries(CARD_LAYOUTS).map(([k, name]) => html`<${Choice} key=${k} pressed=${d.layout === k} onClick=${() => set({ layout: k })}>${name}<//>`)}</div>
        <h2 className="h3">Font</h2>
        <div className="grid g3 keep2">${Object.entries(FONTS).map(([k, f]) => html`<${Choice} key=${k} pressed=${d.font === k} onClick=${() => set({ font: k })} style=${{ fontFamily: f.family }}>${f.name}<//>`)}</div>
      </section>
      <${Checkout} pageId=${pageId} design=${d} shop=${shop} />
    </div>
  </main>`;
}

export default function CardDesigner({ id }) {
  useTitle("Design your card");
  const { data, error, loading } = useData(async () => {
    const [page, shop] = await Promise.all([api.myPage(id), api.shop()]);
    return { page, shop };
  }, [id]);
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  if (!data.page) return html`<${NotFound} />`;
  const p = cleanPage(data.page.data);
  const social = p.social.platform === "Other" ? "social media" : p.social.platform;
  const site = p.social.platform === "Website" && directUrl(p) ? new URL(directUrl(p)).hostname.replace(/^www\./, "") : "";
  const title = p.category === "social" ? (p.social.platform === "Website" ? site || "Visit my website" : `Find me on ${social}`) : p.headline;
  // A design and logo picked in the gallery are already selected.
  const picked = rememberedDesign();
  const brand = rememberedLogo();
  const initial = {
    name: p.name.slice(0, 32), title: title.slice(0, 40), company: p.category === "business" ? p.name.slice(0, 40) : "",
    style: picked?.style ?? "shinku", pattern: picked?.pattern ?? "", emblem: brand.logo ? "logo" : "mark", website: "", layout: "classic", font: p.font,
    ...brand,
  };
  return html`<${Fragment}><${Nav} /><${Designer} pageId=${id} initial=${initial} shop=${data.shop} /><//>`;
}
