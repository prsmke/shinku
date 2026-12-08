import { html } from "../react.js";
import { FONTS, PALETTES, TEMPLATES, linkName, safeUrl } from "../lib/themes.js";
import { useFitName } from "../lib/fit.js";
import StudioView from "./StudioView.js";
import LinkIcon from "./LinkIcon.js";

/** brand puts the Shinku S where the picture goes. Only the sample profile uses it. */
export default function ProfileView({ data, onSave, brand }) {
  if (TEMPLATES[data.template]?.studio) return html`<${StudioView} data=${data} onSave=${onSave} brand=${brand} />`;
  return html`<${ClassicView} data=${data} onSave=${onSave} brand=${brand} />`;
}

function ClassicView({ data, onSave, brand }) {
  const nameRef = useFitName([data.name, data.font, data.template, data.textSize]);
  const c = PALETTES[data.palette];
  const t = data.template;
  const business = data.category === "business";
  const initials = data.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const links = data.links.map((l) => ({ ...l, href: safeUrl(l.type, l.url) })).filter((l) => l.href);
  const box = { background: c.surface, border: `1px solid ${c.muted}33` };
  const muted = { color: c.muted };

  return html`<div className=${`pv pv-${t}`} style=${{ background: c.bg, color: c.text, fontFamily: FONTS[data.font].family, "--pv-scale": (data.textSize ?? 100) / 100 }}>
    ${t === "banner" && html`<div className="pv-cover" style=${{ background: `linear-gradient(135deg, ${c.accent}, ${c.surface})` }}></div>`}
    <div className="pv-body">
      <div className="pv-head">
        <div className="pv-photo" style=${{ background: c.accent, color: c.onAccent, boxShadow: `0 0 0 4px ${c.bg}, 0 12px 34px -12px ${c.accent}` }}>
          ${brand
            ? html`<span role="img" aria-label="Shinku" className="pv-mark" style=${{ background: c.onAccent }}></span>`
            : data.photo ? html`<img src=${data.photo} alt=${data.name} />` : initials}
        </div>
        <div className="pv-who">
          <h1 ref=${nameRef}>${data.name}</h1>
          <p style=${muted}>${data.headline}</p>
        </div>
      </div>
      ${data.bio && html`<p className="pv-bio" style=${muted}>${data.bio}</p>`}
      ${onSave && html`<button type="button" className="pv-save" style=${{ background: c.accent, color: c.onAccent }} onClick=${onSave}>Save contact</button>`}
      <div className="pv-links">
        ${links.map((l, i) => html`<a key=${i} href=${l.href} target="_blank" rel="noopener noreferrer nofollow" className="pv-link" style=${box}>
          <span className="pv-link-icon" style=${{ color: c.accent }}><${LinkIcon} link=${l} /></span>
          <span className="pv-link-text"><b>${l.label}</b><small style=${muted}>${linkName(l)}</small></span>
          ${t !== "banner" && html`<span aria-hidden="true" style=${{ color: c.accent }}>→</span>`}
        </a>`)}
      </div>
      ${data.skills.length > 0 && html`<section>
        <h2 style=${muted}>${business ? "Services" : "Skills"}</h2>
        <div className="pv-skills">${data.skills.map((s, i) => html`<span key=${i} style=${box}>${s}</span>`)}</div>
      </section>`}
      ${data.projects.length > 0 && html`<section>
        <h2 style=${muted}>${business ? "Products and offers" : "Projects"}</h2>
        <div className="pv-projects">
          ${data.projects.map((p, i) => {
            const href = safeUrl("Website", p.url);
            return html`<div key=${i} style=${box} className=${p.logo ? "has-logo" : ""}>
              ${p.logo && html`<img className="pv-project-logo" src=${p.logo} alt="" />`}
              <div className="min0">
              <h3>${p.title}</h3>
              <p style=${muted}>${p.description}</p>
              ${href && html`<a href=${href} target="_blank" rel="noopener noreferrer nofollow" style=${{ color: c.accent }}>${business ? "Learn more" : "View project"} →</a>`}
              </div>
            </div>`;
          })}
        </div>
      </section>`}
      <p className="pv-foot" style=${muted}>Made with Shinku</p>
    </div>
  </div>`;
}
