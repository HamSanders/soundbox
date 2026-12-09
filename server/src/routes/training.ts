/**
 * Trained singing voices: make one, give it clips, train it, convert with it.
 *
 * A trained voice is a saved Voice of kind "trained" (see `Voice` in
 * schemas.ts). These routes cover what the clone routes in voices.ts do not:
 * a create that requires consent, clips far bigger than a reference clip, a
 * folder of takes, the training job, and the trainer's own install. Spike and
 * measurements: docs/singing-voice-training.md.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import * as dsp from "../audio/dsp.js";
import { ModelError } from "../errors.js";
import {
  TRAINED_VOICE_IMPORT,
  TRAINING_TAKE,
  checkLocalDir,
  importSourceFile,
  isSafeSegment,
  resolveEntry,
  resolveInside,
} from "../safePath.js";
import { trainVoiceRequestSchema, trainedVoiceCreateSchema } from "../schemas.js";
import type { MirliService } from "../service.js";
import { HttpError } from "./helpers.js";

type IdParams = { Params: { voice_id: string } };

/** Run a path check from safePath.ts, turning its refusal into a 422: the
 *  path is the wrong thing, not a broken request. */
function pathCheck<T>(check: () => T): T {
  try {
    return check();
  } catch (err) {
    if (err instanceof ModelError) throw new HttpError(422, err.message);
    throw err;
  }
}

/** One training clip can be a whole take: 12 minutes of 48 kHz stereo 24-bit
 *  is about 200 MB, so this route takes far more than a reference clip. */
export const MAX_TRAINING_UPLOAD_BYTES = 1024 * 1024 * 1024;

async function decodeTrainingUpload(body: unknown): Promise<{ audio: dsp.Audio; sampleRate: number }> {
  if (!Buffer.isBuffer(body) || body.length === 0) {
    throw new HttpError(400, "Expected a WAV file as the request body");
  }
  const tmp = await mkdtemp(join(tmpdir(), "mirli-train-clip-"));
  try {
    const path = join(tmp, "clip.wav");
    await writeFile(path, body);
    try {
      return dsp.readWav(path);
    } catch {
      throw new HttpError(400, "That file isn't readable as a WAV.");
    }
  } finally {
    await rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

const folderSchema = z.object({ path: z.string().min(1) });
const clipFromSoundSchema = z.object({ source_sound_id: z.string() });

const importModelSchema = z.object({
  /** Either the model file, or a folder that holds it (and its index). */
  model_path: z.string().min(1).nullish(),
  folder_path: z.string().min(1).nullish(),
  index_path: z.string().nullish(),
  portrait_path: z.string().nullish(),
  demo_path: z.string().nullish(),
  f0_median_hz: z.number().positive().nullish(),
  epochs: z.number().int().positive().nullish(),
  dataset_s: z.number().nonnegative().nullish(),
});

export function registerTraining(app: FastifyInstance, svc: MirliService): void {
  /** Can this machine train, and is the trainer installed? */
  app.get("/api/trainer", async () => svc.trainerStatus());

  /** Install the trainer's Python environment: a job, about 7 GB. */
  app.post("/api/trainer/install", async (_request, reply) => {
    const job = svc.submitInstallTrainer();
    return reply.code(202).send({ job_id: job.id });
  });

  /** Start a trained voice. `consent` must be `true`. */
  app.post("/api/voices/trained", async (request, reply) => {
    const parsed = trainedVoiceCreateSchema.safeParse(request.body);
    if (!parsed.success) {
      const consent = parsed.error.issues.some((i) => i.path[0] === "consent");
      throw new HttpError(
        422,
        consent
          ? "Confirm this is your voice, or that its owner agreed, before training it."
          : parsed.error.issues.map((i) => i.message).join("; "),
      );
    }
    return reply.code(201).send(svc.createTrainedVoice(parsed.data));
  });

  /**
   * Add a training clip: a raw WAV body, or JSON `{ source_sound_id }` for a
   * sound already in the library.
   */
  app.post<IdParams>(
    "/api/voices/:voice_id/training-clips",
    { bodyLimit: MAX_TRAINING_UPLOAD_BYTES },
    async (request, reply) => {
      if (svc.getVoice(request.params.voice_id) === null) throw new HttpError(404, "Voice not found");
      if (Buffer.isBuffer(request.body)) {
        const decoded = await decodeTrainingUpload(request.body);
        return reply.code(201).send(svc.addTrainingClip(request.params.voice_id, decoded));
      }
      const req = clipFromSoundSchema.parse(request.body);
      return reply.code(201).send(svc.addTrainingClip(request.params.voice_id, req));
    },
  );

  /**
   * Add every WAV in a folder on this machine, in name order: a session of
   * takes recorded elsewhere. Reports the files it could not use rather than
   * failing the lot on one bad take.
   */
  app.post<IdParams>("/api/voices/:voice_id/training-clips/folder", async (request) => {
    if (svc.getVoice(request.params.voice_id) === null) throw new HttpError(404, "Voice not found");
    const { path } = folderSchema.parse(request.body);
    const dir = pathCheck(() => checkLocalDir(path));
    let names: string[];
    try {
      names = readdirSync(dir).filter((n) => extname(n).toLowerCase() === ".wav").sort();
    } catch {
      throw new HttpError(422, `'${path}' is not a folder this server can read.`);
    }
    if (!names.length) throw new HttpError(422, `There are no .wav files in '${path}'.`);
    const added: string[] = [];
    const skipped: { file: string; reason: string }[] = [];
    let voice = svc.getVoice(request.params.voice_id)!;
    for (const name of names) {
      try {
        // A regular .wav file inside the folder, no bigger than an upload:
        // readWav reads it whole.
        const take = importSourceFile(resolveEntry(dir, name), TRAINING_TAKE);
        voice = svc.addTrainingClip(request.params.voice_id, dsp.readWav(take));
        added.push(name);
      } catch (err) {
        skipped.push({ file: name, reason: err instanceof Error ? err.message : String(err) });
      }
    }
    return { voice, added, skipped };
  });

  /**
   * Bring in an RVC model trained elsewhere (`.pth`, optional `.index`), so
   * the voice is ready without training. Optional portrait and demo song for
   * its card. Paths on this machine, like the folder of takes above.
   */
  app.post<IdParams>("/api/voices/:voice_id/import-model", async (request) => {
    if (svc.getVoice(request.params.voice_id) === null) throw new HttpError(404, "Voice not found");
    const req = importModelSchema.parse(request.body);
    // A folder from Applio or RVC: the voice model is the .pth that is not a
    // G_/D_ training checkpoint, and the index the one Applio names "added_".
    if (!req.model_path && req.folder_path) {
      const folder = req.folder_path;
      const dir = pathCheck(() => checkLocalDir(folder));
      let names: string[];
      try {
        names = readdirSync(dir);
      } catch {
        throw new HttpError(422, `'${req.folder_path}' is not a folder this server can read.`);
      }
      // Regular files only: a folder named `x.pth` is not a model.
      const fileSize = (n: string): number | null => {
        try {
          const st = statSync(resolveEntry(dir, n));
          return st.isFile() ? st.size : null;
        } catch {
          return null;
        }
      };
      const pths = names.filter((n) => extname(n).toLowerCase() === ".pth" && !/^[GD]_/.test(n) && fileSize(n) !== null);
      if (!pths.length) throw new HttpError(422, "There is no voice model (.pth) in that folder.");
      const indexes = names.filter((n) => extname(n).toLowerCase() === ".index" && fileSize(n) !== null);
      const pick = pths.sort((a, b) => fileSize(b)! - fileSize(a)!)[0]!;
      req.model_path = resolveEntry(dir, pick);
      req.index_path ??= indexes.length ? resolveEntry(dir, indexes.find((n) => n.startsWith("added_")) ?? indexes[0]!) : null;
    }
    if (!req.model_path) throw new HttpError(422, "Give the model file or the folder it is in.");
    // Each slot has a type: an allowed extension, a regular file, a size cap.
    const check = (path: string | null | undefined, slot: keyof typeof TRAINED_VOICE_IMPORT): string | null =>
      path ? pathCheck(() => importSourceFile(path, TRAINED_VOICE_IMPORT[slot])) : null;
    return svc.importTrainedModel(request.params.voice_id, {
      model: check(req.model_path, "model")!,
      index: check(req.index_path, "index"),
      portrait: check(req.portrait_path, "portrait"),
      demo: check(req.demo_path, "demo"),
      f0_median_hz: req.f0_median_hz ?? null,
      epochs: req.epochs ?? null,
      dataset_s: req.dataset_s ?? null,
    });
  });

  /** A trained voice's portrait or demo song, for its card. */
  app.get<{ Params: { voice_id: string; what: string } }>("/api/voices/:voice_id/:what(portrait|demo)", async (request, reply) => {
    const what = request.params.what as "portrait" | "demo";
    // The id names a folder under the voice-models directory: refuse anything
    // that is not one plain segment before it reaches the filesystem.
    const voiceId = request.params.voice_id;
    if (!isSafeSegment(voiceId)) throw new HttpError(404, "Voice not found");
    const found = svc.trainedVoiceAsset(voiceId, what);
    if (!found) throw new HttpError(404, `No ${what}`);
    const name = found.split(/[\\/]/).pop()!;
    let path: string;
    try {
      // Re-derived under the voice-models folder, and held to what an import
      // would have accepted for this slot: its types, a regular file, its cap.
      const dir = resolveInside(svc.config.paths.voiceModels, voiceId, "voice id");
      path = importSourceFile(resolveInside(dir, name, "file name"), TRAINED_VOICE_IMPORT[what]);
    } catch {
      throw new HttpError(404, `No ${what}`);
    }
    const types: Record<string, string> = {
      ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
      ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4",
    };
    return reply.type(types[extname(path)] ?? "application/octet-stream").header("cache-control", "no-cache").send(readFileSync(path));
  });

  /** Train (or retrain) from the voice's clips. Answers with the job. */
  app.post<IdParams>("/api/voices/:voice_id/train", async (request, reply) => {
    if (svc.getVoice(request.params.voice_id) === null) throw new HttpError(404, "Voice not found");
    const req = trainVoiceRequestSchema.parse(request.body ?? {});
    const job = svc.submitTrainVoice(request.params.voice_id, req);
    return reply.code(202).send({ job_id: job.id });
  });
}
