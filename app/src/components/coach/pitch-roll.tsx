/**
 * The coach's piano roll: the line to sing scrolling in from the right, your
 * voice as a trace through it, and the note you are on right now.
 *
 * Drawn on a canvas every frame from `CoachEngine.live`, never through React
 * state. Colours are the theme's own tokens, read from the document, so it
 * follows light and dark like everything else; the trace is `--signal`, the
 * one colour in the app that means "live".
 */

import { useEffect, useRef } from "react";

import type { CoachEngine, Segment } from "@/lib/coach-engine";
import { isBlackKey, noteName } from "@/lib/vocal-coach";
import { cn } from "@/lib/utils";

interface Palette {
  field: string;
  lane: string;
  line: string;
  label: string;
  signal: string;
  fg: string;
  ok: string;
}

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (n: string) => css.getPropertyValue(n).trim();
  return {
    field: v("--field"),
    lane: v("--muted"),
    line: v("--border-strong") || v("--border"),
    label: v("--muted-foreground"),
    signal: v("--signal"),
    fg: v("--foreground"),
    ok: v("--ok"),
  };
}

export function PitchRoll({
  engine,
  low,
  high,
  className,
}: {
  engine: CoachEngine;
  low: number;
  high: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const cents = useRef<HTMLDivElement>(null);
  const banner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const g = el.getContext("2d");
    if (!g) return;
    let raf = 0;
    let palette = readPalette(el);
    // A theme switch changes the tokens under us; re-read on any class or
    // attribute change on <html>, which is where next-themes writes it.
    const mo = new MutationObserver(() => (palette = readPalette(el)));
    mo.observe(document.documentElement, { attributes: true });

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const live = engine.live;
      const now = engine.now();
      const dpr = window.devicePixelRatio || 1;
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) {
        el.width = Math.round(W * dpr);
        el.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const C = palette;

      // The rows are your range, widened to fit what the step asks for.
      let tMin = Infinity;
      let tMax = -Infinity;
      for (const s of live.targets) {
        for (const m of s.glide ? s.pts.map((p) => p.m) : [s.m]) {
          tMin = Math.min(tMin, m);
          tMax = Math.max(tMax, m);
        }
      }
      const lo = Math.floor(Math.min(low, tMin)) - 3;
      const hi = Math.ceil(Math.max(high, tMax)) + 3;
      const rows = hi - lo + 1;
      const rowH = H / rows;
      const y = (m: number) => H - (m - lo + 0.5) * rowH;
      const nowX = W * 0.68;
      const pps = nowX / 6;
      const x = (t: number) => nowX + (t - now) * pps;

      g.fillStyle = C.field;
      g.fillRect(0, 0, W, H);
      for (let m = lo; m <= hi; m++) {
        if (isBlackKey(m)) {
          g.globalAlpha = 0.55;
          g.fillStyle = C.lane;
          g.fillRect(0, y(m) - rowH / 2, W, rowH);
          g.globalAlpha = 1;
        }
        if (m % 12 === 0) {
          g.fillStyle = C.line;
          g.fillRect(0, y(m) + rowH / 2 - 0.5, W, 1);
        }
        if (m % 12 === 0 || m === low || m === high) {
          g.fillStyle = C.label;
          g.font = "10px 'JetBrains Mono Variable', ui-monospace, monospace";
          g.textBaseline = "middle";
          g.fillText(noteName(m), 6, y(m));
        }
      }
      // Your range, as a band on the right edge.
      g.fillStyle = C.signal;
      g.globalAlpha = 0.5;
      g.fillRect(W - 4, y(high) - rowH / 2, 4, y(low) - y(high) + rowH);
      g.globalAlpha = 1;

      for (const s of live.targets) drawSegment(g, s, x, y, rowH, C, W);

      g.fillStyle = C.label;
      g.globalAlpha = 0.6;
      g.fillRect(nowX, 0, 1, H);
      g.globalAlpha = 1;

      // You.
      g.strokeStyle = C.signal;
      g.lineWidth = 2.5;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.beginPath();
      let prev: { t: number } | null = null;
      for (const h of live.history) {
        if (h.m === null || h.m < lo - 1 || h.m > hi + 1) {
          prev = null;
          continue;
        }
        const px = x(h.t);
        const py = y(h.m);
        if (prev && h.t - prev.t < 0.1) g.lineTo(px, py);
        else g.moveTo(px, py);
        prev = h;
      }
      g.stroke();
      const last = live.history[live.history.length - 1];
      if (last && last.m !== null && now - last.t < 0.2) {
        g.fillStyle = C.signal;
        g.beginPath();
        g.arc(nowX, y(last.m), 5, 0, Math.PI * 2);
        g.fill();
      }

      // The readouts, written straight to the DOM for the same reason.
      if (note.current && cents.current) {
        const m = live.note;
        if (m === null || now - (last?.t ?? 0) > 0.2) {
          note.current.textContent = "";
          cents.current.textContent = " ";
        } else {
          const n = Math.round(m);
          const c = Math.round((m - n) * 100);
          note.current.textContent = noteName(n);
          cents.current.textContent = `${c >= 0 ? "+" : ""}${c} cents`;
        }
      }
      if (banner.current) {
        const b = live.banner?.(now) ?? null;
        banner.current.hidden = !b;
        if (b) {
          banner.current.textContent = b.label;
          banner.current.dataset.sing = b.sing ? "true" : "false";
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
    };
  }, [engine, low, high]);

  return (
    <div className={cn("bg-field relative overflow-hidden", className)}>
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-label="Live pitch on a piano roll" />
      <div
        ref={banner}
        hidden
        className="bg-card/90 text-foreground data-[sing=true]:bg-signal absolute top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-sm font-semibold shadow-sm data-[sing=true]:text-black"
      />
      <div className="pointer-events-none absolute top-3 right-4 text-right">
        <div ref={note} className="font-display text-foreground min-h-12 text-5xl leading-none font-extrabold tabular-nums" />
        <div ref={cents} className="readout text-muted-foreground mt-1">
          {" "}
        </div>
      </div>
    </div>
  );
}

function drawSegment(
  g: CanvasRenderingContext2D,
  s: Segment,
  x: (t: number) => number,
  y: (m: number) => number,
  rowH: number,
  C: Palette,
  W: number,
) {
  const sing = s.kind === "sing";
  if (s.glide) {
    const path = () => {
      g.beginPath();
      s.pts.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.m)) : g.moveTo(x(p.t), y(p.m))));
    };
    g.lineCap = "round";
    g.strokeStyle = sing ? C.ok : C.label;
    g.globalAlpha = sing ? 0.3 : 0.22;
    g.lineWidth = Math.max(6, rowH * 0.8);
    path();
    g.stroke();
    g.globalAlpha = 1;
    if (sing) {
      g.lineWidth = 1.5;
      path();
      g.stroke();
    }
    return;
  }
  const x0 = x(s.t0);
  const x1 = x(s.t1);
  if (x1 < 0 || x0 > W) return;
  const top = y(s.m) - rowH * 0.42;
  g.fillStyle = sing ? C.ok : C.label;
  g.globalAlpha = sing ? 0.3 : 0.22;
  g.fillRect(x0, top, x1 - x0, rowH * 0.84);
  g.globalAlpha = 1;
  if (sing) {
    g.strokeStyle = C.ok;
    g.lineWidth = 1.5;
    g.strokeRect(x0, top, x1 - x0, rowH * 0.84);
  }
}
