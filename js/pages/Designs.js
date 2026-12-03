import { Fragment, html } from "../react.js";
import { DESIGN_COUNT } from "../designs/index.js";
import DesignGallery from "../components/DesignGallery.js";
import Nav from "../components/Nav.js";
import { useTitle } from "../components/ui.js";

export default function Designs() {
  useTitle("Card designs");
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap section">
      <h1>Card designs</h1>
      <p className="muted mt-sm">${DESIGN_COUNT} designs, front and back. Pick a collection, try any color, then make it yours.</p>
      <${DesignGallery} />
    </main>
  <//>`;
}
