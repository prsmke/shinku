import { Fragment, html, useState } from "../react.js";
import { Link, navigate } from "../router.js";
import { api } from "../api.js";
import { useAction } from "../lib/hooks.js";
import { useSession } from "../session.js";
import Nav from "../components/Nav.js";
import { Field, Message, SetupNotice, useTitle } from "../components/ui.js";

export default function Auth({ mode }) {
  const isNew = mode === "signup";
  useTitle(isNew ? "Create your account" : "Log in");
  const [v, setV] = useState({ name: "", email: "", password: "" });
  const bind = (k) => ({ name: k, value: v[k], onChange: (e) => setV({ ...v, [k]: e.target.value }) });
  const [agreed, setAgreed] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const action = useAction();
  const { refresh } = useSession();

  const submit = (e) => {
    e.preventDefault();
    action.run(async () => {
      const email = v.email.trim().toLowerCase();
      if (isNew && !v.name.trim()) throw new Error("Enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
      if (isNew) {
        if (v.password.length < 8) throw new Error("Use a password of at least 8 characters.");
        if (!agreed) throw new Error("Please agree to the Terms of Service and Privacy Policy.");
        await api.signUp(v.name.trim().slice(0, 60), email, v.password);
        await refresh();
        navigate("/new");
      } else {
        await api.signIn(email, v.password);
        const user = await refresh();
        navigate(user?.admin ? "/admin" : "/dashboard");
      }
    });
  };

  return html`<${Fragment}>
    <${Nav} />
    <${SetupNotice} />
    <main className="wrap tiny section relative">
      <div className="aura aura-c"></div>
      <${Link} to="/" className="auth-logo"><img src="assets/shinku-logo.png" alt="Shinku" width="176" /><//>
      <div className="panel panel-lg rise relative">
        <h1 className="h2">${isNew ? "Create your account" : "Welcome back"}</h1>
        <form onSubmit=${submit} noValidate className="stack mt-lg">
          ${isNew && html`<${Field} label="Full name"><input className="field" autoComplete="name" ...${bind("name")} /><//>`}
          <${Field} label="Email"><input className="field" type="email" autoComplete="email" ...${bind("email")} /><//>
          <${Field} label="Password"><div className="pw-wrap">
            <input className="field" type=${showPw ? "text" : "password"} autoComplete=${isNew ? "new-password" : "current-password"} ...${bind("password")} />
            <button type="button" className="pw-toggle" onClick=${() => setShowPw(!showPw)} aria-label=${showPw ? "Hide password" : "Show password"} aria-pressed=${showPw} title=${showPw ? "Hide password" : "Show password"}>
              ${showPw
                ? html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
                : html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`}
            </button>
          </div><//>
          ${isNew && html`<label className="check">
            <input type="checkbox" checked=${agreed} onChange=${(e) => setAgreed(e.target.checked)} />
            <span>I agree to the <a className="strong-link" href="#/terms" target="_blank">Terms of Service</a> and <a className="strong-link" href="#/privacy" target="_blank">Privacy Policy</a>, and I consent to my information being used to run my account and orders.</span>
          </label>`}
          <${Message} state=${action} />
          <button className="btn btn-primary" disabled=${action.busy}>${action.busy ? "Please wait…" : isNew ? "Create account" : "Log in"}</button>
        </form>
        <p className="muted small text-center mt-lg">${isNew ? "Already registered? " : "New here? "}<${Link} to=${isNew ? "/login" : "/signup"} className="strong-link">${isNew ? "Log in" : "Create an account"}<//></p>
      </div>
    </main>
  <//>`;
}
