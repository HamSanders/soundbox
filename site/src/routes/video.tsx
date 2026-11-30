/**
 * /video: Mirli for people who make videos.
 *
 * The layout borrows one idea from video-to-sound landing pages: lead with a
 * row of films and let the visitor turn the sound on. The films are Mirli's
 * own launch cuts, and every sound in them was made in the app, so the reel
 * is the proof rather than a mock-up.
 *
 * What the page does not say matters as much. Mirli does not take a video in
 * and hand a soundtrack back (yet); you make the effects, the music and the
 * voice, then lay them under your edit. Nothing here implies an upload box.
 *
 * Like `SiteVideo`, nothing autoplays: a muted loop shows the wrong half of a
 * film about sound. A thumbnail press swaps the stage and plays it with sound.
 */

import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import { DownloadButton } from "@/components/download-cta";
import { SamplePlay } from "@/components/sample-play";
import { SeoHead } from "@/components/seo-head";
import { type ExampleId } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------- data */

interface Film {
  id: string;
  title: string;
  src: string;
  poster: string;
  /** One line under the stage: what you hear in it. */
  note: string;
}

/** Posters are the press kit's, cut from each film's own frames. */
const FILMS: Film[] = [
  {
    id: "haunted-house",
    title: "Haunted house",
    src: "/media/soundbox-haunted-house.mp4",
    poster: "/press/poster-haunted-house.jpg",
    note: "A silent haunted house gets seven sound effects and a music bed.",
  },
  {
    id: "3d-models",
    title: "3D creature",
    src: "/media/soundbox-3d-models.mp4",
    poster: "/press/poster-3d-models.jpg",
    note: "A Blender creature wakes up, chatters and roars.",
  },
  {
    id: "games",
    title: "Small game",
    src: "/media/soundbox-games.mp4",
    poster: "/press/poster-games.jpg",
    note: "Six sounds made and wired into a small Godot game.",
  },
  {
    id: "playlist",
    title: "Playlist",
    src: "/media/soundbox-playlist.mp4",
    poster: "/press/poster-playlist.jpg",
    note: "Six tracks from three models, two of them sung.",
  },
  {
    id: "vibe",
    title: "Launch film",
    src: "/media/soundbox-vibe.mp4",
    poster: "/press/poster-vibe.jpg",
    note: "Cut to a song that was generated in Mirli.",
  },
];

interface Layer {
  label: string;
  title: string;
  body: string;
  sample: ExampleId;
  href: string;
  linkText: string;
}

const LAYERS: Layer[] = [
  {
    label: "01",
    title: "Sound effects",
    body: "Describe the thing on screen, like boots on wet gravel or a crate hitting concrete, and get a few takes to pick from.",
    sample: "chip-footsteps",
    href: "/sfx",
    linkText: "Browse sound effects",
  },
  {
    label: "02",
    title: "Music",
    body: "A bed under the whole cut, or a build that lands on your last shot. Set the genre, tempo and length.",
    sample: "inst-trailer",
    href: "/music",
    linkText: "Hear the music",
  },
  {
    label: "03",
    title: "Voiceover",
    body: "Type the script and pick a voice, or clone your own from a short recording. Each line can be read again on its own.",
    sample: "voice-intro",
    href: "/voices",
    linkText: "Meet the voices",
  },
];

/* ------------------------------------------------------------------- reel */

function Reel() {
  const [current, setCurrent] = useState(FILMS[0]);
  const stage = useRef<HTMLVideoElement>(null);

  function pick(film: Film) {
    setCurrent(film);
    // Wait for React to swap the source, then play with sound: the press
    // is the user's gesture, so the browser allows it.
    requestAnimationFrame(() => {
      const v = stage.current;
      if (!v) return;
      v.load();
      void v.play().catch(() => {});
    });
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <figure>
        <div className="border-border overflow-hidden rounded-md border bg-dusk">
          <video
            ref={stage}
            key={current.id}
            controls
            playsInline
            preload="none"
            poster={assetUrl(current.poster)}
            aria-label={`${current.title}, a film with every sound made in Mirli`}
            width={1920}
            height={1080}
            className="block aspect-video w-full bg-dusk object-cover"
          >
            <source src={assetUrl(current.src)} type="video/mp4" />
            <a href={assetUrl(current.src)}>Download the video</a>
          </video>
        </div>
        <figcaption className="text-muted-foreground mt-3 flex items-baseline justify-between gap-4 text-sm">
          <span>{current.note}</span>
          <span className="label-caps shrink-0">Sound on</span>
        </figcaption>
      </figure>

      <ul
        className="mt-6 flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0"
        aria-label="Films"
      >
        {FILMS.map((film) => {
          const active = film.id === current.id;
          return (
            <li key={film.id} className="w-36 shrink-0 snap-start sm:w-auto">
              <button
                type="button"
                onClick={() => pick(film)}
                aria-pressed={active}
                className="group block w-full text-left"
              >
                <img
                  src={assetUrl(film.poster)}
                  alt=""
                  loading="lazy"
                  width={320}
                  height={180}
                  className={cn(
                    "border-border block aspect-video w-full rounded-md border object-cover transition-opacity",
                    active ? "opacity-100" : "opacity-60 group-hover:opacity-100",
                  )}
                />
                <span
                  className={cn(
                    "mt-2 block text-xs underline-offset-4",
                    active
                      ? "text-foreground decoration-signal underline decoration-2"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {film.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------- page */

export function VideoPage() {
  return (
    <main id="main">
      <SeoHead
        title="Sound for video: effects, music and voiceover | Mirli"
        description="Make the sound effects, music and voiceover for your video in one free, open-source app. Every sound in the films on this page was made in Mirli."
        path="/video"
      />

      <section aria-labelledby="video-h1" className="px-4">
        <div className="mx-auto w-full max-w-3xl pt-16 pb-12 text-center sm:pt-24">
          <p className="label-caps text-muted-foreground">Sound for video</p>
          <h1 id="video-h1" className="mt-4 text-4xl text-balance sm:text-6xl">
            Give your video its sound
          </h1>
          <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
            Sound effects, a music bed and a voiceover for your edit, made in one free app. Every
            sound in the films below came out of Mirli.
          </p>
          <DownloadButton pickerHref="/download" className="mt-8" />
        </div>
      </section>

      <section aria-label="Films made with Mirli" className="px-4 pb-16 sm:pb-24">
        <Reel />
      </section>

      <section
        aria-labelledby="layers-h"
        className="border-border/60 border-t px-4 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-4xl">
          <h2 id="layers-h" className="text-3xl text-balance sm:text-4xl">
            Three layers, one app
          </h2>
          <ol className="border-border mt-8 grid border-t border-l sm:grid-cols-3">
            {LAYERS.map((layer) => (
              <li key={layer.title} className="border-border flex flex-col gap-3 border-r border-b p-5">
                <span className="readout text-muted-foreground text-xs" aria-hidden="true">
                  {layer.label}
                </span>
                <h3 className="text-base font-semibold tracking-tight">{layer.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{layer.body}</p>
                <SamplePlay id={layer.sample} compact className="mt-auto pt-2" />
                <Link
                  to={layer.href}
                  className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
                >
                  {layer.linkText}
                </Link>
              </li>
            ))}
          </ol>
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
