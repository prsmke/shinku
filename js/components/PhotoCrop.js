import { html, useEffect, useRef, useState } from "../react.js";

const FRAME = 240; // size of the crop window on screen, in pixels
const OUT = 400; // size of the saved picture in pixels
const MAX_ZOOM = 4;

/**
 * Lets the customer zoom and drag a picture inside a circle or rounded square,
 * then saves the visible part as a 400 x 400 JPEG.
 */
export default function PhotoCrop({ src, round = true, onApply, onCancel, onError }) {
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const frame = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    const i = new Image();
    i.onload = () => { setImg(i); setZoom(1); setPos({ x: 0, y: 0 }); };
    i.onerror = () => onError?.("That file is not a readable image.");
    i.src = src;
  }, [src]);

  // Size of the picture on screen at a given zoom; at zoom 1 it just covers the frame.
  const size = (z) => {
    const base = FRAME / Math.min(img.naturalWidth, img.naturalHeight);
    return { w: img.naturalWidth * base * z, h: img.naturalHeight * base * z };
  };
  // Keeps the picture covering the whole frame, so no empty corners are saved.
  const clamp = (p, z) => {
    const { w, h } = size(z);
    const mx = (w - FRAME) / 2, my = (h - FRAME) / 2;
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  };
  const zoomTo = (z) => {
    const next = Math.max(1, Math.min(MAX_ZOOM, z));
    setZoom(next);
    setPos((p) => clamp({ x: (p.x * next) / zoom, y: (p.y * next) / zoom }, next));
  };

  // Mouse wheel / trackpad zoom. Added by hand so the page does not scroll at the same time.
  useEffect(() => {
    const el = frame.current;
    if (!el || !img) return;
    const wheel = (e) => { e.preventDefault(); zoomTo(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  });

  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, x: pos.x, y: pos.y };
  };
  const move = (e) => {
    const d = drag.current;
    if (d) setPos(clamp({ x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy }, zoom));
  };
  const up = () => { drag.current = null; };
  const key = (e) => {
    const step = e.shiftKey ? 20 : 6;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) { e.preventDefault(); setPos((p) => clamp({ x: p.x + moves[e.key][0], y: p.y + moves[e.key][1] }, zoom)); }
    if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomTo(zoom + 0.2); }
    if (e.key === "-") { e.preventDefault(); zoomTo(zoom - 0.2); }
  };

  const apply = () => {
    const { w, h } = size(zoom);
    const r = OUT / FRAME;
    const cv = Object.assign(document.createElement("canvas"), { width: OUT, height: OUT });
    const g = cv.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, OUT, OUT);
    g.imageSmoothingQuality = "high";
    g.drawImage(img, ((FRAME - w) / 2 + pos.x) * r, ((FRAME - h) / 2 + pos.y) * r, w * r, h * r);
    onApply(cv.toDataURL("image/jpeg", 0.82));
  };

  if (!img) return html`<div className="crop"><p className="muted small">Loading picture…</p></div>`;
  const { w, h } = size(zoom);

  return html`<div className="crop">
    <div
      ref=${frame}
      className=${`crop-frame${round ? " round" : ""}`}
      style=${{ width: FRAME, height: FRAME }}
      tabIndex="0"
      role="application"
      aria-label="Photo position. Drag or use arrow keys to move, plus and minus to zoom."
      onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up} onKeyDown=${key}
    >
      <img src=${src} alt="" draggable="false" style=${{ width: w, height: h, transform: `translate(${(FRAME - w) / 2 + pos.x}px, ${(FRAME - h) / 2 + pos.y}px)` }} />
    </div>
    <div className="crop-zoom">
      <button type="button" className="crop-step" aria-label="Zoom out" disabled=${zoom <= 1} onClick=${() => zoomTo(zoom - 0.2)}>−</button>
      <input type="range" aria-label="Zoom" min="1" max=${MAX_ZOOM} step="0.01" value=${zoom} onChange=${(e) => zoomTo(Number(e.target.value))} />
      <button type="button" className="crop-step" aria-label="Zoom in" disabled=${zoom >= MAX_ZOOM} onClick=${() => zoomTo(zoom + 0.2)}>+</button>
    </div>
    <p className="muted small">Drag to move the picture. Use the slider or scroll to zoom.</p>
    <div className="row">
      <button type="button" className="btn btn-primary btn-sm" onClick=${apply}>Use this crop</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick=${() => { setZoom(1); setPos({ x: 0, y: 0 }); }}>Reset</button>
      <button type="button" className="linklike" onClick=${onCancel}>Cancel</button>
    </div>
  </div>`;
}
