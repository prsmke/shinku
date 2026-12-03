import { Fragment, html } from "../react.js";
import { Link } from "../router.js";
import { CONTACT_EMAIL } from "../config.js";
import { LEGAL, UPDATED } from "../lib/legal.js";
import Nav from "../components/Nav.js";
import { useTitle } from "../components/ui.js";

const contact = () => CONTACT_EMAIL
  ? html`<a className="strong-link" href=${`mailto:${CONTACT_EMAIL}`}>${CONTACT_EMAIL}</a>`
  : html`<mark>[add your contact email in js/config.js]</mark>`;

const withContact = (text) => text.split("{contact}").flatMap((part, i) => (i ? [html`<${Fragment} key=${i}>${contact()}<//>`, part] : [part]));

export default function Legal({ page }) {
  const doc = LEGAL[page];
  useTitle(doc.title);
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap narrow section legal">
      <nav className="tabs" aria-label="Policies">
        ${Object.entries(LEGAL).map(([k, d]) => html`<${Link} key=${k} to=${`/${k}`} className="chip" aria-current=${k === page ? "page" : undefined}>${d.title}<//>`)}
      </nav>
      <h1 className="mt-lg">${doc.title}</h1>
      <p className="muted small mt-sm">Last updated ${UPDATED}</p>
      <p className="legal-intro">${doc.intro}</p>
      ${doc.sections.map(([heading, blocks], n) => html`<section key=${heading}>
        <h2>${n + 1}. ${heading}</h2>
        ${blocks.map((b, i) => Array.isArray(b)
          ? html`<ul key=${i}>${b.map((item) => html`<li key=${item}>${withContact(item)}</li>`)}</ul>`
          : html`<p key=${i}>${withContact(b)}</p>`)}
      </section>`)}
    </main>
  <//>`;
}
