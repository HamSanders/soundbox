/**
 * DELETE /api/sessions/{id} when other rows point at the session's sounds.
 *
 * Same two foreign keys as deleteSound.test.ts: a sound derived from one of
 * the session's sounds keeps its audio and loses only the link back, and a
 * session with a sound on a story timeline is refused with the story's name
 * before anything is removed.
 */

import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import BetterSqlite3 from "better-sqlite3";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import type { Sound } from "../src/schemas.js";
import type { MirliService } from "../src/service.js";

let app: FastifyInstance;
let svc: MirliService;
let config: Config;
let dataDir: string;

beforeEach(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "mirli-delete-session-"));
  config = new Config(dataDir);
  app = buildApp(config, { serveUi: false });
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

/** Files sounds under a session the way a generate in it would. Imports have
 *  no session, and nothing public moves a sound into one, so this goes to the
 *  database file directly. */
function fileUnder(sessionId: string, ...sounds: Sound[]): void {
  const conn = new BetterSqlite3(config.paths.db);
  try {
    const move = conn.prepare("UPDATE sounds SET session_id=? WHERE id=?");
    for (const s of sounds) move.run(sessionId, s.id);
  } finally {
    conn.close();
  }
}

const del = (id: string) =>
  app.inject({ method: "DELETE", url: `/api/sessions/${id}`, headers: { "x-soundbox": "1" } });

const onDisk = (id: string) => existsSync(svc.absolutePath(id) ?? "");

describe("DELETE /api/sessions/{id}", () => {
  it("deletes a session and its sounds, audio included", async () => {
    const session = svc.createSession("Doors");
    const sound = tone("Door");
    const path = svc.absolutePath(sound.id)!;
    fileUnder(session.id, sound);

    expect((await del(session.id)).statusCode).toBe(204);
    expect(svc.getSound(sound.id)).toBeNull();
    expect(existsSync(path)).toBe(false);
  });

  it("deletes sounds others were derived from, and keeps derived ones outside the session", async () => {
    const session = svc.createSession("Doors");
    const original = tone("Door");
    const insideEdit = svc.editSound(original.id, { op: "reverse" })!;
    const outsideEdit = svc.editSound(original.id, { op: "reverse" })!;
    fileUnder(session.id, original, insideEdit);

    expect((await del(session.id)).statusCode).toBe(204);
    expect(svc.getSound(original.id)).toBeNull();
    expect(svc.getSound(insideEdit.id)).toBeNull();

    const kept = svc.getSound(outsideEdit.id);
    expect(kept).not.toBeNull();
    expect(kept!.parent_id ?? null).toBeNull();
    expect(onDisk(outsideEdit.id)).toBe(true);
  });

  it("refuses a session with a sound on a timeline, and says which story", async () => {
    const session = svc.createSession("Doors");
    const sound = tone("Door");
    fileUnder(session.id, sound);
    const story = svc.createStory("Haunted house");
    const clip = svc.createSegment(story.id, { text: "", track_index: 0, sound_id: sound.id });

    const r = await del(session.id);
    expect(r.statusCode).toBe(409);
    expect(r.json().detail).toContain("Haunted house");
    expect(r.json().detail).toContain("delete the session");

    // Nothing was touched.
    expect(svc.getSession(session.id)).not.toBeNull();
    expect(svc.getSound(sound.id)).not.toBeNull();
    expect(onDisk(sound.id)).toBe(true);

    svc.deleteSegment(clip.id);
    expect((await del(session.id)).statusCode).toBe(204);
    expect(svc.getSound(sound.id)).toBeNull();
  });

  it("answers 404 for a session that does not exist", async () => {
    expect((await del("nope")).statusCode).toBe(404);
  });
});
