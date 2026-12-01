/**
 * The cards around a hero headline (the homepage and /video): real renders,
 * each one a play button the size of a card, drawn as a still of a shot the
 * sound would fit (`content/example-stills.ts`).
 *
 * On a wide window they are scattered at three sizes around the copy, with
 * the corner ones running off the edge of the section. Below that they are a
 * grid under the buttons (two across on a phone, three on a tablet), because
 * a scatter needs room either side of the headline that a smaller screen
 * does not have, and a sideways-scrolling row hides half the cards.
 *
 * With a mouse, hovering a card plays it from the top and leaving stops it; a
 * click while it plays starts it again. Touch and keyboard toggle. Browsers
 * refuse sound on hover until the visitor has clicked something on the page,
 * so a refused hover labels the card "Click to play" rather than failing.
 *
 * Motion stays local to the cursor. A card within reach of the pointer leans
 * toward it, more the closer it is, and the rest stay put; the card under the
 * pointer grows a little and its picture pushes in; a card that is sounding
 * bobs gently until it stops. The lean needs the scatter, a mouse and motion
 * allowed; the rest stops under reduced motion like every other animation.
 *
 * Playback is `useExamplePlayer`, the same player `SamplePlay` uses, so only
 * one sound is ever audible and no file is fetched before it is first asked
 * for. The playhead is a thin beak-yellow line along the card's bottom edge.
 */

import { useEffect, useRef } from "react";

import { PauseIcon, PlayIcon } from "@/lib/icons";

import { EXAMPLE_STILLS } from "@/content/example-stills";
import { type ExampleId } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { useExamplePlayer } from "@/lib/example-player";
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

/** Cards play at 60%: a hover can start a sound before anyone asked for it
 *  out loud, and it should not jump at them. */
const CARD_VOLUME = 0.6;

/** The word in a card's corner: short, since the cards are small. */
const CARD_KIND = { sfx: "SFX", music: "Music", voice: "Voice" } as const;

/** How near (px from a card's edge) the cursor must be to pull on it, and
 *  the furthest a card leans. */
const REACH = 220;
const MAX_LEAN = 12;

/** Where the lean runs: wide enough for the scatter, a mouse, motion allowed. */
const ALIVE =
  "(min-width: 1280px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** The squircle cut for a card this size (see `lib/squircle.ts`). */
const SQUIRCLE =
  "rounded-2xl supports-[corner-shape:squircle]:[corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[3rem]";

function Clip({
  id,
  place,
  showKind,
}: {
  id: ExampleId;
  place: string;
  showKind: boolean;
}) {
  const { example, playing, progress, failed, blocked, toggle, start, stop } =
    useExamplePlayer(id, {
      volume: CARD_VOLUME,
    });
  const still = EXAMPLE_STILLS[id];
  const started = playing || progress > 0;
  const Icon = playing ? PauseIcon : PlayIcon;

  return (
    <li
      className={cn(
        "pointer-events-auto relative min-w-0 hover:z-10 xl:absolute",
        place,
      )}
    >
      {/* Leans toward a nearby cursor: --lean-x / --lean-y are set per card
          by the list. */}
      <div
        className="transition-transform duration-500 ease-out"
        style={{
          transform: "translate3d(var(--lean-x, 0px), var(--lean-y, 0px), 0)",
        }}
      >
        {/* Bobs while it is sounding. */}
        <div
          className={cn(
            playing &&
              "motion-safe:animate-[sb-hero-bob_2.6s_ease-in-out_infinite]",
          )}
        >
          <button
            type="button"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") start(true);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") stop(true);
            }}
            onClick={(e) => {
              // A mouse has already started it on hover: a click means "again".
              const mouse =
                (e.nativeEvent as PointerEvent).pointerType === "mouse";
              if (mouse) start(true);
              else toggle();
            }}
            // The label carries the state, so no aria-pressed: both together are
            // read out as "Pause, pressed". A file that did not load is not
            // announced as an error: the card just stops offering to play.
            aria-label={failed ? example.title : `${playing ? "Pause" : "Play"}: ${example.title}`}
            title={example.prompt ?? example.text}
            className={`group border-border hover:border-border-strong focus-visible:ring-ring bg-dusk relative block aspect-video w-full cursor-pointer overflow-hidden border text-left transition-[border-color,scale,box-shadow] duration-300 ease-out focus-visible:ring-2 focus-visible:outline-none motion-safe:hover:scale-[1.06] motion-safe:hover:shadow-2xl ${SQUIRCLE}`}
          >
            {still ? (
              <img
                src={assetUrl(still.src)}
                alt={still.alt}
                width={640}
                height={360}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-[opacity,scale] duration-[1600ms] ease-out motion-safe:group-hover:scale-110",
                  playing ? "opacity-100" : "opacity-85 group-hover:opacity-100",
                )}
              />
            ) : null}
            {/* A scrim so the white text reads on any frame. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40"
            />
            {(blocked && !playing && !failed) || showKind ? (
              <span className="label-caps absolute top-2.5 left-3 text-white/80">
                {blocked && !playing && !failed ? "Click to play" : (still?.tag ?? CARD_KIND[example.kind])}
              </span>
            ) : null}
            {/* No play button for a file that did not load; nothing else changes. */}
            <span
              hidden={failed}
              aria-hidden="true"
              className={cn(
                "absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full transition-colors",
                playing
                  ? "bg-white text-black"
                  : "bg-black/55 text-white group-hover:bg-black/70",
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
        </div>
      </div>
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
  const list = useRef<HTMLUListElement>(null);

  // Pull on the cards near the cursor only: each card within REACH of the
  // pointer leans toward it, scaled by how close it is. One rAF per frame.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const mq = window.matchMedia(ALIVE);
    let frame = 0;
    let px = 0;
    let py = 0;
    let away = true;
    const apply = () => {
      frame = 0;
      for (const li of el.children as HTMLCollectionOf<HTMLElement>) {
        let lx = 0;
        let ly = 0;
        if (!away && mq.matches) {
          const r = li.getBoundingClientRect();
          // Distance from the cursor to the card's edge (0 when over it).
          const ex = Math.max(r.left - px, 0, px - r.right);
          const ey = Math.max(r.top - py, 0, py - r.bottom);
          const pull = Math.max(0, 1 - Math.hypot(ex, ey) / REACH);
          const dx = px - (r.left + r.width / 2);
          const dy = py - (r.top + r.height / 2);
          const d = Math.hypot(dx, dy) || 1;
          lx = (dx / d) * MAX_LEAN * pull;
          ly = (dy / d) * MAX_LEAN * pull;
        }
        li.style.setProperty("--lean-x", `${lx.toFixed(1)}px`);
        li.style.setProperty("--lean-y", `${ly.toFixed(1)}px`);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !mq.matches) return;
      px = e.clientX;
      py = e.clientY;
      away = false;
      schedule();
    };
    const onLeave = () => {
      away = true;
      schedule();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ul
      ref={list}
      aria-label={label}
      className={cn(
        "grid grid-cols-2 gap-3 px-4 pb-10 sm:grid-cols-3",
        // Above the headline's box (which is z-10 and taller than its text), but
        // see-through to the pointer except on the cards themselves.
        "xl:pointer-events-none xl:absolute xl:inset-0 xl:z-20 xl:block xl:p-0",
        className,
      )}
    >
      {ids.slice(0, SLOTS.length).map((id, i) => (
        <Clip key={id} id={id} place={SLOTS[i]} showKind={showKind} />
      ))}
    </ul>
  );
}
