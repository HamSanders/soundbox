/**
 * /video: an ad for Mirli's sound effects, aimed at people who cut video.
 *
 * The header is the homepage's: the same box, type scale and scatter of
 * cards around the headline (see `components/hero-clips.tsx`). Here each card
 * is a still from a shot that needs a sound, and pressing it plays a real
 * render from `content/examples.ts` that fits the shot. The stills are
 * generated placeholders for frames from real videos, in the site's art style
 * (`public/art`); swap them for real screengrabs when there are some.
 *
 * What the page does not say: Mirli does not take a video in and hand a
 * soundtrack back. You describe the moment and drop the WAV on your timeline.
 */

import { Link } from "react-router-dom";

import { DownloadButton } from "@/components/download-cta";
import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { type ExampleId } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { useExamplePlayer } from "@/lib/example-player";
import { PauseIcon, PlayIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------- data */

interface Shot {
  sound: ExampleId;
  still: string;
  /** What is in the frame, for anyone who cannot see it. */
  alt: string;
}

/** In slot order; the second and fifth slots are the large cards. */
const SHOTS: Shot[] = [
  { sound: "chip-impact", still: "/art/video/crate-drop.webp", alt: "A wooden crate landing on a warehouse floor" },
  { sound: "door-heavy-vault", still: "/art/video/vault-door.webp", alt: "A round steel vault door swinging open" },
  { sound: "chip-footsteps", still: "/art/video/boots-gravel.webp", alt: "Boots on a wet gravel path at night" },
  { sound: "laser-plasma-bolt", still: "/art/video/plasma-bolt.webp", alt: "A plasma bolt down a dark spaceship corridor" },
  { sound: "chip-ambience", still: "/art/video/rain-tin-roof.webp", alt: "A tin-roofed shed in heavy rain" },
  { sound: "chip-machinery", still: "/art/video/freight-lift.webp", alt: "An old freight lift in a brick shaft" },
];

/**
 * The homepage's slots (`hero-clips.tsx`), so the two headers match. The
 * scatter starts at `xl`; below that the cards are one row that scrolls.
 */
const SLOTS = [
  "xl:top-11 xl:left-[22%] xl:w-[16.5%]",
  "xl:-top-2.5 xl:left-[71.5%] xl:w-[27%]",
  "xl:top-[286px] xl:left-[7%] xl:w-[17%]",
  "xl:top-[390px] xl:left-[76%] xl:w-[19%]",
  "xl:-bottom-2.5 xl:left-[9%] xl:w-[27%]",
  "xl:top-[640px] xl:left-[62%] xl:w-[16%]",
];

const STEPS = [
  {
    title: "Watch your cut",
    body: "Note the moments that sound flat: a door, footsteps, rain outside, a hit.",
  },
  {
    title: "Describe the moment",
    body: "Type what is on screen, like “heavy steel vault door, slow swing”. Not right? Run it again for another take.",
  },
  {
    title: "Drop it on your timeline",
    body: "Every sound lands in your library as a WAV, ready for Premiere, Resolve, CapCut or whatever you edit in.",
  },
];

/* ------------------------------------------------------------------ cards */

function StillCard({ shot, place }: { shot: Shot; place: string }) {
  const { example, playing, progress, failed, toggle } = useExamplePlayer(shot.sound);
  const Icon = playing ? PauseIcon : PlayIcon;

  return (
    <li className={cn("w-64 shrink-0 snap-start xl:absolute", place)}>
      <button
        type="button"
        onClick={toggle}
        aria-label={
          failed
            ? `${example.title}: the audio did not load`
            : `${playing ? "Pause" : "Play"} the sound: ${example.title}`
        }
        title={example.prompt}
        className="group border-border hover:border-border-strong focus-visible:ring-ring bg-dusk relative block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl border text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <img
          src={assetUrl(shot.still)}
          alt={shot.alt}
          width={640}
          height={360}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity",
            playing ? "opacity-100" : "opacity-85 group-hover:opacity-100",
          )}
        />
        {/* A scrim so the white label reads on any frame. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 to-transparent"
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full transition-colors",
            playing ? "bg-white text-black" : "bg-black/55 text-white group-hover:bg-black/70",
          )}
        >
          <Icon className={cn("size-4", !playing && "translate-x-px")} />
        </span>
        <span className="absolute inset-x-3 bottom-2.5 flex items-baseline justify-between gap-2 text-white">
          <span className="truncate text-sm font-semibold">{example.title}</span>
          {failed ? <span className="label-caps shrink-0">Did not load</span> : null}
        </span>
        {/* The playhead: a thin beak-yellow line along the bottom edge. */}
        <span
          aria-hidden="true"
          className="bg-signal absolute bottom-0 left-0 h-0.5"
          style={{ width: `${(playing || progress > 0 ? progress : 0) * 100}%` }}
        />
      </button>
    </li>
  );
}

/* ------------------------------------------------------------------- page */

export function VideoPage() {
  return (
    <main id="main">
      <SeoHead
        title="Sound effects for video | Mirli"
        description="Describe what is on screen and Mirli makes the sound effect: footsteps, doors, rain, machines, impacts. A free, open-source app."
        path="/video"
      />

      <section
        aria-labelledby="video-h1"
        className="border-border/60 relative overflow-hidden border-b"
      >
        <div
          aria-hidden="true"
          className="bg-primary/12 pointer-events-none absolute -top-48 left-1/2 size-[34rem] -translate-x-1/2 rounded-full blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-[90rem] xl:h-[780px]">
          <div className="relative z-10 mx-auto max-w-[41rem] px-4 pt-16 pb-10 text-center xl:px-0 xl:pt-44 xl:pb-0">
            <p className="label-caps text-muted-foreground inline-flex items-center gap-2">
              <span aria-hidden="true" className="bg-signal size-1.5 rounded-full" />
              Press play on any shot
            </p>
            <h1
              id="video-h1"
              className="font-heading mt-4 text-5xl leading-[0.98] font-semibold tracking-tight text-balance xl:text-7xl"
            >
              Sound effects for your videos
            </h1>
            <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
              Describe what is on screen and Mirli makes the sound.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:items-start">
              <DownloadButton pickerHref="/download" />
              <Button size="lg" variant="outline" asChild>
                <Link to="/sfx">Browse sound effects</Link>
              </Button>
            </div>
          </div>

          <ul
            aria-label="Shots with sound made in Mirli"
            className="flex snap-x gap-3 overflow-x-auto px-4 pb-10 xl:absolute xl:inset-0 xl:block xl:overflow-visible xl:p-0"
          >
            {SHOTS.map((shot, i) => (
              <StillCard key={shot.sound} shot={shot} place={SLOTS[i]} />
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="steps-h" className="px-4 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-4xl">
          <h2 id="steps-h" className="text-3xl text-balance sm:text-4xl">
            From silent cut to finished sound
          </h2>
          <ol className="border-border mt-8 grid border-t border-l sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-border flex flex-col gap-3 border-r border-b p-5">
                <span className="readout text-muted-foreground text-xs" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-base font-semibold tracking-tight">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="text-muted-foreground mt-6 text-sm">
            Need a music bed or a voiceover too? Mirli makes{" "}
            <Link to="/music" className="text-foreground underline underline-offset-4">
              music
            </Link>{" "}
            and{" "}
            <Link to="/voices" className="text-foreground underline underline-offset-4">
              voices
            </Link>{" "}
            in the same app.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="start-h"
        className="border-border/60 border-t px-4 py-16 text-center sm:py-20"
      >
        <h2 id="start-h" className="text-3xl text-balance sm:text-4xl">
          Make the sound for your next cut
        </h2>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-sm leading-relaxed">
          Free and open source.
        </p>
        <DownloadButton pickerHref="/download" className="mt-6" />
      </section>
    </main>
  );
}
