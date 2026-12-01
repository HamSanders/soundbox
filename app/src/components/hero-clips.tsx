/**
 * The cards around a hero headline (the homepage and /video): real renders,
 * each one a play button the size of a card, drawn as a still of a shot the
 * sound would fit (`content/example-stills.ts`).
 *
 * On a wide window they are scattered at three sizes around the copy, with
 * the corner ones running off the edge of the section. Below that they are
 * one row that scrolls sideways under the buttons, because a scatter needs
 * room either side of the headline that a tablet or a phone does not have.
 *
 * Playback is `useExamplePlayer`, the same player `SamplePlay` uses, so only
 * one sound is ever audible and no file is fetched before its first press.
 * The playhead is a thin beak-yellow line along the card's bottom edge.
 */

import { PauseIcon, PlayIcon } from "@/lib/icons";

import { EXAMPLE_STILLS } from "@/content/example-stills";
import { type ExampleId } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { KIND_WORD, useExamplePlayer } from "@/lib/example-player";
import { cn } from "@/lib/utils";

/**
 * The scatter starts at `xl` (1280px): narrower than that and the cards would sit on
 * the headline, so they line up in a row instead. The breakpoint is written
 * out in every class below because Tailwind only finds whole class names.
 *
 * One slot per card, in the order the ids are passed: the slot's corner and
 * width inside the hero (which is 780px tall at this size). The second and
 * fifth are the large cards.
 */
const SLOTS = [
  "xl:top-11 xl:left-[22%] xl:w-[16.5%]",
  "xl:-top-2.5 xl:left-[71.5%] xl:w-[27%]",
  "xl:top-[286px] xl:left-[7%] xl:w-[17%]",
  "xl:top-[390px] xl:left-[76%] xl:w-[19%]",
  "xl:-bottom-2.5 xl:left-[9%] xl:w-[27%]",
  "xl:top-[640px] xl:left-[62%] xl:w-[16%]",
];

function Clip({ id, place, showKind }: { id: ExampleId; place: string; showKind: boolean }) {
  const { example, playing, progress, failed, toggle } = useExamplePlayer(id);
  const still = EXAMPLE_STILLS[id];
  const started = playing || progress > 0;
  const Icon = playing ? PauseIcon : PlayIcon;

  return (
    <li className={cn("w-64 shrink-0 snap-start xl:absolute", place)}>
      <button
        type="button"
        onClick={toggle}
        // The label carries the state, so no aria-pressed: both together are
        // read out as "Pause, pressed". A failed load is part of the name,
        // because a button's label replaces whatever text is inside it.
        aria-label={
          failed
            ? `${example.title}: the audio did not load`
            : `${playing ? "Pause" : "Play"}: ${example.title}`
        }
        title={example.prompt ?? example.text}
        className="group border-border hover:border-border-strong focus-visible:ring-ring bg-dusk relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl border text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        {still ? (
          <img
            src={assetUrl(still.src)}
            alt={still.alt}
            width={640}
            height={360}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity",
              playing ? "opacity-100" : "opacity-85 group-hover:opacity-100",
            )}
          />
        ) : null}
        {/* A scrim so the white text reads on any frame. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40"
        />
        {showKind || failed ? (
          <span className="label-caps absolute top-2.5 left-3 text-white/80">
            {failed ? "The audio did not load." : KIND_WORD[example.kind]}
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full transition-colors",
            playing ? "bg-white text-black" : "bg-black/55 text-white group-hover:bg-black/70",
          )}
        >
          <Icon className={cn("size-4", !playing && "translate-x-px")} />
        </span>
        <span className="absolute inset-x-3 bottom-2.5 truncate text-sm font-semibold text-white">
          {example.title}
        </span>
        <span
          aria-hidden="true"
          className="bg-signal absolute bottom-0 left-0 h-0.5"
          style={{ width: `${started ? progress * 100 : 0}%` }}
        />
      </button>
    </li>
  );
}

export function HeroClips({
  ids,
  label = "Sounds made with Mirli",
  showKind = true,
  className,
}: {
  ids: readonly ExampleId[];
  /** The list's accessible name. */
  label?: string;
  /** Show "Sound effect", "Music" or "Voice" on each card. Off where every
   *  card is the same kind. */
  showKind?: boolean;
  className?: string;
}) {
  return (
    <ul
      aria-label={label}
      className={cn(
        "flex snap-x gap-3 overflow-x-auto px-4 pb-10",
        "xl:absolute xl:inset-0 xl:block xl:overflow-visible xl:p-0",
        className,
      )}
    >
      {ids.slice(0, SLOTS.length).map((id, i) => (
        <Clip key={id} id={id} place={SLOTS[i]} showKind={showKind} />
      ))}
    </ul>
  );
}
