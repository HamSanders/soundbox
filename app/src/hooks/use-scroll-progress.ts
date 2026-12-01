/**
 * Turns "how far has the user scrolled through this element" into a number
 * from 0 to 1 — the primitive the marketing site's scroll-reveal sections
 * (`components/scroll-stage.tsx` and everything built on it) are driven by.
 *
 * Deliberately not `IntersectionObserver`. That answers "is it visible" in
 * discrete steps, which is right for the docs sidebar's scroll-spy
 * (`site/src/docs/shell.tsx`) but wrong here: a reveal that advances a clip at
 * a time needs a continuous value tracking exactly where the pointer is
 * inside the element, not a handful of visibility thresholds. So this is a
 * scroll listener, throttled to one measurement per frame with `rAF` — cheap
 * enough (one `getBoundingClientRect` call) that a plain listener beats the
 * complexity of trying to make an observer do a scrollbar's job.
 *
 * No `prefers-reduced-motion` branch: unlike an autoplaying animation, this
 * motion is the user's own scrolling being reflected back at them, not
 * something the page started on its own. Suppressing it would mean a
 * reduced-motion visitor scrolls past a section that never changes at all,
 * which is a worse experience than the plain content it decorates deserves.
 * What *does* have to respect reduced motion is any transition an element
 * built on top of this applies — see `components/reveal-*` for how those
 * guard themselves.
 */

import { useEffect, useRef, useState } from "react";

/**
 * The element that scrolls `el`, or null for the window. On most of the site
 * that is the window; on /music and /sfx the page panel scrolls instead
 * (`SitePanel`, `fit="viewport"`), so a measurement against the window would
 * never move there.
 */
export function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const { overflowY } = getComputedStyle(p);
    if ((overflowY === "auto" || overflowY === "scroll") && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/** Where the scroller's visible area starts (from the window's top) and how
 *  tall it is. */
export function scrollViewport(scroller: HTMLElement | null): { top: number; height: number } {
  if (!scroller) return { top: 0, height: window.innerHeight };
  const r = scroller.getBoundingClientRect();
  return { top: r.top, height: scroller.clientHeight };
}

/** 0 while the element's top has not yet reached the top of the viewport, 1
 *  once its bottom has reached the bottom — so the element's own height is
 *  what sets how much scrolling "using" it costs, same as any content. */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const view = scrollViewport(scrollParent(el));
      const top = rect.top - view.top;
      const total = rect.height - view.height;
      // An element shorter than the viewport has no scroll range to measure
      // against; it is simply "not yet" or "past", based on which side of the
      // viewport its top has crossed.
      const raw = total > 0 ? -top / total : top <= 0 ? 1 : 0;
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    // Capture, so a panel scrolling (scroll events do not bubble) is heard
    // as well as the window.
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { ref, progress };
}
