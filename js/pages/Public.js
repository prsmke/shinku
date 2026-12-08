import { html, useEffect } from "../react.js";
import { navigate } from "../router.js";
import { api } from "../api.js";
import { configured } from "../supabase.js";
import { useData } from "../lib/hooks.js";
import { SAMPLE_PAGE, cleanPage, directUrl, saveContact, viewData } from "../lib/page.js";
import { pageLink } from "../lib/links.js";
import ProfileView from "../components/ProfileView.js";
import { Loading, NotFound, useTitle } from "../components/ui.js";

/** A customer's public page at /name (or #/u/name). */
export default function Public({ slug }) {
  const { data, error, loading } = useData(async () => (slug === "sample" ? { data: SAMPLE_PAGE } : api.publicPage(slug)), [slug]);
  const page = data ? cleanPage(data.data) : null;
  const direct = page ? directUrl(page) : "";
  useTitle(page?.name ?? "");
  useEffect(() => { if (direct) location.replace(direct); }, [direct]);

  if (loading || error) return html`<${Loading} error=${error} />`;
  if (!page) return html`<${NotFound} />`;
  if (direct) return html`<main className="center-screen"><p className="muted">Opening ${page.social.platform === "Website" ? "the website" : page.social.platform}…</p><a className="strong-link" href=${direct}>Continue</a></main>`;
  const onSave = page.category === "social" ? undefined : () => saveContact(page, slug, pageLink(slug));
  return html`<main className="public"><${ProfileView} data=${viewData(page)} onSave=${onSave} brand=${slug === "sample"} /></main>`;
}

/** The address on the chip and QR code: counts the tap, then shows the page. */
export function Tap({ code }) {
  const { data, error, loading } = useData(() => (configured ? api.tapCard(code) : Promise.resolve(null)), [code]);
  useEffect(() => { if (data) navigate(`/u/${data}`, true); }, [data]);
  if (loading || data || error) return html`<${Loading} error=${error} />`;
  return html`<${NotFound} message="This card is not active." />`;
}
