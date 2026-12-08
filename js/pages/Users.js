import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { shortLink, when } from "../lib/links.js";
import { PAYMENT_LABELS } from "../lib/shipping.js";
import { money } from "../lib/themes.js";
import Nav from "../components/Nav.js";
import { Choice, Field, Loading, Message, Stat, useTitle } from "../components/ui.js";

const FILTERS = [
  ["all", "Everyone", () => true],
  ["customers", "Customers", (u) => !u.admin],
  ["admins", "Admins", (u) => u.admin],
  ["suspended", "Suspended", (u) => u.blocked],
];

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// What each access change does, said before it happens.
const CHANGES = {
  promote: ["Make admin", "Yes, make admin", "They will see every order and customer, change prices and manage users, including other admins.", (u) => api.setUserAdmin(u.id, true)],
  demote: ["Remove admin", "Yes, remove admin", "They keep their account but lose Orders, Users and Pricing.", (u) => api.setUserAdmin(u.id, false)],
  suspend: ["Suspend", "Yes, suspend", "They cannot change or order anything, and their public pages and cards stop opening. Nothing is deleted.", (u) => api.setUserBlocked(u.id, true)],
  restore: ["Lift suspension", "Yes, restore", "Their account, pages and cards work again.", (u) => api.setUserBlocked(u.id, false)],
};

function Access({ u, onChange, onDeleted }) {
  const [ask, setAsk] = useState("");
  const [typed, setTyped] = useState("");
  const action = useAction();
  const open = (key) => { setAsk(key); setTyped(""); action.clear(); };

  if (u.me) return html`<p className="muted small">This is your own account. You cannot remove your own admin role, suspend or delete it.</p>`;

  const keys = u.admin ? ["demote"] : u.blocked ? ["restore"] : ["promote", "suspend"];
  const apply = () => action.run(async () => {
    await CHANGES[ask][3](u);
    setAsk("");
    onChange();
    return "Saved.";
  });
  const remove = (e) => {
    e.preventDefault();
    action.run(async () => {
      await api.deleteUser(u.id, typed);
      onDeleted(u);
    });
  };

  return html`<div className="stack-sm">
    <div className="row">
      ${keys.map((k) => html`<button key=${k} type="button" className="btn btn-ghost btn-sm" disabled=${action.busy} onClick=${() => open(k)}>${CHANGES[k][0]}</button>`)}
      ${!u.admin && html`<button type="button" className="linklike" disabled=${action.busy} onClick=${() => open("delete")}>Delete account…</button>`}
    </div>
    ${ask && ask !== "delete" && keys.includes(ask) && html`<div className="confirm-box stack-sm">
      <p className="small"><b>${CHANGES[ask][0]}: ${u.name}?</b> ${CHANGES[ask][2]}</p>
      <div className="row">
        <button type="button" className="btn btn-primary btn-sm" disabled=${action.busy} onClick=${apply}>${CHANGES[ask][1]}</button>
        <button type="button" className="linklike" onClick=${() => open("")}>Cancel</button>
      </div>
    </div>`}
    ${ask === "delete" && !u.admin && (u.busy_orders > 0
      ? html`<p className="confirm-box small">This account has ${count(u.busy_orders, "order")} paid for or being made. Finish ${u.busy_orders === 1 ? "it" : "them"} first, or suspend the account instead.</p>`
      : html`<form onSubmit=${remove} noValidate className="confirm-box stack-sm">
        <p className="small"><b>This cannot be undone.</b> The login, ${count(u.pages, "page")}, ${count(u.cards, "card")} and ${count(u.orders, "order record")} of ${u.name} are erased, and their cards stop working. Keep a copy of any sales records you need.</p>
        <${Field} label=${`Type ${u.email} to confirm`}><input className="field" type="email" autoComplete="off" value=${typed} onChange=${(e) => setTyped(e.target.value)} /><//>
        <div className="row">
          <button className="btn btn-primary btn-sm" disabled=${action.busy || typed.trim().toLowerCase() !== u.email.toLowerCase()}>Delete forever</button>
          <button type="button" className="linklike" onClick=${() => open("")}>Cancel</button>
        </div>
      </form>`)}
    <${Message} state=${action} />
  </div>`;
}

function Detail({ u, reload, onDeleted }) {
  const { data, error, loading, reload: again } = useData(() => api.adminUser(u.id), [u.id]);
  const [name, setName] = useState(u.name);
  const save = useAction();
  const changed = () => { again(); reload(); };
  const rename = (e) => {
    e.preventDefault();
    save.run(async () => {
      await api.renameUser(u.id, name);
      changed();
      return "Saved.";
    });
  };

  if (loading) return html`<p className="user-detail muted small">Loading…</p>`;
  if (error || !data) return html`<p role="alert" className="user-detail error">${error ?? "User not found."}</p>`;
  const lists = [
    ["Pages", data.page_list, (p) => html`<${Link} to=${`/u/${p.slug}`} className="strong-link">${p.name || p.slug}<//> <span className="muted">· ${shortLink(p.slug)}${data.blocked ? " · offline" : ""}</span>`],
    ["Cards", data.card_list, (c) => html`${c.name} <span className="muted">· ${count(c.taps, "tap")} · ${data.blocked ? "offline" : c.active ? "active" : "turned off"}</span>`],
    ["Orders", data.order_list, (o) => html`<${Link} to=${`/orders/${o.id}`} className="strong-link">Order ${o.id}<//> <span className="muted">· ${money(o.amount)} · ${o.status} · ${PAYMENT_LABELS[o.payment_status]} · ${when(o.created_at, false)}</span>`],
  ];

  return html`<div className="user-detail stack">
    <form onSubmit=${rename} noValidate className="row end">
      <${Field} label="Name" className="grow"><input className="field" maxLength="60" value=${name} onChange=${(e) => setName(e.target.value)} /><//>
      <button className="btn btn-primary btn-sm" disabled=${save.busy || !name.trim() || name.trim() === data.name}>Save name</button>
    </form>
    <${Message} state=${save} />
    <div className="grid g3">
      ${lists.map(([title, items, show]) => html`<section key=${title} className="min0">
        <h3>${title} (${items.length})</h3>
        ${items.length === 0 ? html`<p className="muted small">None.</p>` : html`<ul>${items.map((x) => html`<li key=${x.id}>${show(x)}</li>`)}</ul>`}
      </section>`)}
    </div>
    <section className="stack-sm">
      <h3>Access</h3>
      <${Access} u=${data} onChange=${changed} onDeleted=${onDeleted} />
    </section>
  </div>`;
}

export default function Users() {
  useTitle("Users");
  const { data: users, error, loading, reload } = useData(() => api.adminUsers());
  const [find, setFind] = useState("");
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState("");
  const [notice, setNotice] = useState("");

  if (loading || error) {
    const outdated = error?.includes("admin_users");
    return html`<${Fragment}><${Nav} /><${Loading} error=${outdated ? "User management is not in your database yet. Run supabase/schema.sql again in the Supabase SQL Editor, then reload this page." : error} /><//>`;
  }

  const words = find.trim().toLowerCase();
  const test = FILTERS.find(([key]) => key === filter)[2];
  const shown = users.filter((u) => test(u) && `${u.name} ${u.email}`.toLowerCase().includes(words));
  const deleted = (u) => { setOpenId(""); setNotice(`Deleted the account ${u.email}.`); reload(); };

  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap section stack">
      <div className="row between"><h1>Users</h1><button className="btn btn-ghost btn-sm" onClick=${reload}>Refresh</button></div>
      <dl className="stats">
        <${Stat} value=${users.length} label="Accounts" />
        <${Stat} value=${users.filter((u) => u.orders > 0).length} label="Have ordered" />
        <${Stat} value=${users.filter((u) => u.admin).length} label="Admins" />
        <${Stat} value=${users.filter((u) => u.blocked).length} label="Suspended" />
      </dl>
      <${Field} label="Search by name or email"><input className="field" type="search" value=${find} onChange=${(e) => setFind(e.target.value)} /><//>
      <div className="tabs" role="group" aria-label="Show">
        ${FILTERS.map(([key, label]) => html`<${Choice} key=${key} pressed=${filter === key} onClick=${() => setFilter(key)}>${label}<//>`)}
      </div>
      ${notice && html`<p role="status" className="ok">${notice}</p>`}
      ${shown.length === 0 && html`<p className="muted small">No accounts match.</p>`}
      ${shown.map((u) => html`<article key=${u.id} className="panel">
        <button type="button" className="user-head" aria-expanded=${openId === u.id} onClick=${() => { setOpenId(openId === u.id ? "" : u.id); setNotice(""); }}>
          <span className="user-avatar" aria-hidden="true">${initials(u.name)}</span>
          <span className="user-who">
            <span><b>${u.name}</b>${u.me && html`<span className="badge">You</span>`}${u.admin && html`<span className="badge role">Admin</span>`}${u.blocked && html`<span className="badge stopped">Suspended</span>`}</span>
            <span className="muted small">${u.email}</span>
            <span className="muted xsmall">Joined ${when(u.created_at, false)} · ${count(u.pages, "page")} · ${count(u.cards, "card")} · ${count(u.orders, "order")} · ${money(u.paid)} paid</span>
          </span>
          <span className="strong-link small">${openId === u.id ? "Close" : "Manage"}</span>
        </button>
        ${openId === u.id && html`<${Detail} u=${u} reload=${reload} onDeleted=${deleted} />`}
      </article>`)}
    </main>
  <//>`;
}
