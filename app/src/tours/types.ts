/**
 * Walkthroughs ("What's new" tours): a tour is plain typed data, so adding
 * one for a new feature is one file and one line in `index.ts`. Nothing in a
 * tour touches the tour library; `run.ts` is the only place that does.
 *
 * A step points at a piece of the interface by a stable name, the
 * `data-tour="…"` attribute on that element, never by a class or a label, so
 * restyling or rewording the interface cannot break a tour. A step with no
 * target is shown in the middle of the window.
 */

export interface TourStep {
  /** The `data-tour` name of the element this step points at. */
  target?: string;
  title: string;
  /** One or two plain sentences. */
  body: string;
  /** Which side of the target the card sits on; the library picks when omitted. */
  side?: "top" | "right" | "bottom" | "left";
  /**
   * A `data-tour` name to click before the step shows, for a target that is
   * behind a tab; several are clicked in order (a panel, then a tab in it).
   * Each is clicked only if it is not already selected.
   */
  click?: string | string[];
}

export interface Tour {
  /** Stable id; what "seen" is remembered by. Never reuse one. */
  id: string;
  title: string;
  /** One line for the What's new list. */
  summary: string;
  /** The CHANGELOG.md heading the feature is under: a version, or "Unreleased" until it ships. */
  since: string;
  /** Whether the tour can run on this page (its targets are on it). */
  at: (pathname: string) => boolean;
  /**
   * Where to go to run it when it is started from another page. The tour
   * opens there and starts by itself once its first target is on screen.
   * A function can look something up (the most recent book).
   */
  start: string | (() => Promise<string>);
  /** What to say when `start` lands somewhere the tour still cannot run (no book yet). */
  needs: string;
  steps: TourStep[];
}
