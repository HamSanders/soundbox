/**
 * Every walkthrough, newest first. To add one for a new feature:
 *
 *   1. put `data-tour="…"` on the elements it points at,
 *   2. write the tour as data in a file beside this one (see `types.ts`),
 *   3. add it to the top of this list.
 *
 * It then shows in What's new (the sidebar footer) and is offered once, the
 * first time someone lands on a page it can run on.
 */

import { audiobookEditorTour } from "./audiobook-editor";
import type { Tour } from "./types";

export const TOURS: Tour[] = [audiobookEditorTour];

export function tourById(id: string): Tour | undefined {
  return TOURS.find((t) => t.id === id);
}

export type { Tour, TourStep } from "./types";
