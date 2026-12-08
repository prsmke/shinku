// A small logo for a project or a link, with a button that clears a plain background.
import { html, useState } from "../react.js";
import { LINK_LOGO_MAX_CHARS, PROJECT_LOGO_MAX_CHARS, prepareLogo } from "../lib/images.js";

const SIZES = {
  project: { maxSide: 240, maxChars: PROJECT_LOGO_MAX_CHARS },
  link: { maxSide: 128, maxChars: LINK_LOGO_MAX_CHARS },
};

/** The free tools we suggest for pictures our own button cannot clean up. */
export const BackgroundTip = () => html`<div className="logo-warning" role="note">
  <b>Tip: use logos without a background</b>
  <p>A PNG with a transparent background looks best on your page. Upload any picture and press <b>Remove background</b>, or for photos and detailed logos use a free tool such as${" "}
    <a href="https://www.remove.bg/upload" target="_blank" rel="noopener noreferrer">remove.bg</a>${" or "}
    <a href="https://www.adobe.com/express/feature/image/remove-background" target="_blank" rel="noopener noreferrer">Adobe Express</a>, then upload the PNG it gives you.</p>
</div>`;

/**
 * value is the logo (a PNG data address) or ""; onChange receives the new one.
 * kind is "project" or "link"; fallback is shown when there is no logo yet.
 */
export default function LogoPicker({ value, onChange, title, kind = "project", fallback }) {
  const SIZE = SIZES[kind];
  const [state, setState] = useState({}); // { file, plain, opaque, removed, busy, error }

  const run = (fn) => async (...args) => {
    setState((s) => ({ ...s, busy: true, error: "" }));
    try { await fn(...args); } catch (err) { setState((s) => ({ ...s, busy: false, error: err.message })); }
  };

  const onFile = run(async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return setState((s) => ({ ...s, busy: false }));
    const { url, hasBackground } = await prepareLogo(file, SIZE);
    onChange(url);
    setState({ file, plain: url, opaque: hasBackground });
  });

  const removeBackground = run(async () => {
    const { url, removed, hasBackground } = await prepareLogo(state.file, { ...SIZE, removeBackground: true });
    if (!removed) {
      setState((s) => ({ ...s, busy: false, error: "No plain background was found to remove. Try remove.bg instead." }));
      return;
    }
    onChange(url);
    setState((s) => ({ ...s, busy: false, removed: true, opaque: hasBackground }));
  });

  const undo = () => { onChange(state.plain); setState((s) => ({ ...s, removed: false, opaque: true, error: "" })); };
  const clear = () => { onChange(""); setState({}); };
  const label = title ? `logo for ${title}` : `${kind} logo`;

  return html`<div className=${`project-logo logo-${kind}`}>
    ${value ? html`<span className="checker checker-sm"><img src=${value} alt=${`The ${label}`} /></span>`
      : fallback && html`<span className="checker-sm logo-fallback" title="Default logo">${fallback}</span>`}
    <div className="stack-sm min0">
      <div className="row">
        <label className="btn btn-ghost btn-sm">${value ? "Replace logo" : kind === "link" ? "Use my own logo" : "Upload logo"}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label=${`Upload ${label}`} onChange=${onFile} /></label>
        ${state.file && !state.removed && html`<button type="button" className="btn btn-primary btn-sm" disabled=${state.busy} onClick=${removeBackground}>${state.busy ? "Working…" : "Remove background"}</button>`}
        ${state.removed && html`<button type="button" className="linklike" onClick=${undo}>Undo</button>`}
        ${value && html`<button type="button" className="linklike" onClick=${clear}>${kind === "link" ? "Use default logo" : "Remove logo"}</button>`}
      </div>
      ${state.error && html`<p role="alert" className="error small">${state.error}</p>`}
      ${!state.error && state.removed && html`<p role="status" className="ok small">Background removed. Check the edges look clean. If not, press Undo and try remove.bg.</p>`}
      ${!state.error && !state.removed && state.file && state.opaque && html`<p role="status" className="warn small">This picture has a background. Press Remove background.</p>`}
    </div>
  </div>`;
}
