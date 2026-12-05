/**
 * Which voices the Convert vocals page offers, and with which model.
 *
 * Tests the app's own module (app/src/lib/convert-voices.ts), which is pure,
 * against model rows shaped like the server's: the singing entries' controls
 * come from the real catalogue, so a catalogue edit that broke the page would
 * show up here.
 */

import { describe, expect, it } from "vitest";

import type { Model, Voice } from "../../app/src/lib/api.js";
import {
  allVoices,
  cloneVoices,
  convertRequest,
  defaultStrength,
  modelVoices,
  singingModels,
  trainedVoices,
} from "../../app/src/lib/convert-voices.js";
import { catalog } from "../src/models/audiocpp.js";

/** A catalogue entry as the server's describe() reports it. */
function model(id: string, status: Model["status"] = "installed"): Model {
  const s = catalog().find((m) => m.id === id)!;
  return {
    id: s.id,
    name: s.name,
    vendor: s.vendor,
    description: s.description,
    license: s.license,
    hf_repo: s.hf_repo,
    gated: s.gated,
    family: s.family,
    params: [],
    task: s.task,
    voice_ids: s.voice_ids,
    vc_controls: s.vc_controls,
    category: s.category,
    max_duration_s: s.max_duration_s,
    sample_rate: s.sample_rate,
    channels: s.channels,
    supports: { ...s.supports } as Model["supports"],
    defaults: s.defaults as Model["defaults"],
    vram_estimate_mb: s.vram_estimate_mb,
    extras: [],
    status,
    installed_deps: true,
    auto_installable: false,
    error: null,
  };
}

const voice = (id: string, extra: Partial<Voice> = {}): Voice => ({
  id,
  name: id.toUpperCase(),
  kind: "clone",
  created_at: "2026-12-01T00:00:00Z",
  ...extra,
});

const RVC = model("audiocpp-rvc");
const SING = model("audiocpp-seed-vc-singing");
const SPEECH = model("audiocpp-seed-vc");

describe("singingModels", () => {
  it("keeps installed converters that hold a melody, and drops the speech one", () => {
    expect(singingModels([RVC, SING, SPEECH]).map((m) => m.id)).toEqual([RVC.id, SING.id]);
  });

  it("drops one that is not downloaded", () => {
    expect(singingModels([model("audiocpp-rvc", "not_installed")])).toEqual([]);
  });
});

const voices = [
  voice("a"),
  voice("b", {
    kind: "trained",
    trained: {
      status: "ready",
      f0_median_hz: 113,
      sample_rate: 40000,
      epochs: 200,
      has_index: true,
      dataset_s: 420,
      train_s: 1320,
      trained_at: "2026-12-01T00:00:00.000Z",
      last_error: null,
    },
  }),
  voice("n", { kind: "builtin", voice_id: "peter" }),
];

describe("voice sources", () => {

  it("sings a clone through the zero-shot model", () => {
    const list = cloneVoices([RVC, SING], voices);
    expect(list.map((v) => v.key)).toEqual(["clone:a"]);
    expect(list[0].request).toEqual({ model: SING.id, voice_id: "a" });
  });

  it("sings a trained voice through RVC", () => {
    const list = trainedVoices([RVC, SING], voices);
    expect(list.map((v) => v.key)).toEqual(["trained:b"]);
    expect(list[0].request).toEqual({ model: RVC.id, voice_id: "b" });
  });

  it("offers RVC's own voices, and nothing trained without RVC", () => {
    expect(modelVoices([RVC]).map((v) => v.request.model_voice)).toEqual([
      "manthos",
      "chocola",
      "fraise",
    ]);
    expect(trainedVoices([SING], voices)).toEqual([]);
  });

  it("groups them, yours first, favourites at the top of each group", () => {
    const groups = allVoices([RVC, SING], voices, new Set(["model:audiocpp-rvc:fraise"]));
    expect(groups.map((g) => g.source.id)).toEqual(["trained", "clone", "model"]);
    expect(groups[2].voices[0].request.model_voice).toBe("fraise");
  });

  it("leaves out an empty group", () => {
    expect(allVoices([SING], [voice("a")]).map((g) => g.source.id)).toEqual(["clone"]);
  });
});

describe("convertRequest", () => {
  it("carries the shift, the strength and the stem split", () => {
    const [chocola] = modelVoices([RVC]).filter((v) => v.request.model_voice === "chocola");
    expect(
      convertRequest(chocola, "snd", { semitones: -12, strength: 0.4, isolateVocals: true }),
    ).toEqual({
      model: RVC.id,
      model_voice: "chocola",
      source_sound_id: "snd",
      semitones: -12,
      strength: 0.4,
      isolate_vocals: true,
    });
  });

  it("drops a strength the model has no knob for", () => {
    const fake = { ...cloneVoices([SING], [voice("a")])[0] };
    fake.model = { ...SING, vc_controls: { ...SING.vc_controls!, strength: null } };
    expect(convertRequest(fake, "s", { semitones: 0, strength: 0.9, isolateVocals: false }).strength).toBeNull();
  });

  it("asks the server to match a trained voice's octave instead of a fixed shift", () => {
    const [mine] = trainedVoices([RVC, SING], voices);
    const settings = { semitones: 5, strength: null, isolateVocals: false, autoOctave: true };
    expect(convertRequest(mine, "s", settings)).toMatchObject({ auto_octave: true, semitones: 0 });
    // Off, the slider's shift goes as given.
    expect(convertRequest(mine, "s", { ...settings, autoOctave: false })).toMatchObject({ semitones: 5 });
    expect(convertRequest(mine, "s", { ...settings, autoOctave: false })).not.toHaveProperty("auto_octave");
    // Only a trained voice knows its range.
    const [chocola] = modelVoices([RVC]).filter((v) => v.request.model_voice === "chocola");
    expect(convertRequest(chocola, "s", settings)).not.toHaveProperty("auto_octave");
  });
});

describe("defaultStrength", () => {
  it("reads each model's default on a 0-1 scale", () => {
    expect(defaultStrength(RVC)).toBeCloseTo(0.75);
    expect(defaultStrength(SING)).toBeCloseTo(0.7);
    expect(defaultStrength(SPEECH)).toBeNull();
  });
});
