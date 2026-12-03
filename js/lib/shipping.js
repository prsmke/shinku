export const ZONES = {
    ncr: {
        name: "Metro Manila",
        provinces: [
            "Metro Manila"
        ]
    },
    north: {
        name: "North and Central Luzon",
        provinces: [
            "Abra",
            "Apayao",
            "Aurora",
            "Bataan",
            "Benguet",
            "Bulacan",
            "Cagayan",
            "Ifugao",
            "Ilocos Norte",
            "Ilocos Sur",
            "Isabela",
            "Kalinga",
            "La Union",
            "Mountain Province",
            "Nueva Ecija",
            "Nueva Vizcaya",
            "Pampanga",
            "Pangasinan",
            "Quirino",
            "Tarlac",
            "Zambales"
        ]
    },
    south: {
        name: "South Luzon and Bicol",
        provinces: [
            "Albay",
            "Batangas",
            "Camarines Norte",
            "Camarines Sur",
            "Cavite",
            "Laguna",
            "Quezon",
            "Rizal",
            "Sorsogon"
        ]
    },
    visayas: {
        name: "Visayas",
        provinces: [
            "Aklan",
            "Antique",
            "Biliran",
            "Bohol",
            "Capiz",
            "Cebu",
            "Eastern Samar",
            "Guimaras",
            "Iloilo",
            "Leyte",
            "Negros Occidental",
            "Negros Oriental",
            "Northern Samar",
            "Samar",
            "Southern Leyte"
        ]
    },
    mindanao: {
        name: "Mindanao",
        provinces: [
            "Agusan del Norte",
            "Agusan del Sur",
            "Bukidnon",
            "Cotabato",
            "Davao Occidental",
            "Davao Oriental",
            "Davao de Oro",
            "Davao del Norte",
            "Davao del Sur",
            "Lanao del Norte",
            "Lanao del Sur",
            "Maguindanao del Norte",
            "Maguindanao del Sur",
            "Misamis Occidental",
            "Misamis Oriental",
            "Sarangani",
            "South Cotabato",
            "Sultan Kudarat",
            "Surigao del Norte",
            "Surigao del Sur",
            "Zamboanga Sibugay",
            "Zamboanga del Norte",
            "Zamboanga del Sur"
        ]
    },
    island: {
        name: "Island provinces",
        provinces: [
            "Basilan",
            "Batanes",
            "Camiguin",
            "Catanduanes",
            "Dinagat Islands",
            "Marinduque",
            "Masbate",
            "Occidental Mindoro",
            "Oriental Mindoro",
            "Palawan",
            "Romblon",
            "Siquijor",
            "Sulu",
            "Tawi-Tawi"
        ]
    }
};
export const COURIERS = {
    standard: "Standard delivery",
    express: "Express delivery"
};
const r = (zone, courier, fee, min_days, max_days, enabled = 1)=>({
        zone,
        courier,
        fee,
        min_days,
        max_days,
        enabled
    });
export const DEFAULT_RATES = [
    r("ncr", "standard", 60, 1, 3),
    r("ncr", "express", 100, 1, 1),
    r("north", "standard", 90, 3, 5),
    r("north", "express", 150, 2, 3),
    r("south", "standard", 90, 3, 5),
    r("south", "express", 150, 2, 3),
    r("visayas", "standard", 110, 5, 7),
    r("visayas", "express", 190, 2, 4),
    r("mindanao", "standard", 120, 5, 9),
    r("mindanao", "express", 210, 3, 5),
    r("island", "standard", 150, 7, 12),
    r("island", "express", 260, 4, 7, 0)
];
export const zoneOf = (province)=>Object.keys(ZONES).find((z)=>ZONES[z].provinces.includes(province));
export function optionsFor(rates, province) {
    const zone = zoneOf(province);
    return zone ? rates.filter((x)=>x.zone === zone && x.enabled).sort((a, b)=>a.fee - b.fee) : [];
}
export const eta = (x)=>x.min_days === x.max_days ? `${x.min_days} day${x.min_days === 1 ? "" : "s"}` : `${x.min_days}–${x.max_days} days`;
export const METHODS = {
    cod: "Cash on Delivery",
    gcash: "GCash",
    maya: "Maya",
    card: "Credit or debit card",
    bank: "Bank transfer"
};
export const MODE_NOTES = {
    cod: "Pay the courier when your card arrives.",
    paymongo: "You will pay on PayMongo's secure page.",
    manual: "Send the amount to our account, then enter the reference number.",
    demo: "Demo only. No money moves and no account details are asked."
};
export const ORDER_STATUSES = [
    "placed",
    "printing",
    "encoded",
    "shipped",
    "delivered"
];
export const PAYMENT_LABELS = {
    unpaid: "Not yet paid",
    review: "Waiting for verification",
    paid: "Paid"
};
