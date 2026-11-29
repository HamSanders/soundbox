# How Mirli is put together

Mirli is a local audio workstation: a web app, an HTTP API and an MCP server,
all served by one process on one port, generating audio with open-weight models
that run on your own machine. Your prompts and audio stay on that machine
unless you export them or add a [custom endpoint](./ENDPOINTS.md). The one
request Mirli makes on its own is a daily update check that carries the version
and the platform; [PRIVACY.md](./PRIVACY.md) covers it and how to turn it off.

This page describes the pieces, where the boundaries sit and why, so you can
find the right file to change.

## One process, one port

The server is a [Fastify](https://fastify.dev) app that serves these paths:

| Path         | What it is                                                         |
| ------------ | ------------------------------------------------------------------ |
| `/`          | The built web app: the whole UI, as static files                   |
| `/api/*`     | The HTTP API                                                       |
| `/v1/*`      | OpenAI-compatible speech and transcription routes                  |
| `/mcp`       | The MCP endpoint an agent connects to                              |
| `/files/*`   | The audio itself, straight off disk                                |
| `/artwork/*` | Generated cover art and avatars                                    |

With everything on one origin, the app needs no CORS configuration, the
desktop shell launches one process, and an agent's MCP session and your browser
session read the same database.

The default port is **17494**.

## The repository

Three npm workspaces plus a Rust shell:

```
soundbox/
├── app/        the web app: React 19, Vite, Tailwind v4, shadcn/ui
├── server/     the server: Fastify, better-sqlite3, the model adapters
├── site/       the public static site, built from app/ components
├── src-tauri/  the desktop shell
├── docs/       these pages
└── scripts/    dev, build, and the content generators
```

`site/` is a second build target over the app's source. It imports components
from `app/src` through the `@/*` alias and prerenders them to static HTML, so a
page like `/sfx` uses the app's player and design system but ships only on the
public site, with no backend. See [the site build](#the-public-site) below.

## Where your data lives

By default everything is under one directory: `~/.mirli` (or `~/.soundbox` on
an install from before the rename, while no `~/.mirli` exists), or wherever
`MIRLI_DATA_DIR` points.

```
~/.mirli/
├── soundbox.db           SQLite: every row of metadata
├── sounds/               one .wav per sound, plus voice reference clips
├── artwork/              generated cover art and avatars
├── cache/                MP3 copies of sounds, made on request
├── settings.json         your settings
├── soundbox-17494.log    the server log, one per port
├── models/               downloaded weights, shared by every profile
├── bin/                  the audio.cpp, LLM and image runtimes
└── profiles/             other libraries, each with its own database and sounds
```

A sound is a file plus a row. The row carries the prompt, the model, the seed
and the peaks; the file is a plain WAV any audio tool can open. To back up,
copy the directory, plus the sounds folder if you moved it to another disk in
Settings. The only state kept anywhere else is a handful of interface
preferences in the browser.

### The database

| Table            | What it holds                                                       |
| ---------------- | ------------------------------------------------------------------- |
| `sounds`         | Every generated or imported clip, with its full provenance          |
| `sound_tags`     | The tag index                                                       |
| `sessions`       | A sitting: the sounds made in one run of the composer               |
| `projects`       | A folder you put sounds in on purpose                               |
| `stories`        | A script/arrangement you keep coming back to                        |
| `story_segments` | The clips on a story's timeline                                     |
| `story_tracks`   | Per-lane mute, solo, gain and name                                  |
| `voices`         | Builtin voices and clones                                           |
| `voice_samples`  | The clips a cloned voice is made from                               |
| `mcp_calls`      | What agents have done, so the Agents page can show it               |
| `conversations`, `conversation_entries` | The studio's chat and history                |

Migrations are additive and run at startup: new columns are added to existing
databases, never removed. A database made by an older build keeps working.

## How a generation flows

Most slow operations are **jobs**, and all jobs have the same shape:

```
POST /api/generate   →  { job_id }
GET  /api/jobs/:id/events   (Server-Sent Events)
     ↓
   queued → loading → generating → encoding → done
```

A client that submits a job does not block. It gets a job id, subscribes to the
event stream, and watches the phase and progress; the finished job carries the
ids of the sounds it produced. The same machinery covers these operations:

| Job kind     | Started by                                             |
| ------------ | ------------------------------------------------------ |
| `generate`   | Making a sound or a track from a prompt                |
| `speak`      | Reading a script of one or more lines                  |
| `segment`    | Reading or re-reading one line of a story              |
| `separate`   | Splitting a track into stems                           |
| `convert`    | Voice conversion                                       |
| `transcribe` | Turning a clip into text                               |
| `export`     | Mixing a story's timeline down to one file             |
| `download`   | Fetching a model's weights, a runtime or a sample pack |
| `selftest`   | A model's one-second test render                       |

A few slow calls are not jobs and hold the request open instead: streamed
speech, `POST /api/render`, the `/v1/*` routes and artwork.

A job lives in the server's memory with its event stream, independent of any
open request, so closing the tab does not cancel the work. The last 200 jobs
are kept and none survive a restart. Jobs started by agents and by you both
appear on the Activity page.

## Models

A model is described by a `ModelSpec` and carries a `task`:

| Task  | Meaning                            | Example                     |
| ----- | ---------------------------------- | --------------------------- |
| `gen` | Text to audio (SFX or music)       | Stable Audio, ACE-Step      |
| `tts` | Text to speech                     | Chatterbox                  |
| `vc`  | Voice conversion                   | RVC, Seed-VC                |
| `sep` | Source separation into stems       | HTDemucs                    |
| `asr` | Speech to text                     | Qwen3-ASR                   |

Most run through **audio.cpp**: one native binary with CUDA, HIP, Metal, Vulkan
and CPU backends, and no Python in the inference path. Adding a model is
therefore usually a catalogue entry with no new dependencies;
[audio.cpp](./AUDIOCPP.md) has the details.

Every model's licence is shown before you download it. Open weights do not
always permit commercial use of the output.

## The web app

The app is React 19 with a `HashRouter`. TanStack Query holds server state and
Zustand holds client state. The main piece of client state is what is playing,
so that only one player sounds at a time.

Three surfaces you will meet in the code:

- **Generate** (`/chat`, `/console`) is the composer: you give it a prompt, a
  model and some parameters, and it returns one or more takes. The console is
  the same session behind a hardware-style front panel.
- **The studio** (`/studio/script/:storyId`, `/studio/music/:storyId`) is the
  timeline, with lanes, clips, a mixer, a device rack and an export. See
  [the studio](./STUDIO.md).
- **The library** (`/library/*`, `/sounds/:id`) holds everything you have made.
  It is searchable and taggable, and editing a sound never changes the original.

### The public site

`site/` is a second Vite entry that prerenders app components to static HTML
with [vite-react-ssg](https://github.com/Daydreamer-riri/vite-react-ssg). It has
no backend: the pages it renders (`/sfx`, `/music`, `/models`, `/docs`) read
from content files and manifests instead of the API, so they can be served
from any static host.

It reuses the app's components, so both share one design system, one waveform
player and one set of tokens. Components that call a live backend cannot be
used there. The one file the site swaps for its own is `seo-head`, which has to
write its tags while the page is prerendered.

## The desktop app

`src-tauri/` is a thin Rust shell: it starts the same server, waits for
`/api/health`, and points a webview at it. There is no second copy of the UI and
no separate API. [Desktop app](./DESKTOP.md) has the details.

## Agents

The MCP server exposes the same operations the UI drives: generating, listing,
speaking, and the studio (create a story, add lines, mix a track, export).
When an agent works on a story, any browser watching it is notified. The
studio says what the agent is doing ("An agent is writing lines") and pauses
editing until it finishes, so the two do not conflict. See
[MCP tools](./MCP.md).

## Conventions worth knowing before you change something

- **Non-destructive edits.** Every tool that changes audio writes a *new* sound
  with `parent_id` set. Nothing overwrites a file you made.
- **The timeline and the export must agree.** Playback while arranging and
  the mixdown are two implementations of one rule. Where they could drift, the
  code comments say so and point at the other implementation.
- **Estimates are labelled.** If a value is estimated, the UI says so on
  screen.
- **Comments explain decisions.** A comment says why the code works this way
  and what the alternative would have cost.
