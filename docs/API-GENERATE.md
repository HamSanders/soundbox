# Generate and jobs

These routes turn a prompt into audio, rework a sound already in the library,
and report on the jobs that do the work. Each one answers `202` with a job id
straight away; the audio arrives when the job is done.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/generate` | Text to audio, or extend, cover or repaint an existing sound → job |
| POST | `/api/separate` | Split a sound into stems → job |
| POST | `/api/repaint` | Regenerate one window of a sound → job |
| GET | `/api/jobs` | Recent jobs, newest first |
| GET | `/api/jobs/{id}` | One job |
| POST | `/api/jobs/{id}/cancel` | Cancel a queued or running job |
| GET | `/api/jobs/{id}/events` | SSE stream of the job until it ends |

Speech and voice conversion are on [Voices and speech](./API-VOICES.md). To
get the file back from a single call instead of following a job, use
[render and wait](./API.md#render-and-wait).

## Generate a sound

```bash
curl -X POST http://127.0.0.1:17494/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"model": "audiocpp-stable-audio-3-sfx", "prompt": "heavy wooden door slam, dry room", "duration_s": 3}'
```

```json
{
  "job_id": "5f0c2a9e-..."
}
```

A fuller body:

```json
{
  "model": "audiocpp-stable-audio-3-sfx",
  "prompt": "heavy wooden door slam, dry room",
  "negative_prompt": null,
  "duration_s": 3.0,
  "seed": 1234,
  "steps": null,
  "cfg": null,
  "variations": 1,
  "tags": ["door", "impact"],
  "session_id": null
}
```

If the model isn't loaded, the job loads it first (progress phase `loading`).

| Field | Type | Meaning |
|---|---|---|
| `model` | string, required | A model id from [`GET /api/models`](./API-MODELS.md) |
| `prompt` | string, required | 1 to 2,000 characters |
| `negative_prompt` | string | Ignored by models whose `supports.negative_prompt` is false |
| `duration_s` | number | Above 0, up to 300. Default 5. For `extend`, the new total length |
| `seed` | integer | 0 to 2³¹−1. Omit or `null` for a random seed |
| `steps` | integer | 1 to 500. Omit for the model's default; ignored by models without `supports.steps` |
| `cfg` | number | 0 to 30. Omit for the model's default |
| `variations` | integer | 1 to 4 takes. Default 1 |
| `tags` | string[] | Trimmed, lower-cased and de-duplicated; the first 20 are kept |
| `lyrics` | string | Up to 4,000 characters, for models with `supports.lyrics` (ACE-Step). Ignored by the rest |
| `track_name` | string | Up to 200 characters |
| `source_sound_id` | string | A library sound to edit instead of rendering from scratch. Needs `edit` |
| `edit` | string | `extend`, `cover` or `repaint`. Needs `source_sound_id` |
| `edit_options` | object | Settings for the edit; see the next table |
| `separate` | object | `{ keep?, rest?, model? }`: split the result into stems before the job reports done |
| `session_id` | string | The session to add to. See [Sessions](./API-LIBRARY.md#sessions) |
| `project_id` | string | The project to file the result in |

### Editing an existing sound

With `source_sound_id` and `edit`, the model reworks a library sound. The model
must declare `supports.<edit>`, and the result is a new sound whose
`parent_id` points back at the source.

| `edit` | What it does |
|---|---|
| `extend` | Continues the source to `duration_s` total seconds |
| `cover` | Re-renders it in the style of `prompt`, at the source's length |
| `repaint` | Regenerates `edit_options.repaint_start_s` to `repaint_end_s` |

| `edit_options` field | Type | Meaning |
|---|---|---|
| `cover_strength` | 0 to 1 | `cover` only. How closely to follow the source: 1 is faithful, 0 is loose |
| `extend_window_s` | 1 to 300 | `extend` only. How much of the tail to feed back as context when the target runs past the model's maximum length. Default half that maximum |
| `repaint_start_s`, `repaint_end_s` | seconds | `repaint` only, and required. Start must be before end |
| `repaint_mode` | string | `balanced`, `conservative` or `aggressive` |
| `repaint_strength` | 0 to 1 | How far the new material may drift from what was there |

### Stems in the same request

`separate` takes the same `keep` and `rest` as
[`/api/separate`](#split-a-sound-into-stems), plus an optional `model`. The
job's `sounds` are then the stems you asked for. The mix they came from stays
in the library as their parent, listed under `sources` in the job's result.

## Split a sound into stems

```json
{
  "model": "audiocpp-htdemucs-sep",
  "source_sound_id": "uuid",
  "stems": {
    "keep": ["vocals"],
    "rest": "discard"
  }
}
```

→ `202 { "job_id": "..." }`. Splits a library sound into stems, each saved as
its own sound; the job's `result.sounds` lists them.

| Field | Type | Meaning |
|---|---|---|
| `model` | string, required | Any model whose `task` is `sep` |
| `source_sound_id` | string, required | The sound to split |
| `stems` | object | Omit for every stem. `keep` names the stems to keep; `rest: "merge"` sums the others into one "rest" sound, and `"discard"` (the default) drops them |

## Repaint a window

`POST /api/repaint` regenerates `start_s` to `end_s` of an existing sound and
keeps the rest of it sample for sample. It is the editor's Repaint tool,
applied to the highlighted range.

```json
{
  "source_sound_id": "uuid",
  "start_s": 12.0,
  "end_s": 18.5,
  "prompt": "brass stabs instead of the pad",
  "mode": "balanced",
  "variations": 1
}
```

| Field | Type | Meaning |
|---|---|---|
| `source_sound_id` | string, required | The sound to repaint |
| `start_s`, `end_s` | seconds, required | The window. `end_s` must be greater than `start_s` |
| `prompt` | string | What should be there instead. Omit to reroll the source's own description |
| `lyrics` | string | Overrides the source's lyrics. By default they come from the source |
| `model` | string | A repaint-capable model. By default the source's own model if it can repaint, otherwise a ready one that can |
| `strength` | 0 to 1 | How far the new material may drift |
| `mode` | string | `conservative`, `balanced` or `aggressive` |
| `seed` | integer | 0 to 2³¹−1 |
| `variations` | integer | 1 to 4. Default 1 |
| `session_id`, `project_id` | string | As on `/api/generate` |

The length is always the source's. The same render is available as
`POST /api/generate` with `edit: "repaint"`. Both reject the request before
rendering for a window past the end of the clip, a model that can't repaint
(only ACE-Step can today), or a clip longer than that model renders in one pass.

## Jobs

`GET /api/jobs/{id}` returns a `Job`:

```json
{
  "id": "5f0c2a9e-...",
  "kind": "generate",
  "status": "running",
  "phase": "generating",
  "progress": 0.5,
  "message": "step 4/8",
  "error": null,
  "failure": null,
  "request": { "model": "audiocpp-stable-audio-3-sfx", "prompt": "..." },
  "result": null,
  "created_at": "2026-11-29T10:00:00Z",
  "started_at": "2026-11-29T10:00:02Z",
  "finished_at": null,
  "queue_position": null,
  "eta_s": null
}
```

| Field | Values |
|---|---|
| `kind` | `generate`, `download`, `separate`, `speak`, `convert`, `segment`, `export`, `selftest` or `transcribe` |
| `status` | `queued`, `running`, `done`, `error` or `cancelled` |
| `phase` | `queued`, `installing`, `loading`, `downloading`, `generating`, `encoding` or `done` |
| `progress` | 0.0 to 1.0 |
| `failure` | `null`, or `{ topic, title, hint, fixes, ... }`: the explanation the app shows for a failure |
| `request` | The request body, with the resolved `session_id` filled in |
| `result` | `null` until done, then `{ "sounds": ["sound_id", ...] }` |
| `queue_position` | 1-based position among jobs still waiting. `null` once running or finished |
| `eta_s` | Rough seconds until the job starts running, from a rolling average of recent successful jobs on the same model. `null` with no timing history for that model, or when the job isn't queued |

### Following a job

```bash
curl -N -H 'Accept: text/event-stream' http://127.0.0.1:17494/api/jobs/5f0c2a9e-.../events
```

`GET /api/jobs/{id}/events` is an SSE stream: `data: <Job JSON>` on every
change, closing when the job reaches a terminal status. Send
`Accept: text/event-stream`. If you can't do SSE, poll `GET /api/jobs/{id}`.

When the job is done, each id in `result.sounds` is a library sound; fetch its
audio at `/files/{id}.wav` (see [the library](./API-LIBRARY.md#audio-files)).

### Cancelling and listing

- `POST /api/jobs/{id}/cancel` → `200 Job`. Cancels a queued or running job.
- `GET /api/jobs?limit=50` → `Job[]`, newest first. `limit` is 1 to 200,
  default 50. The list is an in-memory ring and is not kept across restarts.
