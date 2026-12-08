import { createRoot } from "react-dom/client";
import { Fragment, html, useCallback, useEffect, useState } from "./react.js";
import { navigate, useRoute } from "./router.js";
import { Session } from "./session.js";
import { configured, supabase } from "./supabase.js";
import { api } from "./api.js";
import Home from "./pages/Home.js";
import Designs from "./pages/Designs.js";
import Auth from "./pages/Auth.js";
import New from "./pages/New.js";
import Editor from "./pages/Editor.js";
import CardDesigner from "./pages/CardDesigner.js";
import Dashboard from "./pages/Dashboard.js";
import Order from "./pages/Order.js";
import Admin from "./pages/Admin.js";
import Settings from "./pages/Settings.js";
import Users from "./pages/Users.js";
import Print from "./pages/Print.js";
import Public, { Tap } from "./pages/Public.js";
import About from "./pages/About.js";
import Legal from "./pages/Legal.js";
import Footer from "./components/Footer.js";
import Nav from "./components/Nav.js";
import { Loading, NotFound, SetupNotice } from "./components/ui.js";
import Suspended from "./components/Suspended.js";

const decode = (v) => { try { return decodeURIComponent(v); } catch { return ""; } };

// [pattern, who may open it, what to show]. The database enforces the same rules.
const ROUTES = [
  [/^$/, "all", () => html`<${Home} />`],
  [/^designs$/, "all", () => html`<${Designs} />`],
  [/^about$/, "all", () => html`<${About} />`],
  [/^(privacy|terms|cookies|data-privacy)$/, "all", ([page]) => html`<${Legal} key=${page} page=${page} />`],
  [/^login$/, "all", () => html`<${Auth} key="login" mode="login" />`],
  [/^signup$/, "all", () => html`<${Auth} key="signup" mode="signup" />`],
  [/^u\/([^/]+)$/, "all", ([slug], query) => html`<${Public} key=${slug} slug=${decode(slug)} query=${query} />`],
  [/^c\/([^/]+)$/, "all", ([code]) => html`<${Tap} key=${code} code=${decode(code)} />`],
  [/^new$/, "user", () => html`<${New} />`],
  [/^dashboard$/, "user", () => html`<${Dashboard} />`],
  [/^editor\/(\d{1,15})$/, "user", ([id]) => html`<${Editor} key=${id} id=${Number(id)} />`],
  [/^card\/(\d{1,15})$/, "user", ([id]) => html`<${CardDesigner} key=${id} id=${Number(id)} />`],
  [/^orders\/(\d{1,15})$/, "user", ([id], query) => html`<${Order} key=${id} id=${Number(id)} query=${query} />`],
  [/^admin$/, "admin", () => html`<${Admin} />`],
  [/^admin\/settings$/, "admin", () => html`<${Settings} />`],
  [/^admin\/users$/, "admin", () => html`<${Users} />`],
  [/^admin\/print\/(\d{1,15})$/, "admin", ([id]) => html`<${Print} key=${id} id=${Number(id)} />`],
];

function Guard({ need, user, children }) {
  useEffect(() => { if (need !== "all" && configured && user === null) navigate("/login", true); }, [need, user]);
  if (need === "all") return children;
  if (!configured) return html`<${Fragment}><${Nav} /><${SetupNotice} /><//>`;
  if (!user) return html`<${Loading} />`;
  if (user.blocked) return html`<${Suspended} />`;
  if (need === "admin" && !user.admin) return html`<${NotFound} />`;
  return children;
}

function App() {
  const route = useRoute();
  const [user, setUser] = useState(configured ? undefined : null);

  const refresh = useCallback(async () => {
    if (!configured) return null;
    let me = null;
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) me = await api.me();
    } catch (e) {
      console.error(e);
    }
    setUser(me);
    return me;
  }, []);

  useEffect(() => {
    if (!configured) return undefined;
    refresh();
    // Supabase asks that no other calls are made inside this callback, hence the timeout.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") setTimeout(refresh, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  let view = html`<${NotFound} />`;
  for (const [pattern, need, show] of ROUTES) {
    const match = route.path.match(pattern);
    if (match) {
      view = html`<${Guard} key=${route.path} need=${need} user=${user}>${show(match.slice(1), route.query)}<//>`;
      break;
    }
  }
  // Customers' public pages and the card files screen stay clean.
  const footer = !/^(u\/|c\/|admin\/print\/)/.test(route.path);
  return html`<${Session.Provider} value=${{ user, refresh }}>${view}${footer && html`<${Footer} />`}<//>`;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
