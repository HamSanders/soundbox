/** The editor's assistant: it proposes steps, you accept them. */

import { isBookEditor, recentBookEditor } from "./start";
import type { Tour } from "./types";

export const audiobookAssistantTour: Tour = {
  id: "audiobook-assistant",
  title: "The assistant in the audiobook editor",
  summary: "Ask about the book or say what to change. Nothing runs until you accept it.",
  since: "0.8.0",
  at: isBookEditor,
  start: recentBookEditor,
  needs: "Turn on the prompt assistant in Settings, then open a book.",
  steps: [
    {
      target: "ab-side-assistant",
      title: "Assistant",
      body: "Beside the inspector, while the prompt assistant is on.",
      side: "left",
    },
    {
      target: "assist-input",
      click: "ab-side-assistant",
      title: "Ask or say what to change",
      body: "Give a character a voice, add a pronunciation, voice a chapter, export it. It uses the same tools an agent gets over MCP.",
      side: "left",
    },
    {
      title: "Accept, reject, tweak",
      body: "Each step shows as a row. Reading runs at once; everything else waits for Accept. Steps that make audio are marked, and deleting is red.",
    },
    {
      title: "Undo",
      body: "Undo reverses what it can and says what it can't.",
    },
  ],
};
