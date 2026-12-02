/**
 * The Convert vocals page's memory, in this browser: favourite voices, the
 * last settings, and the list of conversions started from it.
 *
 * Outputs are job ids, not sounds: a conversion is listed the moment it
 * starts, so several can run at once and each shows its own progress. The
 * finished sound is read back through the job. Every output is a library
 * sound already; this list is only which ones came from this page.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface ConvertOutput {
  jobId: string;
  /** Who it was sung in, and how: shown while the job runs. */
  label: string;
  startedAt: string;
  /** The finished sound, once there is one. Kept because jobs live only in
   *  the server's memory: after a restart the job is gone, the sound is not. */
  soundId?: string | null;
}

/** Past this, the oldest drop off the page (they stay in the library). */
const MAX_OUTPUTS = 30;

interface ConvertPrefs {
  favorites: string[];
  voiceKey: string | null;
  semitones: number;
  /** 0-1, or null for the model's default. */
  strength: number | null;
  isolateVocals: boolean;
  /** Trained voices: let the server pick the octave that suits the voice. */
  autoOctave: boolean;
  outputs: ConvertOutput[];
  toggleFavorite: (key: string) => void;
  setVoiceKey: (key: string | null) => void;
  setSemitones: (n: number) => void;
  setStrength: (n: number | null) => void;
  setIsolateVocals: (on: boolean) => void;
  setAutoOctave: (on: boolean) => void;
  addOutput: (output: ConvertOutput) => void;
  setOutputSound: (jobId: string, soundId: string) => void;
  removeOutput: (jobId: string) => void;
}

export const useConvertPrefs = create<ConvertPrefs>()(
  persist(
    (set) => ({
      favorites: [],
      voiceKey: null,
      semitones: 0,
      strength: null,
      isolateVocals: false,
      autoOctave: true,
      outputs: [],
      toggleFavorite: (key) =>
        set((s) => ({
          favorites: s.favorites.includes(key)
            ? s.favorites.filter((k) => k !== key)
            : [...s.favorites, key],
        })),
      setVoiceKey: (voiceKey) => set({ voiceKey }),
      setSemitones: (semitones) => set({ semitones }),
      setStrength: (strength) => set({ strength }),
      setIsolateVocals: (isolateVocals) => set({ isolateVocals }),
      setAutoOctave: (autoOctave) => set({ autoOctave }),
      addOutput: (output) =>
        set((s) => ({ outputs: [output, ...s.outputs].slice(0, MAX_OUTPUTS) })),
      setOutputSound: (jobId, soundId) =>
        set((s) => ({
          outputs: s.outputs.map((o) => (o.jobId === jobId ? { ...o, soundId } : o)),
        })),
      removeOutput: (jobId) =>
        set((s) => ({ outputs: s.outputs.filter((o) => o.jobId !== jobId) })),
    }),
    {
      name: "mirli.convert-vocals",
      // localStorage can be missing or throw (private windows, blocked storage).
      storage: createJSONStorage(() => {
        try {
          return window.localStorage;
        } catch {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
      }),
      partialize: (s) => ({
        favorites: s.favorites,
        voiceKey: s.voiceKey,
        semitones: s.semitones,
        strength: s.strength,
        isolateVocals: s.isolateVocals,
        autoOctave: s.autoOctave,
        outputs: s.outputs,
      }),
    },
  ),
);
