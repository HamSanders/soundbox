/**
 * SPIKE (text to vocals): the sing routes, registered only with `MIRLI_SING=1`
 * and a `MIRLI_SING_VOICES_DIR` holding trained RVC voices. See `../sing.ts`.
 *
 *   GET  /api/sing/voices   the trained voices (no paths)
 *   POST /api/sing          lyrics + style + voice → a "sing" job; poll /api/jobs/:id
 */

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import * as dsp from "../audio/dsp.js";
import type { JobHandle } from "../jobs.js";
import type { MirliService } from "../service.js";
import { listSingVoices, runSing, singVoicesDir } from "../sing.js";
import { HttpError } from "./helpers.js";

const singSchema = z.object({
  lyrics: z.string().min(1).max(4000),
  style: z.string().min(1).max(1000),
  voice_id: z.string().min(1).max(200),
  duration_s: z.number().min(10).max(120).default(30),
  takes: z.number().int().min(1).max(3).default(2),
  seed: z.number().int().min(0).nullish(),
  /** "A minor": sing in this key (ACE-Step's keyscale). */
  key: z.string().regex(/^[A-G][#b]? (major|minor)$/).nullish(),
  /** A quick check of the voice (the caller sends takes: 1). Kept for callers. */
  quick: z.boolean().default(false),
});

/** XL SFT (what the site tracks were made with) when on disk, then XL Turbo, then the small one. */
const ACE_MODELS = ["audiocpp-ace-step-xl-sft", "audiocpp-ace-step-xl-turbo", "audiocpp-ace-step"];

export function registerSing(app: FastifyInstance, svc: MirliService): void {
  app.get("/api/sing/voices", async () => ({
    available: singVoicesDir() !== null,
    voices: listSingVoices().map(({ id, name, slug, median_hz }) => ({ id, name, slug, median_hz })),
  }));

  app.post("/api/sing", async (request, reply) => {
    const req = singSchema.parse(request.body ?? {});
    const trained = svc.singVoice(req.voice_id);
    if (!trained && !singVoicesDir()) throw new HttpError(404, "That voice isn't trained yet.");
    const downloaded = svc.models.downloadedCatalogIds;
    // Quick is one take on the same model, not the Turbo one: on two lines
    // for Hattie Lane, XL Turbo came back at 67% word error (two takes, 60 s)
    // and XL SFT at 7% (one take, 54 s with the load).
    const aceModelId = ACE_MODELS.find((id) => downloaded.has(id));
    if (!aceModelId) throw new HttpError(409, "Download ACE-Step first.");

    const runner = (handle: JobHandle) =>
      runSing(
        handle,
        { ...req, seed: req.seed ?? null, key: req.key ?? null },
        {
          aceModelId,
          generate: async (prompt, durationS, lyrics, seed, progress, requestOptions) => {
            if (svc.models.resident !== aceModelId) {
              handle.phase("loading", "Loading ACE-Step");
              await svc.models.load(aceModelId, (f, m) => progress(f * 0.2, m));
            }
            const model = svc.models.get(aceModelId);
            const fn = Object.assign((f: number, m: string) => progress(0.2 + f * 0.8, m), { handle });
            return model.generate(prompt, durationS, { lyrics, seed, progress: fn, requestOptions });
          },
          unload: async () => {
            await svc.models.unload();
          },
          weights: async (modelId) => {
            const model = svc.models.get(modelId) as unknown as { weightsFile?: () => Promise<string | null> };
            return (await model.weightsFile?.()) ?? null;
          },
          resolveVoice: (id) => svc.singVoice(id),
          importSound: (path, name) => {
            const { audio, sampleRate } = dsp.readWav(path);
            // Already levelled by the pipeline; the library's own normalising
            // would undo the -14 LUFS mix.
            return svc.importSound(audio, sampleRate, { name, source: "sing", normalize: false });
          },
        },
      );
    const job = svc.jobs.submit("sing", { model: aceModelId, voice_id: req.voice_id }, runner);
    return reply.code(202).send(job);
  });
}
