/** The audiobook editor, in the order you use it: text, voices, render, export. */

import { audiobookApi } from "@/lib/audiobook-api";

import type { Tour } from "./types";

export const audiobookEditorTour: Tour = {
  id: "audiobook-editor",
  title: "The audiobook editor",
  summary: "Chapters, voices for each character, rendering and export.",
  since: "Unreleased",
  at: (pathname) => /^\/audiobooks\/[^/]+$/.test(pathname),
  // The most recently edited book, or the shelf when there is none yet.
  start: async () => {
    const books = await audiobookApi.listBooks().catch(() => []);
    const recent = [...books].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))[0];
    return recent ? `/audiobooks/${encodeURIComponent(recent.id)}` : "/audiobooks";
  },
  needs: "Start or import a book, and the tour begins when it opens.",
  steps: [
    {
      target: "ab-chapters",
      title: "Chapters",
      body: "Your book, chapter by chapter. Drag to reorder, and mark front or back matter so it stays in the book without being read.",
      side: "right",
    },
    {
      target: "ab-paragraphs",
      title: "Paragraphs",
      body: "Each paragraph is voiced on its own. Click the name on a paragraph to change who reads it, and double-click the text to edit it.",
      side: "right",
    },
    {
      target: "ab-voices",
      title: "Narrator and cast",
      body: "Pick the narrator here, and choose between one voice for the whole book or a voice for each character.",
      side: "bottom",
    },
    {
      target: "ab-inspector",
      click: "ab-tab-cast",
      title: "A voice for each character",
      body: "Detect the speakers in the text, then give each one a voice. Type in a voice list to search it by name or model.",
      side: "left",
    },
    {
      target: "ab-inspector",
      click: "ab-tab-pronounce",
      title: "Names said right",
      body: "Add a name or an invented word and how to say it. The rule applies everywhere the word appears in the book.",
      side: "left",
    },
    {
      target: "ab-render",
      title: "Render",
      body: "Voice the whole book or one chapter. You see how long it will take before it starts, and you can pause it.",
      side: "bottom",
    },
    {
      target: "ab-timeline",
      title: "Timeline",
      body: "The chapter's audio, clip by clip. Music, ambience and effects you add sit on their own tracks under the narration.",
      side: "top",
    },
    {
      target: "ab-export",
      title: "Export",
      body: "Check the chapters against ACX's published audio figures and export MP3, M4B with chapter markers, FLAC or WAV.",
      side: "bottom",
    },
  ],
};
