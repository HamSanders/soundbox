// SPIKE (text to vocals): the parts of the sing pipeline that need no GPU.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { listSingVoices, lyricWords, octaveShift, wordErrorRate } from "../src/sing.js";

describe("lyricWords", () => {
  it("drops section tags and punctuation", () => {
    expect(lyricWords("[verse]\nLights on the harbour, I'm walking home!\n[chorus]\nNo one")).toEqual([
      "lights", "on", "the", "harbour", "i'm", "walking", "home", "no", "one",
    ]);
  });
});

describe("wordErrorRate", () => {
  it("is 0 for a match and counts substitutions, drops and extras", () => {
    const want = ["rain", "and", "paint"];
    expect(wordErrorRate(want, ["rain", "and", "paint"])).toBe(0);
    expect(wordErrorRate(want, ["rain", "and", "pain"])).toBeCloseTo(1 / 3);
    expect(wordErrorRate(want, ["rain"])).toBeCloseTo(2 / 3);
    expect(wordErrorRate(want, [])).toBe(1);
  });
});

describe("octaveShift", () => {
  it("moves by whole octaves toward the voice", () => {
    expect(octaveShift(262, 134)).toBe(-12); // a C4 stand-in into a C3 voice
    expect(octaveShift(186, 372)).toBe(12);
    expect(octaveShift(300, 311)).toBe(0);
    expect(octaveShift(260, 372)).toBe(0); // a near-tie stays at pitch
  });
});

describe("listSingVoices", () => {
  let dir = "";
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("finds trained voices, skips copies and checkpoints, and needs a pitch", () => {
    dir = mkdtempSync(join(tmpdir(), "sing-voices-"));
    mkdirSync(join(dir, "voices", "sunday-coat"), { recursive: true });
    writeFileSync(join(dir, "voices", "sunday-coat", "voice.pth"), "");
    writeFileSync(join(dir, "voices", "sunday-coat", "voice.index"), "");
    writeFileSync(join(dir, "voices", "sunday-coat", "info.json"), JSON.stringify({ median_hz: 372 }));
    mkdirSync(join(dir, "voices", "slow-burn"), { recursive: true }); // still training: no .pth
    writeFileSync(join(dir, "voices", "slow-burn", "info.json"), JSON.stringify({ median_hz: 280 }));
    mkdirSync(join(dir, "model"));
    for (const f of ["myvoice.pth", "myvoice.index", "myvoice-emo.pth", "myvoice-emo100.pth", "voice-sunday-coat.pth"]) {
      writeFileSync(join(dir, "model", f), "");
    }
    const voices = listSingVoices(dir);
    expect(voices.map((v) => [v.id, v.name, v.median_hz, v.index !== null])).toEqual([
      ["model/myvoice", "My voice", 134, true],
      ["model/myvoice-emo", "My voice (emo)", 134, false],
      ["voices/sunday-coat", "Sunday Coat", 372, true],
    ]);
  });
});
