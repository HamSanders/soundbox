/**
 * submitGenerate's duration ceiling. A plain generate past the model's
 * max_duration_s is refused on submit; an extend is not, because runGenerate
 * renders a longer target in windowed passes (extendWindowed). Before this
 * the submit check refused extends too, so the windowed path never ran.
 */

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import { ModelError } from "../src/errors.js";
import type { Job, ModelInfo } from "../src/schemas.js";
import type { MirliService } from "../src/service.js";

let app: FastifyInstance;
let svc: MirliService;
let dataDir: string;

beforeEach(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "mirli-extend-max-"));
  app = buildApp(new Config(dataDir), { serveUi: false });
  await app.ready();
  svc = app.soundbox;
  // Only the submit-time checks are under test: a 30-second model, and a job
  // queue that records the submit instead of running a render.
  const info = { name: "Thirty", max_duration_s: 30, max_cfg: null, defaults: {} } as unknown as ModelInfo;
  vi.spyOn(svc.models, "get").mockReturnValue({ describe: () => info } as never);
  vi.spyOn(svc.jobs, "submit").mockReturnValue({ id: "job-1" } as Job);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await app.close();
  await rm(dataDir, { recursive: true, force: true });
});

const request = (extra: Record<string, unknown>) =>
  ({ model: "thirty", prompt: "rain on a tin roof", duration_s: 90, ...extra }) as Parameters<
    MirliService["submitGenerate"]
  >[0];

describe("submitGenerate past the model's maximum", () => {
  it("refuses a plain generate", () => {
    expect(() => svc.submitGenerate(request({}))).toThrow(ModelError);
    expect(() => svc.submitGenerate(request({}))).toThrow("at most 30s");
  });

  it("accepts an extend, which runs in windowed passes", () => {
    const job = svc.submitGenerate(request({ edit: "extend", source_sound_id: "src" }));
    expect(job.id).toBe("job-1");
  });

  it("still refuses a cover past the maximum", () => {
    expect(() => svc.submitGenerate(request({ edit: "cover", source_sound_id: "src" }))).toThrow(
      "at most 30s",
    );
  });
});
