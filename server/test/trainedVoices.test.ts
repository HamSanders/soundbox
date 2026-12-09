/**
 * Trained singing voices: create with consent, add clips, train, convert.
 *
 * No Python, GPU or network. The trainer's subprocesses go through a scripted
 * fake that behaves like Applio's CLI does (it leaves the files each step
 * leaves, prints epoch lines, and exits 0 even when a step fails), and the
 * conversion runs against a fake `rvc` model swapped into the manager. That
 * pins down what can go wrong without a real run: the consent gate, what the
 * speech surfaces see, the pipeline's order and its checks, progress, cancel,
 * and the options a trained voice hands audio.cpp. The real run is in
 * docs/singing-voice-training.md.
 */

import { EventEmitter } from "node:events";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";

import type { FastifyInstance } from "fastify";
import { WaveFile } from "wavefile";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { buildApp } from "../src/app.js";
import * as dsp from "../src/audio/dsp.js";
import { Config } from "../src/config.js";
import { TRAINED_VOICE_MODEL, medianPitch, suggestedShift } from "../src/service.js";
import type { VcTarget } from "../src/models/audiocpp.js";
import type { ChildLike, Spawner } from "../src/training/rvcTrainer.js";
import type { Job } from "../src/schemas.js";

/** A mono 16-bit sine WAV, written by hand: a minute of clip at the low
 *  default rate stays small and fast, since CI runners are slower than a
 *  desktop and these tests make several. */
function sineWav(seconds: number, hz = 220, rate = 4_000): Buffer {
  const n = Math.round(seconds * rate);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) {
    buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * hz * i) / rate) * 8000), 44 + i * 2);
  }
  return buf;
}

/** A child process that does `work` and then closes, or never closes until
 *  killed when `work` returns "hang". */
function fakeChild(work: (out: PassThrough) => "hang" | number): ChildLike {
  const emitter = new EventEmitter();
  const stdout = new PassThrough();
  const stderr = new PassThrough();
  let closed = false;
  const close = (code: number | null) => {
    if (closed) return;
    closed = true;
    stdout.end();
    stderr.end();
    setImmediate(() => emitter.emit("close", code));
  };
  setImmediate(() => {
    const result = work(stdout);
    if (result !== "hang") close(result);
  });
  return {
    pid: undefined,
    stdout,
    stderr,
    on: (event: string, listener: (...args: never[]) => void) => emitter.on(event, listener),
    kill: () => {
      close(null);
      return true;
    },
  } as ChildLike;
}

interface FakeApplio {
  spawner: Spawner;
  calls: string[][];
  /** Make the train step hang until killed. */
  hangTraining: boolean;
  /** Make the train step write no model, as when it runs out of memory. */
  failTraining: boolean;
}

/** Applio's CLI as the trainer sees it: files on disk and lines of output. */
function fakeApplio(applioDir: string): FakeApplio {
  const fake: FakeApplio = { calls: [], hangTraining: false, failTraining: false, spawner: () => null as never };
  fake.spawner = (_command, args) => {
    fake.calls.push(args);
    return fakeChild((out) => {
      if (args[0] === "-I") {
        // The package script: argv is script, src, dst, f0dir.
        writeFileSync(args[3]!, "normalized");
        out.write(`MIRLI_PACKAGE ${JSON.stringify({ f0_median_hz: 113.06, sr: "40k" })}\n`);
        return 0;
      }
      const step = args[1];
      const name = args[args.indexOf("--model-name") + 1]!;
      const logs = join(applioDir, "logs", name);
      if (step === "preprocess") {
        mkdirSync(join(logs, "sliced_audios"), { recursive: true });
        writeFileSync(join(logs, "sliced_audios", "0_0_0.wav"), "");
        out.write("Preprocess completed in 1.00 seconds\n");
        return 0;
      }
      if (step === "extract") {
        mkdirSync(join(logs, "extracted"), { recursive: true });
        writeFileSync(join(logs, "extracted", "0_0_0.npy"), "");
        return 0;
      }
      if (step === "train") {
        if (fake.hangTraining) {
          out.write(`${name} | epoch=1 | step=23 | time=10:00:00\n`);
          return "hang";
        }
        if (fake.failTraining) {
          out.write("torch.OutOfMemoryError: CUDA out of memory.\nTraining failed for model x.\n");
          return 0; // Applio exits 0 when training fails.
        }
        const epochs = Number(args[args.indexOf("--total-epoch") + 1]);
        for (let e = 1; e <= epochs; e += 1) out.write(`${name} | epoch=${e} | step=${e * 23} | time=x\r`);
        writeFileSync(join(logs, `${name}_${epochs}e_${epochs * 23}s.pth`), "weights");
        writeFileSync(join(logs, `${name}.index`), "index");
        return 0;
      }
      return 1;
    });
  };
  return fake;
}

async function waitForJob(app: FastifyInstance, id: string): Promise<Job> {
  for (let i = 0; i < 400; i += 1) {
    const job = app.soundbox.jobs.get(id)!;
    if (["done", "error", "cancelled"].includes(job.status)) return job;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error(`job ${id} did not finish`);
}

describe("suggested pitch shift", () => {
  it("moves by whole octaves toward the voice", () => {
    // The spike: a 328 Hz soprano into a 117 Hz voice wanted -12.
    expect(suggestedShift(328, 117)).toBe(-12);
    expect(suggestedShift(117, 117)).toBe(0);
    expect(suggestedShift(110, 440)).toBe(24);
    expect(suggestedShift(220, 170)).toBe(0);
    expect(suggestedShift(220, 150)).toBe(0);
    // 18.5 semitones apart: the spike's voice measured by Applio at 113 Hz.
    expect(suggestedShift(330, 113)).toBe(-12);
    expect(suggestedShift(440, 100)).toBe(-24);
  });

  it("leaves the melody alone when either pitch is unknown", () => {
    expect(suggestedShift(null, 117)).toBe(0);
    expect(suggestedShift(220, null)).toBe(0);
  });

  it("finds the median pitch of a sung note", () => {
    const { audio, sampleRate } = (() => {
      const wav = new WaveFile(sineWav(2, 220, 44_100));
      const samples = wav.getSamples(false, Float64Array) as unknown as Float64Array;
      return { audio: [Float32Array.from(samples, (v) => v / 32768)] as dsp.Audio, sampleRate: 44_100 };
    })();
    expect(medianPitch(audio, sampleRate)).toBeCloseTo(220, -1);
    expect(medianPitch([new Float32Array(44_100)], 44_100)).toBeNull();
  });
});

// Each case runs a whole job through the queue; give slow CI runners room.
describe("trained singing voices", { timeout: 30_000 }, () => {
  let app: FastifyInstance;
  let dataDir: string;
  let fake: FakeApplio;
  let savedSing: string | undefined;

  beforeAll(async () => {
    // The trainer API is pulled from releases until singing is ready.
    savedSing = process.env.MIRLI_SING;
    process.env.MIRLI_SING = "1";
    dataDir = await mkdtemp(join(tmpdir(), "mirli-trained-voice-test-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
    // An "installed" trainer from the env override: a python file that is
    // never run (the fake spawner answers instead) and an Applio checkout.
    const applio = join(dataDir, "applio");
    mkdirSync(applio, { recursive: true });
    writeFileSync(join(applio, "core.py"), "");
    writeFileSync(join(dataDir, "python.exe"), "");
    fake = fakeApplio(applio);
    app.soundbox.trainerSpawner = fake.spawner;
    await app.soundbox.updateSettings({ enabled_audiocpp_models: [TRAINED_VOICE_MODEL] });
    app.soundbox.trainerEnv = { MIRLI_RVC_PYTHON: join(dataDir, "python.exe"), MIRLI_RVC_APPLIO_DIR: applio };
  });

  afterAll(async () => {
    await app.close();
    await rm(dataDir, { recursive: true, force: true });
    if (savedSing === undefined) delete process.env.MIRLI_SING;
    else process.env.MIRLI_SING = savedSing;
  });

  async function create(name: string): Promise<string> {
    const resp = await app.inject({ method: "POST", url: "/api/voices/trained", payload: { name, consent: true } });
    expect(resp.statusCode).toBe(201);
    return resp.json().id as string;
  }

  async function addClip(id: string, seconds: number) {
    return app.inject({
      method: "POST",
      url: `/api/voices/${id}/training-clips`,
      payload: sineWav(seconds),
      headers: { "content-type": "audio/wav" },
    });
  }

  it("refuses to start one without consent", async () => {
    for (const payload of [{ name: "Me" }, { name: "Me", consent: false }]) {
      const resp = await app.inject({ method: "POST", url: "/api/voices/trained", payload });
      expect(resp.statusCode).toBe(422);
      expect(resp.json().detail).toMatch(/your voice, or that its owner agreed/);
    }
  });

  it("is listed apart from the speech voices", async () => {
    const id = await create("Listed apart");
    const speech = (await app.inject({ url: "/api/voices" })).json() as { id: string }[];
    expect(speech.some((v) => v.id === id)).toBe(false);
    const trained = (await app.inject({ url: "/api/voices?kind=trained" })).json() as {
      id: string;
      kind: string;
      model_id: string;
      trained: { status: string };
    }[];
    const mine = trained.find((v) => v.id === id)!;
    expect(mine).toMatchObject({ kind: "trained", model_id: TRAINED_VOICE_MODEL, trained: { status: "draft" } });
  });

  it("reports the trainer from the env override as installed", async () => {
    const status = (await app.inject({ url: "/api/trainer" })).json();
    expect(status).toMatchObject({ installed: true, source: "env" });
  });

  it("refuses to train on under a minute of clips", async () => {
    const id = await create("Too short");
    expect((await addClip(id, 20)).statusCode).toBe(201);
    const resp = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: {} });
    expect(resp.statusCode).toBeGreaterThanOrEqual(400);
    expect(resp.json().detail).toMatch(/at least 1 minute/);
  });

  it("refuses a clip shorter than a second", async () => {
    const id = await create("Tiny clip");
    const resp = await addClip(id, 0.5);
    expect(resp.statusCode).toBeGreaterThanOrEqual(400);
    expect(resp.json().detail).toMatch(/at least 1s/);
  });

  it("trains through preprocess, extract, train and package, and keeps only the model", async () => {
    const id = await create("Trained");
    await addClip(id, 40);
    const added = await addClip(id, 30);
    expect(added.json().samples).toHaveLength(2);
    fake.calls.length = 0;

    const resp = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 12 } });
    expect(resp.statusCode).toBe(202);
    const progress: number[] = [];
    const sub = app.soundbox.jobs.subscribe(resp.json().job_id);
    void (async () => {
      for await (const job of sub) progress.push(job.progress);
    })();
    const job = await waitForJob(app, resp.json().job_id);
    expect(job.status).toBe("done");
    expect(job.kind).toBe("train_voice");

    expect(fake.calls.map((a) => (a[0] === "-I" ? "package" : a[1]))).toEqual([
      "preprocess",
      "extract",
      "train",
      "package",
    ]);
    const train = fake.calls[2]!;
    expect(train).toContain("--pretrained");
    expect(train[train.indexOf("--total-epoch") + 1]).toBe("12");
    expect(train[train.indexOf("--sample-rate") + 1]).toBe("40000");
    // Epoch lines move the bar, and it only goes forward.
    expect(progress.length).toBeGreaterThan(5);
    expect([...progress].sort((a, b) => a - b)).toEqual(progress);

    const voice = (await app.inject({ url: `/api/voices/${id}` })).json();
    expect(voice.trained).toMatchObject({
      status: "ready",
      f0_median_hz: 113.1,
      sample_rate: 40000,
      epochs: 12,
      has_index: true,
      dataset_s: 70,
      last_error: null,
    });
    const dir = join(dataDir, "voice-models", id);
    expect(existsSync(join(dir, "model.pth"))).toBe(true);
    expect(existsSync(join(dir, "model.index"))).toBe(true);
    expect(existsSync(join(dir, "staging"))).toBe(false);
    // Applio's working folder (1.3 GB of checkpoints in a real run) is gone.
    expect(existsSync(join(dataDir, "applio", "logs", `mirli-${id.slice(0, 8)}`))).toBe(false);
  });

  it("puts a failed run back to draft with the reason, and keeps the clips", async () => {
    const id = await create("Out of memory");
    await addClip(id, 61);
    fake.failTraining = true;
    try {
      const resp = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 10 } });
      const job = await waitForJob(app, resp.json().job_id);
      expect(job.status).toBe("error");
      expect(job.error).toMatch(/ran out of memory/);
    } finally {
      fake.failTraining = false;
    }
    const voice = (await app.inject({ url: `/api/voices/${id}` })).json();
    expect(voice.trained.status).toBe("draft");
    expect(voice.trained.last_error).toMatch(/ran out of memory/);
    expect(voice.samples).toHaveLength(1);
  });

  it("cancels a run that is training, and kills the process", async () => {
    const id = await create("Cancelled");
    await addClip(id, 61);
    fake.hangTraining = true;
    try {
      const resp = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 10 } });
      const jobId = resp.json().job_id as string;
      for (let i = 0; i < 200 && app.soundbox.jobs.get(jobId)!.phase !== "generating"; i += 1) {
        await new Promise((r) => setTimeout(r, 10));
      }
      const during = (await app.inject({ url: `/api/voices/${id}` })).json();
      expect(during.trained.status).toBe("training");
      const del = await app.inject({ method: "DELETE", url: `/api/voices/${id}`, headers: { "x-soundbox": "1" } });
      expect(del.statusCode).toBeGreaterThanOrEqual(400);
      expect(del.json().detail).toMatch(/is training/);

      const cancel = await app.inject({ method: "POST", url: `/api/jobs/${jobId}/cancel`, payload: {} });
      expect(cancel.statusCode).toBe(200);
      const job = await waitForJob(app, jobId);
      expect(job.status).toBe("cancelled");
    } finally {
      fake.hangTraining = false;
    }
    const voice = (await app.inject({ url: `/api/voices/${id}` })).json();
    expect(voice.trained).toMatchObject({ status: "draft", last_error: "Training was cancelled." });
  });

  it("puts a voice back when its training is cancelled while still queued", async () => {
    const busy = await create("Busy");
    await addClip(busy, 61);
    const waiting = await create("Waiting");
    await addClip(waiting, 61);
    fake.hangTraining = true;
    try {
      const first = await app.inject({ method: "POST", url: `/api/voices/${busy}/train`, payload: { epochs: 10 } });
      const firstId = first.json().job_id as string;
      for (let i = 0; i < 200 && app.soundbox.jobs.get(firstId)!.phase !== "generating"; i += 1) {
        await new Promise((r) => setTimeout(r, 10));
      }
      // The second run queues behind the first and never starts.
      const second = await app.inject({ method: "POST", url: `/api/voices/${waiting}/train`, payload: { epochs: 10 } });
      const secondId = second.json().job_id as string;
      expect(app.soundbox.jobs.get(secondId)!.status).toBe("queued");
      expect((await app.inject({ url: `/api/voices/${waiting}` })).json().trained.status).toBe("training");

      await app.inject({ method: "POST", url: `/api/jobs/${secondId}/cancel`, payload: {} });
      expect((await waitForJob(app, secondId)).status).toBe("cancelled");
      for (let i = 0; i < 50; i += 1) {
        if ((await app.inject({ url: `/api/voices/${waiting}` })).json().trained.status !== "training") break;
        await new Promise((r) => setTimeout(r, 10));
      }
      expect((await app.inject({ url: `/api/voices/${waiting}` })).json().trained).toMatchObject({
        status: "draft",
        last_error: null,
      });
      // Editable again: a voice stuck in "training" refuses to be deleted.
      const del = await app.inject({ method: "DELETE", url: `/api/voices/${waiting}`, headers: { "x-soundbox": "1" } });
      expect(del.statusCode).toBeLessThan(400);

      await app.inject({ method: "POST", url: `/api/jobs/${firstId}/cancel`, payload: {} });
      expect((await waitForJob(app, firstId)).status).toBe("cancelled");
    } finally {
      fake.hangTraining = false;
    }
  });

  it("converts through the rvc family with the trained model and a suggested shift", async () => {
    const id = await create("Converts");
    await addClip(id, 61);
    const trained = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 10 } });
    expect((await waitForJob(app, trained.json().job_id)).status).toBe("done");

    // A sung line an octave and a bit above the voice's 113 Hz.
    const upload = await app.inject({
      method: "POST",
      url: "/api/sounds/upload?name=take",
      payload: sineWav(3, 330, 44_100),
      headers: { "content-type": "audio/wav" },
    });
    expect(upload.statusCode).toBe(201);
    const sourceId = upload.json().id as string;

    const svc = app.soundbox;
    const real = svc.models.get(TRAINED_VOICE_MODEL);
    const seen: { target: VcTarget; semitones: number | undefined }[] = [];
    const fakeModel = Object.create(real) as typeof real;
    Object.defineProperty(fakeModel, "loaded", { get: () => true });
    fakeModel.convert = async (_path, target, options) => {
      seen.push({ target, semitones: options?.semitones });
      return { audio: [new Float32Array(40_000)], sampleRate: 40_000 };
    };
    const get = vi.spyOn(svc.models, "get").mockImplementation((mid) => (mid === TRAINED_VOICE_MODEL ? fakeModel : real));
    try {
      // The caller named Seed-VC; a trained voice runs on rvc regardless.
      const resp = await app.inject({
        method: "POST",
        url: "/api/convert",
        payload: { model: "audiocpp-seed-vc", source_sound_id: sourceId, voice_id: id, auto_octave: true },
      });
      expect(resp.statusCode).toBe(202);
      const job = await waitForJob(app, resp.json().job_id);
      expect(job.status).toBe("done");
      expect(job.request["model"]).toBe(TRAINED_VOICE_MODEL);
      expect(job.result).toMatchObject({ pitch_shift: -12 });
      expect(seen).toHaveLength(1);
      expect(seen[0]!.target).toMatchObject({
        modelPath: join(dataDir, "voice-models", id, "model.pth"),
        indexPath: join(dataDir, "voice-models", id, "model.index"),
      });
      expect(seen[0]!.target.refPath).toBeUndefined();
      expect(seen[0]!.semitones).toBe(-12);

      // Without auto_octave, the caller's semitones are used as given.
      const chosen = await app.inject({
        method: "POST",
        url: "/api/convert",
        payload: { model: TRAINED_VOICE_MODEL, source_sound_id: sourceId, voice_id: id, semitones: 0 },
      });
      await waitForJob(app, chosen.json().job_id);
      expect(seen[1]!.semitones).toBe(0);
    } finally {
      get.mockRestore();
    }
  });

  it("retries without the index on an audio.cpp that refuses it", async () => {
    const id = await create("Old binary");
    await addClip(id, 61);
    const trained = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 10 } });
    await waitForJob(app, trained.json().job_id);
    const upload = await app.inject({
      method: "POST",
      url: "/api/sounds/upload?name=take2",
      payload: sineWav(2, 220, 44_100),
      headers: { "content-type": "audio/wav" },
    });
    const svc = app.soundbox;
    const real = svc.models.get(TRAINED_VOICE_MODEL);
    const tried: VcTarget[] = [];
    const fakeModel = Object.create(real) as typeof real;
    Object.defineProperty(fakeModel, "loaded", { get: () => true });
    fakeModel.convert = async (_path, target) => {
      tried.push(target);
      if (target.indexPath) {
        throw new Error("audiocpp_cli failed: unknown RVC request option: retrieval_index_path");
      }
      return { audio: [new Float32Array(40_000)], sampleRate: 40_000 };
    };
    const get = vi.spyOn(svc.models, "get").mockImplementation((mid) => (mid === TRAINED_VOICE_MODEL ? fakeModel : real));
    try {
      const resp = await app.inject({
        method: "POST",
        url: "/api/convert",
        payload: { model: TRAINED_VOICE_MODEL, source_sound_id: upload.json().id, voice_id: id },
      });
      expect((await waitForJob(app, resp.json().job_id)).status).toBe("done");
      expect(tried).toHaveLength(2);
      expect(tried[0]!.indexPath).toBeTruthy();
      expect(tried[1]!.indexPath).toBeNull();
      expect(tried[1]!.modelPath).toBeTruthy();
    } finally {
      get.mockRestore();
    }
  });

  it("will not convert with a voice that has not been trained", async () => {
    const id = await create("Untrained");
    const resp = await app.inject({
      method: "POST",
      url: "/api/convert",
      payload: { model: TRAINED_VOICE_MODEL, source_sound_id: "whatever", voice_id: id },
    });
    expect(resp.statusCode).toBeGreaterThanOrEqual(400);
  });

  it("deletes the model files with the voice", async () => {
    const id = await create("Deleted");
    await addClip(id, 61);
    const trained = await app.inject({ method: "POST", url: `/api/voices/${id}/train`, payload: { epochs: 10 } });
    await waitForJob(app, trained.json().job_id);
    expect(existsSync(join(dataDir, "voice-models", id))).toBe(true);
    const del = await app.inject({ method: "DELETE", url: `/api/voices/${id}`, headers: { "x-soundbox": "1" } });
    expect(del.statusCode).toBe(204);
    expect(existsSync(join(dataDir, "voice-models", id))).toBe(false);
  });

  it("imports a model and portrait into the voice's own folder, and refuses the wrong file kind", async () => {
    const id = await create("Imported");
    const src = join(dataDir, "import-src");
    mkdirSync(src, { recursive: true });
    writeFileSync(join(src, "voice.pth"), "pth");
    writeFileSync(join(src, "face.PNG"), "png");
    const ok = await app.inject({
      method: "POST",
      url: `/api/voices/${id}/import-model`,
      payload: { model_path: join(src, "voice.pth"), portrait_path: join(src, "face.PNG") },
    });
    expect(ok.statusCode).toBe(200);
    expect(existsSync(join(dataDir, "voice-models", id, "model.pth"))).toBe(true);
    expect(existsSync(join(dataDir, "voice-models", id, "portrait.png"))).toBe(true);
    expect((await app.inject({ url: `/api/voices/${id}/portrait` })).statusCode).toBe(200);
    await expect(app.soundbox.importTrainedModel(id, { model: join(src, "face.PNG") })).rejects.toThrow(/has to be .pth/);
  });
});

describe("singing-voice training is off unless MIRLI_SING=1", () => {
  it("serves no trainer API by default", async () => {
    const saved = process.env.MIRLI_SING;
    delete process.env.MIRLI_SING;
    const dir = await mkdtemp(join(tmpdir(), "mirli-nosing-"));
    const app = buildApp(new Config(dir), { serveUi: false });
    try {
      await app.ready();
      expect((await app.inject({ url: "/api/trainer" })).statusCode).toBe(404);
      const create = await app.inject({ method: "POST", url: "/api/voices/trained", payload: { name: "x", consent: true } });
      expect(create.statusCode).toBe(404);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
      if (saved !== undefined) process.env.MIRLI_SING = saved;
    }
  });
});
