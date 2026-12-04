import { Fragment, html } from "../react.js";
import { Link, navigate } from "../router.js";
import { api } from "../api.js";
import { useSession } from "../session.js";
import { rememberLogo } from "../designs/index.js";

export default function Nav() {
  const { user } = useSession();
  const logout = async () => { await api.signOut(); rememberLogo({}); navigate("/"); };
  return html`<header className="topbar no-print">
    <nav className="wrap">
      <${Link} to="/" className="brand">
        <img src="assets/shinku-mark.png" alt="" width="448" height="343" className="brand-mark" />
        <img src="assets/shinku-word.png" alt="Shinku" width="733" height="108" className="brand-word" />
      <//>
      <div className=${`nav-links${user?.admin ? " is-admin" : ""}`}>
        <${Link} to="/designs">Designs<//>
        ${user ? html`<${Fragment}>
          ${user.admin && html`<${Link} to="/admin">Orders<//>`}
          ${user.admin && html`<${Link} to="/admin/users">Users<//>`}
          ${user.admin && html`<${Link} to="/admin/settings">Pricing<//>`}
          <${Link} to="/dashboard">Dashboard<//>
          <button className="btn btn-ghost btn-sm" onClick=${logout}>Log out</button>
        <//>` : html`<${Fragment}>
          <${Link} to="/about">About<//>
          <${Link} to="/login">Log in<//>
          <${Link} to="/signup" className="btn btn-primary btn-sm">Get my card<//>
        <//>`}
      </div>
    </nav>
  </header>`;
}
