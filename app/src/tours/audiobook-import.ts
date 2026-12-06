/** Getting a book in: a manuscript, a web page, pasted text or a classic. */

import type { Tour } from "./types";

export const audiobookImportTour: Tour = {
  id: "audiobook-import",
  title: "Start a book",
  summary: "Import a manuscript, or start from one of the bundled classics.",
  since: "0.8.0",
  at: (pathname) => pathname === "/audiobooks",
  start: "/audiobooks",
  needs: "Open Audiobooks to take this tour.",
  steps: [
    {
      target: "abs-import",
      title: "Import a manuscript",
      body: "EPUB, PDF, Word, OpenDocument, RTF, FB2, text, Markdown, a web page, or pasted text. Chapters, title, author and cover are read from the file.",
      side: "bottom",
    },
    {
      title: "Review before it opens",
      body: "Rename, merge, split or reorder the sections, and leave out copyright pages and tables of contents. Then pick a narrator and a model.",
    },
    {
      target: "abs-classics",
      title: "Classics",
      body: "42 public-domain stories, fairy tales, novellas and poems ship with Mirli. Pick one and it opens in the same review, poems kept line by line.",
      side: "bottom",
    },
    {
      target: "abs-filters",
      title: "Your shelf",
      body: "Filter by status, type, genre, length and language, and sort by what you edited last.",
      side: "bottom",
    },
  ],
};
