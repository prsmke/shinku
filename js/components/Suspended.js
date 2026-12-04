import { Fragment, html } from "../react.js";
import { CONTACT_EMAIL } from "../config.js";
import Nav from "./Nav.js";
import { useTitle } from "./ui.js";

/** Shown instead of the account screens when the shop has suspended an account. */
export default function Suspended() {
  useTitle("Account suspended");
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap narrow section">
      <div className="panel panel-lg stack">
        <h1 className="h2">Account suspended</h1>
        <p className="muted">This account cannot be used right now, and its pages and cards are offline.</p>
        <p className="muted">${CONTACT_EMAIL ? html`Questions: <a className="strong-link" href=${`mailto:${CONTACT_EMAIL}`}>${CONTACT_EMAIL}</a>` : "Contact the shop if you think this is a mistake."}</p>
      </div>
    </main>
  <//>`;
}
