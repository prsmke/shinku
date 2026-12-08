import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { CATEGORIES, PLATFORMS } from "../lib/categories.js";
import { TEXT_SIZE, checkPage, cleanPage, directUrl, slugify, viewData } from "../lib/page.js";
import { FONTS, LINK_TYPES, PALETTES, TEMPLATES, linkName } from "../lib/themes.js";
import { useSession } from "../session.js";
import { pageLink, shortLink } from "../lib/links.js";
import ProfileView from "../components/ProfileView.js";
import PhotoCrop from "../components/PhotoCrop.js";
import LogoPicker, { BackgroundTip } from "../components/LogoPicker.js";
import LinkIcon from "../components/LinkIcon.js";
import Nav from "../components/Nav.js";
import { Choice, Field, Loading, Message, NotFound, useTitle } from "../components/ui.js";

function EditorForm({ id, page }) {
  const { user } = useSession();
  const [d, setD] = useState(() => cleanPage(page.data));
  const [slug, setSlug] = useState(page.slug);
  const [live, setLive] = useState(page.slug);
  const [skills, setSkills] = useState(() => cleanPage(page.data).skills.join(", "));
  const [dirty, setDirty] = useState(false);
  const [crop, setCrop] = useState(""); // picture open in the zoom and crop tool
  const [original, setOriginal] = useState(""); // full-size upload, so re-cropping stays sharp
  const action = useAction();

  const set = (p) => { setD((x) => ({ ...x, ...p })); setDirty(true); action.clear(); };
  const view = { ...d, skills: skills.split(",").map((s) => s.trim()).filter(Boolean) };
  const save = () => action.run(async () => {
    const wanted = slugify(slug);
    if (wanted.length < 2) throw new Error("Your page address needs at least 2 letters or numbers.");
    const clean = checkPage(view, user.name);
    const saved = await api.savePage(id, wanted, clean);
    setD(clean); setSkills(clean.skills.join(", ")); setSlug(saved); setLive(saved); setDirty(false);
    return "Saved. Your page is live.";
  });

  const business = d.category === "business";
  const studio = !!TEMPLATES[d.template]?.studio;
  const isSocial = d.category === "social";
  const social = d.social;
  const direct = isSocial && social.platform !== "Other";
  const target = directUrl(view);
  const editLink = (i, p) => set({ links: d.links.map((l, n) => (n === i ? { ...l, ...p } : l)) });
  const editProject = (i, p) => set({ projects: d.projects.map((l, n) => (n === i ? { ...l, ...p } : l)) });
  const moveUp = (i) => { const a = [...d.links]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set({ links: a }); };
  const photo = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return action.fail("That file is not a readable image.");
    if (original) URL.revokeObjectURL(original);
    const url = URL.createObjectURL(f);
    setOriginal(url);
    setCrop(url);
  };
  const text = (key, max) => ({ className: "field", maxLength: max, value: d[key], onChange: (e) => set({ [key]: e.target.value }) });
  const address = page.locked
    ? html`<${Field} label="Page address"><span className="row nowrap"><span className="muted small">${shortLink("")}</span>
        <input className="field" value=${slug} readOnly aria-describedby="address-locked" /></span>
        <small id="address-locked" className="muted xsmall">This address is on your card's chip and QR code, so it cannot be changed. Make a new page for a new address.</small><//>`
    : html`<${Field} label="Page address"><span className="row nowrap"><span className="muted small">${shortLink("")}</span>
    <input className="field" maxLength="30" value=${slug} onChange=${(e) => { setSlug(e.target.value); setDirty(true); }} /></span>
    <small className="muted xsmall">This address goes on your card. Once you order a card it cannot be changed.</small><//>`;

  return html`<main className="wrap editor">
    <div className="stack min0">
      <h1>Design your page</h1>

      <section className="panel stack">
        <h2 className="h3">What is this card for?</h2>
        <div className="grid g3">
          ${Object.entries(CATEGORIES).map(([k, c]) => html`<${Choice} key=${k} pressed=${d.category === k} onClick=${() => set({ category: k })}><b>${c.name}</b><small className="muted">${c.note}</small><//>`)}
        </div>
      </section>

      ${isSocial && html`<section className="panel stack">
        <h2 className="h3">Which link should a tap open?</h2>
        <div className="grid g3 keep">
          ${Object.keys(PLATFORMS).map((k) => html`<${Choice} key=${k} pressed=${social.platform === k} onClick=${() => set({ social: { ...social, platform: k } })}>${k}<//>`)}
        </div>
        <${Field} label=${social.platform === "Website" ? "Website address" : PLATFORMS[social.platform].base ? "Profile link or username" : "Profile link"}>
          <input className="field" maxLength="300" placeholder=${social.platform === "Website" ? "yourname.com" : PLATFORMS[social.platform].base ? "@yourname or https://…" : "https://…"} value=${social.url} onChange=${(e) => set({ social: { ...social, url: e.target.value } })} />
        <//>
        <${Field} label="Your name"><input ...${text("name", 60)} /><//>
        ${address}
      </section>`}

      ${!direct && html`<section className="panel stack">
        <h2 className="h3">Template</h2>
        <div className="grid g3">${Object.entries(TEMPLATES).filter(([, t]) => !t.studio).map(([k, t]) => html`<${Choice} key=${k} pressed=${d.template === k} onClick=${() => set({ template: k })}><b>${t.name}</b><small className="muted">${t.note}</small><//>`)}</div>
        <h3 className="h3 mt-sm">Portfolio collection</h3>
        <p className="muted small">Full-page designs with their own colors and fonts. Your name, photo, skills, projects and links fill them in.</p>
        <div className="grid g3 keep2">${Object.entries(TEMPLATES).filter(([, t]) => t.studio).map(([k, t]) => html`<${Choice} key=${k} pressed=${d.template === k} onClick=${() => set({ template: k })}>
          <span className="studio-swatch" aria-hidden="true">${t.swatch.map((c, i) => html`<i key=${i} style=${{ background: c }}></i>`)}</span><b>${t.name}</b><small className="muted">${t.note}</small><//>`)}</div>
        ${studio ? html`<p className="muted small">This design uses its own colors and fonts. Pick a simple template above to choose your own.</p>` : html`<${Fragment}>
        <h2 className="h3">Color palette</h2>
        <div className="grid g3 keep2">${Object.entries(PALETTES).map(([k, p]) => html`<${Choice} key=${k} pressed=${d.palette === k} onClick=${() => set({ palette: k })}>
          <span className="dots">${[p.bg, p.surface, p.accent, p.text].map((c, i) => html`<i key=${i} style=${{ background: c }}></i>`)}</span><span>${p.name}</span><//>`)}</div>
        <h2 className="h3">Font</h2>
        <div className="grid g3 keep2">${Object.entries(FONTS).map(([k, f]) => html`<${Choice} key=${k} pressed=${d.font === k} onClick=${() => set({ font: k })} style=${{ fontFamily: f.family }}><span className="aa">Aa</span><span>${f.name}</span><//>`)}</div><//>`}
        <h2 className="h3">Text size</h2>
        <div className="text-size">
          <button type="button" className="crop-step small-a" aria-label="Smaller text" disabled=${d.textSize <= TEXT_SIZE.min} onClick=${() => set({ textSize: Math.max(TEXT_SIZE.min, d.textSize - 5) })}>A</button>
          <input type="range" aria-label="Text size" min=${TEXT_SIZE.min} max=${TEXT_SIZE.max} step="5" value=${d.textSize} onChange=${(e) => set({ textSize: Number(e.target.value) })} />
          <button type="button" className="crop-step" aria-label="Bigger text" disabled=${d.textSize >= TEXT_SIZE.max} onClick=${() => set({ textSize: Math.min(TEXT_SIZE.max, d.textSize + 5) })}>A</button>
          <output className="small">${d.textSize}%</output>
          ${d.textSize !== TEXT_SIZE.normal && html`<button type="button" className="linklike" onClick=${() => set({ textSize: TEXT_SIZE.normal })}>Reset</button>`}
        </div>
        <p className="muted small">${studio ? "Long names shrink by themselves to fit any phone or screen." : "Long names shrink by themselves to fit on one line on any phone or screen."}</p>
      </section>`}

      ${!isSocial && html`<${Fragment}>
        <section className="panel stack">
          <h2 className="h3">${business ? "About your business" : "About you"}</h2>
          <div className="row">
            <label className="btn btn-ghost btn-sm">${business ? "Upload logo" : "Upload photo"}<input type="file" accept="image/*" className="sr-only" onChange=${photo} /></label>
            ${d.photo && !crop && html`<button type="button" className="linklike" onClick=${() => setCrop(original || d.photo)}>Zoom and crop</button>`}
            ${d.photo && !crop && html`<button type="button" className="linklike" onClick=${() => set({ photo: "" })}>Remove picture</button>`}
          </div>
          ${crop && html`<${PhotoCrop}
            src=${crop}
            round=${d.template === "spotlight" || d.template === "banner"}
            onApply=${(url) => { set({ photo: url }); setCrop(""); }}
            onCancel=${() => setCrop("")}
            onError=${(m) => { setCrop(""); action.fail(m); }}
          />`}
          <${Field} label=${business ? "Business name" : "Name"}><input ...${text("name", 60)} /><//>
          <${Field} label=${business ? "What your business does" : "Headline"}><input ...${text("headline", 90)} /><//>
          <${Field} label=${business ? "About the business" : "Bio"}><textarea rows="3" ...${text("bio", 500)}></textarea><//>
          <${Field} label=${`${business ? "Services" : "Skills"}, separated by commas`}><input className="field" value=${skills} onChange=${(e) => { setSkills(e.target.value); setDirty(true); }} /><//>
          ${address}
        </section>

        <section className="panel stack">
          <h2 className="h3">Links and accounts</h2>
          <p className="muted small">Each link shows its app's logo on your page. You can use your own logo instead, for example for an "Other" link. For a clean result, remove its background first with the button or at${" "}<a className="strong-link" href="https://www.remove.bg/upload" target="_blank" rel="noopener noreferrer">remove.bg</a>.</p>
          ${d.links.map((l, i) => html`<div key=${i} className="item item-link">
            <select aria-label="Link type" className="field" value=${l.type} onChange=${(e) => editLink(i, { type: e.target.value })}>${LINK_TYPES.map((t) => html`<option key=${t} value=${t}>${t}</option>`)}</select>
            <input aria-label="Link label" className="field" placeholder="Label" value=${l.label} onChange=${(e) => editLink(i, { label: e.target.value })} />
            ${l.type === "Other" && html`<input aria-label="Which social media or site" className="field span" maxLength="30" required
              placeholder="Which social media or site? For example Pinterest" value=${l.site || ""} onChange=${(e) => editLink(i, { site: e.target.value })} />`}
            <input aria-label="Link address" className="field span" placeholder=${l.type === "Email" ? "you@example.com" : l.type === "Phone" ? "Phone number" : "https://…"} value=${l.url} onChange=${(e) => editLink(i, { url: e.target.value })} />
            <div className="span"><${LogoPicker} kind="link" value=${l.logo || ""} title=${l.label || linkName(l)} onChange=${(logo) => editLink(i, { logo })}
              fallback=${html`<${LinkIcon} link=${{ type: l.type }} />`} /></div>
            <div className="row span">
              ${i > 0 && html`<button type="button" className="linklike" onClick=${() => moveUp(i)}>Move up</button>`}
              <button type="button" className="linklike" onClick=${() => set({ links: d.links.filter((_, n) => n !== i) })}>Remove</button>
            </div>
          </div>`)}
          ${d.links.length < 12 && html`<button type="button" className="btn btn-ghost" onClick=${() => set({ links: [...d.links, { type: "Website", label: "", url: "", logo: "" }] })}>Add link</button>`}
        </section>

        <section className="panel stack">
          <h2 className="h3">${business ? "Products and offers" : "Projects"}</h2>
          ${d.projects.length > 0 && html`<${BackgroundTip} />`}
          ${d.projects.map((p, i) => html`<div key=${i} className="item">
            <${LogoPicker} value=${p.logo || ""} title=${p.title} onChange=${(logo) => editProject(i, { logo })} />
            <input aria-label="Project title" className="field" placeholder="Name" value=${p.title} onChange=${(e) => editProject(i, { title: e.target.value })} />
            <input aria-label="Project description" className="field" placeholder="Short description" value=${p.description} onChange=${(e) => editProject(i, { description: e.target.value })} />
            <input aria-label="Project link" className="field" placeholder="Link (optional)" value=${p.url} onChange=${(e) => editProject(i, { url: e.target.value })} />
            <button type="button" className="linklike start" onClick=${() => set({ projects: d.projects.filter((_, n) => n !== i) })}>Remove</button>
          </div>`)}
          ${d.projects.length < 8 && html`<button type="button" className="btn btn-ghost" onClick=${() => set({ projects: [...d.projects, { title: "", description: "", url: "", logo: "" }] })}>${business ? "Add product" : "Add project"}</button>`}
        </section>
      <//>`}
    </div>

    <aside className="preview">
      <div className="phone editor-phone">
        <div className="phone-screen scroll">
          ${direct ? html`<div className="direct">
            <p className="gradient-text big">${social.platform}</p>
            <p className="muted small">A tap opens your ${social.platform === "Website" ? "website" : "account"} directly.</p>
            <p className="xsmall break">${target || "Add your link to see it here."}</p>
            ${target && html`<a href=${target} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Test the link</a>`}
          </div>` : html`<${ProfileView} data=${viewData({ ...view, name: view.name || "Your Name" })} />`}
        </div>
      </div>
      <div className="save-bar">
        <${Message} state=${action} />
        <button className="btn btn-primary" onClick=${save} disabled=${action.busy}>${action.busy ? "Saving…" : "Save page"}</button>
        <div className="grid g2 keep">
          <a href=${pageLink(live)} target="_blank" className="btn btn-ghost btn-sm">View live</a>
          ${dirty ? html`<button className="btn btn-ghost btn-sm" onClick=${() => action.fail("Save your page first.")}>Design card →</button>`
            : html`<${Link} to=${`/card/${id}`} className="btn btn-ghost btn-sm">Design card →<//>`}
        </div>
      </div>
    </aside>
  </main>`;
}

export default function Editor({ id }) {
  useTitle("Design your page");
  const { data, error, loading } = useData(() => api.myPage(id), [id]);
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  if (!data) return html`<${NotFound} />`;
  return html`<${Fragment}><${Nav} /><${EditorForm} id=${id} page=${data} /><//>`;
}
