/**
 * One section of the editor's right column. Every tab is built from these so
 * the column reads as one list: a typewritten label (`label-caps`) with an
 * optional action on the same line, the content under it on one left edge,
 * and a hairline between sections. No boxes inside boxes: the palette
 * separates surfaces with hairlines, not cards or shadows (see index.css,
 * "dusk log").
 */

import { cn } from "@/lib/utils";

export function PanelSection({
  title,
  action,
  children,
  className,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-border/60 space-y-3 border-t px-4 py-4 first:border-t-0", className)}>
      {title || action ? (
        <div className="flex min-h-6 items-center justify-between gap-2">
          {title ? <h3 className="label-caps text-muted-foreground">{title}</h3> : <span />}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** A labelled control: the label above, muted and small, on the same edge. */
export function PanelField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-muted-foreground text-xs">{label}</p>
      {children}
      {hint ? <p className="text-muted-foreground text-xs leading-relaxed">{hint}</p> : null}
    </div>
  );
}

/** A switch or other control on the right of a one-line label. */
export function PanelRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={cn("flex min-h-7 items-center justify-between gap-3 text-sm", className)}>{children}</label>;
}
