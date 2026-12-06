/**
 * The starter voices: the cast on the website's /voices page, saved in Voice
 * Lab on first launch so a voice heard on the site is one click away in the
 * app.
 *
 * Mirrors `VOICE_AGENTS` in `app/src/content/voices/clips.ts` (a test keeps the
 * two in step). Presets are Kokoro's own voices and Chatterbox Turbo's
 * default; Wren and Otis are clones of GLOBE_V2 speakers (a Common Voice
 * derivative, CC0-1.0), whose clips ship in `starters/`. Nobody's real voice
 * is copied.
 *
 * Each starter is seeded once per data folder. Deleting one keeps it gone:
 * the `starter_voices` table remembers what was seeded, not what still exists.
 */

import { copyFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { Database } from "../db.js";
import * as dsp from "../audio/dsp.js";

export const STARTER_DIR = join(dirname(fileURLToPath(import.meta.url)), "starters");

export interface StarterVoice {
  slug: string;
  name: string;
  role: string;
  about: string;
  model_id: string;
  kind: "builtin" | "clone";
  /** The model's own voice for a builtin; null reads the model's default. */
  voice_id: string | null;
  /** A clone's reference clip under `starters/`, with where it came from. */
  clip?: { file: string; source: string };
}

export const STARTER_VOICES: StarterVoice[] = [
  { slug: "juno", name: "Juno", role: "Support agent", about: "Patient, warm, never reads you a policy.",
    model_id: "audiocpp-kokoro", kind: "builtin", voice_id: "af_heart" },
  { slug: "atlas", name: "Atlas", role: "Narrator", about: "Reads audiobooks and documentaries at an unhurried pace.",
    model_id: "audiocpp-kokoro", kind: "builtin", voice_id: "bm_george" },
  { slug: "wren", name: "Wren", role: "Game character", about: "Gives out quests and won't tell you the whole story.",
    model_id: "audiocpp-chatterbox", kind: "clone", voice_id: null,
    clip: { file: "wren.wav", source: "GLOBE_V2 speaker S_010973 (Common Voice derivative, CC0-1.0)" } },
  { slug: "otis", name: "Otis", role: "Radio host", about: "Late shows, podcast intros and the occasional big announcement.",
    model_id: "audiocpp-chatterbox", kind: "clone", voice_id: null,
    clip: { file: "otis.wav", source: "GLOBE_V2 speaker (Common Voice derivative, CC0-1.0)" } },
  { slug: "sol", name: "Sol", role: "Sleep and focus guide", about: "Speaks softly and leaves a lot of room between sentences.",
    model_id: "audiocpp-kokoro", kind: "builtin", voice_id: "af_nicole" },
  { slug: "pip", name: "Pip", role: "Bedtime storyteller", about: "Small, cheerful and very good at voices.",
    model_id: "audiocpp-kokoro", kind: "builtin", voice_id: "am_puck" },
  { slug: "dex", name: "Dex", role: "Coding agent", about: "Tells you what broke, what it fixed and what it isn't sure about.",
    model_id: "audiocpp-chatterbox-turbo", kind: "builtin", voice_id: null },
  { slug: "marisol", name: "Marisol", role: "Concierge", about: "Looks after guests, in Spanish.",
    model_id: "audiocpp-kokoro", kind: "builtin", voice_id: "ef_dora" },
];

/** A starter's voice id: fixed, so the app can tell a starter from a voice
 *  of your own, and a re-seed can never duplicate one. */
export const starterVoiceId = (slug: string) => `starter-${slug}`;

export const isStarterVoiceId = (id: string) => id.startsWith("starter-");

/**
 * Saves every starter this data folder has not had yet. Returns the slugs
 * added. Missing bundled files skip that starter (and leave it unmarked, so a
 * fixed install adds it later) rather than failing startup.
 */
export function seedStarterVoices(
  db: Database,
  paths: { sounds: string; artwork: string },
  dir: string = STARTER_DIR,
): string[] {
  const added: string[] = [];
  // Oldest first in the list means Juno shows first in a newest-first library.
  const base = Date.now();
  STARTER_VOICES.forEach((s, i) => {
    if (db.starterSeeded(s.slug)) return;
    const id = starterVoiceId(s.slug);
    const portrait = join(dir, `${s.slug}.webp`);
    const clipPath = s.clip ? join(dir, s.clip.file) : null;
    if (!existsSync(portrait) || (clipPath && !existsSync(clipPath))) return;
    if (db.getVoice(id) !== null) {
      db.markStarterSeeded(s.slug);
      return;
    }
    const created = new Date(base - i * 1000).toISOString();
    const notes = s.clip ? `${s.role}. ${s.about} Cloned from ${s.clip.source}.` : `${s.role}. ${s.about}`;

    let filename: string | null = null;
    let duration = 0;
    if (clipPath) {
      filename = `voice-${id}.wav`;
      copyFileSync(clipPath, join(paths.sounds, filename));
      const wav = dsp.readWav(clipPath);
      duration = dsp.frameCount(wav.audio) / wav.sampleRate;
    }
    db.createVoice(
      {
        id,
        name: s.name,
        kind: s.kind,
        created_at: created,
        voice_id: s.voice_id,
        model_id: s.model_id,
        notes,
        ...(filename ? { reference_file: `/files/${filename}` } : {}),
      },
      filename,
    );
    if (filename) {
      db.addVoiceSample({ id, voice_id: id, filename, duration_s: duration, created_at: created });
    }
    const art = `voice-${id}.webp`;
    copyFileSync(portrait, join(paths.artwork, art));
    db.setVoiceArtwork(id, art);
    db.markStarterSeeded(s.slug);
    added.push(s.slug);
  });
  return added;
}
