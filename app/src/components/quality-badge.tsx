/**
 * The automatic quality check's verdict on one sound, when it failed.
 *
 * Quiet on purpose: a danger LED and one word in the danger colour, no fill
 * behind the text (the dusk-log rule), and nothing at all for a pass or a
 * warning. A warning ("hot", "clicks") is often the sound doing what it was
 * asked; a failure (silent, clipped, garbled, blown out) never is. The full
 * reasons are in the tooltip.
 */

import type { SoundQa } from "@/lib/api";
import { cn } from "@/lib/utils";

/** One word for the first failure, in the order the server lists them. */
export function qualityLabel(qa: SoundQa): string {
  const first = qa.reasons[0] ?? "";
  // Faults from one line of a dialogue arrive as "line 2: silent".
  const reason = first.replace(/^line \d+: /, "");
  if (reason === "silent") return "Silent";
  if (reason === "empty render") return "Empty";
  if (reason.startsWith("clipped")) return "Clipped";
  if (reason.startsWith("garbled")) return "Garbled";
  if (/true peak|over full scale|blown out/.test(reason)) return "Too loud";
  return "Check failed";
}

/** The sentence behind the badge: what was found, and whether Mirli already tried again. */
export function qualityTitle(qa: SoundQa): string {
  const found = qa.reasons.filter(Boolean).join("; ");
  const retry = qa.retried ? " Mirli already made it twice; generate again with another seed." : " Generate it again.";
  return `Quality check failed: ${found}.${retry}`;
}

export function QualityBadge({
  qa,
  compact = false,
  className,
}: {
  qa?: SoundQa | null;
  /** Just the LED, for rows too narrow for a word. */
  compact?: boolean;
  className?: string;
}) {
  if (!qa || qa.verdict !== "fail") return null;
  const title = qualityTitle(qa);
  return (
    <span
      data-tour="qa-badge"
      className={cn("text-danger inline-flex shrink-0 items-center gap-1 text-xs", className)}
      title={title}
      role="img"
      aria-label={title}
    >
      <span className="sb-led size-1.5" aria-hidden="true" />
      {!compact && <span aria-hidden="true">{qualityLabel(qa)}</span>}
    </span>
  );
}
