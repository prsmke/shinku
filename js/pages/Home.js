import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { api } from "../api.js";
import { configured } from "../supabase.js";
import { useData } from "../lib/hooks.js";
import { CATEGORIES } from "../lib/categories.js";
import { COURIERS, DEFAULT_RATES, METHODS, eta, optionsFor } from "../lib/shipping.js";
import { CARD_STYLES, PALETTES, money } from "../lib/themes.js";
import CardFace from "../components/CardFace.js";
import ProfileView from "../components/ProfileView.js";
import DesignGallery from "../components/DesignGallery.js";
import { DESIGN_COUNT } from "../designs/index.js";
import Nav from "../components/Nav.js";
import { Field, ProvinceOptions, SetupNotice, useTitle } from "../components/ui.js";

// Shown before Supabase is connected.
const EXAMPLE_SHOP = { price: 599, rates: DEFAULT_RATES, methods: Object.keys(METHODS).map((method) => ({ method })) };

const LOOKS = [
  { style: "shinku", palette: "crimson", font: "sora", template: "spotlight" },
  { style: "snow", palette: "crimson", font: "poppins", template: "banner" },
  { style: "obsidian", palette: "ember", font: "space", template: "spotlight" },
  { style: "ivory", palette: "paper", font: "playfair", template: "portfolio" },
];

const STEPS = [
  ["Design your page", "Pick a template, color palette and font. Add links, skills and projects."],
  ["Design your card", "Choose a style, add your name and title, and see it as you type."],
  ["We print and ship", "We print the card, write your link to the chip and send it to you."],
  ["Tap to share", "Hold it to a phone. Your page opens with no app to install."],
];

function Hero() {
  const [i, setI] = useState(0);
  const l = LOOKS[i];
  const data = {
    name: "Mike Tancontian", headline: "Product Designer", bio: "Calm, useful product design.", photo: "",
    template: l.template, palette: l.palette, font: l.font, skills: ["Branding", "UI design"], projects: [],
    links: [{ type: "Website", label: "My website", url: "example.com" }, { type: "Instagram", label: "Instagram", url: "instagram.com/example" }, { type: "LinkedIn", label: "LinkedIn", url: "linkedin.com/in/example" }],
  };
  return html`<div>
    <div className="hero-art">
      <div className="phone hero-phone"><div inert=${true} className="phone-screen"><${ProfileView} data=${data} /></div></div>
      <div className="hero-card">
        <span className="ripple"></span>
        <div className="float"><${CardFace} design=${{ name: "Mike Tancontian", title: "Product Designer", company: "", style: l.style, layout: "classic", font: l.font, sample: true }} /></div>
      </div>
    </div>
    <div className="swatches" role="group" aria-label="Try a look">
      ${LOOKS.map((x, n) => html`<button key=${x.style} onClick=${() => setI(n)} aria-pressed=${n === i}
        aria-label=${`${CARD_STYLES[x.style].name} card with ${PALETTES[x.palette].name} page`} style=${{ background: CARD_STYLES[x.style].bg }}></button>`)}
    </div>
  </div>`;
}

function ShippingCalculator({ rates, price }) {
  const [province, setProvince] = useState("");
  return html`<div className="panel calculator">
    <${Field} label="Deliver to"><select className="field" value=${province} onChange=${(e) => setProvince(e.target.value)}><${ProvinceOptions} /></select><//>
    <div className="grid g2 top" aria-live="polite">
      ${!province && html`<p className="muted small">Choose a province to see delivery fees and your total.</p>`}
      ${optionsFor(rates, province).map((o) => html`<div key=${o.courier} className="quote">
        <b>${COURIERS[o.courier]}</b>
        <p className="muted xsmall">${eta(o)} · shipping ${money(o.fee)}</p>
        <p className="gradient-text big">${money(price + o.fee)}</p>
        <p className="muted xsmall">Total with one card</p>
      </div>`)}
    </div>
  </div>`;
}

export default function Home() {
  useTitle();
  const { data, error } = useData(() => (configured ? api.shop() : Promise.resolve(EXAMPLE_SHOP)));
  const shop = data ?? EXAMPLE_SHOP;
  const cheapest = Math.min(...shop.rates.filter((r) => r.enabled).map((r) => r.fee));
  const toShipping = () => document.getElementById("shipping").scrollIntoView({ behavior: "smooth" });

  return html`<${Fragment}>
    <${Nav} />
    <${SetupNotice} />
    ${error && html`<div className="notice">Could not load current prices (${error}). Example prices are shown. Did you run supabase/schema.sql?</div>`}
    <main className="home">
      <section className="wrap hero">
        <div className="aura aura-a"></div><div className="aura aura-b"></div>
        <div className="rise relative">
          <p className="pill">NFC business cards with a living portfolio</p>
          <h1>One tap.<br /><span className="gradient-text">Your whole story.</span></h1>
          <p className="lead muted">Build a portfolio or link page in your own colors, then carry it on a card. Update it anytime without reprinting.</p>
          <div className="row mt-lg">
            <${Link} to="/signup" className="btn btn-primary">Design my card<//>
            <${Link} to="/u/sample" className="btn btn-ghost">See a live page<//>
          </div>
          <p className="muted small mt">${money(shop.price)} one time. Shipping from ${money(cheapest)}. No subscription.</p>
          <button className="linklike mt-sm" onClick=${toShipping}>Check the price for your province</button>
        </div>
        <div className="relative"><${Hero} /></div>
      </section>

      <section className="wrap block">
        <h2>What is your card for?</h2>
        <div className="grid g3 mt-lg">
          ${Object.entries(CATEGORIES).map(([k, c]) => html`<${Link} key=${k} to="/new" className="panel lift"><h3>${c.name}</h3><p className="muted small">${c.note}</p><//>`)}
        </div>
      </section>

      <section className="wrap block">
        <h2>How it works</h2>
        <ol className="grid g4 mt-lg">
          ${STEPS.map(([t, d], i) => html`<li key=${t} className="panel lift"><span className="gradient-text big">${i + 1}</span><h3>${t}</h3><p className="muted small">${d}</p></li>`)}
        </ol>
      </section>

      <section id="designs" className="wrap block">
        <h2>Card designs</h2>
        <p className="muted mt-sm">${DESIGN_COUNT} designs in Geometric, Tribal, Minimal and Japanese collections, each in the color you like.</p>
        <${DesignGallery} limit=${4} />
      </section>

      <section id="shipping" className="wrap block">
        <h2>Price and shipping to your province</h2>
        <p className="muted mt-sm">We accept ${shop.methods.map((o) => METHODS[o.method]).join(", ")}.</p>
        <${ShippingCalculator} rates=${shop.rates} price=${shop.price} />
      </section>

      <section className="wrap band">
        <img src="assets/shinku-mark-white.png" alt="" height="80" />
        <h2>Stop handing out paper</h2>
        <p>Pay once. Keep your page and change it whenever your story changes.</p>
        <${Link} to="/signup" className="btn btn-white">Start designing<//>
      </section>
    </main>
    <footer className="footer"><img src="assets/shinku-word.png" alt="Shinku" height="14" /></footer>
  <//>`;
}
