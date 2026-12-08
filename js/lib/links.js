import { SHORT_LINKS, SITE_URL } from "../config.js";

/** The public address of the site, ending with "/". */
export const siteBase = () => (SITE_URL || new URL(".", location.href).href.split("#")[0]).replace(/\/?$/, "/");

/** A customer's short page address, such as https://shinkucards.vercel.app/name. */
export const pageLink = (slug) => `${siteBase()}${useShort() ? "" : "#/u/"}${slug}`;

export const useShort = () => SHORT_LINKS && !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

/** The same address without "https://", for showing on screen. */
export const shortLink = (slug) => pageLink(slug).replace(/^https?:\/\//, "");

/**
 * Written to the NFC chip and printed as the QR code: the short page address, such as
 * https://shinkucards.vercel.app/name, which counts taps. Without short addresses (GitHub Pages,
 * or this computer) it is the card's own …/#/c/code address instead.
 */
export const cardLink = (o) => (useShort() && o.slug ? pageLink(o.slug) : `${siteBase()}#/c/${o.code}`);

export const when = (t, withTime = true) =>
  new Date(t).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}) });
