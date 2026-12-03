import { Fragment, html, useState } from "../react.js";
import { Link } from "../router.js";
import { DESIGN_COUNT } from "../designs/index.js";
import { SAMPLE_PAGE, viewData } from "../lib/page.js";
import { ZONES } from "../lib/shipping.js";
import { CARD_STYLES } from "../lib/themes.js";
import CardFace from "../components/CardFace.js";
import Nav from "../components/Nav.js";
import ProfileView from "../components/ProfileView.js";
import { useTitle } from "../components/ui.js";

// Metro Manila is listed with the provinces, so it is taken out of the count.
const PROVINCES = Object.values(ZONES).reduce((n, z) => n + z.provinces.length, 0) - 1;

const NUMBERS = [
  [DESIGN_COUNT, "card designs to start from"],
  [Object.keys(CARD_STYLES).length, "card colors"],
  [PROVINCES, "provinces, plus Metro Manila, in our shipping table"],
  [1, "payment per card. No subscription"],
];

const JOURNEY = [
  ["Design", "It starts with you", "Pick a design and a color, add your name or logo, and build the page your card will open."],
  ["Print", "Ink meets card", "The shop prints your front and back at standard card size, with a QR code for phones that cannot tap."],
  ["Encode", "The chip learns your link", "A tiny NFC chip inside the card stores one web address: yours."],
  ["Ship", "On its way", "Your card travels to your province, and the order page shows each step."],
  ["Tap", "Hello, in one second", "Hold it to a phone. Your page opens with no app to install. Change the page anytime and the same card stays current."],
];

const BELIEFS = [
  ["Paper runs out. Links don't.", "One card can introduce you again and again, and the page behind it changes when you do."],
  ["Your color, your story", "A student, a barista and a business owner should not look the same. Make it yours."],
  ["Clear from the start", "You see the card price and the shipping fee for your province before you order."],
];

function TapDemo() {
  const [tapped, setTapped] = useState(false);
  return html`<div className=${`tap-demo${tapped ? " is-tapped" : ""}`}>
    <button type="button" className="tap-card" aria-label=${tapped ? "Take the card away" : "Tap the card on the phone"} onClick=${() => setTapped(!tapped)}>
      <${CardFace} design=${{ name: SAMPLE_PAGE.name, title: SAMPLE_PAGE.headline, company: "", style: "shinku", layout: "classic", font: "sora", sample: true }} />
    </button>
    <div className="phone tap-phone">
      <div className="phone-screen">
        ${tapped
          ? html`<div inert=${true} className="rise"><${ProfileView} data=${viewData({ ...SAMPLE_PAGE, template: "spotlight" })} brand=${true} /></div>`
          : html`<div className="tap-wait"><span className="ripple"></span><img src="assets/shinku-mark.png" alt="" width="448" height="343" /><p>Waiting for a tap…</p></div>`}
      </div>
    </div>
    <button type="button" className="btn btn-primary tap-button" onClick=${() => setTapped(!tapped)}>${tapped ? "Reset" : "Tap the card"}</button>
  </div>`;
}

function Journey() {
  const [i, setI] = useState(0);
  const [, title, text] = JOURNEY[i];
  return html`<div>
    <div className="journey" role="group" aria-label="Steps of a card">
      ${JOURNEY.map(([name], n) => html`<button key=${name} type="button" className=${n <= i ? "done" : ""} aria-pressed=${n === i} onClick=${() => setI(n)}><span>${n + 1}</span>${name}</button>`)}
    </div>
    <div className="panel journey-card" aria-live="polite">
      <h3>${title}</h3>
      <p className="muted mt-sm">${text}</p>
      <button type="button" className="linklike mt" onClick=${() => setI((i + 1) % JOURNEY.length)}>${i === JOURNEY.length - 1 ? "Start again" : "Next step →"}</button>
    </div>
  </div>`;
}

export default function About() {
  useTitle("About us");
  return html`<${Fragment}>
    <${Nav} />
    <main className="home">
      <section className="about-hero">
        <span className="about-kanji" lang="ja" aria-hidden="true">真紅</span>
        <div className="wrap narrow rise">
          <p className="about-eyebrow"><span lang="ja">真紅</span> (shinku) · Japanese for deep crimson</p>
          <h1>We turn a small red card into a big first impression.</h1>
          <p>Shinku brings your portfolio, links and social accounts together on one page, then puts that page a tap away.</p>
        </div>
      </section>

      <section className="wrap block">
        <h2 className="text-center">Don't just read about it. Tap it.</h2>
        <p className="muted text-center mt-sm">This is what happens when someone meets your card.</p>
        <${TapDemo} />
      </section>

      <section className="wrap mid block">
        <h2>The life of a Shinku card</h2>
        <p className="muted mt-sm">Five steps from an idea to a handshake. Pick one.</p>
        <${Journey} />
      </section>

      <section className="wrap block">
        <dl className="grid g4 about-numbers">
          ${NUMBERS.map(([n, label]) => html`<div key=${label} className="panel stat"><dd className="gradient-text">${n}</dd><dt>${label}</dt></div>`)}
        </dl>
      </section>

      <section className="wrap block">
        <h2>What we believe</h2>
        <div className="grid g3 mt-lg">
          ${BELIEFS.map(([t, d]) => html`<article key=${t} className="panel lift"><h3>${t}</h3><p className="muted small">${d}</p></article>`)}
        </div>
      </section>

      <section className="wrap mid block">
        <h2>Who is behind it</h2>
        <div className="panel maker mt-lg">
          <span className="maker-mark"><span className="pv-mark"></span></span>
          <div>
            <h3>Mike Tancontian</h3>
            <p className="muted small">Product Designer</p>
            <p className="mt-sm">Designing Shinku so that sharing who you are takes one tap.</p>
            <${Link} to="/u/sample" className="strong-link">See the sample page<//>
          </div>
        </div>
      </section>

      <section className="wrap band">
        <img src="assets/shinku-mark-white.png" alt="" height="80" />
        <h2>Your turn to be tapped</h2>
        <p>Design your page and your card today.</p>
        <${Link} to="/signup" className="btn btn-white">Design my card<//>
      </section>
    </main>
  <//>`;
}
