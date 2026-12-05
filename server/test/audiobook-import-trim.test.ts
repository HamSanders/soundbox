/** The trailing-punctuation trims in the importer, the same as the regexes
 *  they replaced and linear on hostile input. */

import { describe, expect, it } from "vitest";

import { tidyTitle, trimEndChars } from "../src/audiobook/import/text.js";
import { matterFromTitle } from "../src/audiobook/import/lang.js";

describe("trailing punctuation", () => {
  it("trims like /[.:]+$/ did", () => {
    for (const s of ["Chapter One.", "Chapter One:..", "A.B", "...", "", "Done:"]) {
      expect(trimEndChars(s, ".:")).toBe(s.replace(/[.:]+$/, ""));
    }
    expect(tidyTitle("CHAPTER ONE.")).toBe("Chapter One");
  });

  it("is fast on a long run that isn't at the end", () => {
    const hostile = ".".repeat(50_000) + "x";
    const started = performance.now();
    trimEndChars(hostile, ".:");
    tidyTitle(hostile);
    matterFromTitle(" ".repeat(50_000) + "x");
    expect(performance.now() - started).toBeLessThan(250);
  });
});
