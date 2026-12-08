import { Fragment, html, useEffect, useRef } from "../react.js";
import { STUDIO_FONT_URL, linkName, safeUrl } from "../lib/themes.js";
import { useFitName } from "../lib/fit.js";
import LinkIcon from "./LinkIcon.js";

/**
 * The portfolio collection: ten full-page designs with their own colors and fonts.
 * Everything shown comes from the editor's inputs, so a design never shows sample text.
 * Layout follows the width of the page itself (container queries), so the small
 * editor preview and the full public page match.
 */

// How each design treats the name and its section labels.
const LOOK = {
  noir: { name: "accent-last", kicker: "dot" },
  editorial: { name: "italic-last", kicker: "rule" },
  brutal: { name: "box-last", kicker: "tag" },
  pastel: { name: "plain", kicker: "pill" },
  swiss: { name: "period", kicker: "number" },
  retro: { name: "plain", kicker: "star" },
  terminal: { name: "cursor", kicker: "code" },
  luxe: { name: "italic-last", kicker: "rule" },
  sage: { name: "accent-last", kicker: "leaf" },
  duotone: { name: "plain", kicker: "number" },
};

let fontsAdded = false;
function useStudioFonts() {
  useEffect(() => {
    if (fontsAdded || document.querySelector(`link[href="${STUDIO_FONT_URL}"]`)) return;
    fontsAdded = true;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STUDIO_FONT_URL;
    document.head.append(link);
  }, []);
}

const Arrow = () => html`<svg className="st-arrow" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>`;

function Name({ name, mode }) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : "";
  const first = words.join(" ");
  if (mode === "period") return html`<${Fragment}>${first}${last && html`<br />${last}`}<span className="st-hi">.</span><//>`;
  if (mode === "cursor") return html`<${Fragment}>${first}${last && ` ${last}`}<span className="st-cursor" aria-hidden="true">▍</span><//>`;
  if (!last || mode === "plain") return name;
  const Tag = mode === "italic-last" ? "em" : "span";
  return html`<${Fragment}>${first}<br /><${Tag} className=${mode === "box-last" ? "st-box" : "st-hi"}>${last}<//><//>`;
}

function Kicker({ look, n, children }) {
  const lead = { number: `0${n}`, code: "//", dot: "●", star: "✺", leaf: "❦", tag: "", pill: "", rule: "" }[look.kicker];
  return html`<p className=${`st-kicker st-k-${look.kicker}`}>${lead && html`<span aria-hidden="true">${lead}</span>`}${children}</p>`;
}

export default function StudioView({ data, onSave, brand }) {
  useStudioFonts();
  const root = useRef(null);
  const t = data.template;
  const look = LOOK[t] ?? LOOK.noir;
  const nameRef = useFitName([data.name, t, data.textSize], { wrap: true });
  const business = data.category === "business";
  const name = data.name.trim() || "Your Name";
  const firstName = name.split(/\s+/)[0];
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const links = data.links.map((l) => ({ ...l, href: safeUrl(l.type, l.url) })).filter((l) => l.href);
  const main = links[0];
  const year = new Date().getFullYear();
  // Scrolls inside the page itself, so it works in the editor preview and never changes the address.
  const go = (id) => root.current?.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const parts = [
    data.projects.length > 0 && ["work", business ? "Offers" : "Work"],
    data.skills.length > 0 && ["skills", business ? "Services" : "Skills"],
    (links.length > 0 || onSave) && ["contact", "Contact"],
  ].filter(Boolean);
  let n = 0;

  return html`<div ref=${root} className=${`st st-${t}`} style=${{ "--pv-scale": (data.textSize ?? 100) / 100 }}>
    <div className="st-wrap">
      <header className="st-nav">
        <span className="st-logo">${t === "terminal" ? html`<span className="st-hi">~/</span>${firstName.toLowerCase()}` : html`${firstName.toLowerCase()}<span className="st-hi">.</span>`}</span>
        <nav className="st-menu" aria-label="Sections">${parts.map(([id, label]) => html`<button key=${id} type="button" onClick=${() => go(id)}>${label}</button>`)}</nav>
        ${parts.some(([id]) => id === "contact") && html`<button type="button" className="st-btn st-btn-sm" onClick=${() => go("contact")}>${business ? "Contact us" : "Let's talk"}</button>`}
      </header>

      <section className="st-hero">
        <div className="st-hero-text">
          ${data.headline && html`<p className="st-badge">${data.headline}</p>`}
          <h1 ref=${nameRef} className="st-name"><${Name} name=${name} mode=${look.name} /></h1>
          ${data.bio && html`<p className="st-bio">${data.bio}</p>`}
          <div className="st-actions">
            ${onSave && html`<button type="button" className="st-btn" onClick=${onSave}>Save contact <${Arrow} /></button>`}
            ${main && html`<a className=${onSave ? "st-btn st-btn-line" : "st-btn"} href=${main.href} target="_blank" rel="noopener noreferrer nofollow">${main.label} <${Arrow} /></a>`}
          </div>
        </div>
        <div className="st-photo">
          <div className="st-photo-in">
            ${brand ? html`<span role="img" aria-label="Shinku" className="pv-mark st-mark"></span>`
              : data.photo ? html`<img src=${data.photo} alt=${name} />`
              : html`<span className="st-initials" aria-hidden="true">${initials}</span>`}
          </div>
        </div>
      </section>
    </div>

    ${data.skills.length > 0 && html`<div className="st-band" aria-hidden="true"><div className="st-band-track">
      ${[0, 1].map((k) => html`<span key=${k}>${data.skills.map((s, i) => html`<${Fragment} key=${i}>${s}<i>✦</i><//>`)}</span>`)}
    </div></div>`}

    <div className="st-wrap">
      ${data.projects.length > 0 && html`<section className="st-sec" data-part="work">
        <${Kicker} look=${look} n=${++n}>${business ? "Products and offers" : "Selected work"}<//>
        <h2 className="st-h2">${business ? "What we offer" : "Things I've made"}</h2>
        <div className="st-projects">
          ${data.projects.map((p, i) => {
            const href = safeUrl("Website", p.url);
            const Card = href ? "a" : "div";
            return html`<${Card} key=${i} className="st-project" ...${href ? { href, target: "_blank", rel: "noopener noreferrer nofollow" } : {}}>
              <div className=${`st-cover st-cover-${i % 3}`} aria-hidden="true">${p.logo ? html`<img className="st-cover-logo" src=${p.logo} alt="" />` : html`<b>${(p.title.trim()[0] || "•").toUpperCase()}</b>`}<span>${String(i + 1).padStart(2, "0")}</span></div>
              <div className="st-project-text">
                <h3>${p.title || "Untitled"}</h3>
                ${p.description && html`<p>${p.description}</p>`}
                ${href && html`<span className="st-more">${business ? "Learn more" : "View project"} <${Arrow} /></span>`}
              </div>
            <//>`;
          })}
        </div>
      </section>`}

      ${data.skills.length > 0 && html`<section className="st-sec" data-part="skills">
        <${Kicker} look=${look} n=${++n}>${business ? "Services" : "Skills"}<//>
        <h2 className="st-h2">${business ? "How we can help" : "What I do"}</h2>
        <ul className="st-skills">${data.skills.map((s, i) => html`<li key=${i}><span className="st-num">${String(i + 1).padStart(2, "0")}</span>${s}</li>`)}</ul>
      </section>`}

      ${(links.length > 0 || onSave) && html`<section className="st-sec st-contact" data-part="contact">
        <${Kicker} look=${look} n=${++n}>Contact<//>
        <h2 className="st-h2 st-h2-big">${business ? "Let's work together." : "Let's create something together."}</h2>
        <div className="st-links">
          ${links.map((l, i) => html`<a key=${i} className="st-link" href=${l.href} target="_blank" rel="noopener noreferrer nofollow">
            <span className="st-link-main"><span className="st-link-icon"><${LinkIcon} link=${l} /></span><span className="min0"><small>${linkName(l)}</small><b>${l.label}</b></span></span><${Arrow} />
          </a>`)}
        </div>
        ${onSave && html`<button type="button" className="st-btn st-save" onClick=${onSave}>Save my contact <${Arrow} /></button>`}
      </section>`}

      <footer className="st-foot"><span>© ${year} ${name}</span><span>Made with Shinku</span></footer>
    </div>
  </div>`;
}
