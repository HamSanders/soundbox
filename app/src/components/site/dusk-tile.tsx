/**
 * Stand-in art for a sound effect collection with no cover photo yet.
 *
 * The cover photos are quiet dusk pictures: warm charcoal and slate, one small
 * amber light. `ProjectThumb`'s per-name hue gradient (green, purple, teal…)
 * sat next to them on /sfx like a different site, so the collections without a
 * photo get this instead: the same charcoal-to-slate dusk and one flat dot of
 * `signal`, the brand's only colour, placed per name so a row of them does not
 * read as one tile repeated. Dark in both themes, as the photos are.
 */

import { cn } from "@/lib/utils";

function nameHash(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

export function DuskTile({ name, className }: { name: string; className?: string }) {
  const hash = nameHash(name);
  // Keep the dot off the edges and below the middle, where the photos'
  // lights tend to sit: x 28–72%, y 46–70%.
  const x = 28 + (hash % 45);
  const y = 46 + ((hash >>> 8) % 25);
  // The horizon's height moves a little too, so the tiles differ in shape.
  const horizon = 52 + ((hash >>> 16) % 14);

  return (
    <div
      aria-hidden="true"
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `linear-gradient(180deg, #2b3138 0%, #23272b ${horizon - 12}%, #1d1c1a ${horizon}%, #161513 100%)`,
      }}
    >
      <span
        className="bg-signal absolute size-[3.5%] min-h-1.5 min-w-1.5 -translate-1/2 rounded-full"
        style={{ left: `${x}%`, top: `${y}%` }}
      />
    </div>
  );
}
