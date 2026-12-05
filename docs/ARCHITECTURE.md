# About Mirli's architecture

Mirli is a local audio workstation: a web app, an HTTP API and an MCP server,
generating audio with open-weight models on your own machine. This page
explains why it is one process on one port, why slow work runs as jobs, and
the rules to keep when you change it. The paths, tables and job kinds are
listed in the [internals reference](./ARCHITECTURE-REFERENCE.md).

The pieces fit together like this:

```text
browser or desktop webview     agent (MCP client)     scripts (HTTP)
            |                          |                     |
            +--------------------------+---------------------+
                                       |
                                       v
     +-------------------------------------------------------+
     | Mirli server (Fastify, 127.0.0.1:17494)               |
     |   /   /api/*   /v1/*   /mcp   /files/*   /artwork/*   |
     |                                                       |
     |   job queue, one worker  -->  audio.cpp               |
     |   SQLite and files       -->  ~/.mirli                |
     +-------------------------------------------------------+
```

## One process, one port

The server serves the built web app, the HTTP API, the OpenAI-compatible
routes, the MCP endpoint and the audio files from one origin. That choice
removes a class of problems:

- The app needs no CORS configuration.
- The desktop shell launches one process and points a window at it. See
  [About the desktop shell](./DESKTOP-SHELL.md).
- An agent's MCP session and your browser read the same database, so what
  one does, the other sees.

Your prompts and audio stay on the machine unless you export them or add a
[custom endpoint](./ENDPOINTS.md). On its own, Mirli makes a daily update
check that carries the version and the platform, and asks GitHub for the
newest audio.cpp release when it manages the runtime;
[PRIVACY.md](./PRIVACY.md) covers both and how to turn them off.

## A sound is a file plus a row

Each sound is a plain WAV that any audio tool can open, plus a database row
with the prompt, the model, the seed and the peaks. Everything lives in one
data folder, so a backup is a copy of that folder, plus the sounds folder if
it was moved to another disk. The only state kept anywhere else is a handful
of interface preferences in the browser.

Migrations only add. A database made by an older build keeps working, so an
upgrade never strands a library.

## Slow work runs as jobs

Generating, reading a script, splitting stems, exporting a mix and
downloading weights all take seconds to minutes. Each runs as a job: the
request returns a job id at once, and the client follows an event stream for
the phase and progress. A client never blocks, and closing the tab does not
cancel the work, because the job lives in the server's memory, not in the
request.

Jobs run one at a time, through a single worker. The GPU can only do one
generation at a time anyway, and a queue that allowed two would turn one slow
render into two slower ones and risk running out of memory.
Jobs started by agents and by you share the queue and both appear on the
**Activity** page.

## One engine for every local model

Most models run through [audio.cpp](./AUDIOCPP.md), one native binary with
CUDA, HIP, Metal, Vulkan and CPU backends and no Python. Adding a model is
usually a catalogue entry rather than a new dependency. Every model's licence
is shown before download, because open weights do not always permit
commercial use of the output.

## Agents and the UI drive the same operations

The MCP server exposes what the UI does: generating, listing, speaking, and
the studio. When an agent works on a story, any browser watching it is told.
The studio says what the agent is doing ("An agent is writing lines") and
pauses editing until it finishes, so the two don't conflict. See
[MCP tools](./MCP.md).

## The public site reuses the app

`site/` prerenders the app's own components to static HTML, so the public
pages and the app share one design system, one waveform player and one set
of tokens. The cost is that the site has no backend: a component that calls
the live API cannot appear there.

## Rules to keep when you change something

- **Edits are non-destructive.** Every tool that changes audio writes a new
  sound with `parent_id` set. Nothing overwrites a file you made.
- **The timeline and the export must agree.** Playback while arranging and
  the mixdown are two implementations of one rule. Where they could drift, the
  code comments say so and point at the other implementation.
- **Estimates are labelled.** If a value is estimated, the UI says so.
- **Comments explain decisions.** A comment says why the code works this way
  and what the alternative would have cost.
