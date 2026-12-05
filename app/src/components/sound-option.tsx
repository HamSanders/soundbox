/**
 * A sound as an option in a picker: the library row, sized for a menu. Its
 * cover (or the plain wave tile), its name, and the model and length.
 */

import { WaveTile } from "@/components/site/site-tracks";
import type { Sound } from "@/lib/api";
import { formatDuration } from "@/lib/format";
import { SQUIRCLE_BOX } from "@/lib/squircle";
import { cn } from "@/lib/utils";

export function SoundOption({ sound }: { sound: Sound }) {
  const art = (sound as Sound & { artwork?: string | null }).artwork;
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span className={cn("bg-muted flex size-10 shrink-0 items-center justify-center overflow-hidden", SQUIRCLE_BOX.thumb)}>
        {art ? <img src={art} alt="" className="size-full object-cover" /> : <WaveTile />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{sound.name}</span>
        <span className="readout text-muted-foreground block truncate">
          {sound.model} · {formatDuration(sound.duration_s)}
        </span>
      </span>
    </span>
  );
}
