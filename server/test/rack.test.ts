/**
 * The export runs each track's devices.
 *
 * Three layers: the server's pitch detector is still the app's (autotune
 * would pick different notes otherwise), each device in ./audio/rack.ts does
 * what its studio counterpart does to a signal you can reason about, and an
 * exported story actually comes out with the effect on it.
 */

import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { detectPitch as appDetect, snapToScale as appSnap } from "@/lib/pitch";

import { buildApp } from "../src/app.js";
import * as dsp from "../src/audio/dsp.js";
import { detectPitch, snapToScale } from "../src/audio/pitch.js";
import { chainTailS, renderChain } from "../src/audio/rack.js";
import { Config } from "../src/config.js";
import { defaultParams, type DeviceKind, type DeviceSpec } from "../src/devices.js";
import type { MirliService } from "../src/service.js";

const RATE = 48000;

function device(kind: DeviceKind, params: Record<string, number> = {}, bypassed = false): DeviceSpec {
  return { id: `${kind}-test`, kind, bypassed, params: { ...defaultParams(kind), ...params } };
}

function sine(hz: number, seconds: number, amp = 0.5, rate = RATE): Float32Array {
  const out = new Float32Array(Math.round(seconds * rate));
  for (let i = 0; i < out.length; i += 1) out[i] = amp * Math.sin((2 * Math.PI * hz * i) / rate);
  return out;
}

function rms(x: Float32Array, from = 0, to = x.length): number {
  let sum = 0;
  for (let i = from; i < to; i += 1) sum += x[i] * x[i];
  return Math.sqrt(sum / Math.max(1, to - from));
}

describe("pitch detector parity with the app", () => {
  it("finds the same pitch on the same blocks", () => {
    for (const hz of [82.4, 110, 196, 261.6, 440, 466.2, 880, 1200]) {
      const block = sine(hz, 2048 / RATE);
      expect(detectPitch(block, RATE)).toBe(appDetect(block, RATE));
    }
    const noise = new Float32Array(2048).map((_, i) => Math.sin(i * 12.9898) * 0.3);
    expect(detectPitch(noise, RATE)).toBe(appDetect(noise, RATE));
  });

  it("snaps to the same notes", () => {
    for (let midi = 40; midi < 80; midi += 0.37) {
      for (let scale = 0; scale < 3; scale += 1) {
        expect(snapToScale(midi, 2, scale)).toBe(appSnap(midi, 2, scale));
      }
    }
  });
});

describe("renderChain", () => {
  it("leaves the audio alone with no devices, or only bypassed ones", () => {
    const audio = [sine(440, 0.1)];
    expect(renderChain(audio, RATE, [])).toBe(audio);
    expect(renderChain(audio, RATE, [device("reverb", {}, true)])).toBe(audio);
  });

  it("reverb rings on after the input stops, and makes a mono track stereo", () => {
    const dry = [dsp.padEnd([sine(440, 0.2)], 2, RATE)[0]];
    const out = renderChain(dry, RATE, [device("reverb", { decay: 1.5, wet: 0.5 })]);
    expect(out.length).toBe(2);
    const after = Math.round(0.4 * RATE);
    expect(rms(dry[0], after)).toBe(0);
    expect(rms(out[0], after, after + RATE / 2)).toBeGreaterThan(1e-3);
    // Seeded: the same device renders the same tail twice.
    const again = renderChain(dry, RATE, [device("reverb", { decay: 1.5, wet: 0.5 })]);
    expect(again[1]).toEqual(out[1]);
  });

  it("delay repeats at its time, each echo scaled by the feedback", () => {
    const impulse = new Float32Array(RATE);
    impulse[0] = 1;
    const out = renderChain([impulse], RATE, [device("delay", { delayTime: 0.1, feedback: 0.5, wet: 1 })])[0];
    // Fully wet: the dry impulse is gone (cos(π/2) is a hair above zero).
    expect(Math.abs(out[0])).toBeLessThan(1e-6);
    expect(out[4800]).toBeCloseTo(1, 5);
    expect(out[9600]).toBeCloseTo(0.5, 5);
    expect(out[14400]).toBeCloseTo(0.25, 5);
  });

  it("gate shuts what sits under the threshold and passes what is over it", () => {
    const quiet = sine(220, 0.5, 0.001); // −60 dBFS
    const loud = sine(220, 0.5, 0.5);
    const input = new Float32Array(quiet.length + loud.length);
    input.set(quiet);
    input.set(loud, quiet.length);
    const out = renderChain([input], RATE, [device("gate", { threshold: -40 })])[0];
    expect(rms(out, 0, quiet.length)).toBe(0);
    const tail = quiet.length + RATE / 10;
    expect(rms(out, tail)).toBeCloseTo(rms(input, tail), 3);
  });

  it("compressor narrows the gap between a quiet and a loud passage", () => {
    const quiet = sine(220, 0.5, 0.05);
    const loud = sine(220, 0.5, 0.9);
    const input = new Float32Array(quiet.length * 2);
    input.set(quiet);
    input.set(loud, quiet.length);
    const out = renderChain([input], RATE, [device("compressor", { threshold: -30, ratio: 8 })])[0];
    const half = quiet.length;
    const settle = RATE / 5;
    const before = rms(input, half + settle) / rms(input, settle, half);
    const after = rms(out, half + settle) / rms(out, settle, half);
    // Chrome's 30 dB soft knee squeezes gently: 18x apart comes out ~7x.
    expect(after).toBeLessThan(before / 2);
  });

  it("EQ cuts the band it is told to and leaves the others", () => {
    const low = renderChain([sine(80, 0.5)], RATE, [device("eq", { low: -24 })])[0];
    const high = renderChain([sine(6000, 0.5)], RATE, [device("eq", { low: -24 })])[0];
    const settle = RATE / 10;
    expect(rms(low, settle)).toBeLessThan(rms(sine(80, 0.5), settle) / 5);
    expect(rms(high, settle)).toBeGreaterThan(rms(sine(6000, 0.5), settle) * 0.7);
  });

  it("distortion at full drive squares a sine up", () => {
    const input = sine(220, 0.3, 0.8);
    const out = renderChain([input], RATE, [device("distortion", { distortion: 1, wet: 1 })])[0];
    // Crest factor (peak / RMS) falls toward 1 as the wave flattens.
    const crest = (x: Float32Array) => Math.max(...x.map(Math.abs)) / rms(x);
    expect(crest(out.subarray(RATE / 20))).toBeLessThan(crest(input) - 0.2);
  });

  it("autotune pulls a flat note onto the scale", () => {
    // 450 Hz sits between A (440) and A# (466): chromatic snaps it to A.
    const out = renderChain([sine(450, 1.5)], RATE, [device("autotune", { retune: 0, amount: 1 })])[0];
    const block = out.slice(RATE, RATE + 2048);
    const hz = detectPitch(block, RATE)!;
    expect(hz).toBeGreaterThan(436);
    expect(hz).toBeLessThan(444);
  });

  it("allows room for a tail", () => {
    expect(chainTailS([device("compressor")])).toBe(0);
    expect(chainTailS([device("reverb", { decay: 2, preDelay: 0.1 })])).toBeCloseTo(2.1);
    expect(chainTailS([device("reverb", { decay: 2 }, true)])).toBe(0);
  });
});

describe("exportStory with devices", () => {
  let app: FastifyInstance;
  let svc: MirliService;
  let dataDir: string;
  let storyId: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(join(tmpdir(), "soundbox-rack-export-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
    svc = (app as unknown as { soundbox: MirliService }).soundbox;

    const tmp = await mkdtemp(join(tmpdir(), "soundbox-rack-wav-"));
    const path = join(tmp, "tone.wav");
    dsp.writeWav(path, [sine(330, 0.5, 0.5, 44100)], 44100);
    const upload = await app.inject({
      method: "POST",
      url: "/api/sounds/upload?name=Tone",
      headers: { "content-type": "audio/wav" },
      payload: await readFile(path),
    });
    expect(upload.statusCode).toBe(201);
    await rm(tmp, { recursive: true, force: true });

    const story = await app.inject({ method: "POST", url: "/api/stories", payload: { title: "Rack" } });
    storyId = story.json().id;
    const seg = await app.inject({
      method: "POST",
      url: `/api/stories/${storyId}/segments`,
      payload: { sound_id: upload.json().id, start_s: 0, track_index: 0 },
    });
    expect(seg.statusCode).toBeLessThan(300);
  });

  afterAll(async () => {
    await app.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  const exported = () => {
    const sound = svc.exportStory(storyId)!;
    const sounds = (svc as unknown as { config: Config }).config.paths.sounds;
    return dsp.readWav(join(sounds, basename(sound.file)));
  };

  it("exports the dry clip when the track has no devices", () => {
    const { audio, sampleRate } = exported();
    expect(dsp.frameCount(audio) / sampleRate).toBeCloseTo(0.5, 2);
  });

  it("keeps a bypassed reverb out of the export", () => {
    svc.updateTrack(storyId, 0, { devices: [device("reverb", { decay: 2 }, true)] });
    const { audio, sampleRate } = exported();
    expect(dsp.frameCount(audio) / sampleRate).toBeCloseTo(0.5, 2);
  });

  it("puts a reverb's tail into the export", () => {
    svc.updateTrack(storyId, 0, { devices: [device("reverb", { decay: 2, wet: 0.5 })] });
    const { audio, sampleRate } = exported();
    expect(audio.length).toBe(2);
    const seconds = dsp.frameCount(audio) / sampleRate;
    expect(seconds).toBeGreaterThan(1.2);
    expect(seconds).toBeLessThanOrEqual(2.5 + 0.02);
    expect(rms(audio[0], Math.round(0.8 * sampleRate))).toBeGreaterThan(1e-4);
  });
});
