/**
 * The recording coach's memory, in this browser: your range, whether you
 * wear headphones, and which exercise each kept take was for and what it
 * measured. Per voice, keyed on its id.
 *
 * The takes themselves are the voice's training clips on the server; this
 * only remembers which clip answered which exercise, and the per-note
 * seconds the coach heard while it was sung (a clip on the server has no
 * pitch data). A clip deleted elsewhere is dropped here on the next read.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { TakeStats } from "@/lib/vocal-coach";

export interface KeptTake extends TakeStats {
  sampleId: string;
  /** The take's envelope, for its row in the clip list. */
  peaks?: number[];
}

export interface VoiceCoach {
  low: number;
  high: number;
  kept: Record<string, KeptTake>;
  skipped: string[];
}

/** A baritone-to-tenor default, A2 to A4, until "Find it" measures yours. */
export const DEFAULT_COACH: VoiceCoach = { low: 45, high: 69, kept: {}, skipped: [] };

interface CoachState {
  phones: boolean;
  voices: Record<string, VoiceCoach>;
  setPhones: (on: boolean) => void;
  setRange: (voiceId: string, low: number, high: number) => void;
  keep: (voiceId: string, stepId: string, take: KeptTake) => void;
  skip: (voiceId: string, stepId: string) => void;
  /** Forget takes whose clip is no longer on the voice. */
  prune: (voiceId: string, sampleIds: ReadonlySet<string>) => void;
}

const get = (s: CoachState, id: string): VoiceCoach => s.voices[id] ?? DEFAULT_COACH;

export const useCoachStore = create<CoachState>()(
  persist(
    (set) => ({
      phones: false,
      voices: {},
      setPhones: (phones) => set({ phones }),
      setRange: (voiceId, low, high) =>
        set((s) => ({ voices: { ...s.voices, [voiceId]: { ...get(s, voiceId), low, high } } })),
      keep: (voiceId, stepId, take) =>
        set((s) => {
          const v = get(s, voiceId);
          return {
            voices: {
              ...s.voices,
              [voiceId]: { ...v, kept: { ...v.kept, [stepId]: take }, skipped: v.skipped.filter((x) => x !== stepId) },
            },
          };
        }),
      skip: (voiceId, stepId) =>
        set((s) => {
          const v = get(s, voiceId);
          if (v.kept[stepId] || v.skipped.includes(stepId)) return s;
          return { voices: { ...s.voices, [voiceId]: { ...v, skipped: [...v.skipped, stepId] } } };
        }),
      prune: (voiceId, sampleIds) =>
        set((s) => {
          const v = s.voices[voiceId];
          if (!v) return s;
          const kept = Object.fromEntries(Object.entries(v.kept).filter(([, t]) => sampleIds.has(t.sampleId)));
          if (Object.keys(kept).length === Object.keys(v.kept).length) return s;
          return { voices: { ...s.voices, [voiceId]: { ...v, kept } } };
        }),
    }),
    {
      name: "mirli.vocal-coach",
      storage: createJSONStorage(() => {
        try {
          return window.localStorage;
        } catch {
          return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
        }
      }),
    },
  ),
);

export function useVoiceCoach(voiceId: string): VoiceCoach {
  return useCoachStore((s) => s.voices[voiceId] ?? DEFAULT_COACH);
}
