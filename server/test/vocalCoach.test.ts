/**
 * The recording coach's plan and take checks (app/src/lib/vocal-coach.ts).
 * Pure: no mic, no audio context.
 */

import { describe, expect, it } from "vitest";

import {
  buildSteps,
  coverage,
  floatsToWav,
  foldSamples,
  noteName,
  reviewTake,
  takeIsUsable,
  thinBands,
} from "../../app/src/lib/vocal-coach.js";

describe("noteName", () => {
  it("names MIDI notes the way a singer reads them", () => {
    expect(noteName(57)).toBe("A3");
    expect(noteName(60)).toBe("C4");
    expect(noteName(45)).toBe("A2");
    expect(noteName(61.4)).toBe("C#4");
  });
});

describe("buildSteps", () => {
  const steps = buildSteps(45, 69);

  it("runs slides, scales, holds, songs, sing-alongs and extras, in that order", () => {
    const sections = [...new Set(steps.map((s) => s.sectionName))];
    expect(sections).toEqual(["Slides", "Scales", "Held notes", "Songs", "Sing along", "Extras"]);
  });

  it("keeps every guided line inside the range", () => {
    for (const s of steps.filter((x) => x.path)) {
      const notes = s.path!.kind === "glide" ? s.path!.pts.map((p) => p.m) : s.path!.notes.map((n) => n.m);
      expect(Math.min(...notes)).toBeGreaterThanOrEqual(45);
      expect(Math.max(...notes)).toBeLessThanOrEqual(69);
    }
  });

  it("keeps the warm-ups short: three slow scales, low, middle and high, inside the range", () => {
    const scales = steps.filter((s) => s.id.startsWith("scale-"));
    expect(scales.map((s) => s.id)).toEqual(["scale-low", "scale-middle", "scale-high"]);
    for (const s of scales) {
      const notes = s.path!.kind === "steps" ? s.path!.notes : [];
      expect(notes.every((n) => n.d >= 0.9)).toBe(true);
      expect(Math.min(...notes.map((n) => n.m))).toBeGreaterThanOrEqual(45);
      expect(Math.max(...notes.map((n) => n.m))).toBeLessThanOrEqual(69);
    }
    expect(steps.filter((s) => s.section <= 3).length).toBe(8);
  });

  it("has unique ids, so kept takes map back to one exercise", () => {
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
  });
});

describe("reviewTake", () => {
  const step = buildSteps(45, 69)[0]!;
  const take = (over: Partial<Parameters<typeof reviewTake>[0]>) => ({
    seconds: 8,
    voiced: 6,
    notes: { 50: 2, 57: 2, 64: 2 },
    peak: 0.3,
    ...over,
  });

  it("passes a clean take and says what was sung", () => {
    const flags = reviewTake(take({}), step);
    expect(flags.every((f) => f.kind === "ok")).toBe(true);
    expect(flags.map((f) => f.text).join(" ")).toMatch(/D3 to E4/);
    expect(takeIsUsable(flags)).toBe(true);
  });

  it("refuses a clipped take", () => {
    const flags = reviewTake(take({ peak: 0.999 }), step);
    expect(flags[0]!.kind).toBe("bad");
    expect(takeIsUsable(flags)).toBe(false);
  });

  it("refuses an empty one", () => {
    expect(takeIsUsable(reviewTake(take({ seconds: 0.2 }), step))).toBe(false);
  });

  it("warns when the take is mostly silence", () => {
    const flags = reviewTake(take({ voiced: 1 }), step);
    expect(flags.find((f) => /actual singing/.test(f.text))!.kind).toBe("warn");
  });
});

describe("coverage", () => {
  it("adds voiced seconds per note across takes and names the thin bands", () => {
    const cov = coverage([
      { seconds: 5, voiced: 4, notes: { 45: 2, 46: 2 }, peak: 0.3 },
      { seconds: 5, voiced: 4, notes: { 45: 1, 50: 3 }, peak: 0.3 },
    ]);
    expect(cov).toEqual({ 45: 3, 46: 2, 50: 3 });
    // Nothing above D3 yet: the middle and top of the range are thin.
    const thin = thinBands(cov, 45, 69);
    expect(thin.length).toBeGreaterThan(0);
    expect(thin.join(" ")).toMatch(/A4|G#4|G4/);
  });
});

describe("floatsToWav / foldSamples", () => {
  it("writes a 16-bit mono WAV the server accepts", async () => {
    const wav = floatsToWav(new Float32Array([0, 0.5, -0.5, 1]), 48000);
    const bytes = new DataView(await wav.arrayBuffer());
    expect(String.fromCharCode(bytes.getUint8(0), bytes.getUint8(1), bytes.getUint8(2), bytes.getUint8(3))).toBe("RIFF");
    expect(bytes.getUint32(24, true)).toBe(48000);
    expect(bytes.getUint16(34, true)).toBe(16);
    expect(bytes.getInt16(44 + 6, true)).toBe(32767);
  });

  it("folds a take to a normalised envelope", () => {
    const peaks = foldSamples(new Float32Array([0.1, 0.1, 0.5, 0.5]), 2);
    expect(peaks).toEqual([0.2, 1]);
  });
});
