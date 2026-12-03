import { html } from "../react.js";
import { Link } from "../router.js";
import { LEGAL } from "../lib/legal.js";

export default function Footer() {
  return html`<footer className="footer no-print">
    <div className="wrap footer-grid">
      <div>
        <img src="assets/shinku-word.png" alt="Shinku" width="733" height="108" />
        <p className="muted small">Your portfolio and links, one tap away.</p>
      </div>
      <nav aria-label="Explore">
        <b>Explore</b>
        <${Link} to="/about">About us<//>
        <${Link} to="/designs">Card designs<//>
        <${Link} to="/u/sample">Sample page<//>
      </nav>
      <nav aria-label="Policies">
        <b>Policies</b>
        ${Object.entries(LEGAL).map(([k, d]) => html`<${Link} key=${k} to=${`/${k}`}>${d.title}<//>`)}
      </nav>
    </div>
    <p className="muted xsmall footer-note">© ${new Date().getFullYear()} Shinku</p>
  </footer>`;
}
