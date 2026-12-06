/** Listen: the shelf, a book's page and the player. */

import { recentListenBook } from "./start";
import type { Tour } from "./types";

export const listenShelfTour: Tour = {
  id: "listen-shelf",
  title: "Listen",
  summary: "Your audiobooks on a shelf, with search and filters.",
  since: "0.8.0",
  at: (pathname) => pathname === "/listen",
  start: "/listen",
  needs: "Open Listen to take this tour.",
  steps: [
    {
      target: "ln-tabs",
      title: "Make, Listen, Explore",
      body: "Make is the editor. Listen plays what you've voiced, and Explore finds what to listen to next.",
      side: "bottom",
    },
    {
      target: "ln-filters",
      title: "Filters",
      body: "Genre, tag, language and length.",
      side: "bottom",
    },
    {
      target: "ln-shelves",
      title: "Shelves",
      body: "Continue listening, recently finished, every book, and a row for each genre and series. Open a book for its page.",
      side: "top",
    },
    {
      target: "ln-mini",
      title: "Mini player",
      body: "Stays up while you browse. Skip back 15 or forward 30 seconds, set a sleep timer, or open the full player.",
      side: "top",
    },
  ],
};

export const listenPlayerTour: Tour = {
  id: "listen-player",
  title: "The audiobook player",
  summary: "Read-along text, speed, a sleep timer and bookmarks.",
  since: "0.8.0",
  at: (pathname) => /^\/listen\/[^/]+$/.test(pathname) && pathname !== "/listen/explore",
  start: recentListenBook,
  needs: "Voice a chapter of a book, then open it in Listen.",
  steps: [
    {
      target: "lb-listen",
      title: "Listen",
      body: "Opens the full player with the text alongside. The paragraph and word being read are highlighted; tap a paragraph to play from it.",
      side: "bottom",
    },
    {
      target: "lb-preview",
      title: "Preview",
      body: "Plays the book's retail sample.",
      side: "bottom",
    },
    {
      target: "lb-toc",
      title: "Table of contents",
      body: "Start from any voiced chapter. The marker shows where you stopped.",
      side: "top",
    },
    {
      target: "lb-bookmarks",
      title: "Bookmarks and notes",
      body: "Bookmarks you add while listening, each with an optional note.",
      side: "top",
    },
    {
      title: "In the player",
      body: "Speed from 0.25x to 4x with the pitch kept, a sleep timer, bookmarks with notes, and media keys. The book resumes where you left it.",
    },
  ],
};

export const listenExploreTour: Tour = {
  id: "listen-explore",
  title: "Explore",
  summary: "Find what to listen to next among your books and the classics.",
  since: "0.8.0",
  at: (pathname) => pathname === "/listen/explore",
  start: "/listen/explore",
  needs: "Open Explore to take this tour.",
  steps: [
    {
      target: "ex-header",
      title: "Explore",
      body: "Your books and the classics you haven't added yet, in one place.",
      side: "bottom",
    },
    {
      target: "ex-top",
      title: "Top picks",
      body: "A few to start with. Click a cover for its details.",
      side: "bottom",
    },
    {
      target: "ex-add",
      title: "Add to library",
      body: "Adds a classic to your books without leaving the page. Open or Undo are on the toast.",
      side: "left",
    },
    {
      target: "ex-collections",
      title: "Collections",
      body: "Short listens, poems, fairy tales, series and more, built from what you have.",
      side: "top",
    },
  ],
};
