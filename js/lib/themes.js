export const money = (n)=>`₱${n.toLocaleString("en-PH")}`;
export const PALETTES = {
    crimson: {
        name: "Shinku Red",
        bg: "#fff6f5",
        surface: "#ffffff",
        text: "#2a0c0d",
        muted: "#80595b",
        accent: "#a80a0f",
        onAccent: "#ffffff"
    },
    midnight: {
        name: "Midnight",
        bg: "#0b1020",
        surface: "#171e36",
        text: "#eef1ff",
        muted: "#9aa4c7",
        accent: "#7c8cff",
        onAccent: "#0b1020"
    },
    ember: {
        name: "Ember",
        bg: "#17100d",
        surface: "#2a1d17",
        text: "#fff3ea",
        muted: "#c8a998",
        accent: "#ff8a4c",
        onAccent: "#1d0f07"
    },
    forest: {
        name: "Forest",
        bg: "#0c1712",
        surface: "#162a20",
        text: "#ecfff4",
        muted: "#98bfab",
        accent: "#4ade98",
        onAccent: "#062014"
    },
    rose: {
        name: "Rosé",
        bg: "#fff4f5",
        surface: "#ffffff",
        text: "#3b1320",
        muted: "#8a5a69",
        accent: "#d6336c",
        onAccent: "#ffffff"
    },
    paper: {
        name: "Paper",
        bg: "#f6f2ea",
        surface: "#fffdf8",
        text: "#211d16",
        muted: "#756d5f",
        accent: "#1f1b14",
        onAccent: "#fffdf8"
    },
    ocean: {
        name: "Ocean",
        bg: "#eef7fb",
        surface: "#ffffff",
        text: "#0a2a3a",
        muted: "#4f7485",
        accent: "#0b7fab",
        onAccent: "#ffffff"
    }
};
export const FONTS = {
    sora: {
        name: "Sora",
        family: "'Sora', sans-serif"
    },
    inter: {
        name: "Inter",
        family: "'Inter', sans-serif"
    },
    playfair: {
        name: "Playfair",
        family: "'Playfair Display', serif"
    },
    space: {
        name: "Space Grotesk",
        family: "'Space Grotesk', sans-serif"
    },
    poppins: {
        name: "Poppins",
        family: "'Poppins', sans-serif"
    },
    mono: {
        name: "JetBrains Mono",
        family: "'JetBrains Mono', monospace"
    }
};
export const FONT_URL = "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=Inter:wght@400;600;700&family=Playfair+Display:wght@400;600;700&family=Space+Grotesk:wght@400;600;700&family=Poppins:wght@400;600;700&family=JetBrains+Mono:wght@400;600;700&display=swap";
export const TEMPLATES = {
    spotlight: {
        name: "Spotlight",
        note: "Centered photo and stacked links"
    },
    banner: {
        name: "Banner",
        note: "Cover header with a link grid"
    },
    portfolio: {
        name: "Portfolio",
        note: "Left-aligned, with projects and skills"
    },
    ...Object.fromEntries(Object.entries({
        noir: ["Noir Lime", "Dark and sharp, with a lime accent", ["#0D0D0C", "#171716", "#C8F135", "#F2F2EE"]],
        editorial: ["Editorial", "Magazine serif on warm paper", ["#F3EEE4", "#FFFFFF", "#B04A25", "#1E2B24"]],
        brutal: ["Neo-Brutalist", "Thick outlines and loud color", ["#FFF3D6", "#FF5CA8", "#FFD84D", "#111111"]],
        pastel: ["Soft Pastel", "Friendly, rounded and light", ["#F7F5FF", "#ECE8FF", "#4B3FD1", "#1D1838"]],
        swiss: ["Swiss Minimal", "Huge type on a clean grid", ["#FFFFFF", "#F2F2F2", "#D7262E", "#0A0A0A"]],
        retro: ["Retro Groovy", "Warm 70s curves and color", ["#FBEBD3", "#E8642C", "#F2B33D", "#2E7D74"]],
        terminal: ["Dev Terminal", "Code editor style for builders", ["#0B1220", "#111A2E", "#22D3EE", "#4ADE80"]],
        luxe: ["Luxe Plum", "Elegant serif with gold", ["#1E1422", "#2A1D30", "#E3C98F", "#F4ECE1"]],
        sage: ["Earthy Sage", "Calm greens and natural shapes", ["#EEF0E6", "#C9D6BC", "#A5532D", "#2F4A3A"]],
        duotone: ["Electric Duotone", "Bold blue and orange", ["#FFFFFF", "#1F3BFF", "#FF7A1A", "#0A0A23"]]
    }).map(([k, [name, note, swatch]]) => [k, { name, note, swatch, studio: true }]))
};
/** Fonts for the portfolio collection. Loaded only when one of those designs is shown. */
export const STUDIO_FONT_URL = "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600;800&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=DM+Sans:wght@400;500;700&family=Archivo+Black&family=Archivo:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;700;800&family=Inter+Tight:wght@400;500;600;800&family=Shrikhand&family=Outfit:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Manrope:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,700;12..96,800&family=Syne:wght@600;800&display=swap";
// "logo" is the color of the Shinku logo on sample cards. Empty keeps its own red; other colors are used where red would not show well.
export const CARD_STYLES = {
    shinku: {
        name: "Shinku Red",
        bg: "linear-gradient(135deg,#cf1218 0%,#84060a 100%)",
        text: "#ffffff",
        accent: "#ffdcdc",
        base: "#a80b10",
        logo: "#ffffff"
    },
    snow: {
        name: "Shinku White",
        bg: "linear-gradient(135deg,#ffffff 0%,#f6efee 100%)",
        text: "#2a0c0d",
        accent: "#a80a0f",
        base: "#fbf7f6",
        logo: ""
    },
    aurora: {
        name: "Aurora",
        bg: "linear-gradient(135deg,#1b1f4b 0%,#4c2a85 55%,#0f766e 100%)",
        text: "#ffffff",
        accent: "#a5f3fc",
        base: "#3a2a70",
        logo: "#ffffff"
    },
    obsidian: {
        name: "Obsidian",
        bg: "linear-gradient(135deg,#050505 0%,#26262b 100%)",
        text: "#f5f5f5",
        accent: "#d4af6a",
        base: "#141416",
        logo: "#ffffff"
    },
    sunset: {
        name: "Sunset",
        bg: "linear-gradient(135deg,#ff7a45 0%,#e0457b 60%,#7a2e8e 100%)",
        text: "#ffffff",
        accent: "#ffe3b0",
        base: "#ea5a68",
        logo: "#ffffff"
    },
    ivory: {
        name: "Ivory",
        bg: "linear-gradient(135deg,#fbf7ee 0%,#e9e0cc 100%)",
        text: "#221d12",
        accent: "#9a7b34",
        base: "#f3ecdc",
        logo: ""
    },
    mint: {
        name: "Mint",
        bg: "linear-gradient(135deg,#d7fbe8 0%,#9ee6cf 100%)",
        text: "#063226",
        accent: "#0f766e",
        base: "#bdeeda",
        logo: "#063226"
    },
    cobalt: {
        name: "Cobalt",
        bg: "linear-gradient(135deg,#0b3d91 0%,#1268d6 100%)",
        text: "#ffffff",
        accent: "#bfdbfe",
        base: "#0d50ac",
        logo: "#ffffff"
    }
};
export const CARD_LAYOUTS = {
    classic: "Classic",
    centered: "Centered",
    bold: "Bold name"
};
export const LINK_TYPES = [
    "Website",
    "Facebook",
    "Instagram",
    "LinkedIn",
    "GitHub",
    "Indeed",
    "TikTok",
    "YouTube",
    "X",
    "Email",
    "Phone",
    "Other"
];
export const ART_WIDTH = 1011;
export const ART_HEIGHT = 638;
export const ART_MAX_CHARS = 900_000;
/** The name shown for a link: the site the customer typed for "Other", otherwise its type. */
export const linkName = (l) => (l.type === "Other" && l.site?.trim()) || l.type;
export function safeUrl(type, raw) {
    const v = raw.trim();
    if (!v) return "";
    if (type === "Email") {
        const e = v.replace(/^mailto:/i, "");
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? `mailto:${e}` : "";
    }
    if (type === "Phone") {
        const p = v.replace(/^tel:/i, "").replace(/[^\d+]/g, "");
        return p.length >= 7 ? `tel:${p}` : "";
    }
    try {
        const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`);
        return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".") ? u.href : "";
    } catch  {
        return "";
    }
}
