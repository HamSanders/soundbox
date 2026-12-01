/**
 * /video: an ad for Mirli's sound effects, aimed at people who cut video.
 *
 * The header is the homepage's: the same box, type scale and scatter of
 * cards around the headline (`components/hero-clips.tsx`), here all sound
 * effects. Each card is a still of a shot that needs a sound, and pressing it
 * plays a real render that fits the shot (`content/example-stills.ts`).
 *
 * What the page does not say: Mirli does not take a video in and hand a
 * soundtrack back. You describe the moment and drop the WAV on your timeline.
 */

import { Link } from "react-router-dom";

import { DownloadButton } from "@/components/download-cta";
import { SeoHead } from "@/components/seo-head";
import { Button } from "@/components/ui/button";
import { HeroClips } from "@/components/hero-clips";
import { type ExampleId } from "@/content/examples";

/* ------------------------------------------------------------------- data */

/** In slot order; the second and fifth slots are the large cards. */
const SHOTS: ExampleId[] = [
  "chip-impact",
  "door-heavy-vault",
  "chip-footsteps",
  "laser-plasma-bolt",
  "chip-ambience",
  "chip-machinery",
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

          <HeroClips ids={SHOTS} label="Shots with sound made in Mirli" showKind={false} />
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
