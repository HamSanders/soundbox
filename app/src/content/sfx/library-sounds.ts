/**
 * Build-only: every sound in the library, from `library-sounds.json`
 * (scripts/sync-sfx-library.ts), for the per-sound pages.
 *
 * The JSON runs to megabytes, so nothing a browser loads may import this
 * statically. `routes.tsx` reaches it through `import()` inside
 * `getStaticPaths`, and the page's loader only under SSR, so it lands in a
 * chunk the browser never asks for.
 */

import data from "./library-sounds.json";
import {
  libraryPath,
  librarySoundKey,
  librarySoundPageData,
  librarySoundSlug,
  type LibrarySound,
  type LibrarySoundPageData,
} from "./library";

const SOUNDS = data as Record<string, LibrarySound[]>;

/** Every sound page, for `getStaticPaths`. */
export function librarySoundStaticPaths(): string[] {
  return Object.entries(SOUNDS).flatMap(([key, sounds]) => {
    const [category, sub] = key.split("/");
    return sounds.map((s) => `${libraryPath(category, sub)}/${librarySoundSlug(librarySoundKey(s))}`.replace(/^\//, ""));
  });
}

export function librarySoundPage(category: string, sub: string, slug: string): LibrarySoundPageData | null {
  const sounds = SOUNDS[`${category}/${sub}`];
  return sounds ? librarySoundPageData(category, sub, slug, sounds) : null;
}
