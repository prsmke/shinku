import { html, useLayoutEffect, useRef } from "../react.js";
import { FONTS, PALETTES, safeUrl } from "../lib/themes.js";

/**
 * Shrinks the name until it fits on one line. A name too long for that wraps
 * onto more lines instead. Checks again whenever the page width or the text changes.
 */
function useFitName(deps) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.setProperty("--fit", "1");
      el.style.whiteSpace = "nowrap";
      const room = el.clientWidth, need = el.scrollWidth;
      if (need <= room || room === 0) return;
      const scale = (room / need) * 0.98;
      if (scale >= 0.6) return el.style.setProperty("--fit", String(scale));
      // Too long even when small: wrap onto more lines, sized so the longest word stays whole.
      el.style.whiteSpace = "normal";
      el.style.overflowWrap = "normal";
      const word = el.scrollWidth;
      el.style.overflowWrap = "";
      el.style.setProperty("--fit", String(Math.max(0.5, Math.min(0.85, (room / word) * 0.98))));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement);
    document.fonts?.ready.then(fit);
    return () => watch.disconnect();
  }, deps);
  return ref;
}

/** brand puts the Shinku S where the picture goes. Only the sample profile uses it. */
export default function ProfileView({ data, onSave, brand }) {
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
          <span><b>${l.label}</b><small style=${muted}>${l.type}</small></span>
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
            return html`<div key=${i} style=${box}>
              <h3>${p.title}</h3>
              <p style=${muted}>${p.description}</p>
              ${href && html`<a href=${href} target="_blank" rel="noopener noreferrer nofollow" style=${{ color: c.accent }}>${business ? "Learn more" : "View project"} →</a>`}
            </div>`;
          })}
        </div>
      </section>`}
      <p className="pv-foot" style=${muted}>Made with Shinku</p>
    </div>
  </div>`;
}
