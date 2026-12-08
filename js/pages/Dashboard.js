import { Fragment, html } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { CATEGORIES } from "../lib/categories.js";
import { cleanPage } from "../lib/page.js";
import { shortLink, when } from "../lib/links.js";
import { METHODS, PAYMENT_LABELS } from "../lib/shipping.js";
import { money } from "../lib/themes.js";
import { useSession } from "../session.js";
import CardFace from "../components/CardFace.js";
import Nav from "../components/Nav.js";
import { Loading, Message, OrderProgress, Stat, useTitle } from "../components/ui.js";

export default function Dashboard() {
  useTitle("Dashboard");
  const { user } = useSession();
  const { data, error, loading, reload } = useData(async () => {
    const [pages, cards, orders] = await Promise.all([api.myPages(), api.myCards(), api.myOrders()]);
    return { pages, cards, orders };
  });
  const action = useAction();
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  const { pages, cards, orders } = data;
  const toggle = (id) => action.run(async () => { await api.toggleCard(id); reload(); });

  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap section stack-lg">
      <div className="row between end">
        <h1>Hi, ${user.name.split(" ")[0]}</h1>
        <dl className="row"><${Stat} value=${pages.length} label="Pages" /><${Stat} value=${cards.length} label="Cards" /><${Stat} value=${cards.reduce((n, c) => n + c.taps, 0)} label="Taps" /></dl>
      </div>

      <section className="stack">
        <div className="row between"><h2 className="h2">Your pages</h2><${Link} to="/new" className="btn btn-ghost btn-sm">New page<//></div>
        <div className="grid g3">
          ${pages.map((p) => {
            const d = cleanPage(p.data);
            return html`<div key=${p.id} className="panel">
              <p className="tag">${d.category === "social" ? d.social.platform : CATEGORIES[d.category].name}</p>
              <h3>${d.name}</h3>
              <p className="muted small break">${shortLink(p.slug)}</p>
              <div className="row mt">
                <${Link} to=${`/editor/${p.id}`} className="btn btn-primary btn-sm">Edit<//>
                <${Link} to=${`/u/${p.slug}`} className="btn btn-ghost btn-sm">View<//>
                <${Link} to=${`/card/${p.id}`} className="btn btn-ghost btn-sm">Order card<//>
              </div>
            </div>`;
          })}
          ${pages.length === 0 && html`<p className="muted small">No pages yet. Create one to order a card.</p>`}
        </div>
      </section>

      <section className="stack">
        <h2 className="h2">Your cards</h2>
        ${cards.length === 0 && html`<p className="muted small">No cards yet.</p>`}
        <${Message} state=${action} />
        <div className="grid g3">
          ${cards.map((c) => html`<div key=${c.id} className="panel">
            <div className=${c.active ? "" : "off"}><${CardFace} design=${c.design} /></div>
            <p className="muted small mt">${c.taps} taps · opens ${shortLink(c.slug)} · ${c.active ? "Active" : "Turned off"}</p>
            ${!c.active && html`<p className="muted xsmall">While every card for this page is off, ${shortLink(c.slug)} shows that the card is turned off.</p>`}
            <div className="row mt-sm">
              <button className="btn btn-ghost btn-sm" disabled=${action.busy} onClick=${() => toggle(c.id)}>${c.active ? "Turn off (lost card)" : "Turn back on"}</button>
              <${Link} to=${`/c/${c.code}`} className="linklike">Test a tap<//>
            </div>
          </div>`)}
        </div>
      </section>

      <section className="stack">
        <h2 className="h2">Orders</h2>
        ${orders.length === 0 && html`<p className="muted small">No orders yet.</p>`}
        ${orders.map((o) => html`<${Link} key=${o.id} to=${`/orders/${o.id}`} className="panel lift">
          <p className="small"><b>Order ${o.id}</b> <span className="muted">· ${o.design.name} · ${money(o.amount)} · ${when(o.created_at, false)}</span></p>
          <p className="muted xsmall mt-sm">${METHODS[o.payment_method]} · ${PAYMENT_LABELS[o.payment_status]}</p>
          <${OrderProgress} status=${o.status} />
          <p className="strong-link xsmall mt">View details →</p>
        <//>`)}
      </section>
    </main>
  <//>`;
}
