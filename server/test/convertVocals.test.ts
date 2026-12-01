/**
 * Voice conversion for singing: the request options each family is sent, the
 * argv the CLI path builds, and how the service picks who a conversion should
 * sound like.
 *
 * No binary runs here. The option names and the facts they encode (RVC
 * ignores --voice-ref, Seed-VC's singing route needs f0_condition, RVC's
 * "default" voice crashes with its index on) were measured against audio.cpp
 * 0.6.1 on real vocals; see docs/AUDIOCPP.md, "Voice conversion".
 */

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Config } from "../src/config.js";
import { ModelError } from "../src/errors.js";
import {
  convertCommand,
  convertRequestOptions,
  catalog,
  type ModelSpec,
} from "../src/models/audiocpp.js";
import { convertRequestSchema } from "../src/schemas.js";
import { MirliService } from "../src/service.js";

const spec = (id: string): ModelSpec => {
  const found = catalog().find((s) => s.id === id);
  if (!found) throw new Error(`no catalog entry ${id}`);
  return found;
};

const RVC = "audiocpp-rvc";
const SINGING = "audiocpp-seed-vc-singing";
const SPEECH = "audiocpp-seed-vc";

describe("the catalog", () => {
  it("adds Seed-VC's singing route on the weights Seed-VC already downloads", () => {
    const sing = spec(SINGING);
    const speech = spec(SPEECH);
    expect(sing.cli_task).toBe("svc");
    expect(sing.task).toBe("vc");
    expect(sing.weights_glob).toEqual(speech.weights_glob);
    expect(sing.audiocpp_package_id).toBe(speech.audiocpp_package_id);
    // Without it the route throws the melody away.
    expect(sing.request_options).toEqual({ f0_condition: "true" });
    expect(sing.vc_controls?.singing).toBe(true);
  });

  it("gives RVC its packaged voices, minus the one that crashes", () => {
    const rvc = spec(RVC);
    expect(rvc.voice_ids).toEqual(["manthos", "chocola", "fraise"]);
    expect(rvc.vc_controls).toMatchObject({
      voice_reference: false,
      voice_option: "voice_id",
      voice_model_option: "voice_model_path",
      voice_index_option: "retrieval_index_path",
      semitones_option: "semitone_shift",
      singing: true,
    });
  });

  it("leaves Seed-VC's speech route unmapped: it neither shifts pitch nor keeps a melody", () => {
    expect(spec(SPEECH).vc_controls).toBeNull();
  });

  it("describes the controls to the client", () => {
    const rvc = catalog().find((s) => s.id === RVC)!;
    expect(rvc.vc_controls?.strength).toMatchObject({ option: "retrieval_blend", default: 0.75 });
  });
});

describe("convertRequestOptions", () => {
  it("sends RVC a packaged voice, the shift and its strength", () => {
    expect(
      convertRequestOptions(spec(RVC), { voiceId: "manthos" }, { semitones: -12, strength: 0.5 }),
    ).toEqual({ voice_id: "manthos", semitone_shift: "-12", retrieval_blend: "0.500" });
  });

  it("sends the catalog's strength default, not audio.cpp's, when none is asked for", () => {
    // audio.cpp defaults retrieval_blend to 0, which switches the index off.
    expect(convertRequestOptions(spec(RVC), { voiceId: "fraise" })).toEqual({
      voice_id: "fraise",
      retrieval_blend: "0.750",
    });
  });

  it("loads a trained checkpoint and its index", () => {
    expect(
      convertRequestOptions(spec(RVC), { modelPath: "/v/voice-1.pth", indexPath: "/v/voice-1.index" }),
    ).toMatchObject({
      voice_model_path: "/v/voice-1.pth",
      retrieval_index_path: "/v/voice-1.index",
    });
  });

  it("refuses to hand RVC a reference clip it would ignore", () => {
    expect(() => convertRequestOptions(spec(RVC), { refPath: "/v/clip.wav" })).toThrow(
      /does not take a reference clip/,
    );
  });

  it("refuses a voice the package does not ship", () => {
    expect(() => convertRequestOptions(spec(RVC), { voiceId: "default" })).toThrow(ModelError);
  });

  it("keeps Seed-VC singing's F0 conditioning and maps strength onto guidance", () => {
    expect(
      convertRequestOptions(spec(SINGING), { refPath: "/v/clip.wav" }, { semitones: 5, strength: 0.3 }),
    ).toEqual({ f0_condition: "true", semitone_shift: "5", inference_guidance_scale: "0.300" });
  });

  it("refuses a pitch shift a family cannot do, rather than ignoring it", () => {
    expect(() =>
      convertRequestOptions(spec(SPEECH), { refPath: "/v/clip.wav" }, { semitones: 3 }),
    ).toThrow(/cannot shift pitch/);
    // No shift asked for: the speech route still works as before.
    expect(convertRequestOptions(spec(SPEECH), { refPath: "/v/clip.wav" })).toEqual({});
  });

  it("needs some voice", () => {
    expect(() => convertRequestOptions(spec(SINGING), {})).toThrow(/needs a voice/);
  });
});

describe("convertCommand", () => {
  const base = {
    binary: "audiocpp_cli",
    family: "rvc",
    weights: "rvc.gguf",
    backend: "cuda",
    sourceWavPath: "in.wav",
    out: "out.wav",
    seed: null,
  };

  it("leaves --voice-ref off when the voice is a model", () => {
    const cmd = convertCommand({
      ...base,
      cliTask: "vc",
      voiceRef: null,
      requestOptions: { voice_id: "manthos" },
    });
    expect(cmd).not.toContain("--voice-ref");
    expect(cmd.join(" ")).toContain("--request-option voice_id=manthos");
  });

  it("drives the singing route through --task svc", () => {
    const cmd = convertCommand({
      ...base,
      cliTask: spec(SINGING).cli_task,
      family: "seed_vc",
      voiceRef: "ref.wav",
      seed: 7,
      requestOptions: { f0_condition: "true" },
    });
    expect(cmd.slice(1, 3)).toEqual(["--task", "svc"]);
    expect(cmd[cmd.indexOf("--voice-ref") + 1]).toBe("ref.wav");
    expect(cmd[cmd.indexOf("--seed") + 1]).toBe("7");
  });
});

describe("the convert request", () => {
  it("defaults to no shift and no stem split", () => {
    const req = convertRequestSchema.parse({ model: SINGING, source_sound_id: "s", voice_id: "v" });
    expect(req.semitones).toBe(0);
    expect(req.isolate_vocals).toBe(false);
  });

  it("bounds the shift to two octaves", () => {
    expect(() =>
      convertRequestSchema.parse({ model: RVC, source_sound_id: "s", model_voice: "x", semitones: 25 }),
    ).toThrow();
  });
});

describe("picking the voice", () => {
  let dataDir: string;
  let svc: MirliService;
  let soundId: string;
  let cloneId: string;

  /** `vcTarget` is private; the test reaches in deliberately. */
  const target = (req: Record<string, unknown>) =>
    (svc as unknown as { vcTarget: (r: unknown, i: unknown) => Record<string, unknown> }).vcTarget(
      convertRequestSchema.parse({ source_sound_id: soundId, ...req }),
      svc.models.get(req.model as string).describe(),
    );

  beforeAll(async () => {
    dataDir = await mkdtemp(join(tmpdir(), "soundbox-convert-vocals-"));
    svc = new MirliService(new Config(dataDir));
    await svc.updateSettings({ enabled_audiocpp_models: [RVC, SINGING] });
    // One second of a 220 Hz sine stands in for a vocal.
    const n = 24000;
    const tone = new Float32Array(n);
    for (let i = 0; i < n; i++) tone[i] = 0.3 * Math.sin((2 * Math.PI * 220 * i) / 24000);
    soundId = svc.importSound([tone], 24000, { name: "take", source: "recording" }).id;
    cloneId = svc.createVoice({ name: "Me", kind: "clone", source_sound_id: soundId }).id;
  });

  afterAll(async () => {
    await svc.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  it("gives Seed-VC a clone's reference clip", () => {
    const t = target({ model: SINGING, voice_id: cloneId });
    expect(t.refPath).toMatch(new RegExp(`voice-${cloneId}\\.wav$`));
    expect(t.label).toBe("Me");
  });

  it("gives RVC a packaged voice by name", () => {
    expect(target({ model: RVC, model_voice: "chocola" })).toEqual({
      voiceId: "chocola",
      label: "Chocola",
    });
  });

  it("refuses an untrained clone for RVC, saying what would fix it", () => {
    expect(() => target({ model: RVC, voice_id: cloneId })).toThrow(/Train 'Me' first/);
  });

  it("picks up a trained checkpoint written beside the voice", async () => {
    expect(svc.getVoice(cloneId)?.trained).toBeUndefined();
    const base = join(svc.config.paths.sounds, `voice-${cloneId}`);
    await writeFile(`${base}.pth`, "");
    await writeFile(`${base}.index`, "");
    expect(svc.getVoice(cloneId)?.trained).toBe(true);
    expect(svc.listVoices().find((v) => v.id === cloneId)?.trained).toBe(true);
    expect(target({ model: RVC, voice_id: cloneId })).toEqual({
      modelPath: `${base}.pth`,
      indexPath: `${base}.index`,
      label: "Me",
    });
    // Seed-VC cannot load a checkpoint, so it keeps using the clip.
    expect(target({ model: SINGING, voice_id: cloneId }).refPath).toBeTruthy();
  });

  it("refuses a request before queueing a job when the voice is wrong", () => {
    expect(() =>
      svc.submitConvert(
        convertRequestSchema.parse({ model: RVC, source_sound_id: soundId, model_voice: "default" }),
      ),
    ).toThrow(/has no voice 'default'/);
    expect(() =>
      svc.submitConvert(convertRequestSchema.parse({ model: SINGING, source_sound_id: soundId })),
    ).toThrow(/Pick a voice/);
  });
});
