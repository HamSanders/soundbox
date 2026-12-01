/**
 * The same cut for a box that is not one of the homepage pictures: a cover on
 * a shelf, the thumbnail on a track row, a hero cover. Each sets the fallback
 * radius and the larger squircle radius for its own size (about 40% of the
 * short side). Add `overflow-hidden` when the box clips a child.
 */
export const SQUIRCLE_BOX = {
  /** A 56px thumbnail. */
  thumb: "rounded-xl supports-[corner-shape:squircle]:[corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[1.4rem]",
  /** An 80px tile at the head of a track row. */
  row: "rounded-2xl supports-[corner-shape:squircle]:[corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]",
  /** A cover of about 13rem on a shelf or in a grid. */
  cover: "rounded-3xl supports-[corner-shape:squircle]:[corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[5rem]",
  /** A hero cover of 18 to 26rem. */
  hero: "rounded-[2rem] supports-[corner-shape:squircle]:[corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[9rem]",
} as const;
