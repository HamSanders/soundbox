/**
 * The starter voices: the website's /voices cast, seeded once per data folder.
 */

import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { Database } from "../src/db.js";
import { MODELS, CATALOG_EXTRA } from "../src/models/audiocpp.js";
import { STARTER_DIR, STARTER_VOICES, seedStarterVoices, starterVoiceId } from "../src/voices/starters.js";
import { VOICE_AGENTS } from "../../app/src/content/voices/clips.js";

let dir: string | null = null;
afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  dir = null;
});

function fresh() {
  dir = mkdtempSync(join(tmpdir(), "mirli-starters-"));
  const paths = { sounds: join(dir, "sounds"), artwork: join(dir, "artwork") };
  mkdirSync(paths.sounds);
  mkdirSync(paths.artwork);
  return { db: new Database(join(dir, "soundbox.db")), paths };
}

describe("starter voices", () => {
  it("match the website's cast", () => {
    expect(STARTER_VOICES.map((s) => [s.slug, s.name, s.model_id])).toEqual(
      VOICE_AGENTS.map((a) => [a.slug, a.name, a.model]),
    );
    for (const s of STARTER_VOICES) {
      const site = VOICE_AGENTS.find((a) => a.slug === s.slug)!;
      expect(s.kind === "clone").toBe(site.kind === "clone");
      if (site.kind === "preset" && site.voice !== "default") expect(s.voice_id).toBe(site.voice);
    }
  });

  it("name voices their models really have, and ship every file", () => {
    const specs = new Map([...MODELS, ...CATALOG_EXTRA].map((m) => [m.id, m]));
    for (const s of STARTER_VOICES) {
      const spec = specs.get(s.model_id);
      expect(spec, s.model_id).toBeDefined();
      if (s.voice_id) expect(spec!.voice_ids).toContain(s.voice_id);
      expect(existsSync(join(STARTER_DIR, `${s.slug}.webp`))).toBe(true);
      if (s.clip) expect(existsSync(join(STARTER_DIR, s.clip.file))).toBe(true);
    }
  });

  it("seeds all eight once, with portraits and clips", () => {
    const { db, paths } = fresh();
    expect(seedStarterVoices(db, paths)).toHaveLength(8);
    const voices = db.listVoices();
    expect(voices.map((v) => v.name)).toEqual(STARTER_VOICES.map((s) => s.name));
    const wren = db.getVoice(starterVoiceId("wren"))!;
    expect(wren.kind).toBe("clone");
    expect(wren.samples).toHaveLength(1);
    expect(existsSync(join(paths.sounds, "voice-starter-wren.wav"))).toBe(true);
    expect(wren.artwork).toBe("/artwork/voice-starter-wren.webp");
    expect(db.getVoice(starterVoiceId("juno"))!.voice_id).toBe("af_heart");
    expect(seedStarterVoices(db, paths)).toEqual([]);
    expect(db.listVoices()).toHaveLength(8);
    db.close();
  });

  it("keeps a deleted starter deleted", () => {
    const { db, paths } = fresh();
    seedStarterVoices(db, paths);
    db.deleteVoice(starterVoiceId("pip"));
    expect(seedStarterVoices(db, paths)).toEqual([]);
    expect(db.getVoice(starterVoiceId("pip"))).toBeNull();
    db.close();
  });

  it("skips a starter whose files are missing and adds it later", () => {
    const { db, paths } = fresh();
    expect(seedStarterVoices(db, paths, join(dir!, "nowhere"))).toEqual([]);
    expect(seedStarterVoices(db, paths)).toHaveLength(8);
    db.close();
  });
});
