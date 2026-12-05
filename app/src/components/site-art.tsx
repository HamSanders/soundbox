/**
 * Pictures for the homepage's text-only sections.
 *
 * One abstract picture per slot, all in the dusk palette (warm charcoal,
 * slate, one amber light), so the page reads as one set. Every picture is cut
 * to a squircle: `corner-shape: squircle` where the browser has it, and an
 * ordinary large radius where it does not.
 */

import { assetUrl } from "@/lib/asset-url";
import { cn } from "@/lib/utils";
import { useMessages } from "@/i18n/context";

export type ArtSlot = "sfx" | "music" | "voice" | "audiobooks" | "agents" | "compare" | "questions" | "download" | "cloud";

const ALT: Record<ArtSlot, string> = {
  sfx: "Rain streaking down a dark window, one amber light behind it.",
  music: "Taut strings in close-up, one blurred as it vibrates.",
  voice: "Rings spreading across still water at dusk.",
  audiobooks: "The edges of a book's pages in close-up, one amber light between them.",
  agents: "Thin lines of light across a dark ground, one of them amber.",
  compare: "Two soft lights side by side, one slate and dim, one amber and bright.",
  questions: "A thin beam of light curving through fog.",
  download: "A single drop falling toward still water.",
  cloud: "Soft bands of cloud at dusk, out of focus.",
};

/** The squircle. The radius is the fallback's; where `corner-shape` is
 *  supported it is swapped for a larger one, because a superellipse corner
 *  starts its curve much further out than a circular one of the same size. */
const SQUIRCLE = "rounded-3xl supports-[corner-shape:squircle]:[corner-shape:squircle]";

/**
 * `card` heads a column of text that has no frame of its own. `side` is the large
 * square beside a section's text. `tile` is the small square beside a
 * section's heading. `band` runs the width of the column above a heading.
 */
const SHAPE = {
  card: "mb-2 aspect-[4/3] w-full supports-[corner-shape:squircle]:rounded-[4.5rem]",
  side: "aspect-square w-full supports-[corner-shape:squircle]:rounded-[8rem]",
  tile: "size-40 shrink-0 supports-[corner-shape:squircle]:rounded-[4rem]",
  band: "mb-10 aspect-[3/1] w-full supports-[corner-shape:squircle]:rounded-[6rem]",
} as const;

export function SiteArt({
  slot,
  shape,
  className,
}: {
  slot: ArtSlot;
  shape: keyof typeof SHAPE;
  className?: string;
}) {
  return (
    <img
      src={assetUrl(`/art/${slot}.webp`)}
      alt={(useMessages().common.art as Partial<Record<ArtSlot, string>>)[slot] ?? ALT[slot]}
      loading="lazy"
      decoding="async"
      className={cn("block object-cover", SQUIRCLE, SHAPE[shape], className)}
    />
  );
}
