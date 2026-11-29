/**
 * Which tours this browser has seen or been offered. Like `ui-prefs`, it is
 * per browser and not a server setting, so it lives in localStorage.
 *
 * `seen` is a tour that was started (finished or closed part-way: either way
 * it is not new any more). `offered` is a tour the app has already pointed
 * out once, so the offer is never repeated.
 */

import { create } from "zustand";

const KEY = "mirli.tours";

interface Saved {
  seen: string[];
  offered: string[];
}

interface TourState extends Saved {
  markSeen: (id: string) => void;
  markOffered: (id: string) => void;
}

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Saved>;
    return {
      seen: Array.isArray(raw.seen) ? raw.seen.filter((x) => typeof x === "string") : [],
      offered: Array.isArray(raw.offered) ? raw.offered.filter((x) => typeof x === "string") : [],
    };
  } catch {
    return { seen: [], offered: [] };
  }
}

function save(s: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ seen: s.seen, offered: s.offered }));
  } catch {
    /* private window, or storage blocked: it lasts the session */
  }
}

export const useTourStore = create<TourState>((set, get) => ({
  ...load(),
  markSeen: (id) => {
    if (get().seen.includes(id)) return;
    set({ seen: [...get().seen, id] });
    save(get());
  },
  markOffered: (id) => {
    if (get().offered.includes(id)) return;
    set({ offered: [...get().offered, id] });
    save(get());
  },
}));
