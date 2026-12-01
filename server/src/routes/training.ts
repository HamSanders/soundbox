/**
 * Trained singing voices: make one, give it clips, train it, convert with it.
 *
 * A trained voice is a saved Voice of kind "trained" (see `Voice` in
 * schemas.ts). These routes cover what the clone routes in voices.ts do not:
 * a create that requires consent, clips far bigger than a reference clip, a
 * folder of takes, the training job, and the trainer's own install. Spike and
 * measurements: docs/singing-voice-training.md.
 */

import { readdirSync, statSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import * as dsp from "../audio/dsp.js";
import { isUncPath } from "../pathGuards.js";
import { trainVoiceRequestSchema, trainedVoiceCreateSchema } from "../schemas.js";
import type { MirliService } from "../service.js";
import { HttpError } from "./helpers.js";

type IdParams = { Params: { voice_id: string } };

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
    if (isUncPath(path)) throw new HttpError(422, "Network paths aren't supported. Copy the takes to this computer first.");
    const dir = resolve(path);
    let names: string[];
    try {
      if (!statSync(dir).isDirectory()) throw new Error("not a folder");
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
        voice = svc.addTrainingClip(request.params.voice_id, dsp.readWav(join(dir, name)));
        added.push(name);
      } catch (err) {
        skipped.push({ file: name, reason: err instanceof Error ? err.message : String(err) });
      }
    }
    return { voice, added, skipped };
  });

  /** Train (or retrain) from the voice's clips. Answers with the job. */
  app.post<IdParams>("/api/voices/:voice_id/train", async (request, reply) => {
    if (svc.getVoice(request.params.voice_id) === null) throw new HttpError(404, "Voice not found");
    const req = trainVoiceRequestSchema.parse(request.body ?? {});
    const job = svc.submitTrainVoice(request.params.voice_id, req);
    return reply.code(202).send({ job_id: job.id });
  });
}
