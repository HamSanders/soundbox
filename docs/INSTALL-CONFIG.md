# Configuration

Mirli keeps everything in one data folder and reads a handful of environment
variables. Most settings live in the app's Settings page; this page covers
what sits outside it.

## The data folder

```text
~/.mirli/
  soundbox.db            library index
  sounds/                generated WAVs (can move on its own, from Settings)
  artwork/               generated cover art and voice avatars
  cache/                 MP3 transcodes
  models/                model weights, plus custom.json if you add your own models
  bin/audiocpp/          the audio.cpp runtime, one folder per version
  bin/llama/             the prompt-assistant engine, same layout
  bin/sd/                the artwork engine, same layout
  soundbox-<port>.log    the server log (rotated)
  settings.json          settings, including the Hugging Face token
```

To uninstall, delete the folder. An install from before the rename keeps
using `~/.soundbox` as long as there is no `~/.mirli`; nothing is moved.

To put it somewhere else, set `MIRLI_DATA_DIR`, or pass `--data-dir` to the
server. You can move the folder safely: downloaded weights are found in the
new place, and an interrupted download resumes.

```bash title="macOS / Linux"
export MIRLI_DATA_DIR=/mnt/big/mirli
soundbox
```

```powershell title="Windows"
$env:MIRLI_DATA_DIR = "C:\mirli"
npx soundbox
```

> [!NOTE]
> `--data-dir` applies to the server only. The other commands (`soundbox
> model`, `list`, `pull`, `rm`, `run`) read `MIRLI_DATA_DIR`, so set the
> variable if you use them with a custom location.

On Windows, keep the path short. Windows caps paths at 260 characters unless
long paths are turned on, and a download into a deep folder can fail with
*"The system cannot find the path specified"*. The default
`%USERPROFILE%\.mirli` is fine; if you move it, pick something like
`C:\mirli`.

The sounds folder can move on its own: Settings → Storage → **Sounds folder**
points new and existing audio at any path, so the library can live on a large
or backed-up disk while the weights stay put. **Browse** opens a folder picker
over the filesystem of the machine running the server, and a folder that
doesn't exist yet is created on save.

## Loudness and MP3

Loudness normalisation is built in (an EBU R 128 meter in the server) and on
by default at -16 LUFS. Change the target, or switch it off, under Settings →
Sound & files. If metering fails on an unusual input, the server falls back
to peak normalisation and logs it.

MP3 export needs `ffmpeg` on `PATH`. Without it,
`/files/{id}.wav?format=mp3` answers with the WAV and an
`X-Soundbox-Format-Fallback: wav` header, so the app can say the MP3 was not
made.

## Environment variables

The server reads each variable as `MIRLI_*` first, then by its name from
before the rename, `SOUNDBOX_*`, so existing Docker, service and MCP client
configs keep working. If both are set, `MIRLI_*` wins. Releases up to 0.5.0
read only the `SOUNDBOX_*` names, so use those on an older install. The few
variables that only `npm run dev`, Vite or the desktop shell read still use
the `SOUNDBOX_*` name, as the tables show.

Server variables are read by the process running `soundbox`, `npm run dev`
or the desktop shell, which passes its environment through. The server sets
`MIRLI_LOG_FILE` for its own use; you don't need to.

### Paths and engines

| Variable | Read by | What it does |
|---|---|---|
| `MIRLI_DATA_DIR` | server | The data folder. Default `~/.mirli`, or `~/.soundbox` when that exists and `~/.mirli` doesn't. `--data-dir` does the same for one run. |
| `MIRLI_AUDIOCPP_BIN` | server | Absolute path to an `audiocpp_cli` of yours. Nothing is downloaded. |
| `MIRLI_LLAMA_SERVER_BIN` | server | The same, for `llama-server`. |
| `MIRLI_SD_SERVER_BIN` | server | The same, for `sd-server`. |
| `MIRLI_AUDIOCPP_BACKEND` | server | Force the audio.cpp backend instead of detecting it: `cuda`, `hip`, `metal`, `vulkan`, `cpu`. |
| `MIRLI_LLAMA_SERVER_BACKEND` | server | Changes the backend that `soundbox model status llm` and the app report for `llama-server`. It does not change the download; use `soundbox model install llm --backend <name>` for that. |
| `MIRLI_SD_SERVER_BACKEND` | server | Changes the backend the app reports for `sd-server`. It does not change the download. |
| `MIRLI_ALLOW_UNVERIFIED_BINARIES` | server | `1` installs an engine archive that no published SHA-256 covers. Off by default. A checksum mismatch is refused regardless. |
| `HF_TOKEN`, `HUGGING_FACE_HUB_TOKEN` | server | Hugging Face token for gated models, used when none is saved in Settings. |
| `HF_HOME` | server | Hugging Face cache location. Left alone if set; otherwise Mirli points it at `<data dir>/models`. |

### Access and network

See [Remote access](./INSTALL-REMOTE.md) for how these fit together.

| Variable | Read by | What it does |
|---|---|---|
| `MIRLI_API_TOKEN` | server, stdio MCP bridge, CLI | An access token of at least 16 characters. Set on the server, every `/api/*`, `/v1/*`, `/mcp`, `/files` and `/artwork` request needs it as `Authorization: Bearer <token>` or a session cookie from the UI's sign-in screen; `GET /api/health` stays open. Set for the stdio bridge, `soundbox ps` or `soundbox enhance`, it is sent to the server. See [Access token](./INSTALL-REMOTE.md#access-token). |
| `MIRLI_ALLOWED_HOSTS` | server, Vite | Comma-separated `host` (any port) or `host:port` (that port only). Adds `Host` values the server accepts (UI, `/api/*` and `/mcp`) and trusted browser origins (CORS and the MCP `Origin` check); under `npm run dev` also Vite's `server.allowedHosts`, which reads it only as `SOUNDBOX_ALLOWED_HOSTS`. See [Reverse proxy or another machine](./INSTALL-REMOTE.md#reverse-proxy-or-another-machine) and [SECURITY.md](https://github.com/HamSanders/soundbox/blob/main/SECURITY.md). |
| `MIRLI_SANDBOXED` | server | `1` for a server whose users don't own the machine: nothing in the UI touches the host. See [Running Mirli for someone else](./INSTALL-REMOTE.md#running-mirli-for-someone-else). |
| `MIRLI_DISABLE` | server | Comma-separated capabilities to turn off (`filesystem`, `reveal`, `downloads`, `local_models`, `custom_endpoints`, `updates`, `gpu_status`, `agent_connect`, `skills_install`, `logs`, `setup_wizard`). Turning off `custom_endpoints` also locks the prompt assistant's and artwork's external URLs and the OpenTelemetry endpoint. |
| `MIRLI_URL` | stdio MCP bridge | Where the running server is. Default `http://127.0.0.1:17494`. Set `MIRLI_API_TOKEN` too if that server needs one. |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | server | OpenTelemetry collector for MCP call traces and metrics. Wins over the Settings value. |

### Behaviour

| Variable | Read by | What it does |
|---|---|---|
| `MIRLI_LOG_LEVEL` | server | `debug`, `info` (default), `warning`, `error` or `critical`; `warn` works too. Used when `--log-level` isn't given, so it reaches `npm run dev`, Docker and the desktop app, none of which pass the flag. An unknown value logs a warning and runs at `info`. See [Troubleshooting](./INSTALL-TROUBLESHOOTING.md#logs). |
| `MIRLI_IDLE_EXIT_MINUTES` | server | Exit (status 0) after this many minutes with no requests, none still being answered, and no queued or running jobs. For hosts that scale to zero and start the server again on the next request. Health checks don't count as use. Off by default. |
| `MIRLI_UPDATE_CHECK` | server | `0` (or `false`, `off`, `no`) turns off the daily "is there a newer version?" request, whatever Settings says; Settings shows the switch as locked. `npm run dev` sets it to `0`. See [PRIVACY.md](./PRIVACY.md). |
| `MIRLI_UPDATE_URL` | server | Where the update check asks. Default `https://mirli.app/api/update`. |

### Development and the desktop shell

| Variable | Read by | What it does |
|---|---|---|
| `PORT` | server, Vite | The Vite dev server's port (default 5174). The server also trusts it as a dev origin. |
| `SOUNDBOX_PORT` | `npm run dev`, Vite | The port `scripts/dev.mjs` starts the server on, and the port Vite proxies to. Default 17494. The `soundbox` CLI itself takes `--port`. |
| `SOUNDBOX_DEV_HOST` | `npm run dev`, Vite | The address Vite listens on (`0.0.0.0`, a LAN IP). Default localhost. The server stays on `127.0.0.1`. No authentication, so open it only on a network you trust. |
| `MIRLI_DESKTOP_PORT` | desktop shell | The port the desktop app starts, or adopts, its server on. Default 17494. Also read as `SOUNDBOX_DESKTOP_PORT`. |
| `SOUNDBOX_NODE` | desktop shell | The Node to run the built server with, if `node` is not on `PATH`. |
| `SOUNDBOX_PROJECT_ROOT` | desktop shell | The path to the checkout, if the shell can't find it from its own location. |
| `VITE_MOCK` | app build | `1` runs the UI against the in-browser fake backend (`npm run dev:mock` sets it). |
| `VITE_MOCK_FIXTURE` | app build | With `VITE_MOCK=1`, `demo` starts the fake backend from the demo library the screenshots are taken from (`npm run capture:media` sets it). |
| `VITE_REPO_URL` | app build | The repository URL in the app's links. Default `https://github.com/HamSanders/soundbox`. |
| `VITE_SITE_ORIGIN` | app and site builds | The absolute origin for canonical URLs and the site's RSS feed. |
