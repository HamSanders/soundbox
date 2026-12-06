/** Export and the ACX check. Its steps sit on the Export button: the dialog itself is modal. */

import { isBookEditor, recentBookEditor } from "./start";
import type { Tour } from "./types";

export const audiobookExportTour: Tour = {
  id: "audiobook-export",
  title: "Export and the ACX check",
  summary: "MP3, M4B, FLAC or WAV, mastered to ACX's figures and checked chapter by chapter.",
  since: "0.8.0",
  at: isBookEditor,
  start: recentBookEditor,
  needs: "Start or import a book, and the tour begins when it opens.",
  steps: [
    {
      target: "ab-export",
      title: "Export",
      body: "MP3 at a constant bitrate, M4B with chapter markers and cover, FLAC or WAV. One file, or one per chapter with ACX names.",
      side: "bottom",
    },
    {
      target: "ab-export",
      title: "The ACX preset",
      body: "Masters each chapter to mono 44.1 kHz at about -20 dB RMS, peaks under -3 dB, with room tone at both ends. Chapters over 120 minutes are split.",
      side: "bottom",
    },
    {
      target: "ab-export",
      title: "ACX check",
      body: "Pass or fail for each chapter: RMS, peak, noise floor and room tone, with what to change when one fails.",
      side: "bottom",
    },
    {
      target: "ab-export",
      title: "Credits, sample, captions",
      body: "Add opening and closing credits, cut a retail sample, and write SRT or VTT captions and read-along text. MP3, M4B and FLAC need ffmpeg.",
      side: "bottom",
    },
  ],
};
