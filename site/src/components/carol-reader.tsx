/**
 * The Carol scene in the app's own full-screen reader (`FullPlayer` from
 * `app/src/components/listen`), so the site shows the reader people get in
 * Mirli, not a copy of it. The scene is handed to the player as a one-chapter
 * book opened `standalone`: there is no server behind the site, so nothing is
 * saved and the player hides bookmarks and closes instead of collapsing.
 *
 * `FullPlayer` reads bookmark mutations from React Query even when it hides
 * them, so it gets a client of its own here; the site has no provider.
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { FullPlayer } from "@/components/listen/full-player";
import { EXAMPLES } from "@/content/examples";
import { assetUrl } from "@/lib/asset-url";
import { useListenPlayer } from "@/lib/listen-player-store";
import type { ListenManifest } from "@/lib/listen-types";

import { CAROL_CUES, CAROL_DURATION } from "../landers/read-along-carol";

export const CAROL_BOOK_ID = "carol-sample";

let client: QueryClient | null = null;

function manifest(): ListenManifest {
  const paragraphs = Array.from(new Set(CAROL_CUES.map((c) => c.p))).map(
    (p) => {
      const cues = CAROL_CUES.filter((c) => c.p === p);
      return {
        segment_id: `carol-${p}`,
        text: cues.map((c) => c.text).join(" "),
        start_s: cues[0].start,
        end_s: cues[cues.length - 1].end,
        character_id: null,
        is_heading: false,
      };
    },
  );
  const now = "2026-11-28T00:00:00.000Z";
  return {
    book: {
      id: CAROL_BOOK_ID,
      project_id: null,
      title: "A Christmas Carol",
      subtitle: null,
      author: "Charles Dickens",
      narrator: null,
      description: null,
      language: "en",
      genres: [],
      series: null,
      series_index: null,
      isbn: null,
      publisher: null,
      publication_date: null,
      cover_path: null,
      settings: {} as ListenManifest["book"]["settings"],
      created_at: now,
      updated_at: now,
      cover_url: null,
      tags: [],
    },
    cast: [],
    characters: [],
    chapters: [
      {
        id: "carol-stave-1",
        title: "Stave I · Marley’s Ghost",
        kind: "chapter",
        position: 0,
        duration_s: CAROL_DURATION,
        audio_url: assetUrl(EXAMPLES["audiobook-carol"].file),
        source: "export",
        paragraphs: [
          {
            segment_id: "carol-h",
            text: "Marley’s Ghost",
            start_s: null,
            end_s: null,
            character_id: null,
            is_heading: true,
          },
          ...paragraphs,
        ],
      },
    ],
    duration_s: CAROL_DURATION,
    sample: null,
    progress: null,
    bookmarks: [],
    word_timings: false,
  };
}

/** Open the scene in the full-screen reader at `position` seconds, playing. */
export function openCarolReader(position = 0): void {
  useListenPlayer
    .getState()
    .open(manifest(), {
      position,
      autoplay: true,
      expand: true,
      standalone: true,
    });
}

/** Mount once on the page; renders nothing until the reader is opened. */
export function CarolReader() {
  client ??= new QueryClient();
  return (
    <QueryClientProvider client={client}>
      <FullPlayer />
    </QueryClientProvider>
  );
}
