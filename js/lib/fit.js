import { useLayoutEffect, useRef } from "../react.js";

/**
 * Shrinks the name until it fits on one line. A name too long for that wraps
 * onto more lines instead. Checks again whenever the page width or the text changes.
 */
export function useFitName(deps, { wrap = false } = {}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // wrap: the name may break between words; shrink only so the longest word fits.
    const fitWords = () => {
      el.style.setProperty("--fit", "1");
      el.style.whiteSpace = "normal";
      el.style.overflowWrap = "normal";
      const room = el.clientWidth, need = el.scrollWidth;
      if (need > room && room > 0) el.style.setProperty("--fit", String(Math.max(0.15, (room / need) * 0.97)));
    };
    const fit = wrap ? fitWords : () => {
      el.style.setProperty("--fit", "1");
      el.style.whiteSpace = "nowrap";
      const room = el.clientWidth, need = el.scrollWidth;
      if (need <= room || room === 0) return;
      const scale = (room / need) * 0.98;
      if (scale >= 0.6) return el.style.setProperty("--fit", String(scale));
      // Too long even when small: wrap onto more lines, sized so the longest word stays whole.
      el.style.whiteSpace = "normal";
      el.style.overflowWrap = "normal";
      const word = el.scrollWidth;
      el.style.overflowWrap = "";
      el.style.setProperty("--fit", String(Math.max(0.5, Math.min(0.85, (room / word) * 0.98))));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement);
    document.fonts?.ready.then(fit);
    // A font that arrives later (the portfolio collection loads its own) changes the width again.
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => { watch.disconnect(); document.fonts?.removeEventListener?.("loadingdone", fit); };
  }, deps);
  return ref;
}

