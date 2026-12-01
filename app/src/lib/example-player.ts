/**
 * The player behind every real render on the marketing pages: the file,
 * whether it is sounding, and how far along it is. `SamplePlay` draws it as a
 * round button beside the prompt; the hero's cards (`hero-clips.tsx`) draw it
 * as a still with a playhead along its bottom edge, and play it on hover.
 *
 * `failed` means the file itself did not load (the element's `error` event).
 * A rejected `play()` is not that: it is either a pause that landed before
 * the file was ready (`AbortError`, e.g. another card took over) or the
 * browser refusing sound before the visitor has clicked anything on the page
 * (`NotAllowedError`, which is what a hover on a fresh page gets). Both just
 * put the player back to stopped; the second also sets `blocked`, so a card
 * can say "click to play" instead of looking broken.
 */

import { useEffect, useId, useRef, useState } from "react";

import { EXAMPLES, type Example, type ExampleId } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { usePlayerStore } from "@/lib/player-store";

export const KIND_WORD = {
  sfx: "Sound effect",
  music: "Music",
  voice: "Voice",
} as const;

export function useExamplePlayer(
  id: ExampleId,
  /** Playback volume, 0..1. The hero cards play quieter, since a hover can
   *  start a sound the visitor did not quite ask for. */
  { volume = 1 }: { volume?: number } = {},
) {
  const example: Example = EXAMPLES[id];
  // One owner per player, not per sound: the same render can sit twice on a page.
  const storeId = `example-${useId()}`;
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);

  // Another player took over: stop. Subscribed rather than read in render, so
  // two presses inside one React batch still pause the first sound.
  useEffect(
    () =>
      usePlayerStore.subscribe((s) => {
        const el = audio.current;
        if (s.playingId !== storeId && el && !el.paused) el.pause();
      }),
    [storeId],
  );

  // Leaving the page must not leave a sound running.
  useEffect(() => {
    return () => {
      audio.current?.pause();
      usePlayerStore.getState().stop(storeId);
    };
  }, [storeId]);

  const element = () => {
    // A file that errored gets a fresh element on the next try.
    if (audio.current && !audio.current.error) return audio.current;
    const el = new Audio(assetUrl(example.file));
    el.preload = "auto";
    el.volume = volume;
    el.addEventListener("play", () => setPlaying(true));
    el.addEventListener("pause", () => setPlaying(false));
    el.addEventListener("ended", () => {
      setPlaying(false);
      setProgress(0);
      usePlayerStore.getState().stop(storeId);
    });
    el.addEventListener("timeupdate", () => {
      if (el.duration > 0) setProgress(el.currentTime / el.duration);
    });
    el.addEventListener("error", () => {
      setFailed(true);
      setPlaying(false);
      usePlayerStore.getState().stop(storeId);
    });
    audio.current = el;
    return el;
  };

  /** Play from where it is (or from the top, with `fromStart`). */
  const start = (fromStart = false) => {
    const el = element();
    setFailed(false);
    if (fromStart) el.currentTime = 0;
    usePlayerStore.getState().play(storeId);
    el.play().then(
      () => setBlocked(false),
      (err: unknown) => {
        usePlayerStore.getState().stop(storeId);
        setPlaying(false);
        if (err instanceof DOMException && err.name === "NotAllowedError")
          setBlocked(true);
      },
    );
  };

  /** Pause, and with `reset` put the playhead back at the start. */
  const stop = (reset = false) => {
    const el = audio.current;
    if (!el) return;
    el.pause();
    if (reset) {
      el.currentTime = 0;
      setProgress(0);
    }
    usePlayerStore.getState().stop(storeId);
  };

  const toggle = () => {
    if (audio.current && !audio.current.paused) stop();
    else start();
  };

  return { example, playing, progress, failed, blocked, toggle, start, stop };
}
