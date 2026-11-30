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
import * as studio from "../../../docs/STUDIO.md?doc";
import * as library from "../../../docs/LIBRARY.md?doc";
import * as artwork from "../../../docs/ARTWORK.md?doc";
import * as endpoints from "../../../docs/ENDPOINTS.md?doc";
import * as audiocpp from "../../../docs/AUDIOCPP.md?doc";
import * as desktop from "../../../docs/DESKTOP.md?doc";
import * as api from "../../../docs/API.md?doc";
import * as apiQuickstart from "../../../docs/API-QUICKSTART.md?doc";
import * as apiErrors from "../../../docs/API-ERRORS.md?doc";
import * as apiGenerate from "../../../docs/API-GENERATE.md?doc";
import * as apiJobs from "../../../docs/API-JOBS.md?doc";
import * as apiSpeech from "../../../docs/API-SPEECH.md?doc";
import * as apiVoices from "../../../docs/API-VOICES.md?doc";
import * as apiSounds from "../../../docs/API-SOUNDS.md?doc";
import * as apiSessions from "../../../docs/API-SESSIONS.md?doc";
import * as apiStories from "../../../docs/API-STORIES.md?doc";
import * as apiSegments from "../../../docs/API-SEGMENTS.md?doc";
import * as apiTracks from "../../../docs/API-TRACKS.md?doc";
import * as apiModels from "../../../docs/API-MODELS.md?doc";
import * as apiAudiocpp from "../../../docs/API-AUDIOCPP.md?doc";
import * as apiArtwork from "../../../docs/API-ARTWORK.md?doc";
import * as apiInstruments from "../../../docs/API-INSTRUMENTS.md?doc";
import * as apiServer from "../../../docs/API-SERVER.md?doc";
import * as apiSettings from "../../../docs/API-SETTINGS.md?doc";
import * as apiAgents from "../../../docs/API-AGENTS.md?doc";
import * as apiAssistant from "../../../docs/API-ASSISTANT.md?doc";
import * as apiConversations from "../../../docs/API-CONVERSATIONS.md?doc";
import * as apiOpenai from "../../../docs/API-OPENAI.md?doc";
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
    label: "Generating sound",
    section: "Using Mirli",
    blurb:
      "Prompt, model, seed and takes: how a generation runs, and what each parameter changes.",
    ...generating,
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
    label: "Library & projects",
    section: "Using Mirli",
    blurb:
      "Where everything you make goes, how to find it again, and how editing works without destroying the original.",
    ...library,
  },
  {
    // GENERATING.md and API.md both link here; without a page those links
    // were dead on the site.
    slug: "artwork",
    label: "Artwork",
    section: "Using Mirli",
    blurb: "Cover art for generated music, avatars for saved voices, and the image models behind them.",
    ...artwork,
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
    label: "Overview",
    section: "HTTP API",
    kind: "reference",
    blurb: "Base URL, request rules, access tokens and conventions, with an index of every endpoint group.",
    ...api,
  },
  {
    slug: "api-quickstart",
    label: "Quickstart",
    section: "HTTP API",
    parent: "api",
    kind: "how-to",
    blurb: "Send one request and save the sound it returns, with curl, Python or JavaScript.",
    ...apiQuickstart,
  },
  {
    slug: "api-errors",
    label: "Errors",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Status codes, error bodies, the failure object, and the errors every endpoint can return.",
    ...apiErrors,
  },
  {
    slug: "api-generate",
    label: "Generation",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Render and wait, generate, split into stems and repaint.",
    ...apiGenerate,
  },
  {
    slug: "api-jobs",
    label: "Jobs",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The job object, and listing, following and cancelling jobs.",
    ...apiJobs,
  },
  {
    slug: "api-speech",
    label: "Speech",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Speech from a script, streaming speech, voice conversion and transcription.",
    ...apiSpeech,
  },
  {
    slug: "api-voices",
    label: "Voices",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Saved voices, their reference clips and transcripts, export and import.",
    ...apiVoices,
  },
  {
    slug: "api-sounds",
    label: "Sounds",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The sound object, library search, uploads, edits and audio files.",
    ...apiSounds,
  },
  {
    slug: "api-sessions",
    label: "Sessions and projects",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The two ways sounds are grouped: sessions and projects.",
    ...apiSessions,
  },
  {
    slug: "api-stories",
    label: "Stories",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Scripts and studio timelines: create, read, update, export and live events.",
    ...apiStories,
  },
  {
    slug: "api-segments",
    label: "Story segments",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Lines, pauses, placed clips and MIDI takes on a story's timeline.",
    ...apiSegments,
  },
  {
    slug: "api-tracks",
    label: "Story tracks",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "A story's lanes: name, mute, solo, gain and the device chain.",
    ...apiTracks,
  },
  {
    slug: "api-models",
    label: "Models",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The model object, downloads, self-tests, loading and deleting weights.",
    ...apiModels,
  },
  {
    slug: "api-audiocpp",
    label: "audio.cpp runtime",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The audio.cpp model catalogue, the resolved runtime and installing the engine.",
    ...apiAudiocpp,
  },
  {
    slug: "api-artwork",
    label: "Artwork",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Cover art, voice avatars, the image engine and image models.",
    ...apiArtwork,
  },
  {
    slug: "api-instruments",
    label: "Instruments",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The sampled instruments the studio's MIDI render plays.",
    ...apiInstruments,
  },
  {
    slug: "api-server",
    label: "Server",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Health, capabilities, signing in with an access token, updates and logs.",
    ...apiServer,
  },
  {
    slug: "api-settings",
    label: "Settings and profiles",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "The settings object, folder browsing, and profiles as separate libraries.",
    ...apiSettings,
  },
  {
    slug: "api-agents",
    label: "MCP activity",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Connection status, recorded tool calls and installing the bundled skills.",
    ...apiAgents,
  },
  {
    slug: "api-assistant",
    label: "Prompt assistant",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Prompt rewriting, lyrics, the assistant chat, studio commands and the language model.",
    ...apiAssistant,
  },
  {
    slug: "api-conversations",
    label: "Chat history",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Saved assistant conversations and their entries.",
    ...apiConversations,
  },
  {
    slug: "api-openai",
    label: "OpenAI-compatible",
    section: "HTTP API",
    parent: "api",
    kind: "reference",
    blurb: "Speech and transcription in OpenAI's request shapes, with a supported-fields table.",
    ...apiOpenai,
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
