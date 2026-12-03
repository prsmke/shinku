// Pages are addressed as #/name, which works on Live Server and GitHub Pages without any server setup.
import { html, useEffect, useState } from "./react.js";

const read = () => {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  return { path: path.replace(/\/$/, ""), query: new URLSearchParams(query) };
};

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const change = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return route;
}

export const navigate = (path, replace = false) => {
  if (replace) location.replace(`#${path}`);
  else location.hash = path;
};

export const Link = ({ to, children, ...rest }) => html`<a href=${`#${to}`} ...${rest}>${children}</a>`;
