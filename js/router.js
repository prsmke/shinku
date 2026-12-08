// Pages are addressed as #/name, which works on Live Server and GitHub Pages without any server setup.
// A customer's page can also be opened as /name (vercel.json sends that address to index.html).
import { html, useEffect, useState } from "./react.js";
import { pageLink } from "./lib/links.js";

const read = () => {
  const clean = location.pathname.match(/^\/([a-z0-9-]+)\/?$/);
  if (!location.hash && clean) return { path: `u/${clean[1]}`, query: new URLSearchParams(location.search) };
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

/** A customer's page (/u/name) gets its short address, /name; every other page stays #/name. */
export const href = (path) => {
  const page = path.match(/^\/u\/([a-z0-9-]+)(\?.*)?$/);
  return page ? pageLink(page[1]) + (page[2] || "") : `#${path}`;
};

export const navigate = (path, replace = false) => {
  const to = href(path);
  if (replace) location.replace(to);
  else location.href = to;
};

export const Link = ({ to, children, ...rest }) => html`<a href=${href(to)} ...${rest}>${children}</a>`;
