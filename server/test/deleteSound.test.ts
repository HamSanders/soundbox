/**
 * DELETE /api/sounds/{id} on a sound that other rows point at.
 *
 * `sounds.parent_id` and `story_segments.sound_id` both reference `sounds(id)`
 * with no ON DELETE action, and the connection has foreign keys on, so a plain
 * DELETE of such a sound is a constraint error — a 500 for the client. What
 * should happen instead: a derived sound keeps its audio and loses only the
 * link back, and a sound a timeline plays is refused with the story's name.
 */

import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import type { Sound } from "../src/schemas.js";
import type { MirliService } from "../src/service.js";

let app: FastifyInstance;
let svc: MirliService;
let dataDir: string;

beforeEach(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "mirli-delete-sound-"));
  app = buildApp(new Config(dataDir), { serveUi: false });
  await app.ready();
  svc = app.soundbox;
});

afterEach(async () => {
  await app.close();
  await rm(dataDir, { recursive: true, force: true });
});

/** A short tone in the library, as an import would leave it. */
function tone(name: string): Sound {
  const samples = Float32Array.from({ length: 4410 }, (_, i) => 0.2 * Math.sin(i / 10));
  return svc.importSound([samples], 44100, { name, source: "import" });
}

const del = (id: string) =>
  app.inject({ method: "DELETE", url: `/api/sounds/${id}?permanent=true`, headers: { "x-soundbox": "1" } });
/** Without `?permanent`, DELETE moves it to the trash (see ../src/trash.ts). */
const trash = (id: string) =>
  app.inject({ method: "DELETE", url: `/api/sounds/${id}`, headers: { "x-soundbox": "1" } });

const onDisk = (id: string) => existsSync(svc.absolutePath(id) ?? "");

describe("DELETE /api/sounds/{id}", () => {
  it("deletes a sound nothing points at", async () => {
    const sound = tone("Door");
    const path = svc.absolutePath(sound.id)!;
    expect((await del(sound.id)).statusCode).toBe(204);
    expect(svc.getSound(sound.id)).toBeNull();
    expect(existsSync(path)).toBe(false);
  });

  it("deletes a sound others were derived from, and keeps the derived ones", async () => {
    const original = tone("Door");
    const edited = svc.editSound(original.id, { op: "reverse" })!;
    expect(edited.parent_id).toBe(original.id);

    const r = await del(original.id);
    expect(r.statusCode).toBe(204);
    expect(svc.getSound(original.id)).toBeNull();

    // The edit is its own audio: still in the library, still on disk, and no
    // longer pointing at a sound that is gone.
    const kept = svc.getSound(edited.id);
    expect(kept).not.toBeNull();
    expect(kept!.parent_id ?? null).toBeNull();
    expect(onDisk(edited.id)).toBe(true);
  });

  it("refuses a sound that is on a timeline, and says which story", async () => {
    const sound = tone("Door");
    const story = svc.createStory("Haunted house");
    const clip = svc.createSegment(story.id, { text: "", track_index: 0, sound_id: sound.id });

    const r = await del(sound.id);
    expect(r.statusCode).toBe(409);
    expect(r.json().detail).toContain("Haunted house");

    // Nothing was touched: the sound, its file and the clip are all still there.
    expect(svc.getSound(sound.id)).not.toBeNull();
    expect(onDisk(sound.id)).toBe(true);
    expect(svc.getSegment(clip.id)?.sound?.id).toBe(sound.id);

    // Once the clip is gone the same delete goes through.
    svc.deleteSegment(clip.id);
    expect((await del(sound.id)).statusCode).toBe(204);
    expect(svc.getSound(sound.id)).toBeNull();
  });

  it("names every story when the sound is on more than one timeline", async () => {
    const sound = tone("Door");
    for (const title of ["Haunted house", "Trailer"]) {
      const story = svc.createStory(title);
      svc.createSegment(story.id, { text: "", track_index: 0, sound_id: sound.id });
    }
    const r = await del(sound.id);
    expect(r.statusCode).toBe(409);
    expect(r.json().detail).toContain("Haunted house");
    expect(r.json().detail).toContain("Trailer");
  });

  it("trashes a sound nothing points at, and refuses one on a timeline", async () => {
    expect((await trash(tone("Free").id)).statusCode).toBe(204);

    const sound = tone("Door");
    const story = svc.createStory("Haunted house");
    svc.createSegment(story.id, { text: "", track_index: 0, sound_id: sound.id });
    const r = await trash(sound.id);
    expect(r.statusCode).toBe(409);
    expect(r.json().detail).toContain("Haunted house");
    expect(onDisk(sound.id)).toBe(true);
  });

  it("answers 404 for a sound that does not exist", async () => {
    expect((await del("nope")).statusCode).toBe(404);
  });
});
