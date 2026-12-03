import { Fragment, html, useState } from "../react.js";
import { api } from "../api.js";
import { useAction, useData } from "../lib/hooks.js";
import { COURIERS, ZONES } from "../lib/shipping.js";
import Nav from "../components/Nav.js";
import { Field, Loading, Message, useTitle } from "../components/ui.js";

const SHOP_FIELDS = [
  ["price", "Card price in pesos"],
  ["gcash_name", "GCash account name"], ["gcash_number", "GCash number"],
  ["maya_name", "Maya account name"], ["maya_number", "Maya number"],
  ["bank_name", "Bank name"], ["bank_account_name", "Bank account name"],
  ["bank_account_number", "Bank account number"],
];

function ShopForm({ settings }) {
  const [v, setV] = useState(settings);
  const action = useAction();
  const set = (k, value) => { setV((x) => ({ ...x, [k]: value })); action.clear(); };
  const submit = (e) => { e.preventDefault(); action.run(async () => { await api.saveShop(v); return "Shop settings saved."; }); };
  return html`<form onSubmit=${submit} noValidate className="panel stack">
    <h2 className="h3">Card price and payments</h2>
    <p className="muted small">Fill in an account only if you want customers to send real money to it.</p>
    <div className="grid g2">
      ${SHOP_FIELDS.map(([k, label]) => html`<${Field} key=${k} label=${label} className=${k === "price" ? "span" : ""}>
        <input name=${k} className="field" maxLength="60" inputMode=${k === "price" ? "numeric" : undefined} value=${v[k] ?? ""} onChange=${(e) => set(k, e.target.value)} />
      <//>`)}
    </div>
    <label className="check"><input type="checkbox" checked=${v.demo_payments !== "off"} onChange=${(e) => set("demo_payments", e.target.checked ? "on" : "off")} />Demo payments: methods without a real account run as a labelled simulation. Turn off before selling for real.</label>
    <label className="check"><input type="checkbox" checked=${v.paymongo === "on"} onChange=${(e) => set("paymongo", e.target.checked ? "on" : "off")} />Use PayMongo for GCash, Maya and cards. Turn on only after deploying the PayMongo function (see README.md).</label>
    <${Message} state=${action} />
    <button className="btn btn-primary start" disabled=${action.busy}>Save shop settings</button>
  </form>`;
}

function RatesForm({ rates }) {
  const [v, setV] = useState(() => Object.fromEntries(rates.map((r) => [`${r.zone}_${r.courier}`, { ...r }])));
  const action = useAction();
  const set = (k, p) => { setV((x) => ({ ...x, [k]: { ...x[k], ...p } })); action.clear(); };
  const submit = (e) => {
    e.preventDefault();
    action.run(async () => {
      const rows = Object.values(v).map((r) => {
        const n = [r.fee, r.min_days, r.max_days].map((x) => (String(x).trim() === "" ? NaN : Number(x)));
        if (!n.every(Number.isInteger) || n[0] < 0 || n[0] > 5000 || n[1] < 1 || n[2] < n[1] || n[2] > 60) {
          throw new Error(`Check the ${COURIERS[r.courier].toLowerCase()} values for ${ZONES[r.zone].name}.`);
        }
        return { zone: r.zone, courier: r.courier, fee: n[0], min_days: n[1], max_days: n[2], enabled: !!r.enabled };
      });
      const closed = Object.keys(ZONES).find((z) => !rows.some((r) => r.zone === z && r.enabled));
      if (closed) throw new Error(`Keep at least one delivery option on for ${ZONES[closed].name}.`);
      await api.saveRates(rows);
      return "Shipping rates saved.";
    });
  };
  const cell = (k, key, label) => html`<${Field} label=${label}><input name=${`${key}_${k}`} className="field" inputMode="numeric" value=${v[k][key]} onChange=${(e) => set(k, { [key]: e.target.value })} /><//>`;
  return html`<form onSubmit=${submit} noValidate className="panel stack">
    <h2 className="h3">Shipping rates by location</h2>
    ${Object.entries(ZONES).map(([zone, z]) => html`<div key=${zone} className="divided stack-sm">
      <h3 className="small">${z.name}</h3>
      <p className="muted xsmall">${z.provinces.join(", ")}</p>
      ${Object.entries(COURIERS).map(([courier, name]) => {
        const k = `${zone}_${courier}`;
        if (!v[k]) return null;
        return html`<div key=${courier} className="rate-row">
          <label className="check"><input type="checkbox" checked=${!!v[k].enabled} onChange=${(e) => set(k, { enabled: e.target.checked })} />${name}</label>
          ${cell(k, "fee", "Fee ₱")}${cell(k, "min_days", "Fastest (days)")}${cell(k, "max_days", "Slowest (days)")}
        </div>`;
      })}
    </div>`)}
    <${Message} state=${action} />
    <button className="btn btn-primary start" disabled=${action.busy}>Save shipping rates</button>
  </form>`;
}

export default function Settings() {
  useTitle("Pricing and payments");
  const { data, error, loading } = useData(() => api.adminSettings());
  if (loading || error) return html`<${Fragment}><${Nav} /><${Loading} error=${error} /><//>`;
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap narrow section stack">
      <h1>Pricing and payments</h1>
      <${ShopForm} settings=${data.settings} />
      <${RatesForm} rates=${data.rates} />
    </main>
  <//>`;
}
