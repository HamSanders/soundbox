/** Undo toasts and the trash. */

import type { Tour } from "./types";

export const trashTour: Tour = {
  id: "trash",
  title: "Undo and the trash",
  summary: "Deleting asks nothing: Undo on the toast, or bring it back from the trash.",
  since: "0.8.0",
  at: (pathname) => pathname === "/trash",
  start: "/trash",
  needs: "Open Trash to take this tour.",
  steps: [
    {
      title: "Undo instead of \"Are you sure?\"",
      body: "Delete a sound, project, voice, book or track and it goes at once, with Undo on the toast for eight seconds. Ctrl+Z works too.",
    },
    {
      target: "trash-header",
      title: "Trash",
      body: "Sounds, sessions and audiobooks you delete stay here for 30 days, then are deleted for good.",
      side: "bottom",
    },
    {
      target: "trash-list",
      title: "What you deleted",
      body: "With how long each one has left.",
      side: "top",
    },
    {
      target: "trash-actions",
      title: "Restore or delete forever",
      body: "Restore puts it back where it was. Delete forever is the one step that can't be undone.",
      side: "left",
    },
  ],
};
