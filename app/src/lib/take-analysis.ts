/**
 * What a take holds, for takes the coach did not record: imported files and
 * folders. The coach measures its own takes as you sing (coach-store keeps
 * voiced seconds and seconds per note); an imported take gets the same
 * reading here, in the browser, from its WAV: the detector the booth uses on
 * you (lib/pitch.ts), every 25 ms.
 *
 * The numbers are what training cares about (mirli-voice-training/NOTES.md):
 * seconds of actual singing, not of file, and how they spread over the notes.
 */

import { useEffect, useState } from "react";

import type { Voice } from "@/lib/api";
import { useVoiceCoach } from "@/lib/coach-store";
import { detectPitch, hzToMidi } from "@/lib/pitch";
import type { TakeStats } from "@/lib/vocal-coach";

export interface TakeReading {
  seconds: number;
  /** Seconds with a sung pitch in them. */
  voiced: number;
  /** Voiced seconds per MIDI note. */
  notes: Record<number, number>;
  /** Share of samples at or near full scale: a clipped take teaches distortion. */
  clipped: number;
}

const SR = 16000;
const FRAME = 1024;
const HOP_S = 0.025;

const memo = new Map<string, Promise<TakeReading>>();

/** Read a take once per file URL; later calls get the same answer. */
export function readTake(url: string): Promise<TakeReading> {
  let hit = memo.get(url);
  if (!hit) {
    hit = run(url);
    hit.catch(() => memo.delete(url));
    memo.set(url, hit);
  }
  return hit;
}

async function run(url: string): Promise<TakeReading> {
  const buf = await fetch(url).then((r) => r.arrayBuffer());
  // Clipping is judged on the file as it is, before resampling smooths it.
  const native = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf.slice(0));
  let hot = 0;
  let total = 0;
  for (let c = 0; c < native.numberOfChannels; c++) {
    const d = native.getChannelData(c);
    for (let i = 0; i < d.length; i++) if (Math.abs(d[i]!) >= 0.999) hot++;
    total += d.length;
  }
  const audio = await new OfflineAudioContext(1, 1, SR).decodeAudioData(buf);
  const x = audio.getChannelData(0);
  const hop = Math.round(HOP_S * audio.sampleRate);
  const notes: Record<number, number> = {};
  let voiced = 0;
  for (let start = 0, n = 0; start + FRAME <= x.length; start += hop, n++) {
    const hz = detectPitch(x.subarray(start, start + FRAME), audio.sampleRate);
    if (hz !== null) {
      voiced += HOP_S;
      const m = Math.round(hzToMidi(hz));
      notes[m] = (notes[m] ?? 0) + HOP_S;
    }
    if (n % 400 === 399) await new Promise((r) => setTimeout(r, 0));
  }
  return { seconds: audio.duration, voiced, notes, clipped: total ? hot / total : 0 };
}

/**
 * Every take a voice has, measured the same way: the coach's own takes from
 * what it measured as you sang, the rest (imported, or the clips a model was
 * trained on) read from their files above. `stats` is the lot, for counting
 * voiced seconds and seconds per note.
 */
export function useTakeReadings(voice: Voice) {
  const coach = useVoiceCoach(voice.id);
  const byClip = new Map(Object.values(coach.kept).map((t) => [t.sampleId, t]));
  const [readings, setReadings] = useState<Record<string, TakeReading>>({});
  const samples = voice.samples ?? [];
  const sampleKey = samples.map((s) => s.id).join(",");
  useEffect(() => {
    let live = true;
    for (const s of voice.samples ?? []) {
      if (byClip.has(s.id) || !s.file) continue;
      void readTake(s.file).then((r) => live && setReadings((prev) => ({ ...prev, [s.id]: r })));
    }
    return () => {
      live = false;
    };
    // The takes, not the map rebuilt each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sampleKey]);
  const read = samples.filter((s) => !byClip.has(s.id) && readings[s.id]).map((s) => readings[s.id]!);
  const stats: TakeStats[] = [
    ...Object.values(coach.kept),
    ...read.map((r) => ({ seconds: r.seconds, voiced: r.voiced, notes: r.notes, peak: 0 })),
  ];
  return { coach, byClip, readings, stats };
}
