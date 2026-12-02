/**
 * The small instruments around the coach: the input meter, the keyboard of
 * what you have sung, the dataset strip, the epoch grid, and the panel shell
 * they sit in.
 *
 * Every colour is a theme token. The one bright colour is `signal`: it marks
 * your voice (the meter, the sung keys, the takes) and nothing else, so the
 * eye can find "me" on any of them.
 */

import { useEffect, useRef, type ReactNode } from "react";

import type { CoachEngine } from "@/lib/coach-engine";
import type { LucideIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { isBlackKey, noteName } from "@/lib/vocal-coach";

/** The artifact-panel shell: a card with a header row and a body under a
 *  hairline, as the studio's panel stack draws them. */
export function Panel({
  icon: Icon,
  title,
  trailing,
  children,
  className,
  bodyClassName,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("border-border bg-card flex min-w-0 flex-col overflow-hidden rounded-xl border", className)}>
      <header className="flex min-h-9 shrink-0 items-center gap-2 px-3 py-1.5">
        {Icon && <Icon className="text-muted-foreground size-3.5 shrink-0" aria-hidden="true" />}
        <h2 className="label-caps text-muted-foreground min-w-0 flex-1 truncate">{title}</h2>
        {trailing}
      </header>
      <div className={cn("border-border/60 min-h-0 flex-1 border-t", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Input level, -60 to 0 dBFS, with a held peak that turns red at clipping. */
export function LevelMeter({ engine, className }: { engine: CoachEngine; className?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const hold = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const pct = (p: number) => Math.max(0, Math.min(100, ((20 * Math.log10(Math.max(p, 1e-5)) + 60) / 60) * 100));
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { peak, peakHold } = engine.live;
      const clip = peakHold > 0.98;
      if (bar.current) bar.current.style.width = `${pct(peak)}%`;
      if (hold.current) {
        hold.current.style.left = `${pct(peakHold)}%`;
        hold.current.dataset.clip = String(clip);
      }
      if (label.current) {
        const db = 20 * Math.log10(Math.max(peakHold, 1e-5));
        label.current.textContent = !engine.micOn ? "off" : clip ? "CLIP" : db < -59 ? "—" : `${db.toFixed(0)} dB`;
        label.current.dataset.clip = String(clip);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [engine]);
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="bg-muted relative h-2 flex-1 overflow-hidden rounded-full">
        {/* The green-to-red zones, faint, so a level reads at a glance. */}
        <div className="bg-ok/15 absolute inset-y-0 left-[50%] w-[40%]" />
        <div className="bg-danger/20 absolute inset-y-0 right-0 w-[10%]" />
        <div ref={bar} className="bg-signal absolute inset-y-0 left-0 w-0 rounded-full transition-[width] duration-75" />
        <div ref={hold} className="bg-foreground data-[clip=true]:bg-danger absolute inset-y-0 w-0.5" />
      </div>
      <span ref={label} className="readout text-muted-foreground data-[clip=true]:text-danger w-12 text-right whitespace-nowrap tabular-nums">
        off
      </span>
    </div>
  );
}

/**
 * A keyboard across your range, each key lit by how many seconds you have
 * sung on it. Thin keys are the ones to sing more on.
 */
export function CoverageKeys({
  coverage,
  low,
  high,
  marker,
  className,
}: {
  /** Voiced seconds per MIDI note. */
  coverage: Record<number, number>;
  low: number;
  high: number;
  /** A note to mark under the keys: the trained voice's centre. */
  marker?: number | null;
  className?: string;
}) {
  const lo = Math.min(low, high) - 4;
  const hi = Math.max(low, high) + 4;
  const keys = Array.from({ length: hi - lo + 1 }, (_, j) => lo + j);
  const max = Math.max(4, ...Object.values(coverage));
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex h-14 gap-px" role="img" aria-label={`Seconds sung per note from ${noteName(lo)} to ${noteName(hi)}`}>
        {keys.map((m) => {
          const s = coverage[m] ?? 0;
          const inRange = m >= low && m <= high;
          return (
            <div
              key={m}
              title={`${noteName(m)}: ${s ? `${s.toFixed(1)} s sung` : "not sung yet"}`}
              className={cn(
                "relative flex-1 overflow-hidden rounded-b-sm",
                isBlackKey(m) ? "bg-muted-foreground/35 mb-4" : "bg-muted",
                !inRange && "opacity-40",
              )}
            >
              <div
                className="bg-signal absolute inset-x-0 bottom-0"
                style={{ height: `${Math.round((Math.min(s, max) / max) * 100)}%`, opacity: s ? 0.35 + 0.65 * (s / max) : 0 }}
              />
              {marker !== undefined && marker !== null && Math.round(marker) === m && (
                <div className="bg-foreground absolute inset-x-0 bottom-0 h-1" />
              )}
            </div>
          );
        })}
      </div>
      <div className="readout text-muted-foreground relative h-4">
        {keys
          .filter((m) => m % 12 === 0 || m === low || m === high)
          .map((m) => (
            <span
              key={m}
              className={cn("absolute -translate-x-1/2", (m === low || m === high) && "text-foreground")}
              style={{ left: `${((m - lo + 0.5) / keys.length) * 100}%` }}
            >
              {noteName(m)}
            </span>
          ))}
      </div>
    </div>
  );
}

/**
 * The training set at a glance: one block per take, as wide as it is long,
 * the sung part of it in signal; ticks at the 1-minute floor and the
 * 10-minute "plenty".
 */
export function DatasetStrip({
  takes,
  goalS = 600,
  minS = 60,
  className,
}: {
  takes: { id: string; seconds: number; voiced: number | null }[];
  goalS?: number;
  minS?: number;
  className?: string;
}) {
  const total = takes.reduce((n, t) => n + t.seconds, 0);
  const span = Math.max(goalS, total);
  return (
    <div className={cn("space-y-1", className)}>
      <div className="bg-muted relative flex h-5 overflow-hidden rounded-md">
        {takes.map((t) => (
          <div
            key={t.id}
            className="border-card relative h-full border-r-2 last:border-r-0"
            style={{ width: `${(t.seconds / span) * 100}%` }}
            title={`${Math.round(t.seconds)} s${t.voiced !== null ? `, ${Math.round(t.voiced)} s sung` : ""}`}
          >
            <div className="bg-signal/30 absolute inset-0" />
            {t.voiced !== null && (
              <div
                className="bg-signal absolute inset-y-0 left-0"
                style={{ width: `${Math.min(100, (t.voiced / Math.max(0.1, t.seconds)) * 100)}%` }}
              />
            )}
          </div>
        ))}
        <div className="bg-foreground/50 absolute inset-y-0 w-px" style={{ left: `${(minS / span) * 100}%` }} />
        <div className="bg-foreground/50 absolute inset-y-0 w-px" style={{ left: `${(goalS / span) * 100}%` }} />
      </div>
      <div className="readout text-muted-foreground relative h-4">
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(minS / span) * 100}%` }}>
          1 min
        </span>
        <span className="absolute -translate-x-full whitespace-nowrap" style={{ left: `${(goalS / span) * 100}%` }}>
          10 min
        </span>
      </div>
    </div>
  );
}

/** Training as a grid of epochs, filling in as they finish. */
export function EpochGrid({ epochs, done, className }: { epochs: number; done: number; className?: string }) {
  // One cell per epoch reads best up to ~200; past that each cell is several.
  const cells = Math.min(200, epochs);
  const per = epochs / cells;
  const lit = Math.floor(done / per);
  return (
    <div
      className={cn("grid gap-0.5", className)}
      style={{ gridTemplateColumns: "repeat(25, minmax(0, 1fr))" }}
      role="img"
      aria-label={`Epoch ${done} of ${epochs}`}
    >
      {Array.from({ length: cells }, (_, i) => (
        <div
          key={i}
          className={cn(
            "aspect-square rounded-[2px]",
            i < lit ? "bg-signal" : i === lit ? "bg-signal/50 animate-pulse" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}
