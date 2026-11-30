# Server, settings and profiles

These routes describe the server itself: whether it is up, what it allows,
how it is set up, which library it has open, and what agents have been doing
over MCP.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Version, backend device, loaded model, queue length |
| GET | `/api/capabilities` | What this server lets its user do |
| GET / PATCH | `/api/settings` | Read or change settings |
| GET | `/api/fs/dirs` | List folders on the server's disk |
| GET | `/api/update` | What the daily update check last learned |
| POST | `/api/update/check` | Check now. Does nothing when the check is off |
| GET | `/api/logs` | Tail of the server log |
| GET / POST | `/api/profiles` | List or create profiles |
| PATCH / DELETE | `/api/profiles/{id}` | Rename or remove a profile |
| POST | `/api/profiles/{id}/activate` | Switch library |
| GET | `/api/mcp/status` | MCP connection details, clients, totals, telemetry, skills |
| GET / POST | `/api/mcp/calls` | Recent tool calls, or record one |
| PATCH | `/api/mcp/calls/{id}` | Finish a recorded call |
| GET | `/api/mcp/calls/events` | SSE feed of calls as they start and settle |
| POST | `/api/mcp/skills/install` | Copy the bundled skills |

## Health

```bash
curl http://127.0.0.1:17494/api/health
```

```json
{
  "status": "ok",
  "version": "0.1.0",
  "device": "cuda",
  "gpu_name": "NVIDIA GeForce RTX 3080",
  "vram_total_mb": 10240,
  "vram_free_mb": 9800,
  "loaded_model": "audiocpp-stable-audio-3-sfx",
  "queue_length": 0
}
```

`device` comes from the same backend detection audio.cpp uses. `loaded_model`
is null when nothing is in memory. On NVIDIA hardware `gpu_name` and the
`vram_*` fields come from `nvidia-smi`, for the first GPU in
`CUDA_VISIBLE_DEVICES` or GPU 0 when that is unset. Without `nvidia-smi`
(Metal, AMD, Intel, CPU) they are `null`. This route needs no access token.

## Capabilities

```json
{
  "sandboxed": false,
  "settings_locked": [],
  "filesystem": true,
  "reveal": true,
  "downloads": true,
  "local_models": true,
  "custom_endpoints": true,
  "updates": true,
  "gpu_status": true,
  "agent_connect": true,
  "skills_install": true,
  "logs": true,
  "setup_wizard": true,
  "setup": "full",
  "setup_locked": false
}
```

Each flag says whether the server allows something, and the app shows only what
is allowed.

- On a desktop with the full setup, everything is `true`.
- A profile on the simple setup (`"setup": "simple"`, which uses only models
  that run elsewhere) has `downloads` and `gpu_status` off.
- With `MIRLI_SANDBOXED=1`, every flag is `false`.
- `settings_locked` lists the settings that need a flag that is off (a path on
  the host, a local engine, or a URL the server would fetch).
  `PATCH /api/settings` then ignores them.

A request a flag turns off gets `403` with
`{"detail": "This server doesn't allow that."}`. Without `gpu_status`,
`/api/health` reports the GPU fields as `null`. See
[Running Mirli for someone else](./INSTALL.md#running-mirli-for-someone-else).

## Settings

`GET /api/settings` and `PATCH /api/settings` use the same object. Abridged:

```json
{
  "data_dir": "C:\\Users\\x\\.mirli",
  "hf_token_set": true,
  "output_format": "wav",
  "normalize_lufs": -16.0,
  "trim_silence": true,
  "auto_unload_minutes": 10,
  "sounds_dir": "C:\\Users\\x\\.mirli\\sounds",
  "llm_mode": "off",
  "llm_model": "qwen3-1.7b",
  "llm_external_base_url": "",
  "llm_external_model": "",
  "llm_external_api_key_set": false
}
```

The object also carries `device`, `enabled_audiocpp_models`,
`audiocpp_models_dir`, the `image_*` artwork settings, `update_check`,
`otel_endpoint` and `setup`.

| Field | Values |
|---|---|
| `output_format` | `wav` or `mp3` |
| `normalize_lufs` | A loudness target, or `null` for no normalisation |
| `auto_unload_minutes` | 0 to 600 |
| `device` | `auto`, `cuda`, `mps` or `cpu` |
| `llm_mode`, `image_mode` | `off`, `managed` or `external` |
| `setup` | `full` or `simple` |

How a `PATCH` is read:

- A `null` is ignored, the same as leaving the field out, with one exception:
  `"normalize_lufs": null` switches loudness normalisation off. Send a number
  to switch it back on.
- `hf_token` and `llm_external_api_key` are write-only and never echoed; the
  answer says `hf_token_set` and `llm_external_api_key_set` instead. Send `""`
  to clear one.
- `enabled_audiocpp_models` replaces the whole list: send every id that should
  stay enabled.
- A setting in `settings_locked` is ignored, and the rest are saved.

```bash
curl -X PATCH http://127.0.0.1:17494/api/settings \
  -H 'Content-Type: application/json' \
  -d '{"normalize_lufs": null}'
```

### Where sounds are written

`sounds_dir` is where generated audio goes. It is set independently of
`audiocpp_models_dir`, so weights and sounds can live on different disks. It is
always returned resolved, never null; send `""` to go back to
`<data_dir>/sounds`. Changing it moves the existing library to the new folder
(the database stores bare filenames), so the request is refused with `400`
while anything is queued or generating.

### Browsing folders

`GET /api/fs/dirs?path=` lists the folders inside `path` on the server's own
disk. The **Browse** buttons in Settings use it, because the chosen path is
one the server writes to, which a browser file input cannot provide.

```json
{
  "path": "C:\\Users\\x",
  "parent": "C:\\Users",
  "separator": "\\",
  "home": "C:\\Users\\x",
  "writable": true,
  "roots": ["C:\\", "D:\\"],
  "entries": ["Documents", "Music"]
}
```

`entries` is subdirectories only, and `roots` is the drive letters on Windows or
`/` elsewhere. Omit `path` to start at the server user's home directory. A path
that no longer exists resolves to its nearest existing ancestor. The route is
read-only, returns directory names only, and is reachable on the same address
as everything else.

## Updates and logs

`GET /api/update` reports what the daily update check last learned: `enabled`,
`disabled_by`, `current`, `latest`, `available`, `url`, `checked_at`,
`endpoint` and `error`. `POST /api/update/check` asks now, like the button in
Settings.

`GET /api/logs?lines=200` → `{ "lines": ["...", ...] }`, oldest first. `lines`
is 1 to 5,000, default 200. It is the tail of the persistent log file,
`<data_dir>/soundbox-<port>.log` (see
[Troubleshooting](./INSTALL.md#troubleshooting)). For a full trail, `grep` the
file itself.

## Profiles

Profiles are separate libraries in one install. A profile is a data directory
with its own `soundbox.db`, `sounds/`, `artwork/` and `settings.json`, so
switching profiles changes everything the library routes return. Model weights
(`models/`) and the runtime binaries (`bin/`) live at the install root and are
shared by every profile.

The `default` profile is the data directory itself (`~/.mirli`), so an install
that predates profiles is the default profile. Named profiles live in
`~/.mirli/profiles/{id}`.

`GET /api/profiles`:

```json
{
  "active": "default",
  "profiles": [
    {
      "id": "default",
      "name": "Default",
      "created_at": "",
      "data_dir": "C:\\Users\\x\\.mirli",
      "active": true
    },
    {
      "id": "demo",
      "name": "Demo",
      "created_at": "2026-02-01T10:00:00Z",
      "data_dir": "C:\\Users\\x\\.mirli\\profiles\\demo",
      "active": false
    }
  ]
}
```

| Call | What happens |
|---|---|
| `POST /api/profiles` with `{ "name": "Demo" }` | `201 Profile`. Creates it without switching. The `id` is a slug of the name, fixed at creation |
| `PATCH /api/profiles/{id}` with `{ "name": "..." }` | `Profile`. The id and its directory do not change |
| `POST /api/profiles/{id}/activate` | The `GET` payload, with the new active id. Switches the running server in place: no restart, and the loaded model stays in VRAM |
| `DELETE /api/profiles/{id}` | `204`. Removes it from the list and leaves its folder on disk |

> [!WARNING]
> `DELETE /api/profiles/{id}?delete_data=1` also deletes the directory and every
> sound in it. The default profile and the active profile cannot be deleted.

Activating returns `400` while a job is queued or running, because a generation
writes its file and database row at the end and would land in the wrong
library. On the command line, `--profile NAME` opens a profile at startup;
without it the last active profile is reopened.

## MCP activity

The [MCP endpoint](./MCP.md) is `/mcp` on the same port. These routes feed the
app's **Agents** page:

- `GET /api/mcp/calls` takes `?limit, client, tool, status, since`.
- `POST /api/mcp/calls` records a call; the stdio bridge reports through it.
- `POST /api/mcp/skills/install` takes `{ target?, path?, skills? }`.
