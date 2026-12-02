#!/usr/bin/env -S npx tsx
/**
 * Renders, scores, picks and masters the `/music` catalogue.
 *
 * No prompt list of its own: it imports `app/src/content/music/tracks.ts`, so
 * the page and the renders cannot drift apart (the problem the old
 * gen-music-tracks.mjs warned about in its own header).
 *
 * For every track it:
 *
 *   1. renders TAKES takes (default 2) through POST /api/generate, filed under
 *      one library project so the alternates stay auditionable in the app;
 *   2. scores each take — sung takes are transcribed with the local Qwen3-ASR
 *      model and compared word for word with the lyrics (in-order recall), all
 *      takes are checked for dropouts (silences inside the track) and
 *      measured for loudness;
 *   3. keeps the best-scoring take (or the one named with --pick), masters it
 *      to -11 LUFS integrated with a peak limiter (true peak about -1 dBTP),
 *      fades the end, and writes `site/public/music/<slug>.mp3` plus its
 *      manifest entry (duration, rate, size, 256 waveform peaks);
 *   4. writes the kept take's seed back into tracks.ts.
 *
 * Usage:
 *   npx tsx scripts/gen-music-catalog.ts                  # every track with no kept take yet
 *   npx tsx scripts/gen-music-catalog.ts slow-burn starfire
 *   npx tsx scripts/gen-music-catalog.ts --rerender slow-burn   # throw away takes, render again
 *   npx tsx scripts/gen-music-catalog.ts --more slow-burn       # add TAKES more takes, re-pick
 *   npx tsx scripts/gen-music-catalog.ts --pick=slow-burn:2     # keep take 2 (1-based), re-master
 *   npx tsx scripts/gen-music-catalog.ts --remaster             # re-master every kept take
 *   npx tsx scripts/gen-music-catalog.ts --report               # print the score table, render nothing
 *   npx tsx scripts/gen-music-catalog.ts --import=takes.json    # score takes rendered elsewhere, re-pick
 *   npx tsx scripts/gen-music-catalog.ts --prune                # delete site/public/music/*.mp3 not in the catalogue
 *
 * Env: SOUNDBOX_API (default http://127.0.0.1:17494), TAKES (default 2),
 * MUSIC_TAKES_DIR (default <os tmp>/mirli-music-takes — the WAVs and the
 * takes.json score sheet; the library keeps the originals either way).
 *
 * Needs ffmpeg (with libmp3lame) on PATH, and the ASR model installed for the
 * lyric score; without it sung takes are ranked on dropouts and length only.
 */

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { MUSIC_TRACKS } from "../app/src/content/music/tracks";
import type { MusicTrack } from "../app/src/content/music/types";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const API = process.env.SOUNDBOX_API ?? "http://127.0.0.1:17494";
const TAKES = Number(process.env.TAKES ?? 2);
const TAKES_DIR = process.env.MUSIC_TAKES_DIR ?? join(tmpdir(), "mirli-music-takes");
const OUT_DIR = join(root, "site", "public", "music");
const TRACKS_TS = join(root, "app", "src", "content", "music", "tracks.ts");
const ASR_MODEL = "audiocpp-qwen3-asr-0-6b";
const PROJECT_NAME = "Site: Music catalogue";

/** Streaming-ready level. Spotify and YouTube normalise to about -14 LUFS, so
 *  anything louder is turned down on playback; -11 leaves the track
 *  competitive in a plain <audio> element without crushing it. */
const TARGET_LUFS = -11;
/** Starting sample-peak ceiling for the limiter, about -3 dBFS. MP3 encoding
 *  adds up to ~2 dB of overshoot on a hard-limited master, so this is where
 *  the encoded file lands under -1 dBTP; `publish` lowers it further for any
 *  track that still goes over. */
const LIMIT = 0.7;

/* ------------------------------------------------------------------ types */

interface Take {
  n: number;
  soundId: string;
  seed: number | null;
  wav: string;
  durationS: number;
  transcript: string;
  /** Share of lyric words heard, in order (0..1). null for instrumentals. */
  lyricRecall: number | null;
  /** Transcribed words; for instrumentals a high count means stray vocals. */
  heardWords: number;
  lufs: number;
  lra: number;
  truePeak: number;
  /** Silences of a second or more that are not at the very start or end. */
  dropouts: number;
  score: number;
}

interface TrackTakes {
  model: string;
  takes: Take[];
  kept: number | null;
  keptBy: "score" | "hand" | null;
}

type Sheet = Record<string, TrackTakes>;

/* ---------------------------------------------------------------- helpers */

function run(cmd: string, args: string[], input?: Buffer): Promise<{ out: Buffer; err: string }> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["pipe", "pipe", "pipe"] });
    const out: Buffer[] = [];
    let err = "";
    p.stdout.on("data", (c) => out.push(c));
    p.stderr.on("data", (c) => (err += c));
    p.on("error", reject);
    p.on("close", (code) =>
      code === 0 ? resolve({ out: Buffer.concat(out), err }) : reject(new Error(`${cmd} exited ${code}: ${err.slice(-800)}`)),
    );
    if (input) p.stdin.end(input);
    else p.stdin.end();
  });
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, init);
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path} ${res.status}: ${await res.text()}`);
  return (await res.json()) as T;
}

async function ensureProject(): Promise<string> {
  const list = await api<{ id: string; name: string }[]>("/api/projects");
  const existing = list.find((p) => p.name === PROJECT_NAME);
  if (existing) return existing.id;
  const made = await api<{ id: string }>("/api/projects", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: PROJECT_NAME }),
  });
  return made.id;
}

async function loadSheet(): Promise<Sheet> {
  const p = join(TAKES_DIR, "takes.json");
  return existsSync(p) ? JSON.parse(await readFile(p, "utf8")) : {};
}

async function saveSheet(sheet: Sheet): Promise<void> {
  await writeFile(join(TAKES_DIR, "takes.json"), JSON.stringify(sheet, null, 2));
}

/* ------------------------------------------------------------- rendering */

async function render(track: MusicTrack, projectId: string, count: number): Promise<string[]> {
  // No steps/cfg: both models are run at their loader's own defaults, which is
  // what the app does and what the MCP tool does. (The old script forced
  // steps 8 / cfg 1, which was right for the small distilled models only.)
  const { job_id } = await api<{ job_id: string }>("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model: track.model,
      prompt: track.prompt,
      lyrics: track.lyrics ?? null,
      track_name: track.lyrics ? track.title : null,
      duration_s: track.durationS,
      variations: count,
      project_id: projectId,
      tags: ["site-music-catalog", track.slug],
    }),
  });
  for (;;) {
    await new Promise((r) => setTimeout(r, 4000));
    const job = await api<{
      status: string;
      progress?: number;
      message?: string;
      error?: string;
      result?: { sounds: string[] };
    }>(`/api/jobs/${job_id}`);
    if (job.status === "done") return job.result!.sounds;
    if (job.status === "error" || job.status === "cancelled") throw new Error(`job ${job.status}: ${job.error ?? "unknown"}`);
    process.stdout.write(`   ${Math.round((job.progress ?? 0) * 100)}% ${job.message ?? ""}        \r`);
  }
}

/* --------------------------------------------------------------- scoring */

function words(text: string): string[] {
  return text
    .replace(/\[[^\]]*\]/g, " ") // section tags
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Longest common subsequence length — in-order word matches. */
function lcs(a: string[], b: string[]): number {
  const prev = new Array(b.length + 1).fill(0);
  const cur = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

async function transcribe(wavPath: string): Promise<string | null> {
  try {
    const form = new FormData();
    form.set("file", new Blob([await readFile(wavPath)], { type: "audio/wav" }), "take.wav");
    form.set("model", ASR_MODEL);
    form.set("response_format", "json");
    const res = await fetch(`${API}/v1/audio/transcriptions`, { method: "POST", body: form });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return ((await res.json()) as { text: string }).text ?? "";
  } catch (err) {
    console.warn(`   (no transcript: ${(err as Error).message.slice(0, 200)})`);
    return null;
  }
}

async function measure(wavPath: string, filters = ""): Promise<{ lufs: number; lra: number; truePeak: number }> {
  const af = `${filters ? filters + "," : ""}ebur128=peak=true`;
  const { err } = await run("ffmpeg", ["-hide_banner", "-nostats", "-i", wavPath, "-af", af, "-f", "null", "-"]);
  const summary = err.slice(err.lastIndexOf("Summary:"));
  const num = (re: RegExp) => Number(summary.match(re)?.[1] ?? NaN);
  return { lufs: num(/I:\s+(-?[\d.]+) LUFS/), lra: num(/LRA:\s+(-?[\d.]+) LU/), truePeak: num(/Peak:\s+(-?[\d.inf]+) dBFS/) };
}

async function sampleRateOf(path: string): Promise<number> {
  const { out } = await run("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate", "-of", "csv=p=0", path]);
  return Number(out.toString().trim());
}

async function duration(wavPath: string): Promise<number> {
  const { out } = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wavPath]);
  return Number(out.toString().trim());
}

async function dropouts(wavPath: string, dur: number): Promise<number> {
  const { err } = await run("ffmpeg", ["-hide_banner", "-nostats", "-i", wavPath, "-af", "silencedetect=n=-50dB:d=1", "-f", "null", "-"]);
  let count = 0;
  for (const m of err.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)) {
    const end = Number(m[1]);
    const start = end - Number(m[2]);
    if (start > 0.5 && end < dur - 0.5) count++;
  }
  return count;
}

async function scoreTake(track: MusicTrack, n: number, soundId: string): Promise<Take> {
  const info = await api<{ file: string; seed?: number | null }>(`/api/sounds/${soundId}`);
  const wav = join(TAKES_DIR, `${track.slug}-${n}-${soundId.slice(0, 8)}.wav`);
  if (!existsSync(wav)) {
    const res = await fetch(`${API}${info.file}`);
    if (!res.ok) throw new Error(`download ${info.file} ${res.status}`);
    await writeFile(wav, Buffer.from(await res.arrayBuffer()));
  }
  return scoreFile(track, n, wav, soundId, info.seed ?? null);
}

/** Score a take that is already a WAV on disk — the library download above,
 *  or one rendered somewhere else and brought in with --import. */
async function scoreFile(track: MusicTrack, n: number, wav: string, soundId: string, seed: number | null): Promise<Take> {
  const durationS = await duration(wav);
  const loud = await measure(wav);
  const gaps = await dropouts(wav, durationS);
  const transcript = (await transcribe(wav)) ?? "";
  const heard = words(transcript);

  let lyricRecall: number | null = null;
  let score: number;
  if (track.lyrics) {
    const want = words(track.lyrics);
    lyricRecall = transcript ? lcs(want, heard) / want.length : null;
    // A take that sings the words is the point; dropouts are the commonest
    // failure that a word count misses; a take far shorter than asked usually
    // stopped early. MiniMax sets its own length from the lyrics, so the
    // length check only bites when a render comes out under 40 s.
    score = (lyricRecall ?? 0.5) - 0.15 * gaps - (durationS < 40 ? 0.2 : 0);
  } else {
    // Instrumentals: no words to check, so rank on dropouts, then on stray
    // vocals (a rap verse nobody asked for shows up as a long transcript).
    score = 1 - 0.15 * gaps - Math.min(heard.length, 60) / 300;
  }
  return {
    n,
    soundId,
    seed,
    wav,
    durationS,
    transcript,
    lyricRecall,
    heardWords: heard.length,
    lufs: loud.lufs,
    lra: loud.lra,
    truePeak: loud.truePeak,
    dropouts: gaps,
    score: Math.round(score * 1000) / 1000,
  };
}

/* -------------------------------------------------------------- mastering */

/** Master one take to TARGET_LUFS: trim trailing silence, high-pass the
 *  sub-rumble, gain into a peak limiter, fade the end. Gain is found by
 *  iterating on the measured result, since the limiter eats more of a hot
 *  track than of a quiet one. */
async function master(track: MusicTrack, take: Take, limit: number): Promise<string> {
  const out = join(TAKES_DIR, `${track.slug}-master.wav`);
  const trimmedWav = join(TAKES_DIR, `${track.slug}-trimmed.wav`);
  // A one-pass model stops wherever its window ends, mid-phrase; give those a
  // long fade. MiniMax writes its own ending, so it gets only a declick.
  const fade = track.model === "audiocpp-minimax-music3" ? 1.0 : 3.5;
  // Trailing silence off first, so the fade lands on the music's last bars.
  await run("ffmpeg", [
    "-v", "error", "-y", "-i", take.wav,
    "-af", "areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.3,areverse,highpass=f=28",
    "-c:a", "pcm_f32le", trimmedWav,
  ]);
  const trimmed = await duration(trimmedWav);
  const rate = await sampleRateOf(trimmedWav);
  const faded = `afade=t=in:d=0.02,afade=t=out:st=${Math.max(0, trimmed - fade).toFixed(2)}:d=${fade}`;
  let gain = TARGET_LUFS - take.lufs;
  for (let i = 0; i < 4; i++) {
    // ffmpeg's limiter only sees sample peaks, and the peaks *between*
    // samples are what clip after MP3 encoding (the first smoke test came out
    // at +0.5 dBTP). Limiting at 4x the rate catches most of them — a cheap
    // stand-in for a true-peak limiter.
    const chain = [
      `aresample=${rate * 4}`,
      `volume=${gain.toFixed(2)}dB`,
      `alimiter=limit=${limit.toFixed(3)}:attack=4:release=60:level=false`,
      `aresample=${rate}`,
      faded,
    ].join(",");
    await run("ffmpeg", ["-v", "error", "-y", "-i", trimmedWav, "-af", chain, "-c:a", "pcm_s24le", out]);
    const m = await measure(out);
    const miss = TARGET_LUFS - m.lufs;
    if (Math.abs(miss) < 0.3 || i === 3) {
      console.log(`   mastered: ${m.lufs.toFixed(1)} LUFS, true peak ${m.truePeak.toFixed(1)} dBTP, +${gain.toFixed(1)} dB`);
      break;
    }
    // The limiter eats part of every dB added, more the hotter the track, so
    // overshoot the correction a little rather than creep up on the target.
    gain += miss * 1.4;
  }
  await unlink(trimmedWav);
  return out;
}

async function peaks(wavPath: string, count = 256): Promise<number[]> {
  const { out } = await run("ffmpeg", ["-v", "error", "-i", wavPath, "-ac", "1", "-ar", "4000", "-f", "f32le", "pipe:1"]);
  const samples = new Float32Array(out.buffer, out.byteOffset, Math.floor(out.byteLength / 4));
  const per = Math.max(1, Math.floor(samples.length / count));
  const raw: number[] = [];
  for (let i = 0; i < count; i++) {
    let max = 0;
    for (let j = i * per; j < Math.min(samples.length, (i + 1) * per); j++) max = Math.max(max, Math.abs(samples[j]));
    raw.push(max);
  }
  const top = Math.max(...raw) || 1;
  return raw.map((v) => Math.round((v / top) * 10000) / 10000);
}

async function publish(track: MusicTrack, take: Take, manifest: Record<string, unknown>): Promise<void> {
  const mp3 = join(OUT_DIR, `${track.slug}.mp3`);
  // The encoder's low-pass rings, so an MP3 of a -1.3 dBTP master can come out
  // above 0. Measure the MP3 itself and pull the limiter down by however much
  // it went over, until the file people actually play stays under -1 dBTP.
  let limit = LIMIT;
  let mastered = "";
  let encoded = { lufs: 0, lra: 0, truePeak: 0 };
  for (let i = 0; i < 4; i++) {
    mastered = await master(track, take, limit);
    // VBR quality 5 (~130 kb/s): these are full songs, not 20-second clips, and
    // they live in git. q3 put the folder at 77 MB; q5 keeps it near 60 MB and
    // still sounds clean on a website player.
    await run("ffmpeg", ["-v", "error", "-y", "-i", mastered, "-map_metadata", "-1", "-c:a", "libmp3lame", "-q:a", "5", mp3]);
    encoded = await measure(mp3);
    if (encoded.truePeak <= -1 || i === 3) break;
    limit *= Math.pow(10, -(encoded.truePeak + 1.1) / 20);
  }
  console.log(`   mp3: ${encoded.lufs.toFixed(1)} LUFS, true peak ${encoded.truePeak.toFixed(1)} dBTP (limit ${limit.toFixed(3)})`);
  const size = (await readFile(mp3)).length;
  const sampleRate = await sampleRateOf(mp3);
  manifest[track.slug] = {
    durationS: Math.round((await duration(mp3)) * 1000) / 1000,
    sampleRate,
    sizeBytes: size,
    peaks: await peaks(mastered),
  };
  await writeFile(join(OUT_DIR, "manifest.json"), JSON.stringify(manifest));
  if (take.seed != null) await writeSeed(track.slug, take.seed);
  console.log(`   wrote ${track.slug}.mp3 (${(size / 1e6).toFixed(2)} MB)`);
}

/** Record the kept take's seed on its entry in tracks.ts, replacing any
 *  previous one. Text surgery rather than codegen, so the hand-written file
 *  keeps its comments and layout. */
async function writeSeed(slug: string, seed: number): Promise<void> {
  const src = await readFile(TRACKS_TS, "utf8");
  const at = src.indexOf(`slug: "${slug}",`);
  if (at < 0) return;
  const end = src.indexOf("\n  },", at);
  let entry = src.slice(at, end);
  entry = entry.replace(/\n {4}seed: \d+,/, "");
  entry = entry.replace(/(\n {4}durationS: [\d.]+,)/, `$1\n    seed: ${seed},`);
  await writeFile(TRACKS_TS, src.slice(0, at) + entry + src.slice(end));
}

/* ------------------------------------------------------------------- main */

function best(t: TrackTakes): Take | undefined {
  return [...t.takes].sort((a, b) => b.score - a.score || b.durationS - a.durationS)[0];
}

function report(sheet: Sheet): void {
  console.log("\nslug                       take  score  recall  drops  dur    LUFS   kept");
  for (const track of MUSIC_TRACKS) {
    const t = sheet[track.slug];
    if (!t) {
      console.log(`${track.slug.padEnd(26)} (not rendered)`);
      continue;
    }
    for (const k of t.takes) {
      const recall = k.lyricRecall == null ? "  -  " : k.lyricRecall.toFixed(2);
      console.log(
        `${track.slug.padEnd(26)} ${String(k.n).padStart(4)}  ${k.score.toFixed(2).padStart(5)}  ${recall.padStart(6)}  ${String(k.dropouts).padStart(5)}  ${k.durationS.toFixed(0).padStart(4)}s  ${k.lufs.toFixed(1).padStart(5)}  ${t.kept === k.n ? `<- ${t.keptBy}` : ""}`,
      );
    }
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const flag = (f: string) => args.includes(f);
  const picks = new Map(
    args
      .filter((a) => a.startsWith("--pick="))
      .map((a) => a.slice(7).split(":"))
      .map(([slug, n]) => [slug, Number(n)] as const),
  );
  const only = args.filter((a) => !a.startsWith("--"));

  await mkdir(TAKES_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });
  const sheet = await loadSheet();
  const manifestPath = join(OUT_DIR, "manifest.json");
  const manifest: Record<string, unknown> = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, "utf8")) : {};
  // The manifest belongs to this catalogue alone; entries for slugs that are
  // no longer in it would only be dead weight in the page's fetch.
  for (const key of Object.keys(manifest)) if (!MUSIC_TRACKS.some((t) => t.slug === key)) delete manifest[key];

  if (flag("--report")) return report(sheet);

  if (flag("--prune")) {
    for (const f of await readdir(OUT_DIR)) {
      if (f.endsWith(".mp3") && !MUSIC_TRACKS.some((t) => `${t.slug}.mp3` === f)) {
        await unlink(join(OUT_DIR, f));
        console.log(`pruned ${f}`);
      }
    }
    await writeFile(manifestPath, JSON.stringify(manifest));
    return;
  }

  // Takes rendered somewhere else (a rented GPU, for lengths the local
  // models cap). Each is scored exactly like a local take and joins that
  // track's candidates; the pick-and-master pass below then treats it the same.
  const importArg = args.find((a) => a.startsWith("--import="));
  if (importArg) {
    const rows: { slug: string; model: string; seed: number | null; file: string }[] = JSON.parse(
      await readFile(importArg.slice(9), "utf8"),
    );
    for (const row of rows) {
      const track = MUSIC_TRACKS.find((t) => t.slug === row.slug);
      if (!track) throw new Error(`--import: no track ${row.slug}`);
      if (track.model !== row.model) throw new Error(`--import: ${row.slug} is ${track.model} in tracks.ts, the take is ${row.model}`);
      let t = sheet[row.slug];
      if (!t || t.model !== row.model) t = { model: row.model, takes: [], kept: null, keptBy: null };
      if (t.takes.some((k) => k.soundId === `file:${row.file}`)) continue;
      const take = await scoreFile(track, t.takes.length + 1, row.file, `file:${row.file}`, row.seed);
      t.takes.push(take);
      t.keptBy = t.keptBy === "hand" ? "hand" : null;
      sheet[row.slug] = t;
      await saveSheet(sheet);
      const recall = take.lyricRecall == null ? "" : ` recall ${take.lyricRecall.toFixed(2)}`;
      console.log(`imported ${row.slug} take ${take.n}: ${take.durationS.toFixed(1)}s, score ${take.score}${recall}`);
    }
    if (!only.length) only.push(...new Set(rows.map((r) => r.slug)));
  }

  const projectId = await ensureProject();
  const queue = MUSIC_TRACKS.filter((t) => (only.length ? only.includes(t.slug) : true) || picks.has(t.slug));
  console.log(`=== /music catalogue: ${queue.length} tracks, ${TAKES} takes each, takes in ${TAKES_DIR} ===`);

  for (const track of queue) {
    console.log(`-> ${track.slug} [${track.model}]`);
    try {
      let t: TrackTakes | undefined = sheet[track.slug];
      if (t && t.model !== track.model) t = undefined; // model changed: old takes are not candidates
      if (flag("--rerender")) t = undefined;
      const want = importArg ? 0 : !t ? TAKES : flag("--more") ? TAKES : 0;
      if (want > 0) {
        t ??= { model: track.model, takes: [], kept: null, keptBy: null };
        const ids = await render(track, projectId, want);
        for (const id of ids) {
          const take = await scoreTake(track, t.takes.length + 1, id);
          t.takes.push(take);
          const recall = take.lyricRecall == null ? "" : ` recall ${take.lyricRecall.toFixed(2)}`;
          console.log(`   take ${take.n}: ${take.durationS.toFixed(1)}s, score ${take.score}${recall}, dropouts ${take.dropouts}, ${take.lufs.toFixed(1)} LUFS`);
        }
        t.keptBy = null;
        sheet[track.slug] = t;
        await saveSheet(sheet);
      } else if (!t) {
        continue;
      }

      const hand = picks.get(track.slug);
      const already = t.kept != null && existsSync(join(OUT_DIR, `${track.slug}.mp3`)) && track.slug in manifest;
      if (hand != null) {
        if (!t.takes.some((k) => k.n === hand)) throw new Error(`no take ${hand} (have ${t.takes.length})`);
        t.kept = hand;
        t.keptBy = "hand";
      } else if (t.keptBy !== "hand") {
        t.kept = best(t)!.n;
        t.keptBy = "score";
      }
      await saveSheet(sheet);
      if (already && want === 0 && hand == null && !flag("--remaster") && !importArg) {
        console.log(`   kept take ${t.kept} already published`);
        continue;
      }
      const take = t.takes.find((k) => k.n === t.kept)!;
      console.log(`   keeping take ${take.n} (${t.keptBy})`);
      await publish(track, take, manifest);
    } catch (err) {
      console.error(`   FAILED ${track.slug}: ${(err as Error).message}`);
    }
  }

  report(sheet);
  const missing = MUSIC_TRACKS.filter((t) => !(t.slug in manifest)).map((t) => t.slug);
  console.log(missing.length ? `\nstill missing audio: ${missing.join(", ")}` : `\nall ${MUSIC_TRACKS.length} tracks have audio.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
