/**
 * SPIKE (text to vocals): which words sit on which notes, in which key.
 *
 * The piano roll uses these to shade a key, flag a note that leaves it, and
 * print the words with their pitches under the grid. Nothing here needs a
 * model; the design is docs/text-to-vocals-spike.md.
 */

import { noteLabel } from "@/lib/midi";
import { KEY_NAMES, SCALES } from "@/lib/pitch";

/** A key: a root pitch class (0 = C) and an index into `SCALES`, where 1 is
 *  major and 2 is natural minor. */
export interface MusicalKey {
  root: number;
  scale: 1 | 2;
}

/** A voice's comfortable range, inclusive MIDI notes. */
export interface VocalRange {
  low: number;
  high: number;
  /** Whose range it is, for the label on the roll. */
  name: string;
}

export function keyName(key: MusicalKey): string {
  return `${KEY_NAMES[key.root]} ${key.scale === 1 ? "major" : "minor"}`;
}

export function inKey(note: number, key: MusicalKey): boolean {
  return SCALES[key.scale]!.includes((((note - key.root) % 12) + 12) % 12);
}

/** Scale degree, 1 to 7, or null for a note outside the key. Said as a number
 *  because "the 5th" is how a singer talks about where a word lands. */
export function degree(note: number, key: MusicalKey): number | null {
  const at = SCALES[key.scale]!.indexOf((((note - key.root) % 12) + 12) % 12);
  return at < 0 ? null : at + 1;
}

/**
 * The key a melody is most likely in.
 *
 * A plain count, not a key-profile model: for each of the 24 major and minor
 * keys, how much of the melody (by length) sits in it, with a bonus when the
 * last note is the root, since a sung line usually comes home there. Enough
 * to name the key of an 18-note phrase; a real build would read the backing
 * track too (see the spike doc).
 */
export function detectKey(
  notes: { note: number; start_s: number; duration_s: number }[],
): MusicalKey | null {
  if (notes.length === 0) return null;
  const total = notes.reduce((sum, n) => sum + n.duration_s, 0) || 1;
  const last = notes.reduce((a, b) => (b.start_s >= a.start_s ? b : a));
  let best: MusicalKey | null = null;
  let bestScore = -Infinity;
  for (const scale of [1, 2] as const) {
    for (let root = 0; root < 12; root++) {
      const key = { root, scale };
      const fit = notes.reduce((sum, n) => sum + (inKey(n.note, key) ? n.duration_s : 0), 0) / total;
      const home = (((last.note - root) % 12) + 12) % 12 === 0 ? 0.15 : 0;
      const score = fit + home;
      if (score > bestScore + 1e-9) {
        best = key;
        bestScore = score;
      }
    }
  }
  return best;
}

/** "E3", or "E3 · 5" when a key is set. */
export function pitchTag(note: number, key: MusicalKey | null): string {
  if (!key) return noteLabel(note);
  const d = degree(note, key);
  return `${noteLabel(note)} · ${d ?? "off key"}`;
}

/** Words out of a lyrics box: section tags dropped, punctuation stripped. */
export function wordsOf(lyrics: string): string[] {
  return lyrics
    .split("\n")
    .filter((line) => !/^\s*\[.*\]\s*$/.test(line))
    .join(" ")
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}'-]/gu, ""))
    .filter(Boolean);
}

/**
 * The lines of a sung part, for the words-and-pitches sheet: notes in time
 * order, broken where the singer breathes (a gap of a beat or more).
 */
export function phrases<T extends { start_s: number; duration_s: number }>(
  notes: T[],
  secPerBeat: number,
): T[][] {
  const lines: T[][] = [];
  let end = -Infinity;
  for (const n of [...notes].sort((a, b) => a.start_s - b.start_s)) {
    if (lines.length === 0 || n.start_s - end >= secPerBeat * 0.99) lines.push([]);
    lines[lines.length - 1]!.push(n);
    end = n.start_s + n.duration_s;
  }
  return lines;
}
