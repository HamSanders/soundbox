/**
 * Which markdown files are pages, and in what order.
 *
 * Listed rather than globbed: the order *is* the reading order, and a
 * directory listing would put "API" first because of the alphabet. A new doc
 * is a line here, which is also where you decide whether it belongs in the
 * "Start here" half or the reference half.
 */

import * as install from "../../../docs/INSTALL.md?doc";
import * as installModels from "../../../docs/INSTALL-MODELS.md?doc";
import * as installEngines from "../../../docs/INSTALL-ENGINES.md?doc";
import * as installConfig from "../../../docs/INSTALL-CONFIG.md?doc";
import * as installDocker from "../../../docs/INSTALL-DOCKER.md?doc";
import * as installRemote from "../../../docs/INSTALL-REMOTE.md?doc";
import * as installTroubleshooting from "../../../docs/INSTALL-TROUBLESHOOTING.md?doc";
import * as architecture from "../../../docs/ARCHITECTURE.md?doc";
import * as generating from "../../../docs/GENERATING.md?doc";
import * as studio from "../../../docs/STUDIO.md?doc";
import * as library from "../../../docs/LIBRARY.md?doc";
import * as artwork from "../../../docs/ARTWORK.md?doc";
import * as endpoints from "../../../docs/ENDPOINTS.md?doc";
import * as endpointsTemplates from "../../../docs/ENDPOINTS-TEMPLATES.md?doc";
import * as audiocpp from "../../../docs/AUDIOCPP.md?doc";
import * as audiocppModels from "../../../docs/AUDIOCPP-MODELS.md?doc";
import * as desktop from "../../../docs/DESKTOP.md?doc";
import * as desktopBuild from "../../../docs/DESKTOP-BUILD.md?doc";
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
    slug: "install",
    label: "Run from source",
    section: "Run it yourself",
    blurb: "Clone, build and run Mirli from source in about ten commands.",
    metaTitle: "Run Mirli from source on Windows, macOS or Linux",
    description:
      "Run Mirli from a clone with Node 22: build it, install the audio.cpp runtime, download a model and start the server, then where to go for GPUs, Docker and configuration.",
    ...install,
  },
  {
    slug: "install-models",
    label: "Models and downloads",
    section: "Run it yourself",
    parent: "install",
    blurb: "The CLI's model commands, interrupted downloads, and gated models with a Hugging Face token.",
    ...installModels,
  },
  {
    slug: "install-engines",
    label: "Engines and GPU backends",
    section: "Run it yourself",
    parent: "install",
    blurb: "The three native binaries Mirli fetches, how they are verified and found, and picking a GPU backend.",
    ...installEngines,
  },
  {
    slug: "install-config",
    label: "Configuration",
    section: "Run it yourself",
    parent: "install",
    blurb: "The data folder, loudness and MP3 export, and every environment variable.",
    ...installConfig,
  },
  {
    slug: "install-docker",
    label: "Docker",
    section: "Run it yourself",
    parent: "install",
    blurb: "The server and web UI in one container, with or without an NVIDIA GPU.",
    ...installDocker,
  },
  {
    slug: "install-remote",
    label: "Remote access",
    section: "Run it yourself",
    parent: "install",
    blurb: "Access tokens, reverse proxies, and running Mirli for people who don't own the machine.",
    ...installRemote,
  },
  {
    slug: "install-troubleshooting",
    label: "Troubleshooting",
    section: "Run it yourself",
    parent: "install",
    blurb: "Where the logs are, and the problems people hit most when running from source.",
    ...installTroubleshooting,
  },
  {
    slug: "desktop",
    label: "Desktop app",
    section: "Run it yourself",
    blurb: "Installing the desktop app, checking a download, and how updates work.",
    ...desktop,
  },
  {
    slug: "desktop-build",
    label: "Build the desktop app",
    section: "Run it yourself",
    parent: "desktop",
    blurb: "How the Tauri shell starts the server, building an installer, and code signing.",
    ...desktopBuild,
  },
  {
    slug: "audiocpp",
    label: "audio.cpp",
    section: "Run it yourself",
    blurb:
      "The inference engine: one binary, no Python and no CUDA install, and how Mirli picks a backend for your machine.",
    ...audiocpp,
  },
  {
    slug: "audiocpp-models",
    label: "Adding models",
    section: "Run it yourself",
    parent: "audiocpp",
    blurb: "The model catalogue, bringing your own weights in custom.json, and writing a catalogue entry.",
    ...audiocppModels,
  },
  {
    slug: "endpoints",
    label: "Custom endpoints",
    section: "Run it yourself",
    blurb: "Send generation to a server you already run, such as LocalAI or an OpenAI-compatible speech server.",
    ...endpoints,
  },
  {
    slug: "endpoints-templates",
    label: "Templates and responses",
    section: "Run it yourself",
    parent: "endpoints",
    blurb: "The body template's placeholders and variables, and how Mirli reads the audio that comes back.",
    ...endpointsTemplates,
  },
  {
    slug: "architecture",
    label: "Architecture",
    section: "Run it yourself",
    blurb:
      "One process, one port: the app, the API, the MCP server, the database and where your files live.",
    ...architecture,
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

/** The sections in the order they should appear, each with its pages. */
export const DOC_SECTIONS: { name: string; pages: DocPage[] }[] = DOC_PAGES.reduce(
  (sections, page) => {
    const existing = sections.find((s) => s.name === page.section);
    if (existing) existing.pages.push(page);
    else sections.push({ name: page.section, pages: [page] });
    return sections;
  },
  [] as { name: string; pages: DocPage[] }[],
);

export function docBySlug(slug: string): DocPage | null {
  return DOC_PAGES.find((p) => p.slug === slug) ?? null;
}
