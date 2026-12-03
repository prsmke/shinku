// "Your logo": upload, with a clear warning to remove the background first.
import { html, useState } from "../react.js";
import { prepareLogo } from "../lib/images.js";

/** value and onChange use { logo, logoOpaque, logoTint }. */
export default function LogoUpload({ value, onChange }) {
  const [upload, setUpload] = useState({});
  const onFile = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const { url, hasBackground, note } = await prepareLogo(file);
      onChange({ logo: url, logoOpaque: hasBackground, logoTint: false });
      setUpload({ note });
    } catch (err) {
      setUpload({ error: err.message });
    }
    input.value = "";
  };
  const remove = () => { onChange({ logo: undefined, logoOpaque: false, logoTint: false }); setUpload({}); };

  return html`<div className="stack-sm">
    <div className="logo-warning" role="note">
      <b>⚠ Remove your logo's background first</b>
      <p>Upload a <b>PNG with a transparent background</b> so your logo fits the card well. A white or colored background prints as a box. You can remove it with a tool such as remove.bg or Canva's Background Remover, then save as PNG.</p>
    </div>
    <div className="row">
      <label className="btn btn-ghost btn-sm">${value.logo ? "Replace logo" : "Upload logo"}<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange=${onFile} /></label>
      ${value.logo && html`<button type="button" className="linklike" onClick=${remove}>Remove logo</button>`}
    </div>
    ${upload.error && html`<p role="alert" className="error">${upload.error}</p>`}
    ${value.logo && html`<div className="logo-row">
      <span className="checker"><img src=${value.logo} alt="Your uploaded logo" /></span>
      ${value.logoOpaque
        ? html`<p role="alert" className="logo-bad"><b>This picture still has a background.</b> It will show as a box on your card. Remove the background, then upload it again.</p>`
        : html`<p role="status" className="ok">No solid background found. Your logo is ready.</p>`}
    </div>`}
    ${value.logo && upload.note && html`<p role="status" className="warn small">${upload.note}</p>`}
    ${value.logo && !value.logoOpaque && html`<label className="check"><input type="checkbox" checked=${!!value.logoTint} onChange=${(e) => onChange({ ...value, logoTint: e.target.checked })} />Color the logo to match the design (best for one-color logos, for example a black logo on a dark card)</label>`}
  </div>`;
}
