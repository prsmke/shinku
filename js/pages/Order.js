import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { when } from "../lib/links.js";
import { COURIERS, METHODS, PAYMENT_LABELS, eta } from "../lib/shipping.js";
import { money } from "../lib/themes.js";
import CardFace from "../components/CardFace.js";
import Nav from "../components/Nav.js";
import { Field, Loading, Message, NotFound, OrderProgress, useTitle } from "../components/ui.js";

function Payment({ o, reload }) {
  const action = useAction();
  const [reference, setReference] = useState("");
  const open = o.mine && o.status !== "cancelled" && o.payment_status !== "paid";
  const act = (work) => action.run(async () => { const ok = await work(); reload(); return ok; });
  const send = (e) => { e.preventDefault(); act(async () => { await api.submitReference(o.id, reference); return "Sent. We will verify your payment."; }); };
  const payOnline = () => action.run(async () => {
    const r = await api.payOnline(o.id);
    if (r.url) location.href = r.url;
    else reload();
  });
  const check = () => act(async () => {
    if (!(await api.checkPayment(o.id)).paid) throw new Error("No completed payment found yet.");
    return "Payment confirmed.";
  });

  return html`<section className="panel stack top">
    <div className="row between"><h2 className="h3">Payment</h2><span className=${`badge ${o.payment_status === "paid" ? "paid" : "due"}`}>${PAYMENT_LABELS[o.payment_status]}</span></div>
    <p className="muted small">${METHODS[o.payment_method]}</p>
    ${o.payment_ref && html`<p className="muted xsmall break">Reference: ${o.payment_ref}</p>`}

    ${open && o.pay_mode === "cod" && html`<p className="small">Prepare ${money(o.amount)} in cash for the courier.</p>`}

    ${open && o.pay_mode === "paymongo" && html`<${Fragment}>
      <button className="btn btn-primary" disabled=${action.busy} onClick=${payOnline}>Pay with PayMongo</button>
      ${o.checkout_id && html`<button className="btn btn-ghost" disabled=${action.busy} onClick=${check}>I already paid, check now</button>`}
    <//>`}

    ${o.account && (o.account.number ? html`<${Fragment}>
      <div className="account small">
        <p className="muted">Send exactly ${money(o.amount)} by ${o.account.provider} to:</p>
        <b>${o.account.name}</b>
        <b className="select-all">${o.account.number}</b>
      </div>
      <form onSubmit=${send} noValidate className="stack">
        <${Field} label="Reference number from your receipt"><input className="field" maxLength="40" value=${reference} onChange=${(e) => setReference(e.target.value)} /><//>
        <button className="btn btn-primary" disabled=${action.busy}>${action.busy ? "Sending…" : "Send for verification"}</button>
      </form>
    <//>` : html`<p className="error">The shop account is not available right now. Please do not send money.</p>`)}

    ${o.payment_status === "review" && html`<p className="small">We are checking your transfer.</p>`}

    ${open && o.pay_mode === "demo" && html`<div className="demo-box">
      <p className="small">Payment simulation for ${METHODS[o.payment_method]}. No money moves, and you are not asked for any account or card number.</p>
      <button className="btn btn-primary" disabled=${action.busy} onClick=${() => act(() => api.simulatePayment(o.id))}>Simulate paying ${money(o.amount)}</button>
    </div>`}
    <${Message} state=${action} />
  </section>`;
}

export default function Order({ id, query }) {
  useTitle(`Order ${id}`);
  const { data: o, error, loading, reload } = useData(async () => {
    // The customer is coming back from the PayMongo page.
    if (query.get("paid") === "check") await api.checkPayment(id).catch(() => {});
    return api.order(id);
  }, [id]);
  const cancel = useAction();
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  if (!o) return html`<${NotFound} message="Order not found" />`;

  const cancelOrder = () => {
    if (window.confirm("Cancel this order?")) cancel.run(async () => { await api.cancelOrder(o.id); reload(); });
  };

  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap mid section stack">
      <${Link} to=${o.mine ? "/dashboard" : "/admin"} className="linklike start">← Back<//>
      <div>
        <h1>Order ${o.id}</h1>
        <p className="muted small">Placed ${when(o.created_at)}</p>
        <${OrderProgress} status=${o.status} />
        ${o.tracking && html`<p className="small mt">Tracking number: <b className="select-all">${o.tracking}</b></p>`}
      </div>

      <div className="grid g2">
        <${Payment} o=${o} reload=${reload} />
        <section className="panel stack top">
          <h2 className="h3">Summary</h2>
          <${CardFace} design=${o.design} />
          <dl className="summary">
            <dt>NFC card</dt><dd>${money(o.item_price)}</dd>
            <dt>Shipping</dt><dd>${money(o.shipping_fee)}</dd>
            <dt className="total">Total</dt><dd className="total">${money(o.amount)}</dd>
          </dl>
          <div className="divided small">
            <p>${o.recipient} · ${o.phone}</p>
            <p className="muted">${o.address}</p>
            <p className="muted">${COURIERS[o.courier]}, about ${eta(o)} after shipping</p>
          </div>
        </section>
      </div>

      <section className="panel">
        <h2 className="h3">History</h2>
        <ol className="history">${o.events.map((e) => html`<li key=${e.id}><span>${e.note}</span><small className="muted">${when(e.at)}</small></li>`)}</ol>
      </section>

      ${o.mine && o.status === "placed" && o.payment_status === "unpaid" && html`<div className="stack-sm">
        <button className="btn btn-ghost start" disabled=${cancel.busy} onClick=${cancelOrder}>Cancel order</button>
        <${Message} state=${cancel} />
      </div>`}
    </main>
  <//>`;
}
