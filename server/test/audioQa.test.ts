/**
 * The automatic quality check (src/audio/qa.ts) and the true-peak ceiling the
 * post chain now holds (dsp.processAudio).
 *
 * Fixtures come two ways. The first block builds them in code, so it always
 * runs. The second has ffmpeg make the same four (clean, hot, clipped,
 * silent) as WAV files and reads them back the way the server reads a render,
 * and cross-checks loudness and true peak against ffmpeg's own EBU R128
 * meter. It is skipped where ffmpeg is not on PATH; the server treats ffmpeg
 * as optional, and so does this test.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import * as dsp from "../src/audio/dsp.js";
import {
  analyseAudio,
  analyseRender,
  flatTops,
  judgeSpeech,
  modelFaults,
  werTokens,
  wordErrorRate,
} from "../src/audio/qa.js";

const SR = 48000;

function sine(freq: number, seconds: number, amp: number, phase = 0): Float32Array {
  const out = new Float32Array(Math.round(seconds * SR));
  for (let n = 0; n < out.length; n++) out[n] = amp * Math.sin((2 * Math.PI * freq * n) / SR + phase);
  return out;
}

function hardClip(x: Float32Array, at: number): Float32Array {
  return x.map((v) => Math.max(-at, Math.min(at, v)));
}

/** Pink-ish noise with a fixed seed: a stand-in for a dense, real render. */
function noise(seconds: number, amp: number): Float32Array {
  let s = 12345;
  const out = new Float32Array(Math.round(seconds * SR));
  let last = 0;
  for (let n = 0; n < out.length; n++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    last = 0.9 * last + 0.1 * ((s / 0x7fffffff) * 2 - 1);
    out[n] = amp * last * 3;
  }
  return out;
}

describe("analyseAudio on fixtures built in code", () => {
  it("passes a clean tone at a sensible level", () => {
    const r = analyseAudio([sine(440, 2, 0.25)], SR);
    expect(r.verdict).toBe("pass");
    expect(r.reasons).toEqual([]);
    expect(r.lufs).toBeGreaterThan(-20);
    expect(r.lufs).toBeLessThan(-12);
    expect(r.flat_tops).toBe(0);
  });

  it("does not mistake a loud slow bass wave for clipping", () => {
    // A 40 Hz wave's top spans dozens of near-equal samples; only identical
    // runs count as flat tops.
    const bass = sine(40, 2, 0.95);
    expect(flatTops([bass])).toBe(0);
  });

  it("fails a hard-clipped render, even after it is turned down", () => {
    const clipped = hardClip(sine(220, 2, 2.0), 1.0);
    expect(analyseAudio([clipped], SR).verdict).toBe("fail");
    // The post chain normalises: the clip no longer touches full scale, but
    // its flat tops survive the gain change and the raw check still sees them.
    const quieter = [clipped.map((v) => v * 0.3)];
    const r = analyseRender([clipped], quieter, SR);
    expect(r.verdict).toBe("fail");
    expect(r.reasons.join()).toMatch(/clipped/);
    expect(modelFaults([clipped], SR).join()).toMatch(/clipped/);
  });

  it("fails a silent render", () => {
    const r = analyseAudio([new Float32Array(SR * 2)], SR);
    expect(r.verdict).toBe("fail");
    expect(r.reasons).toContain("silent");
    expect(r.lufs).toBeNull();
  });

  it("fails near-silence that normalisation would have turned into hiss", () => {
    const whisper = noise(2, 0.0002);
    const hiss = [whisper.map((v) => v * 2000)];
    const r = analyseRender([whisper], hiss, SR);
    expect(r.verdict).toBe("fail");
    expect(r.reasons).toContain("silent");
    expect(modelFaults([whisper], SR)).toEqual(["silent"]);
  });

  it("fails an empty render", () => {
    expect(analyseAudio([new Float32Array(0)], SR).reasons).toContain("empty render");
  });

  it("fails a blown-out render and warns on a hot one", () => {
    const blown = analyseAudio([noise(3, 0.9)], SR);
    expect(blown.verdict).toBe("fail");
    expect(blown.reasons.join()).toMatch(/blown out|true peak|over full scale/);

    const hot = analyseAudio([sine(1000, 2, 0.5)], SR); // about -9 LUFS, peak -6 dBFS
    expect(hot.verdict).toBe("warn");
    expect(hot.reasons.join()).toMatch(/hot/);
  });

  it("warns, never fails, on clicks", () => {
    const x = sine(440, 1, 0.2);
    x[SR / 2] = 0.6;
    x[SR / 2 + 1] = -0.6;
    const r = analyseAudio([x], SR);
    expect(r.clicks).toBeGreaterThan(0);
    expect(r.verdict).toBe("warn");
  });

  it("reports a mostly silent render as a warning, not a failure", () => {
    const x = new Float32Array(SR * 4);
    x.set(sine(440, 1, 0.3), 0);
    const r = analyseAudio([x], SR);
    expect(r.verdict).toBe("warn");
    expect(r.reasons.join()).toMatch(/silence/);
  });
});

describe("true peak", () => {
  it("finds the peak between samples", () => {
    // A quarter-rate sine sampled at 45° never lands a sample on its crest:
    // every sample is at 0.707, the true peak is 1.0, 3 dB higher.
    const x = sine(SR / 4, 0.1, 1.0, Math.PI / 4);
    const samplePeak = Math.max(...Array.from(x, Math.abs));
    expect(samplePeak).toBeCloseTo(Math.SQRT1_2, 3);
    expect(dsp.truePeak([x])).toBeGreaterThan(0.95);
  });

  it("is the sample peak for a slow wave", () => {
    expect(dsp.truePeak([sine(100, 1, 0.5)])).toBeCloseTo(0.5, 3);
  });

  it("is held to -1 dBTP when the chain normalises", () => {
    // Loud and peaky: normalising this to -16 LUFS would put the crest of a
    // click above full scale, which the old -0.1 dBFS sample ceiling let
    // through as inter-sample overs.
    const x = sine(SR / 4, 2, 0.05, Math.PI / 4);
    for (let n = SR / 2; n < SR / 2 + 8; n++) x[n] = n % 2 ? 0.9 : -0.9;
    const out = dsp.processAudio([x], SR, { trim: false, normalizeLufs: -16 });
    expect(20 * Math.log10(dsp.truePeak(out))).toBeLessThanOrEqual(-0.99);
    expect(analyseRender([x], out, SR).reasons.join()).not.toMatch(/true peak/);
  });

  it("leaves audio alone when normalisation is off", () => {
    const x = sine(440, 1, 0.99);
    const out = dsp.processAudio([x], SR, { trim: false, normalizeLufs: null });
    expect(out[0]).toEqual(x);
  });
});

const ffmpeg = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }).status === 0;

describe.skipIf(!ffmpeg)("analyseAudio on ffmpeg-made WAVs", () => {
  let dir: string;
  const make = (name: string, args: string[]): string => {
    const path = join(dir, `${name}.wav`);
    const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...args, "-ar", String(SR), "-c:a", "pcm_s24le", path]);
    if (r.status !== 0) throw new Error(`ffmpeg could not make ${name}: ${r.stderr}`);
    return path;
  };
  const ebur128 = (path: string): { lufs: number; truePeak: number } => {
    const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], {
      encoding: "utf8",
    });
    const i = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
    const p = [...r.stderr.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop();
    return { lufs: Number(i?.[1]), truePeak: Number(p?.[1]) };
  };
  const read = (path: string) => {
    const { audio, sampleRate } = dsp.readWav(path);
    return analyseAudio(audio, sampleRate);
  };
  const files: Record<string, string> = {};

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "mirli-audio-qa-"));
    const tone = (amp: number) => ["-f", "lavfi", "-i", `sine=frequency=440:duration=3:sample_rate=${SR}`, "-af", `volume=${amp}`];
    files.clean = make("clean", tone(0.25 / 0.125)); // ffmpeg's sine source is 1/8 full scale
    files.hot = make("hot", tone(0.5 / 0.125));
    // Driven 4x past full scale, then hard limited to it: square-topped.
    files.clipped = make("clipped", [
      "-f", "lavfi", "-i", `sine=frequency=220:duration=3:sample_rate=${SR}`,
      "-af", "volume=32,alimiter=limit=1:attack=0.1:release=1:level=disabled,aformat=sample_fmts=s16",
    ]);
    files.silent = make("silent", ["-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", "3"]);
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("passes the clean tone", () => {
    expect(read(files.clean!).verdict).toBe("pass");
  });

  it("warns on the hot tone", () => {
    const r = read(files.hot!);
    expect(r.verdict).toBe("warn");
    expect(r.reasons.join()).toMatch(/hot/);
  });

  it("fails the clipped tone", () => {
    const r = read(files.clipped!);
    expect(r.verdict).toBe("fail");
  });

  it("fails the silent file", () => {
    expect(read(files.silent!).reasons).toContain("silent");
  });

  it("agrees with ffmpeg's EBU R128 meter", () => {
    for (const name of ["clean", "hot"]) {
      const ours = read(files[name]!);
      const theirs = ebur128(files[name]!);
      expect(Math.abs(ours.lufs! - theirs.lufs)).toBeLessThan(0.3);
      expect(Math.abs(ours.true_peak_db! - theirs.truePeak)).toBeLessThan(0.3);
    }
  });
});

describe("speech check (word error rate)", () => {
  it("scores a word-for-word read as 0", () => {
    const script = "The old lighthouse keeper climbed the stairs every evening.";
    // What Qwen3-ASR wrote for a Windows SAPI read of this sentence.
    expect(wordErrorRate(script, "The old lighthouse keeper climbed the stairs every evening.").wer).toBe(0);
  });

  it("ignores case, punctuation, stage directions and numbers", () => {
    const r = wordErrorRate("[laughs] Well, it's 2026 — finally!", "well its twenty twenty six finally");
    // "twenty twenty six" is three insertions against the dropped "2026".
    expect(r.words).toBe(3);
    expect(werTokens("[laughs] <whisper>Hello</whisper>, World!")).toEqual(["hello", "world"]);
  });

  it("fails a garbled read and warns on a muddy one", () => {
    const script = "Please leave the package by the side door before noon.";
    expect(judgeSpeech(script, "Please leave the package by the side door before noon.").fault).toBeNull();
    expect(judgeSpeech(script, "please leaf the package by the sigh door for noon").warning).toMatch(/unclear/);
    const garbled = judgeSpeech(script, "uh the ba ba lorem dar");
    expect(garbled.fault).toMatch(/garbled \(\d+% of words wrong\)/);
  });

  it("does not judge lines too short to mean anything", () => {
    expect(judgeSpeech("Yes, sir.", "Yeah.").fault).toBeNull();
    expect(judgeSpeech("Yes, sir.", "Yeah.").warning).toBeNull();
  });

  it("compares unspaced scripts by character", () => {
    expect(werTokens("你好，世界")).toEqual(["你", "好", "世", "界"]);
    expect(wordErrorRate("今天天气很好", "今天天气很好").wer).toBe(0);
  });
});
