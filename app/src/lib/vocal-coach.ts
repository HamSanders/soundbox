/**
 * The recording coach behind "train your own singing voice": which takes to
 * record, what each one asks you to sing, and what a finished take is worth.
 *
 * Ported from the Voice Take Coach used for the first real training run
 * (mirli-voice-training/NOTES.md), with what that run taught built in:
 *
 * - **Voiced seconds, not file minutes.** 5.5 minutes of takes held only
 *   142 s of actual singing, and the model learns from the singing. Every
 *   take counts the seconds a pitch was heard, per note.
 * - **Cover the range, in more than vowels.** The highs came out thin
 *   because nearly everything above C4 was slides and held "ah". The plan
 *   ends in sung words, soft and full voice, so every band gets some.
 * - **Gate the take.** A clipped take teaches the model distortion, and a
 *   take that is mostly silence teaches it nothing.
 *
 * Pure: no audio, no React. The engine is hooks/use-vocal-coach.ts.
 */

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** "A3" for MIDI 57. */
export function noteName(midi: number): string {
  const m = Math.round(midi);
  return NAMES[((m % 12) + 12) % 12] + String(Math.floor(m / 12) - 1);
}

export function isBlackKey(midi: number): boolean {
  return [1, 3, 6, 8, 10].includes(((Math.round(midi) % 12) + 12) % 12);
}

export function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** A target line on the pitch roll, in seconds from the start of the step. */
export type CoachPath =
  | { kind: "glide"; d: number; pts: { t: number; m: number }[] }
  | { kind: "steps"; d: number; notes: { t: number; d: number; m: number }[] };

export interface CoachStep {
  id: string;
  section: number;
  sectionName: string;
  title: string;
  how: string;
  /** Guided: the line to follow. Absent for a free take (songs, speech). */
  path?: CoachPath;
  /** A shorter cue played before a long held note, instead of the whole note. */
  guide?: CoachPath;
  lyrics?: string;
  /** Sing over a track from your library. */
  along?: boolean;
}

export const LYRICS: Record<"A" | "B" | "C" | "D" | "read", string> = {
  A: "Morning comes in through the window,\nslow as honey, soft as rain.\nI hold the light the way you showed me,\nand I'm learning how to start again.\n\nOh, the river knows the way home,\nevery bend and every stone.\nIf I lose you in the evening,\nI will find you on my own.",
  B: "Turn it up, the city's waking,\nneon buzzing, hearts are racing.\nEvery street a brand new chorus,\nall the summer laid before us.\n\nHey, hey, we're not slowing down,\nspinning loud through the middle of town.\nHey, hey, let the speakers shake,\nwe've got nothing but noise to make.",
  C: "Deep in the valley where the cold wind blows,\nthere's a door nobody opens, and a road nobody knows.\nI've been walking it for years now, with my boots worn thin,\njust waiting on a voice to say, come on in.",
  D: "Tick tock, clock on the kitchen wall,\nquick step, nobody waits at all.\nPick it up, pack it in, run it back again,\none two, three four, count it out to ten.",
  read: "Morning comes in through the window, slow as honey, soft as rain. Turn it up, the city's waking, neon buzzing, hearts are racing. Deep in the valley where the cold wind blows, there's a door nobody opens. Tick tock, clock on the kitchen wall, quick step, nobody waits at all.",
};

const VOWELS: [string, string][] = [
  ["ah", "as in father"],
  ["ee", "as in see"],
  ["oo", "as in moon"],
  ["oh", "as in go"],
  ["eh", "as in bed"],
];

export const SECTIONS = ["Slides", "Scales", "Held notes", "Songs", "Sing along", "Extras"] as const;

/** A range narrower than this has no room for the scales. */
export const MIN_RANGE = 9;

/** The session, built from your comfortable range (MIDI notes). */
export function buildSteps(low: number, high: number): CoachStep[] {
  const steps: CoachStep[] = [];
  const span = high - low;

  // Warm-ups map your range; they are not the training material. Applio and
  // the RVC guides ask for clean singing covering your low and high notes
  // and every vowel, not exercises, and the first hand-trained voice
  // (mirli-voice-training/NOTES.md) showed why: 5.5 minutes of mostly
  // exercises held 142 s of singing, and the highs broke for want of words.
  // So: two slides, a ladder up and down your whole range at two seconds a
  // note, three held notes,
  // then the songs and sing-alongs that do the real work.
  const slides: [string, string, string][] = [
    ["ah", "as in father", "Soft this time."],
    ["oo", "as in moon", "Full voice."],
  ];
  for (const [v, hint, how] of slides) {
    steps.push({
      id: `slide-${v}`,
      section: 1,
      sectionName: SECTIONS[0],
      title: `Slide on “${v}”`,
      how: `Slide from your low note up to your high note and back down on “${v}” (${hint}). Follow the line. ${how}`,
      path: { kind: "glide", d: 8, pts: [{ t: 0, m: low }, { t: 4, m: high }, { t: 8, m: low }] },
    });
  }

  // Ladders: up a major scale from your lowest note to your highest, then
  // down, two seconds a note. Every step of your range gets held, steady
  // singing (what a model learns your timbre from), where short scales of a
  // fifth left gaps and gave each note half a second. Up and down are
  // separate takes so each stays under a minute.
  const NOTE_S = 2;
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const rungs: number[] = [];
  for (let m = low; m <= high; m++) if (MAJOR.includes((((m - low) % 12) + 12) % 12)) rungs.push(m);
  if (rungs[rungs.length - 1] !== high) rungs.push(high);
  const ladders: [string, number[], number][] = [
    ["up", rungs, 0],
    ["down", [...rungs].reverse(), 3],
  ];
  for (const [dir, notes, vi] of ladders) {
    const [v, hint] = VOWELS[vi]!;
    steps.push({
      id: `ladder-${dir}`,
      section: 2,
      sectionName: SECTIONS[1],
      title: `Ladder ${dir} on “${v}”`,
      how: `${dir === "up" ? "From your lowest note to your highest" : "From your highest note back down"} on “${v}” (${hint}), holding each note for two seconds. Steady and easy; skip a rung that strains rather than push it.`,
      path: {
        kind: "steps",
        d: notes.length * NOTE_S,
        notes: notes.map((m, i) => ({ t: i * NOTE_S, d: NOTE_S - 0.15, m })),
      },
    });
  }

  const holds: [string, number][] = [
    ["low", low + 2],
    ["middle", Math.round(low + span / 2)],
    ["high", high - 2],
  ];
  for (const [where, m] of holds) {
    steps.push({
      id: `hold-${where}`,
      section: 3,
      sectionName: SECTIONS[2],
      title: `Hold a ${where} note`,
      how: `Hold ${noteName(m)} on “ah” for 5 seconds, full voice, without straining.`,
      path: { kind: "steps", d: 5, notes: [{ t: 0, d: 5, m }] },
      guide: { kind: "steps", d: 1.5, notes: [{ t: 0, d: 1.5, m }] },
    });
  }

  const songs: ["A" | "B" | "C" | "D", string][] = [
    ["A", "Slow ballad"],
    ["B", "Upbeat pop"],
    ["C", "Low and soulful"],
    ["D", "Fast and rhythmic"],
  ];
  for (const [key, name] of songs) {
    steps.push({
      id: `song-${key}`,
      section: 4,
      sectionName: SECTIONS[3],
      title: `${key}. ${name}`,
      how: "Make up any melody. Sing it twice in one take: once gently, once full voice. Words up high matter most: they are what thin voices lack.",
      lyrics: LYRICS[key],
    });
  }

  steps.push({
    id: "along-1",
    section: 5,
    sectionName: SECTIONS[4],
    title: "Sing along with a track",
    how: "Pick a song from your library and sing the lead over it, with headphones on. Sing the style you want the voice to do: if you want it to belt, belt here.",
    along: true,
  });
  steps.push({
    id: "along-2",
    section: 5,
    sectionName: SECTIONS[4],
    title: "Another track, another style",
    how: "A second song, in a different range or mood from the first.",
    along: true,
  });

  steps.push({
    id: "extra-own",
    section: 6,
    sectionName: SECTIONS[5],
    title: "A song you know",
    how: "Optional. A minute or two of something you like singing, no track playing out loud.",
  });
  steps.push({
    id: "extra-read",
    section: 6,
    sectionName: SECTIONS[5],
    title: "Speaking voice",
    how: "Optional. Read the text out loud at an easy pace. It helps the model with consonants.",
    lyrics: LYRICS.read,
  });
  return steps;
}

/** What one kept take measured. Notes are voiced seconds per MIDI note. */
export interface TakeStats {
  seconds: number;
  voiced: number;
  notes: Record<number, number>;
  peak: number;
}

export type FlagKind = "ok" | "warn" | "bad";
export interface TakeFlag {
  kind: FlagKind;
  text: string;
}

/** Clipping starts here: a flat top just under full scale. */
const CLIP_PEAK = 0.985;

/** The take's report card: level, notes, how much of it was singing. */
export function reviewTake(take: TakeStats, step: CoachStep): TakeFlag[] {
  if (take.seconds < 1) return [{ kind: "bad", text: "Nothing was recorded. Check the mic and try again." }];
  const flags: TakeFlag[] = [];
  const peakDb = 20 * Math.log10(take.peak + 1e-9);
  flags.push(
    take.peak > CLIP_PEAK
      ? { kind: "bad", text: `Clipped (peak ${peakDb.toFixed(1)} dB). Back off the mic or turn the input down, then redo.` }
      : peakDb < -30
        ? { kind: "warn", text: `Very quiet (peak ${peakDb.toFixed(0)} dB). Move closer or turn the input up.` }
        : { kind: "ok", text: `Level is good (peak ${peakDb.toFixed(1)} dB).` },
  );
  const sung = Object.entries(take.notes)
    .filter(([, s]) => s >= 0.1)
    .map(([m]) => Number(m))
    .sort((a, b) => a - b);
  if (step.id !== "extra-read") {
    flags.push(
      sung.length
        ? { kind: "ok", text: `Sang ${noteName(sung[0])} to ${noteName(sung[sung.length - 1])}.` }
        : { kind: "warn", text: "No clear notes were heard. Is it singing?" },
    );
  }
  const pct = Math.round((100 * take.voiced) / Math.max(0.1, take.seconds));
  flags.push({
    kind: pct >= 40 ? "ok" : "warn",
    text: `${take.voiced.toFixed(1)} s of actual singing (${pct}% of the take). That's what the model learns from.`,
  });
  return flags;
}

/** Keep a take? Clipped or empty ones would teach the model the wrong thing. */
export function takeIsUsable(flags: TakeFlag[]): boolean {
  return !flags.some((f) => f.kind === "bad");
}

/** Voiced seconds per note across every kept take. */
export function coverage(takes: TakeStats[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const t of takes) for (const [m, s] of Object.entries(t.notes)) out[Number(m)] = (out[Number(m)] ?? 0) + s;
  return out;
}

/** Bands of the range with too little singing, as "C4–E4" labels, so the
 *  coach can say where to sing more. A band is a third of the range. */
export function thinBands(cov: Record<number, number>, low: number, high: number, minSeconds = 8): string[] {
  const third = Math.max(3, Math.round((high - low) / 3));
  const out: string[] = [];
  for (let a = low; a <= high; a += third) {
    const b = Math.min(high, a + third - 1);
    let s = 0;
    for (let m = a; m <= b; m++) s += cov[m] ?? 0;
    if (s < minSeconds) out.push(`${noteName(a)}–${noteName(b)}`);
  }
  return out;
}

/** About 5 minutes of voiced singing is where a voice stops sounding thin. */
export const VOICED_GOAL_S = 300;

/** Mono float samples to a 16-bit PCM WAV. */
export function floatsToWav(data: Float32Array, sampleRate: number): Blob {
  const buf = new ArrayBuffer(44 + data.length * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, "RIFF");
  v.setUint32(4, 36 + data.length * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, data.length * 2, true);
  for (let i = 0, o = 44; i < data.length; i++, o += 2) {
    const s = Math.max(-1, Math.min(1, data[i]!));
    v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

/** A take's envelope, folded to `bars` peaks: what the clip list draws. */
export function foldSamples(data: Float32Array, bars = 40): number[] {
  const out: number[] = [];
  const step = Math.max(1, Math.floor(data.length / bars));
  let max = 0;
  for (let i = 0; i < bars; i++) {
    let m = 0;
    for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j++) m = Math.max(m, Math.abs(data[j]!));
    out.push(m);
    max = Math.max(max, m);
  }
  return out.map((v) => Math.round((max > 0 ? v / max : 0) * 100) / 100);
}
