import { SITE_URL } from "../config.js";

/** The public address of the site, ending with "/". */
export const siteBase = () => (SITE_URL || location.origin + location.pathname.replace(/index\.html$/, "")).replace(/\/?$/, "/");

/** Written to the NFC chip and printed as the QR code. */
export const cardLink = (code) => `${siteBase()}#/c/${code}`;

export const when = (t, withTime = true) =>
  new Date(t).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}) });
