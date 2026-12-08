// Rules for a customer's page: starting content, checks before saving, and cleaning before showing.
import { CATEGORIES, PLATFORMS, socialUrl } from "./categories.js";
import { FONTS, LINK_TYPES, PALETTES, TEMPLATES, safeUrl } from "./themes.js";

const text = (v, max) => String(v ?? "").trim().slice(0, max);
const raw = (v, max) => String(v ?? "").slice(0, max);
const pick = (set, v, fallback) => (typeof v === "string" && Object.hasOwn(set, v) ? v : fallback);
const list = (v) => (Array.isArray(v) ? v : []);
const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
const PNG = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
// The same limits as LINK_LOGO_MAX_CHARS and PROJECT_LOGO_MAX_CHARS in images.js.
const smallLogo = (max) => (v) => (typeof v === "string" && PNG.test(v) && v.length <= max ? v : "");
const linkLogo = smallLogo(15_000);
const projectLogo = smallLogo(30_000);

/** Text size on the public page, as a percent of normal. */
export const TEXT_SIZE = { min: 85, max: 130, normal: 100 };
const size = (v) => (Number.isFinite(Number(v)) ? Math.round(Math.max(TEXT_SIZE.min, Math.min(TEXT_SIZE.max, Number(v)))) : TEXT_SIZE.normal);

export const slugify = (v) =>
  String(v).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30).replace(/-+$/, "");

export function newPage(name, category) {
  const business = category === "business";
  return {
    category, name,
    headline: business ? "What your business does" : category === "social" ? "Follow me" : "Your headline",
    bio: business ? "Tell customers about your business." : "Tell people who you are and what you do.",
    photo: "", template: business ? "banner" : "spotlight", palette: "crimson", font: "sora", textSize: TEXT_SIZE.normal, links: [], skills: [], projects: [],
    ...(category === "social" ? { social: { platform: "Instagram", url: "" } } : {}),
  };
}

/**
 * Makes stored data safe to display, whatever is in it.
 * While editing, pass keepEmpty so half-typed rows are not removed.
 */
export function cleanPage(d = {}) {
  const photo = String(d.photo ?? "");
  return {
    category: pick(CATEGORIES, d.category, "portfolio"),
    social: { platform: pick(PLATFORMS, d.social?.platform, "Instagram"), url: raw(d.social?.url, 300) },
    name: raw(d.name, 60),
    headline: raw(d.headline, 90),
    bio: raw(d.bio, 500),
    photo: PHOTO.test(photo) && photo.length <= 400_000 ? photo : "",
    template: pick(TEMPLATES, d.template, "spotlight"),
    palette: pick(PALETTES, d.palette, "crimson"),
    font: pick(FONTS, d.font, "sora"),
    textSize: d.textSize == null ? TEXT_SIZE.normal : size(d.textSize),
    links: list(d.links).slice(0, 12).map((l) => ({ type: LINK_TYPES.includes(l?.type) ? l.type : "Other", label: raw(l?.label, 40), url: raw(l?.url, 300), site: raw(l?.site, 30), logo: linkLogo(l?.logo) })),
    skills: list(d.skills).map((x) => text(x, 30)).filter(Boolean).slice(0, 20),
    projects: list(d.projects).slice(0, 8).map((p) => ({ title: raw(p?.title, 60), description: raw(p?.description, 200), url: raw(p?.url, 300), logo: projectLogo(p?.logo) })),
  };
}

/** Returns the page ready to save, or throws a message the customer can act on. */
export function checkPage(d, fallbackName) {
  if (d.photo && !cleanPage(d).photo) throw new Error("That photo is too large. Try another one.");
  const clean = cleanPage(d);
  clean.name = clean.name.trim() || fallbackName;
  clean.headline = clean.headline.trim();
  clean.bio = clean.bio.trim();
  clean.social.url = clean.social.url.trim();
  clean.links = clean.links.map((l) => {
    const site = l.type === "Other" ? l.site.trim() : "";
    return { type: l.type, label: l.label.trim() || site || l.type, url: l.url.trim(), ...(site && { site }), ...(l.logo && { logo: l.logo }) };
  }).filter((l) => l.url);
  const unnamed = clean.links.find((l) => l.type === "Other" && !l.site);
  if (unnamed) throw new Error(`Type which social media or site "${unnamed.label}" is on.`);
  clean.projects = clean.projects.map((p) => ({ title: p.title.trim(), description: p.description.trim(), url: p.url.trim(), ...(p.logo && { logo: p.logo }) })).filter((p) => p.title);
  const bad = clean.links.find((l) => !safeUrl(l.type, l.url));
  if (bad) throw new Error(`Check the address for "${bad.label}".`);
  const badProject = clean.projects.find((p) => p.url && !safeUrl("Website", p.url));
  if (badProject) throw new Error(`Check the link for the project "${badProject.title}".`);
  const { platform, url } = clean.social;
  if (clean.category === "social" && !socialUrl(platform, url)) {
    throw new Error(platform === "Other" ? "Enter the full link to your account." : platform === "Website" ? "Enter your website address, for example yourname.com." : `Enter your ${platform} link${PLATFORMS[platform].base ? " or username" : ""}.`);
  }
  if (JSON.stringify(clean).length > 590_000) throw new Error("Your page is too large to save. Use a smaller photo or fewer logos.");
  return clean;
}

/** Where a tap goes straight to, for single-account cards on a known platform. */
export function directUrl(d) {
  if (d.category !== "social" || !d.social || d.social.platform === "Other") return "";
  return socialUrl(d.social.platform, d.social.url);
}

/** What the public page shows. Single-account pages show only that account. */
export function viewData(d) {
  if (d.category !== "social") return d;
  const url = socialUrl(d.social.platform, d.social.url);
  const label = d.social.platform === "Other" ? "Visit my account" : d.social.platform === "Website" ? "Visit my website" : `Visit my ${d.social.platform}`;
  return { ...d, bio: "", skills: [], projects: [], links: url ? [{ type: d.social.platform, label, url }] : [] };
}

const esc = (v) => v.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** Downloads the page owner as a phone contact. */
export function saveContact(d, slug, pageUrl) {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${esc(d.name)}`, `TITLE:${esc(d.headline)}`, `NOTE:${esc(d.bio)}`, `URL:${pageUrl}`];
  for (const l of d.links) {
    const href = safeUrl(l.type, l.url);
    if (href.startsWith("mailto:")) lines.push(`EMAIL:${esc(href.slice(7))}`);
    else if (href.startsWith("tel:")) lines.push(`TEL:${href.slice(4)}`);
    else if (href) lines.push(`URL:${href}`);
  }
  lines.push("END:VCARD");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/vcard" }));
  a.download = `${slug}.vcf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Shown at /sample so "See a live page" works before anyone has signed up.
export const SAMPLE_PAGE = {
  category: "portfolio", name: "Mike Tancontian", headline: "Product Designer", photo: "",
  bio: "I design calm, useful products that are easy to share.",
  template: "portfolio", palette: "crimson", font: "sora",
  links: [
    { type: "Website", label: "My website", url: "example.com" },
    { type: "Instagram", label: "Instagram", url: "instagram.com/example" },
    { type: "Email", label: "Email me", url: "mike@example.com" },
  ],
  skills: ["UI design", "Branding", "Product design", "Figma"],
  projects: [
    { title: "Shinku NFC cards", description: "One tap on a card opens your own page.", url: "" },
    { title: "Card design collections", description: "Geometric, Tribal, Minimal and Japanese card designs.", url: "" },
  ],
};
