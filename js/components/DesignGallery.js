// The "Card designs" section: every design, front and back, in any card color.
import QRCode from "qrcode";
import { html, useState } from "../react.js";
import { Link, navigate } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { siteBase } from "../lib/links.js";
import { CARD_STYLES } from "../lib/themes.js";
import { COLLECTIONS, GALLERY_COLORS, rememberDesign, rememberLogo, rememberedLogo } from "../designs/index.js";
import { useSession } from "../session.js";
import CardFace from "./CardFace.js";
import LogoUpload from "./LogoUpload.js";
import { Choice, Field, Message } from "./ui.js";

/** With a limit, shows only the first few of each collection and a link to the rest. */
export default function DesignGallery({ limit }) {
  const [groupId, setGroupId] = useState(COLLECTIONS[0].id);
  const [color, setColor] = useState("");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [brand, setBrand] = useState(rememberedLogo);
  const changeLogo = (next) => { setBrand(next); rememberLogo(next); };
  const { user } = useSession();
  const action = useAction();
  const group = COLLECTIONS.find((g) => g.id === groupId);
  // A sample code that opens this website. Each ordered card gets its own.
  const { data: sampleQr } = useData(() => QRCode.toDataURL(siteBase(), { margin: 1, width: 240 }));

  const use = (pattern, style) => action.run(async () => {
    rememberDesign(pattern, style);
    if (!user) return navigate("/signup");
    const pages = await api.myPages();
    navigate(pages.length ? `/card/${pages[pages.length - 1].id}` : "/new");
  });

  return html`<div>
    <div className="gallery-tools">
      <div className="tabs" role="group" aria-label="Design collection">
        ${COLLECTIONS.map((g) => html`<${Choice} key=${g.id} pressed=${g.id === groupId} onClick=${() => setGroupId(g.id)}>${g.name} <span className="muted xsmall">${g.designs.length}</span><//>`)}
      </div>
      <div className="tabs" role="group" aria-label="Card color">
        <${Choice} pressed=${!color} onClick=${() => setColor("")}>Original colors<//>
        ${GALLERY_COLORS.map((k) => html`<${Choice} key=${k} pressed=${color === k} onClick=${() => setColor(k)}>
          <span className="color-dot" style=${{ background: CARD_STYLES[k].bg }}></span>${CARD_STYLES[k].name}<//>`)}
      </div>
      <div className="gallery-inputs">
        <${Field} label="Try your name or business"><input className="field" maxLength="32" placeholder=${brand.logo ? "Your Business" : "Shinku"} value=${name} onChange=${(e) => setName(e.target.value)} /><//>
        <${Field} label="Your tagline"><input className="field" maxLength="40" placeholder="Uses each design's sample line" value=${tagline} onChange=${(e) => setTagline(e.target.value)} /><//>
      </div>
      <div className="gallery-logo">
        ${!brand.logo && html`<p className="muted small">The samples show the Shinku logo. Upload yours to put it in its place.</p>`}
        <${LogoUpload} value=${brand} onChange=${changeLogo} />
      </div>
    </div>
    <${Message} state=${action} />

    <div className="gallery">
      ${group.designs.slice(0, limit).map((d) => {
        const style = color || d.style;
        const design = { pattern: d.id, style, name: name || (brand.logo ? "Your Business" : ""), title: tagline || d.tag, company: "", website: "yourwebsite.com", layout: "classic", font: "sora", emblem: brand.logo ? "logo" : "mark", logo: brand.logo, logoTint: brand.logoTint, sample: !brand.logo };
        return html`<article key=${d.id} className="panel design-tile">
          <div className="design-head">
            <div><h3>${d.name}</h3><p className="muted small">${d.note}</p></div>
            <button type="button" className="btn btn-ghost btn-sm" disabled=${action.busy} onClick=${() => use(d.id, style)}>Use this design</button>
          </div>
          <div className="design-pair">
            <${CardFace} design=${design} />
            <${CardFace} design=${design} side="back" qr=${sampleQr} />
          </div>
        </article>`;
      })}
    </div>
    ${limit && html`<p className="text-center mt-lg"><${Link} to="/designs" className="btn btn-primary">See all card designs<//></p>`}
  </div>`;
}
