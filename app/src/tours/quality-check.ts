/** The automatic check on every render. */

import type { Tour } from "./types";

export const qualityCheckTour: Tour = {
  id: "quality-check",
  title: "Every render is checked",
  summary: "Silent, clipped, garbled or too loud renders are caught, and speech is checked against its script.",
  since: "0.8.0",
  at: (pathname) => pathname === "/library",
  start: "/library",
  needs: "Open the Library to take this tour.",
  steps: [
    {
      target: "lib-header",
      title: "Checked as it's made",
      body: "Each render is listened to for silence, clipping and a blown-out level as it's saved. A silent or clipped take is made once more with a new seed.",
      side: "bottom",
    },
    {
      target: "qa-badge",
      title: "A red light",
      body: "Marks a sound that failed again: Silent, Clipped, Garbled or Too loud. Hover it for what was found.",
      side: "bottom",
    },
    {
      target: "lib-sounds",
      title: "Warnings stay quiet",
      body: "A hot level or a click is often the sound doing what it was asked, so only failures are marked.",
      side: "top",
    },
    {
      title: "Speech against its script",
      body: "With a transcription model (Qwen3-ASR) installed, each spoken line is compared with what you wrote. A garbled line gets a second take.",
    },
  ],
};
