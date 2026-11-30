/**
 * Which markdown files are pages, and in what order.
 *
 * Listed rather than globbed: the order *is* the reading order, and a
 * directory listing would put "API" first because of the alphabet. A new doc
 * is a line here, which is also where you decide whether it belongs in the
 * "Start here" half or the reference half.
 */

import * as install from "../../../docs/INSTALL.md?doc";
import * as architecture from "../../../docs/ARCHITECTURE.md?doc";
import * as generating from "../../../docs/GENERATING.md?doc";
import * as generatingSfx from "../../../docs/GENERATING-SFX.md?doc";
import * as generatingMusic from "../../../docs/GENERATING-MUSIC.md?doc";
import * as generatingSpeech from "../../../docs/GENERATING-SPEECH.md?doc";
import * as generatingVoices from "../../../docs/GENERATING-VOICES.md?doc";
import * as studio from "../../../docs/STUDIO.md?doc";
import * as library from "../../../docs/LIBRARY.md?doc";
import * as libraryEditing from "../../../docs/LIBRARY-EDITING.md?doc";
import * as artwork from "../../../docs/ARTWORK.md?doc";
import * as endpoints from "../../../docs/ENDPOINTS.md?doc";
import * as audiocpp from "../../../docs/AUDIOCPP.md?doc";
import * as desktop from "../../../docs/DESKTOP.md?doc";
import * as api from "../../../docs/API.md?doc";
import * as mcp from "../../../docs/MCP.md?doc";
import type { DocHeading } from "../../plugins/markdown";
import { MCP_TOOLS } from "@/content/mcp/tools";

export interface DocPage {
  slug: string;
  /** Sidebar label. Usually shorter than the document's own `# Title`. */
  label: string;
  section: string;
  /** The page this one sits under in the sidebar, by slug. */
  parent?: string;
  /** The Diátaxis type: decides how the page is written. */
  kind?: "tutorial" | "how-to" | "reference" | "explanation";
  title: string;
  html: string;
  headings: DocHeading[];
  /** One line under the title, and the page's meta description unless `description` is set. */
  blurb: string;
  /** `<title>` when the document's own `# Title` is not what anyone searches for. */
  metaTitle?: string;
  /** Meta description, when the on-page blurb is too short to be one. */
  description?: string;
}

export const DOC_PAGES: DocPage[] = [
  {
    slug: "install",
    label: "Install",
    section: "Start here",
    blurb: "Get Mirli running, with models, on your own machine.",
    metaTitle: "Install and run Mirli from source on Windows, macOS or Linux",
    description:
      "Run Mirli from a clone with Node 22: the audio.cpp runtime and its GPU backends, downloading models, gated models, where files live, and Windows notes.",
    ...install,
  },
  {
    slug: "generating",
    label: "Make a sound",
    section: "Making sound",
    kind: "how-to",
    blurb: "Sound effects, music and speech all start in the Create panel. Make one, and find the guide for each kind.",
    ...generating,
  },
  {
    slug: "generating-sfx",
    label: "Sound effects",
    section: "Making sound",
    parent: "generating",
    kind: "how-to",
    blurb: "Write a prompt that works, make several takes, refine one with a locked seed, and keep the best.",
    ...generatingSfx,
  },
  {
    slug: "generating-music",
    label: "Music",
    section: "Making sound",
    parent: "generating",
    kind: "how-to",
    blurb: "Styles, lyrics and settings for a track, then make it longer with Extend or restyle it with Cover.",
    ...generatingMusic,
  },
  {
    slug: "generating-speech",
    label: "Speech",
    section: "Making sound",
    parent: "generating",
    kind: "how-to",
    blurb: "Pick a voice, enter the words and have them read aloud. For a whole script, use the studio.",
    ...generatingSpeech,
  },
  {
    slug: "generating-voices",
    label: "Voice Lab",
    section: "Making sound",
    parent: "generating",
    kind: "how-to",
    blurb: "Try and compare your voices, clone a new one from a recording, or move one to another computer.",
    ...generatingVoices,
  },
  {
    // GENERATING.md and API.md both link here; without a page those links
    // were dead on the site.
    slug: "artwork",
    label: "Cover art and avatars",
    section: "Making sound",
    kind: "how-to",
    blurb: "Turn on artwork, then draw a cover for a track or an avatar for a voice.",
    ...artwork,
  },
  {
    slug: "studio",
    label: "The studio",
    section: "Using Mirli",
    blurb:
      "Arranging: lanes and clips, trimming, fades and crossfades, the mixer, the device rack, and the export.",
    ...studio,
  },
  {
    slug: "library",
    label: "Library",
    section: "Your library",
    kind: "how-to",
    blurb: "Find, play, rename and delete what you made, file it into projects, and find the files on disk.",
    ...library,
  },
  {
    slug: "library-editing",
    label: "Editing and stems",
    section: "Your library",
    parent: "library",
    kind: "how-to",
    blurb: "Trim, reverse, change volume, EQ, pitch or speed, and split a track into stems, without losing the original.",
    ...libraryEditing,
  },
  {
    slug: "endpoints",
    label: "Custom endpoints",
    section: "Using Mirli",
    blurb: "Send generation to a server you already run, such as LocalAI or an OpenAI-compatible speech server.",
    ...endpoints,
  },
  {
    slug: "architecture",
    label: "Architecture",
    section: "Internals",
    blurb:
      "One process, one port: the app, the API, the MCP server, the database and where your files live.",
    ...architecture,
  },
  {
    slug: "audiocpp",
    label: "audio.cpp",
    section: "Internals",
    blurb:
      "The inference engine: one binary, no Python and no CUDA install, and how Mirli picks a backend for your machine.",
    ...audiocpp,
  },
  {
    slug: "desktop",
    label: "Desktop app",
    section: "Internals",
    blurb: "Building and shipping Mirli as a Tauri desktop app.",
    ...desktop,
  },
  {
    slug: "api",
    label: "HTTP API",
    section: "Reference",
    blurb: "The local server's endpoints, and what they take and return.",
    ...api,
  },
  {
    slug: "mcp",
    label: "MCP tools",
    section: "Reference",
    blurb: "The tools an agent gets when it connects to Mirli over MCP.",
    metaTitle: "MCP server reference: tools and connecting a client",
    description: `The ${MCP_TOOLS.length} tools an agent gets over MCP, and how to connect Claude Code or any HTTP or stdio MCP client to Mirli running on your own machine.`,
    ...mcp,
  },
];

/**
 * The docs are three tabs, one per reader, the way the docs people praise are
 * laid out (Ollama, ComfyUI, ElevenLabs, Stripe; see the research notes in the
 * pull request that introduced this). Guides are for someone using the app:
 * steps, screenshots, the app's own labels, no code. Developers is for someone
 * running it from source or calling the HTTP API. AI agents is for someone
 * connecting an agent over MCP, and for the agent itself. The sidebar shows one
 * tab at a time so no reader wades through another's pages.
 */
export type Audience = "guides" | "developers" | "agents";

export const AUDIENCES: { id: Audience; label: string; blurb: string; sections: string[] }[] = [
  {
    id: "guides",
    label: "Guides",
    blurb: "Using the app: your first sound, making music and speech, the studio, models, and fixing problems.",
    sections: [
      "Get started",
      "Making sound",
      "Voice Lab",
      "The studio",
      "Your library",
      "Models",
      "Help",
      // Names the pages carried before the split, kept until every page has moved.
      "Start here",
      "Using Mirli",
    ],
  },
  {
    id: "developers",
    label: "Developers",
    blurb: "Running Mirli from source, Docker and desktop builds, the internals, and the local HTTP API.",
    sections: ["Run it yourself", "HTTP API", "Internals", "Reference"],
  },
  {
    id: "agents",
    label: "AI agents",
    blurb: "Connecting Claude Code, Cursor, Codex and other agents over MCP, the tool reference, and recipes.",
    sections: ["Agents", "MCP tools", "Recipes"],
  },
];

export function audienceOf(page: Pick<DocPage, "section" | "slug">): Audience {
  // Until the MCP pages carry their new section, the MCP reference is still
  // filed under "Reference" with the HTTP API; it belongs with the agents.
  if (page.slug === "mcp") return "agents";
  return AUDIENCES.find((a) => a.sections.includes(page.section))?.id ?? "guides";
}

/** The sections in the order they should appear, each with its top-level
 *  pages. A page with a `parent` is listed under that page, not here. */
export const DOC_SECTIONS: { name: string; audience: Audience; pages: DocPage[] }[] = (() => {
  const order = AUDIENCES.flatMap((a) => a.sections);
  const sections: { name: string; audience: Audience; pages: DocPage[] }[] = [];
  for (const page of DOC_PAGES) {
    if (page.parent && DOC_PAGES.some((p) => p.slug === page.parent)) continue;
    const audience = audienceOf(page);
    // The MCP page may still say "Reference" while it sits in the agents tab,
    // so a section is one name within one tab.
    const name = audience === "agents" && page.section === "Reference" ? "MCP tools" : page.section;
    const existing = sections.find((s) => s.name === name && s.audience === audience);
    if (existing) existing.pages.push(page);
    else sections.push({ name, audience, pages: [page] });
  }
  const rank = (name: string) => {
    const i = order.indexOf(name);
    return i === -1 ? order.length : i;
  };
  return sections.sort((a, b) => rank(a.name) - rank(b.name));
})();

/** The pages that sit under `slug`, in registry order. */
export function childrenOf(slug: string): DocPage[] {
  return DOC_PAGES.filter((p) => p.parent === slug);
}

/** The page at the top of `page`'s family: itself, or its parent. */
export function rootOf(page: DocPage): DocPage {
  return (page.parent && DOC_PAGES.find((p) => p.slug === page.parent)) || page;
}

/** Every page of one tab in sidebar order, each parent followed by its
 *  children. Previous and next links walk this, so they never cross into
 *  another reader's tab. */
export function pagesInOrder(audience: Audience): DocPage[] {
  return DOC_SECTIONS.filter((section) => section.audience === audience).flatMap((section) =>
    section.pages.flatMap((page) => [page, ...childrenOf(page.slug)]),
  );
}

export function docBySlug(slug: string): DocPage | null {
  return DOC_PAGES.find((p) => p.slug === slug) ?? null;
}
