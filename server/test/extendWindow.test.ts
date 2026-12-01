import { describe, expect, it } from "vitest";

import { concatAudio, frameCount, type Audio } from "../src/audio/dsp.js";
import {
  EXTEND_MARGIN_S,
  extendWindowed,
  planExtend,
  type ExtendPassRequest,
} from "../src/audio/extendWindowed.js";

/**
 * `extendWindowed`, the pass loop behind a long extend, driven by a fake model.
 *
 * The fake stands in for the two things a real repaint does: it returns the
 * tail it was given bit-for-bit before the new material, and (like ACE-Step)
 * it writes the new material an ending that fades to digital silence.
 */

const RATE = 1000;

/**
 * A ramp, so any splice error shows up as a discontinuity in the values.
 * Scaled down to sample range so a float32 still resolves one step.
 */
const STEP = 1 / (RATE * 100);

function ramp(fromS: number, toS: number): Audio {
  const frames = Math.round((toS - fromS) * RATE);
  return [Float32Array.from({ length: frames }, (_, i) => (fromS + i / RATE) / 100)];
}

/** A pass that continues the ramp with no ending at all. */
async function rampPass({ tail, wantS }: ExtendPassRequest): Promise<Audio> {
  const newS = wantS - frameCount(tail) / RATE;
  const last = tail[0][tail[0].length - 1];
  const fresh = [Float32Array.from({ length: Math.round(newS * RATE) }, (_, i) => last + (i + 1) * STEP)];
  return concatAudio([tail, fresh], RATE);
}

/**
 * A pass shaped like ACE-Step's: steady music, then an ending that fades over
 * `fadeS` seconds and leaves `silentS` of digital silence at the very end.
 */
function endingPass(fadeS: number, silentS: number, calls: number[] = []) {
  return async ({ tail, wantS }: ExtendPassRequest): Promise<Audio> => {
    calls.push(wantS);
    const n = Math.round((wantS - frameCount(tail) / RATE) * RATE);
    const silentFrom = n - silentS * RATE;
    const fadeFrom = silentFrom - fadeS * RATE;
    const fresh = Float32Array.from({ length: n }, (_, i) => {
      if (i >= silentFrom) return 0;
      if (i >= fadeFrom) return 0.5 * (1 - (i - fadeFrom) / (fadeS * RATE));
      return 0.5;
    });
    return concatAudio([tail, [fresh]], RATE);
  };
}

/** Longest stretch, in seconds, quieter than -60 dBFS within [fromS, toS). */
function longestSilenceS(audio: Audio, fromS = 0, toS = Infinity): number {
  const data = audio[0];
  const end = Math.min(data.length, Math.round(toS * RATE));
  let best = 0;
  let run = 0;
  for (let i = Math.round(fromS * RATE); i < end; i += 1) {
    run = Math.abs(data[i]) < 1e-3 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best / RATE;
}

describe("windowed extend", () => {
  it("leaves no silence at the seams when every pass writes an ending", async () => {
    // The take that found this: 37.8 s extended to 198 s on ACE-Step XL Turbo
    // (60 s cap, 30 s window). Each render faded to about -63 dB over its last
    // 3-6 s, and all of it was appended, so every seam had ~3 s of dead air.
    const source: Audio = [new Float32Array(Math.round(37.8 * RATE)).fill(0.5)];
    const calls: number[] = [];
    const out = await extendWindowed(source, RATE, 198, 60, endingPass(2, 3, calls));

    expect(frameCount(out) / RATE).toBeCloseTo(198, 2);
    for (const wantS of calls) expect(wantS).toBeLessThanOrEqual(60 + 1e-9);
    // Everything before the final pass's own ending: the take may end the way
    // a single render of that length would, but nowhere else.
    expect(longestSilenceS(out, 0, 198 - 3)).toBeLessThan(0.5);
  });

  it("sees the seam silence the old loop produced", async () => {
    // The old loop appended every render whole. Two such passes back to back
    // must trip the detector, so the test above is not passing vacuously.
    const tail: Audio = [new Float32Array(30 * RATE).fill(0.5)];
    const pass = endingPass(2, 3);
    const a = await pass({ tail, wantS: 60, pass: 0, passes: 2 });
    const b = await pass({ tail, wantS: 60, pass: 1, passes: 2 });
    const naive = concatAudio([a, b], RATE);
    expect(longestSilenceS(naive, 0, 120 - 3)).toBeGreaterThanOrEqual(3);
  });

  it("fits window, stride and margin inside one generation", () => {
    for (const [cap, window] of [
      [60, 30],
      [60, 50],
      [30, 15],
      [10, 5],
    ]) {
      const plan = planExtend(cap, 1000, window);
      expect(plan.window + plan.stride + plan.margin).toBeCloseTo(cap, 9);
      expect(plan.stride).toBeGreaterThan(0);
      expect(plan.margin).toBeLessThanOrEqual(EXTEND_MARGIN_S);
    }
    expect(planExtend(60, 1000).margin).toBe(EXTEND_MARGIN_S);
  });

  it("passes the cap a clip that is already at it", async () => {
    const out = await extendWindowed(ramp(0, 60), RATE, 90, 60, rampPass, 30);
    expect(frameCount(out) / RATE).toBeCloseTo(90, 2);
  });

  it("keeps the source untouched at the head of the result", async () => {
    const source = ramp(0, 60);
    const out = await extendWindowed(source, RATE, 90, 60, rampPass, 30);
    for (let i = 0; i < frameCount(source); i += 997) {
      expect(out[0][i]).toBeCloseTo(source[0][i], 6);
    }
  });

  it("joins without a discontinuity, margin dropped or not", async () => {
    // 150 s takes several passes, so both kinds of seam are covered: after a
    // pass whose margin was discarded, and into the last pass.
    const out = await extendWindowed(ramp(0, 60), RATE, 150, 60, rampPass, 30);
    for (let i = 1; i < frameCount(out); i += 1) {
      expect(out[0][i] - out[0][i - 1]).toBeCloseTo(STEP, 6);
    }
  });

  it("reaches the requested length for any window", async () => {
    for (const target of [65, 75, 150]) {
      for (const window of [15, 30, 45]) {
        const out = await extendWindowed(ramp(0, 60), RATE, target, 60, rampPass, window);
        expect(frameCount(out) / RATE).toBeCloseTo(target, 2);
      }
    }
  });

  it("does not overshoot when the model renders more than asked", async () => {
    const out = await extendWindowed(ramp(0, 60), RATE, 65, 60, (req) =>
      rampPass({ ...req, wantS: Math.ceil(req.wantS) + 2 }),
    );
    expect(frameCount(out) / RATE).toBeCloseTo(65, 2);
  });

  it("stops instead of spinning when a pass returns only the tail", async () => {
    let calls = 0;
    const out = await extendWindowed(ramp(0, 60), RATE, 150, 60, async ({ tail }) => {
      calls += 1;
      return tail;
    });
    expect(calls).toBe(1);
    expect(frameCount(out) / RATE).toBeCloseTo(60, 2);
  });
});
