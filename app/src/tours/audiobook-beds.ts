/** Music, ambience and effects under a chapter. */

import { isBookEditor, recentBookEditor } from "./start";
import type { Tour } from "./types";

export const audiobookBedsTour: Tour = {
  id: "audiobook-beds",
  title: "Music and effects under a chapter",
  summary: "Beds that loop, fade and duck under the narration, and a suggested soundscape.",
  since: "0.8.0",
  at: isBookEditor,
  start: recentBookEditor,
  needs: "Start or import a book, and the tour begins when it opens.",
  steps: [
    {
      target: "ab-beds",
      click: ["ab-side-inspector", "ab-tab-inspect"],
      title: "Beds",
      body: "Music, ambience or an effect under the chapter you have open. Click a chapter's name, not a paragraph, to see its beds.",
      side: "left",
    },
    {
      target: "ab-beds-add",
      title: "Add a bed",
      body: "From your library or from a prompt. A bed loops to the chapter's length, fades, and ducks under the narration.",
      side: "left",
    },
    {
      target: "ab-soundscape",
      title: "Suggest soundscape",
      body: "Reads the chapter and proposes a bed for each scene and an effect where the text names a sound. Accept, edit or reject each one.",
      side: "left",
    },
    {
      target: "ab-timeline",
      title: "Their own tracks",
      body: "Each bed is a track under the narration in the chapter's timeline.",
      side: "top",
    },
    {
      target: "ab-export",
      title: "Retail samples",
      body: "ACX samples must not contain music. The export dialog warns where a bed may not belong and can leave beds out.",
      side: "bottom",
    },
  ],
};
