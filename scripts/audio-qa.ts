/**
 * Checks any audio file for the faults that make a render unusable: blown-out
 * levels, clipping, near-silence, DC offset and clicks. Works on anything
 * ffmpeg reads (WAV, MP3, FLAC...), one file or whole folders.
 *
 * What it measures, per file:
 * - Integrated loudness (LUFS) and true peak (dBTP), from ffmpeg's EBU R128
 *   scanner with 4x oversampling.
 * - Overs: decoded samples beyond full scale. An MP3 made from a WAV that
 *   peaked at 0 dBFS decodes above 1.0, which a browser then clips.
 * - Flat tops: runs of 3+ consecutive samples pinned within 0.1 dB of the
 *   file's own peak at 0.99 or higher, the shape a clipped waveform leaves.
 * - Silence: the share of 50 ms frames under -60 dBFS.
 * - DC offset: the mean of the signal.
 * - Clicks: sample-to-sample jumps of more than half full scale, which real
 *   audio almost never has and broken decodes and glitchy renders do.
 *
 * What it cannot judge: whether a sound is "garbled" in the musical sense, or
 * whether it matches its prompt. Those need ears or a model (CLAP for prompt
 * match, Whisper for speech). The checks here catch the mechanical faults.
 *
 * Verdicts: FAIL on anything that is broken for a listener (true peak above
 * -0.5 dBTP, overs, flat tops, louder than -8 LUFS, all silence). WARN on what
 * is off but may be fine (true peak above -1, louder than -12 or quieter than
 * -35 LUFS, mostly silence, DC offset, clicks). Clicks are a warning because
 * a coin, a bell or a shutter has a genuinely sharp attack; a WARN with
 * clicks means "listen to it", not "it is broken". Exit 1 if any file FAILs.
 *
 * Run:
 *   npx tsx scripts/audio-qa.ts <file-or-dir> [...]       # table
 *   npx tsx scripts/audio-qa.ts --json <file-or-dir>       # one JSON object per file
 * Needs ffmpeg on PATH.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const AUDIO = new Set([".wav", ".mp3", ".flac", ".ogg", ".opus", ".m4a", ".aac", ".aif", ".aiff"]);
const SR = 48000;

export interface AudioReport {
  file: string;
  seconds: number;
  lufs: number | null;
  truePeak: number | null;
  overs: number;
  flatTops: number;
  silence: number;
  dcOffset: number;
  clicks: number;
  verdict: "PASS" | "WARN" | "FAIL";
  reasons: string[];
}

function loudness(file: string): { lufs: number | null; truePeak: number | null } {
  const r = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 64 << 20 },
  );
  const log = r.stderr ?? "";
  // The summary block is last; take the final match of each.
  const i = [...log.matchAll(/I:\s+(-?[\d.]+|-inf) LUFS/g)].pop();
  const p = [...log.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
  const num = (m: RegExpMatchArray | undefined) =>
    !m || m[1] === "-inf" ? null : Number(m[1]);
  return { lufs: num(i), truePeak: num(p) };
}

function decode(file: string): Float32Array[] {
  const probe = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", file],
    { encoding: "utf8" },
  );
  const channels = Math.max(1, Number(probe.stdout.trim()) || 1);
  const r = spawnSync(
    "ffmpeg",
    ["-v", "error", "-i", file, "-ar", String(SR), "-f", "f32le", "-"],
    { maxBuffer: 1 << 30 },
  );
  if (r.status !== 0) throw new Error(`ffmpeg could not decode ${file}`);
  const buf = r.stdout as Buffer;
  const all = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  const frames = Math.floor(all.length / channels);
  const out = Array.from({ length: channels }, () => new Float32Array(frames));
  for (let n = 0; n < frames; n++) for (let c = 0; c < channels; c++) out[c][n] = all[n * channels + c];
  return out;
}

export function analyse(file: string): AudioReport {
  const { lufs, truePeak } = loudness(file);
  const chans = decode(file);
  const frames = chans[0]?.length ?? 0;

  let overs = 0;
  let flatTops = 0;
  let clicks = 0;
  let sum = 0;
  let peak = 0;
  for (const ch of chans) for (let n = 0; n < ch.length; n++) peak = Math.max(peak, Math.abs(ch[n]));
  const pinned = Math.max(0.99, peak * 0.9886); // within 0.1 dB of the peak
  for (const ch of chans) {
    let run = 0;
    for (let n = 0; n < ch.length; n++) {
      const a = Math.abs(ch[n]);
      sum += ch[n];
      if (a > 1.0) overs++;
      if (a >= pinned) run++;
      else {
        if (run >= 3) flatTops++;
        run = 0;
      }
      if (n > 0 && Math.abs(ch[n] - ch[n - 1]) > 1.0) clicks++;
    }
    if (run >= 3) flatTops++;
  }
  const dcOffset = frames ? sum / (frames * chans.length) : 0;

  // Silence: 50 ms frames of the mono mix under -60 dBFS RMS.
  const hop = SR / 20;
  let quiet = 0;
  let blocks = 0;
  for (let s = 0; s + hop <= frames; s += hop) {
    let e = 0;
    for (let n = s; n < s + hop; n++) {
      let m = 0;
      for (const ch of chans) m += ch[n];
      m /= chans.length;
      e += m * m;
    }
    const db = 10 * Math.log10(e / hop + 1e-20);
    if (db < -60) quiet++;
    blocks++;
  }
  const silence = blocks ? quiet / blocks : 1;

  const fail: string[] = [];
  const warn: string[] = [];
  if (lufs === null || silence >= 0.99) fail.push("silent");
  if (truePeak !== null && truePeak > -0.5) fail.push(`true peak ${truePeak} dBTP`);
  else if (truePeak !== null && truePeak > -1) warn.push(`true peak ${truePeak} dBTP`);
  if (overs > 0) fail.push(`${overs} samples over full scale`);
  if (flatTops > 0) fail.push(`${flatTops} clipped flat tops`);
  if (clicks > 0) warn.push(`${clicks} clicks, listen for glitches`);
  if (lufs !== null && lufs > -8) fail.push(`${lufs} LUFS, blown out`);
  else if (lufs !== null && lufs > -12) warn.push(`${lufs} LUFS, hot`);
  if (lufs !== null && lufs < -35) warn.push(`${lufs} LUFS, very quiet`);
  if (silence >= 0.6 && silence < 0.99) warn.push(`${Math.round(silence * 100)}% silence`);
  if (Math.abs(dcOffset) > 0.01) warn.push(`DC offset ${dcOffset.toFixed(3)}`);

  return {
    file,
    seconds: frames / SR,
    lufs,
    truePeak,
    overs,
    flatTops,
    silence,
    dcOffset,
    clicks,
    verdict: fail.length ? "FAIL" : warn.length ? "WARN" : "PASS",
    reasons: [...fail, ...warn],
  };
}

function collect(path: string, out: string[]) {
  if (statSync(path).isDirectory()) {
    for (const f of readdirSync(path).sort()) collect(join(path, f), out);
  } else if (AUDIO.has(extname(path).toLowerCase())) out.push(path);
}

function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const files: string[] = [];
  for (const a of args.filter((a) => !a.startsWith("--"))) collect(a, files);
  if (!files.length) {
    console.error("usage: npx tsx scripts/audio-qa.ts [--json] <file-or-dir> [...]");
    process.exit(2);
  }
  let failed = 0;
  for (const f of files) {
    const r = analyse(f);
    if (r.verdict === "FAIL") failed++;
    if (json) {
      console.log(JSON.stringify(r));
      continue;
    }
    const fmt = (v: number | null, d = 1) => (v === null ? "  -inf" : v.toFixed(d).padStart(6));
    console.log(
      `${r.verdict.padEnd(4)}  ${fmt(r.lufs)} LUFS  ${fmt(r.truePeak)} dBTP  ${r.seconds
        .toFixed(1)
        .padStart(5)}s  ${relative(process.cwd(), f)}${r.reasons.length ? `  (${r.reasons.join("; ")})` : ""}`,
    );
  }
  if (!json) console.log(`\n${files.length} files, ${failed} failed.`);
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && /audio-qa\.ts$/.test(process.argv[1])) main();
