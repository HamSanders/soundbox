/**
 * PATCH /api/settings and the "Normalise loudness" switch.
 *
 * The handler drops every null so that a client sending a whole form does not
 * clear fields it left blank. `normalize_lufs` is the one setting where null is
 * a value of its own — "do not normalise" — and the switch in Settings sends
 * exactly that, so dropping it left normalisation on for good.
 */

import { readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";

let app: FastifyInstance;
let dataDir: string;

beforeEach(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "mirli-normalize-off-"));
  app = buildApp(new Config(dataDir), { serveUi: false });
  await app.ready();
});

afterEach(async () => {
  await app.close();
  await rm(dataDir, { recursive: true, force: true });
});

const patch = async (body: Record<string, unknown>) => {
  const r = await app.inject({
    method: "PATCH",
    url: "/api/settings",
    headers: { "x-soundbox": "1" },
    payload: body,
  });
  expect(r.statusCode).toBe(200);
  return r.json() as Record<string, unknown>;
};

describe("PATCH /api/settings normalize_lufs", () => {
  it("is on at -16 LUFS by default", async () => {
    const r = await app.inject({ method: "GET", url: "/api/settings" });
    expect(r.json().normalize_lufs).toBe(-16);
  });

  it("turns normalisation off with null, and keeps it off across a restart", async () => {
    expect((await patch({ normalize_lufs: null })).normalize_lufs).toBeNull();
    expect(app.soundbox.config.settings.normalize_lufs).toBeNull();

    // What a restart reads: the file, not the object in memory.
    expect(new Config(dataDir).settings.normalize_lufs).toBeNull();
    const saved = JSON.parse(
      readFileSync(app.soundbox.config.paths.settingsFile, "utf-8"),
    ) as Record<string, unknown>;
    expect(saved.normalize_lufs).toBeNull();
  });

  it("turns it back on with a number", async () => {
    await patch({ normalize_lufs: null });
    expect((await patch({ normalize_lufs: -14 })).normalize_lufs).toBe(-14);
  });

  it("leaves it alone when the field is not sent", async () => {
    await patch({ normalize_lufs: -20 });
    expect((await patch({ trim_silence: false })).normalize_lufs).toBe(-20);
    await patch({ normalize_lufs: null });
    expect((await patch({ trim_silence: true })).normalize_lufs).toBeNull();
  });

  it("still ignores null for every other setting", async () => {
    const before = await patch({ output_format: "mp3", auto_unload_minutes: 42 });
    const after = await patch({
      output_format: null,
      trim_silence: null,
      auto_unload_minutes: null,
      device: null,
      sounds_dir: null,
      update_check: null,
    });
    expect(after).toEqual(before);
    expect(after.output_format).toBe("mp3");
    expect(after.auto_unload_minutes).toBe(42);
  });
});
