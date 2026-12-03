import { Fragment, html } from "../react.js";
import { navigate } from "../router.js";
import { api } from "../api.js";
import { useAction } from "../lib/hooks.js";
import { CATEGORIES } from "../lib/categories.js";
import { newPage } from "../lib/page.js";
import { useSession } from "../session.js";
import Nav from "../components/Nav.js";
import { Message, useTitle } from "../components/ui.js";

export default function New() {
  useTitle("New page");
  const { user } = useSession();
  const action = useAction();
  const create = (category) => action.run(async () => navigate(`/editor/${await api.createPage(newPage(user.name, category))}`));
  return html`<${Fragment}>
    <${Nav} />
    <main className="wrap mid section">
      <h1>What is your card for?</h1>
      <p className="muted mt-sm">Pick one to start. You can change it later, even after the card is printed.</p>
      <div className="grid g3 mt-lg">
        ${Object.entries(CATEGORIES).map(([k, c]) => html`<button key=${k} className="panel panel-lg lift choose rise" disabled=${action.busy} onClick=${() => create(k)}>
          <span className="gradient-text big">${c.name}</span>
          <span className="muted small">${c.note}</span>
          <b className="small">Choose →</b>
        </button>`)}
      </div>
      <div className="mt"><${Message} state=${action} /></div>
    </main>
  <//>`;
}
