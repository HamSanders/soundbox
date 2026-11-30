# Models

These routes list the models a server offers, download and delete their
weights, load them into memory, and manage the audio.cpp runtime that runs
them. The image models behind cover art have their own short list at the end.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/models` | Every enabled model with status and licence |
| GET | `/api/models/{id}` | One model |
| POST | `/api/models/{id}/download` | Download weights → job. Continues an interrupted download |
| DELETE | `/api/models/{id}/download-failure` | Dismiss the remembered failure of the last download → `204` |
| POST | `/api/models/{id}/selftest` | Render one second to check the model runs |
| POST | `/api/models/{id}/load` | Load into memory, unloading any other |
| POST | `/api/models/{id}/unload` | Unload |
| DELETE | `/api/models/{id}/weights` | Delete downloaded weights → `204` |
| GET | `/api/models/audiocpp/catalog` | Every catalogue entry, enabled or not |
| GET | `/api/models/audiocpp/runtime` | Which `audiocpp_cli` resolved, how, and where weights live |
| POST | `/api/models/audiocpp/engine/install` | Install `audiocpp_cli` → job |

## List models

```bash
curl http://127.0.0.1:17494/api/models
```

`GET /api/models` answers `Model[]`. One entry, abridged:

```json
{
  "id": "audiocpp-stable-audio-3-sfx",
  "name": "Stable Audio 3.0 SFX (audio.cpp)",
  "vendor": "Stability AI",
  "description": "…",
  "license": {
    "name": "Stability AI Community License",
    "commercial": "conditional",
    "url": "https://stability.ai/license",
    "note": "…"
  },
  "hf_repo": "audio-cpp/audio.cpp-gguf",
  "max_duration_s": 120,
  "sample_rate": 44100,
  "channels": 2,
  "supports": {
    "negative_prompt": false,
    "seed": true,
    "steps": true,
    "cfg": true
  },
  "defaults": {
    "duration_s": 10,
    "steps": 8,
    "cfg": 1
  },
  "vram_estimate_mb": 2500,
  "provider": "local",
  "status": "installed",
  "installed_deps": true,
  "error": null,
  "avg_duration_s": 187.4
}
```

| Field | Meaning |
|---|---|
| `status` | Whether the model can be used now; see the next table |
| `installed_deps` | Whether the runtime half is installed, on its own |
| `provider` | `local` (weights on this machine, driven by audio.cpp, described by `hf_repo` and `vram_estimate_mb`) or `endpoint` (a [custom endpoint](./ENDPOINTS.md), reached over HTTP) |
| `task` | `gen`, `tts`, `vc`, `sep` or `asr`: which kind of job the model runs |
| `supports` | Booleans for what the model takes. Beyond the four shown: `lyrics`, `extend`, `cover`, `repaint`, `streaming` and `voice_reference` |
| `params` | The knobs this model's family accepts, which are the keys `request_options` takes. Empty means the words and the voice are the only controls |
| `avg_duration_s` | Rolling average wall time, in seconds, of this model's recent successful generate jobs. `null` until one has completed. The app shows it as an estimate before **Generate** is clicked, and it feeds `eta_s` on queued jobs of the same model |
| `download_failure` | Why the last download failed, kept until a download succeeds, the weights are deleted, or it is dismissed |

A model also carries `category`, `family`, `voice_ids` and more; the
`ModelInfo` interface in `server/src/schemas.ts` lists every field.

| `status` | Meaning |
|---|---|
| `not_installed` | No weights on disk |
| `needs_runtime` | The weights are downloaded but the audio.cpp runtime is not installed. Run `soundbox model install audiocpp` or `POST /api/models/audiocpp/engine/install`; there is nothing to download again |
| `incomplete` | Part of the weights is on disk but not enough to run. Downloading again fetches the rest |
| `downloading` | A download is running |
| `installed` | Ready to load |
| `loaded` | In memory |
| `error` | See `error` |

`GET /api/models/{id}` returns one `Model` in the same shape.

## Download, load and delete

`POST /api/models/{id}/download` → `202 { "job_id": "..." }`. It pulls the
model's GGUF package from Hugging Face. Follow progress at
[`/api/jobs/{job_id}/events`](./API-GENERATE.md#following-a-job).

`POST /api/models/{id}/load` → `200 Model`. It loads the model into VRAM,
unloading any other model first: one model is resident at a time.
`POST /api/models/{id}/unload` → `200 Model`.

`POST /api/models/{id}/selftest` renders one second and answers:

```json
{
  "model": "audiocpp-stable-audio-3-sfx",
  "ok": true,
  "device": "cuda",
  "elapsed_s": 4.2,
  "rendered_s": 1.0,
  "error": null
}
```

`DELETE /api/models/{id}/weights` → `204`. A model whose weights are your own
local files (a `custom.json` entry with `weights_path`; see
[Bring your own model](./AUDIOCPP.md#bring-your-own-model)) has none to delete
and returns `400`.

## The audio.cpp catalogue

`GET /api/models/audiocpp/catalog` → `AudioCppCatalogEntry[]`: every model the
audio.cpp adapter knows, enabled or not.

```json
{
  "id": "audiocpp-ace-step",
  "name": "ACE-Step 1.5 Turbo (audio.cpp)",
  "vendor": "ACE Studio / StepFun",
  "description": "…",
  "license": {
    "name": "MIT License",
    "commercial": "yes",
    "url": "…",
    "note": "…"
  },
  "verified": true,
  "always_on": false,
  "enabled": true,
  "on_disk": false,
  "category": "music",
  "source": "builtin"
}
```

`always_on` models are in `GET /api/models` regardless. The rest appear once
their id is in `enabled_audiocpp_models`
([`PATCH /api/settings`](./API-SERVER.md#settings)), which takes effect without a
restart, or once their weights are already on disk (`on_disk: true`).

`source` is `builtin` or `custom`. A `custom` entry comes from your own
`<data dir>/models/custom.json`; these are always on and never `verified`. Use
that file to add a model Mirli doesn't ship, including one whose weights are
already on your disk; see [Bring your own model](./AUDIOCPP.md#bring-your-own-model).

`POST /api/models/audiocpp/engine/install` installs the runtime. The body is
optional: `{ "version"?, "backend"? }`.

## Image models

Mirli can draw cover art for music and avatars for voices. Both are off by
default, and [Artwork](./ARTWORK.md) documents the modes and settings.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/image/status` | What is configured and installed |
| POST | `/api/image/engine/install` | Install `sd-server` → job |
| POST | `/api/image/models/{id}/download` | Download an image model → job |
| DELETE | `/api/image/models/{id}` | Delete its weights |
| POST / DELETE | `/api/sounds/{id}/artwork` | Draw or remove a sound's cover art |
| POST / DELETE | `/api/voices/{id}/artwork` | Draw or remove a voice's avatar |

A `Sound` and a `Voice` each carry an `artwork` field: a served
`/artwork/<file>.png` URL, or null.

The prompt assistant's language models are on
[Prompt assistant](./API-ASSISTANT.md#engine-and-models).
