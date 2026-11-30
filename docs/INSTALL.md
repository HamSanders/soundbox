# Run from source

This page gets Mirli running from a clone of the repository. If you only want
to use the app, download the installer from
[mirli.app/download](https://mirli.app/download/) instead; it carries its own
Node and server.

Mirli is a Node server (TypeScript on Fastify) that also serves the web app
and the MCP server. Every model that runs on your machine runs through
[audio.cpp](./AUDIOCPP.md), a native binary. There is no Python to install.

## What you need

| Need | For |
|---|---|
| Node 22.12 or newer, and `git` | Everything: server, web app, CLI and MCP server. `.nvmrc` says `22`, so `nvm use` works. |
| `ffmpeg` on `PATH` | Optional. MP3 export, and endpoints that answer in MP3. |
| Rust and the Tauri 2 prerequisites | Only for the desktop shell. See [Build the desktop app](./DESKTOP-BUILD.md). |

## Clone, build and run

```bash
git clone https://github.com/HamSanders/soundbox
cd soundbox
npm install
npm run build
npx soundbox model install audiocpp
npx soundbox pull audiocpp-stable-audio-3-sfx
npx soundbox run audiocpp-stable-audio-3-sfx "glass breaking" --out test.wav
npx soundbox
```

In order, these:

1. Install the workspaces and link the `soundbox` command.
2. Build the web app into `server/web` and the server into `server/dist`.
3. Download and verify the audio.cpp runtime for your OS and GPU.
4. Download one model, the sound-effects model, which needs no account.
5. Render a test sound without starting the server.
6. Start the server. Open <http://127.0.0.1:17494> for the app; the MCP
   endpoint is `http://127.0.0.1:17494/mcp`.

The commands are the same on Windows, macOS and Linux.

> [!TIP]
> Until you run `npm run build`, `npx soundbox` stops with a line telling you
> to build first. To skip the build, run the TypeScript source directly:
> `npx tsx server/src/cli.ts`. It takes the same subcommands.

The rest of these pages write `soundbox` for whichever of the two you use.

## Check that it found your GPU

```bash
curl http://127.0.0.1:17494/api/health
```

The `device` field is the backend Mirli asks audio.cpp to use: `cuda`,
`metal` or `cpu`, for example. If it says `cpu` on a machine with a GPU, see
[Engines and GPU backends](./INSTALL-ENGINES.md).

## Work on the code

```bash
npm run dev
```

This starts the server on 17494 and the Vite dev server for the UI on
<http://localhost:5174>, which proxies `/api`, `/mcp`, `/files` and
`/artwork` to the server. Edits to the UI reload in the browser.

| Command | What it runs |
|---|---|
| `npm run dev:ui` | Vite alone. Start the server yourself, or every `/api` call answers 502. |
| `npm run dev:mock` | The UI against an in-browser fake backend. No server, no models. |
| `npm run typecheck`, `npm run lint`, `npm test` | The checks CI runs. |

## Next

| Page | What it covers |
|---|---|
| [Models and downloads](./INSTALL-MODELS.md) | The CLI's model commands, interrupted downloads, gated models and the Hugging Face token. |
| [Engines and GPU backends](./INSTALL-ENGINES.md) | The three native binaries, how they are verified and found, and picking a backend. |
| [Configuration](./INSTALL-CONFIG.md) | The data folder, loudness and MP3, and every environment variable. |
| [Docker](./INSTALL-DOCKER.md) | The server in a container, with or without an NVIDIA GPU. |
| [Remote access](./INSTALL-REMOTE.md) | Access tokens, reverse proxies, and running Mirli for other people. |
| [Troubleshooting](./INSTALL-TROUBLESHOOTING.md) | Logs, and the problems people hit most. |

## Troubleshooting

The server log is `<data dir>/soundbox-<port>.log`, and the server prints its
path at startup. For the common problems, see
[Troubleshooting](./INSTALL-TROUBLESHOOTING.md).
