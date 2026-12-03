import { Fragment, html, useEffect } from "../react.js";
import { Link } from "../router.js";
import { ORDER_STATUSES, ZONES } from "../lib/shipping.js";
import { configured } from "../supabase.js";

export const Message = ({ state }) => html`<${Fragment}>
  ${state.error && html`<p role="alert" className="error">${state.error}</p>`}
  ${state.ok && html`<p role="status" className="ok">${state.ok}</p>`}
<//>`;

export const Loading = ({ error }) => error
  ? html`<main className="wrap narrow section"><p role="alert" className="panel error">${error}</p></main>`
  : html`<main className="wrap section"><p className="muted">Loading…</p></main>`;

export const SetupNotice = () => !configured && html`<div className="notice no-print">
  <b>Setup needed:</b> accounts and orders need Supabase. Add your project URL and key in <code>js/config.js</code>. The steps are in README.md.
</div>`;

export function NotFound({ message = "Page not found" }) {
  useTitle(message.replace(/\.$/, ""));
  return html`<main className="center-screen">
    <img src="assets/shinku-logo.png" alt="Shinku" width="160" />
    <h1>${message}</h1>
    <${Link} to="/" className="btn btn-primary">Back to home<//>
  </main>`;
}

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} · Shinku` : "Shinku — your portfolio, one tap away"; }, [title]);
}

export const ProvinceOptions = () => html`<${Fragment}>
  <option value="">Choose your province</option>
  ${Object.values(ZONES).map((z) => html`<optgroup key=${z.name} label=${z.name}>
    ${z.provinces.map((p) => html`<option key=${p} value=${p}>${p}</option>`)}
  </optgroup>`)}
<//>`;

export function OrderProgress({ status }) {
  if (status === "cancelled") return html`<p className="error mt">Cancelled</p>`;
  const at = ORDER_STATUSES.indexOf(status);
  return html`<ol className="progress">
    ${ORDER_STATUSES.map((s, i) => html`<li key=${s} className=${i <= at ? "done" : ""} aria-current=${i === at ? "step" : undefined}><span></span>${s}</li>`)}
  </ol>`;
}

export const Stat = ({ value, label }) => html`<div className="panel stat"><dd className="gradient-text">${value}</dd><dt>${label}</dt></div>`;

export const Choice = ({ pressed, onClick, children, ...rest }) =>
  html`<button type="button" className="chip" aria-pressed=${pressed} onClick=${onClick} ...${rest}>${children}</button>`;

export const Field = ({ label, children, className }) => html`<label className=${className}><span className="label">${label}</span>${children}</label>`;
