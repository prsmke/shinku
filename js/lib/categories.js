import { safeUrl } from "./themes.js";
export const CATEGORIES = {
    business: {
        name: "Business",
        note: "Your company, services and contact details"
    },
    portfolio: {
        name: "Personal portfolio",
        note: "A customized page with your work, skills and links"
    },
    social: {
        name: "One link only",
        note: "A tap opens your own website, or your Facebook, Instagram, TikTok or other account"
    }
};
export const PLATFORMS = {
    Website: {
        hosts: [],
        base: ""
    },
    Facebook: {
        hosts: [
            "facebook.com",
            "fb.com",
            "fb.me"
        ],
        base: "https://www.facebook.com/"
    },
    Instagram: {
        hosts: [
            "instagram.com"
        ],
        base: "https://www.instagram.com/"
    },
    TikTok: {
        hosts: [
            "tiktok.com"
        ],
        base: "https://www.tiktok.com/@"
    },
    GitHub: {
        hosts: [
            "github.com"
        ],
        base: "https://github.com/"
    },
    Indeed: {
        hosts: [
            "indeed.com"
        ],
        base: ""
    },
    LinkedIn: {
        hosts: [
            "linkedin.com"
        ],
        base: "https://www.linkedin.com/in/"
    },
    YouTube: {
        hosts: [
            "youtube.com",
            "youtu.be"
        ],
        base: "https://www.youtube.com/@"
    },
    X: {
        hosts: [
            "x.com",
            "twitter.com"
        ],
        base: "https://x.com/"
    },
    Other: {
        hosts: [],
        base: ""
    }
};
export function socialUrl(platform, raw) {
    const p = PLATFORMS[platform];
    if (!p) return "";
    let v = raw.trim();
    if (!v) return "";
    const looksLikeLink = v.includes("/") || p.hosts.some((h)=>v.toLowerCase().includes(h));
    if (p.base && !looksLikeLink) {
        v = v.replace(/^@/, "");
        return /^[\w.-]+$/.test(v) ? p.base + v : "";
    }
    const url = safeUrl("Website", v);
    if (!url || !p.hosts.length) return url; // Website and Other take any web address
    const u = new URL(url);
    const ok = p.hosts.some((h)=>u.hostname === h || u.hostname.endsWith(`.${h}`));
    return ok && u.pathname.length > 1 && !u.username ? url : "";
}
export const categoryOf = (d)=>d.category ?? "portfolio";
export function directUrl(d) {
    if (categoryOf(d) !== "social" || !d.social || d.social.platform === "Other") return "";
    return socialUrl(d.social.platform, d.social.url);
}
export function viewData(d) {
    if (categoryOf(d) !== "social") return d;
    const s = d.social ?? {
        platform: "Instagram",
        url: ""
    };
    const url = socialUrl(s.platform, s.url);
    const label = s.platform === "Other" ? "Visit my account" : s.platform === "Website" ? "Visit my website" : `Visit my ${s.platform}`;
    return {
        ...d,
        bio: "",
        skills: [],
        projects: [],
        links: url ? [
            {
                type: s.platform,
                label,
                url
            }
        ] : []
    };
}
