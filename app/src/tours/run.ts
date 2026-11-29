/**
 * Runs a tour with Driver.js (MIT, https://driverjs.com). This is the only
 * file that knows the library: tours are data (`types.ts`), so swapping the
 * library means rewriting this file and the few `.mirli-tour` rules in
 * index.css, nothing else.
 *
 * The library is loaded on first use, so it costs nothing until someone
 * starts a tour.
 */

import { useTourStore } from "./store";
import type { Tour, TourStep } from "./types";

const el = (name: string) => document.querySelector<HTMLElement>(`[data-tour="${name}"]`);

/** Click a tab (or similar) the step's target sits behind, unless it is already on. */
function prepare(step: TourStep): void {
  if (!step.click) return;
  const trigger = el(step.click);
  if (!trigger) return;
  const on = trigger.getAttribute("aria-selected") === "true" || trigger.getAttribute("data-state") === "active";
  if (on) return;
  // Radix tabs select on mousedown, not on click.
  trigger.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0 }));
  trigger.click();
}

let active: { destroy: () => void } | null = null;

/** Start `tour` on the current page. Marks it seen as soon as it starts. */
export async function runTour(tour: Tour): Promise<void> {
  active?.destroy();
  const [{ driver }] = await Promise.all([import("driver.js"), import("driver.js/dist/driver.css")]);
  useTourStore.getState().markSeen(tour.id);
  useTourStore.getState().markOffered([tour.id]);

  // A step whose target is not on the page (a panel that is closed, a
  // narrower window) is left out, so the tour never points at nothing.
  const steps = tour.steps.filter((s) => !s.target || el(s.target) || s.click);
  const d = driver({
    showProgress: true,
    progressText: "{{current}} of {{total}}",
    nextBtnText: "Next",
    prevBtnText: "Back",
    doneBtnText: "Done",
    allowClose: true,
    overlayOpacity: 0.45,
    stagePadding: 6,
    stageRadius: 10,
    popoverClass: "mirli-tour",
    steps: steps.map((s) => ({
      element: s.target ? () => el(s.target!) ?? document.body : undefined,
      popover: { title: s.title, description: s.body, side: s.side, align: "start" as const },
    })),
    onHighlightStarted: (_element, _step, { state }) => {
      const step = steps[state.activeIndex ?? 0];
      if (step) prepare(step);
    },
    onDestroyed: () => {
      active = null;
    },
  });
  active = d;
  // The first step's tab, if it has one, before the library measures its target.
  if (steps[0]) prepare(steps[0]);
  d.drive();
}
