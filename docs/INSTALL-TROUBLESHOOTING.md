# Troubleshooting

Start with the log. Most problems below name themselves there.

## Logs

Every run writes a rotating log file alongside the console output:

```text
<data dir>/soundbox-<port>.log
```

It rotates at 10 MB and keeps three older files, so `.1`, `.2` and `.3` may
exist too. The server prints the exact path at startup. `--data-dir` or
`MIRLI_DATA_DIR` moves it with the rest of the data folder.

Every job-related line is tagged with its job id, so one `grep` shows
everything that happened in one generation:

```bash
grep <job-id> soundbox-17494.log
```

Without shell access, `GET /api/logs?lines=200` returns the tail of the same
file as JSON.

For more detail, set `MIRLI_LOG_LEVEL=debug`. Every request to the prompt
assistant, artwork and custom endpoints is then logged with its full URL,
HTTP status and timing, and custom endpoints also log the body's field
names. Keys, headers, prompts and lyrics are never logged. The startup banner
shows the level in force.

For the desktop app, set the variable as a user environment variable on
Windows, or with `launchctl setenv` on macOS, then restart the app. The
desktop shell's own startup lines are in a separate file; see
[Logs](./DESKTOP-BUILD.md#logs).

## Install and engine

### The UI loads but the Models page is empty, or everything answers 502

The server is not running. Vite serves the frontend on 5174, but its proxy
target on 17494 is down. `npm run dev` from the repo root starts both. If you
started Vite alone with `npm run dev:ui`, start the server separately.

### `soundbox model status audiocpp` says not installed

Run `soundbox model install audiocpp`, or set `MIRLI_AUDIOCPP_BIN` to a
binary you built or downloaded yourself. See
[Engines and GPU backends](./INSTALL-ENGINES.md).

### Generation is far slower than expected

It is probably running on CPU. `GET /api/health` reports the backend in
force as `device`. See [Choosing a backend](./AUDIOCPP.md#choosing-a-backend).

### CUDA out of memory

Only one model is resident at a time, but a long clip can still exhaust a
small card. Shorten the clip, or unload the model.

## Models and downloads

### A model says Installed but Load fails

Open the model on the Models page and read the error shown there. The server
log has the full audio.cpp output. A download that stopped partway shows as
Incomplete, not Installed.

### A model says Incomplete

A download stopped before every file arrived, and the Models page shows why.
Click **Repair**: it downloads only what is missing and continues a
half-fetched file. See
[When a download is interrupted](./INSTALL-MODELS.md#when-a-download-is-interrupted).

### "Not enough disk space"

The message gives the size still to download, the 2 GB kept free, the free
space and the folder. Free space on that drive, or put the weights on a
larger one:

- move the whole data folder with `MIRLI_DATA_DIR`, or
- set Settings → Models & engines → Audio engine to External and point
  **Models folder** at the new place.

### Downloads fail with 401 or 403

The repo is gated and you have not accepted its terms, or the token is
missing. See [Gated models](./INSTALL-MODELS.md#gated-models).

### "The system cannot find the path specified" on Windows

The data folder path is too deep for Windows' 260-character limit. Move it
somewhere short such as `C:\mirli`; see
[The data folder](./INSTALL-CONFIG.md#the-data-folder).

## Jobs and playback

### A job sits in Queued for a long time

The job queue is a single worker, first in first out. The GPU runs one
generation at a time, so everything behind the current job waits.
`GET /api/jobs/{id}` (and the app's job panel) reports `queue_position` and a
rough `eta_s` for queued jobs. Check what is `running` with `GET /api/jobs`,
or in the log, before assuming something is wrong.

### A sound plays but you hear nothing, and the clock stays at 0.0s

The output device your browser uses has stopped taking audio. The usual cause
is a wireless headset that is off or out of range. Windows still lists the
device as present, so playback starts, the button flips to Pause, no error is
raised, and the position never moves. Mirli detects this and tells you. Go to
**Settings → Sound & files → Playback device**, pick another output, and
click **Play test tone** to confirm.

## Network

### An MCP client can't connect

The endpoint is `http://127.0.0.1:17494/mcp`. If you bound a non-loopback
host with `--host`, also set `MIRLI_ALLOWED_HOSTS=your.host` (or
`your.host:port` to accept only that port), or the MCP endpoint's
DNS-rebinding check answers 403.

### 403 "Forbidden host" through a reverse proxy

The proxy forwards a `Host` the server does not know. List it in
`MIRLI_ALLOWED_HOSTS`; see
[Reverse proxy or another machine](./INSTALL-REMOTE.md#reverse-proxy-or-another-machine).
