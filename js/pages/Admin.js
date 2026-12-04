import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { cardLink } from "../lib/links.js";
import { METHODS, ORDER_STATUSES, PAYMENT_LABELS } from "../lib/shipping.js";
import { money } from "../lib/themes.js";
import CardFace from "../components/CardFace.js";
import Nav from "../components/Nav.js";
import { Field, Loading, Message, Stat, useTitle } from "../components/ui.js";

function OrderRow({ o, reload }) {
  const [v, setV] = useState({ status: o.status, tracking: o.tracking });
  const save = useAction();
  const review = useAction();
  const submit = (e) => { e.preventDefault(); save.run(async () => { await api.updateOrder(o.id, v.status, v.tracking); reload(); return "Saved."; }); };
  const decide = (accept) => review.run(async () => { await api.reviewPayment(o.id, accept); reload(); });

  return html`<article className="panel order-row">
    <${CardFace} design=${o.design} />
    <div className="small min0">
      <h2 className="h3"><${Link} to=${`/orders/${o.id}`} className="underline">Order ${o.id}<//> · ${money(o.amount)}</h2>
      <p className="mt-sm">${o.recipient} · ${o.phone}</p>
      <p className="muted">${o.address}</p>
      <p className="muted">${o.email}</p>
      <p className="mt-sm">${METHODS[o.payment_method]} · <span className=${o.payment_status === "paid" ? "ok" : "warn"}>${PAYMENT_LABELS[o.payment_status]}</span></p>
      ${o.pay_mode === "demo" && html`<p className="warn xsmall">Demo payment method. No real money.</p>`}
      ${o.payment_ref && html`<p className="muted xsmall break">Reference: ${o.payment_ref}</p>`}
      ${o.payment_status === "review" && html`<div className="row mt-sm">
        <p className="muted xsmall full">Check your account for ${money(o.amount)} with this reference first.</p>
        <button className="btn btn-primary btn-sm" disabled=${review.busy} onClick=${() => decide(true)}>Money received</button>
        <button className="btn btn-ghost btn-sm" disabled=${review.busy} onClick=${() => decide(false)}>Not found</button>
      </div>`}
      ${o.pay_mode === "cod" && o.status === "delivered" && o.payment_status !== "paid" && html`<button className="btn btn-primary btn-sm mt-sm" disabled=${review.busy} onClick=${() => decide(true)}>Cash collected</button>`}
      <${Message} state=${review} />
      ${o.design.artwork && html`<p className="brand-text mt-sm">Customer uploaded their own design. Check it before printing.</p>`}
      ${o.design.logo && html`<p className="brand-text mt-sm">Customer uploaded a logo. Check its background and sharpness before printing.</p>`}
      <p className="muted xsmall mt">Write this to the NFC chip:</p>
      <code className="chip-link">${cardLink(o.code)}</code>
      <${Link} to=${`/admin/print/${o.id}`} className="strong-link">Download card (PNG or PDF)<//>
    </div>
    ${o.status === "cancelled" ? html`<p className="error">Cancelled</p>` : html`<form onSubmit=${submit} className="stack-sm top">
      <${Field} label="Order status"><select className="field capitalize" value=${v.status} onChange=${(e) => setV({ ...v, status: e.target.value })}>${ORDER_STATUSES.map((s) => html`<option key=${s} value=${s}>${s}</option>`)}</select><//>
      <${Field} label="Tracking number"><input className="field" maxLength="60" value=${v.tracking} onChange=${(e) => setV({ ...v, tracking: e.target.value })} /><//>
      <${Message} state=${save} />
      <button className="btn btn-primary btn-sm" disabled=${save.busy}>Update order</button>
    </form>`}
  </article>`;
}

export default function Admin() {
  useTitle("Orders");
  const { data: orders, error, loading, reload } = useData(() => api.adminOrders());
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  const live = orders.filter((o) => o.status !== "cancelled");
  const sum = (list) => list.reduce((n, o) => n + o.amount, 0);
  const paid = orders.filter((o) => o.payment_status === "paid");
  const stats = [
    ["Money received", money(sum(paid.filter((o) => o.pay_mode !== "demo")))],
    ["Demo payments", money(sum(paid.filter((o) => o.pay_mode === "demo")))],
    ["Awaiting payment", money(sum(live.filter((o) => o.payment_status !== "paid")))],
    ["To verify", live.filter((o) => o.payment_status === "review").length],
    ...ORDER_STATUSES.map((s) => [s, orders.filter((o) => o.status === s).length]),
  ];
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap section stack">
      <div className="row between"><h1>Orders</h1><button className="btn btn-ghost btn-sm" onClick=${reload}>Refresh</button></div>
      <dl className="stats">${stats.map(([k, v]) => html`<${Stat} key=${k} value=${v} label=${k} />`)}</dl>
      ${orders.length === 0 && html`<p className="muted small">No orders yet.</p>`}
      ${orders.map((o) => html`<${OrderRow} key=${`${o.id}-${o.status}-${o.tracking}-${o.payment_status}`} o=${o} reload=${reload} />`)}
    </main>
  <//>`;
}
