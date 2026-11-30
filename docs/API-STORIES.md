# Stories and the studio

A story is a script that persists and gets arranged: each line (a segment) has
a place in the reading order and a place on the timeline, and can be read again
on its own. The studio's timelines are stories too, so these routes drive both
the Script Builder and the studio's lanes, clips, device chains and export.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/stories` | Stories, most recently worked on first |
| POST | `/api/stories` | Create one → `201` |
| GET / PATCH / DELETE | `/api/stories/{id}` | Read, update or delete one |
| POST | `/api/stories/from-sound` | Lay a sound out on a new timeline → job |
| GET | `/api/stories/{id}/events` | SSE stream of changes to the story |
| GET | `/api/stories/{id}/tracks` | Lane settings |
| PATCH | `/api/stories/{id}/tracks/{track_index}` | Name, mute, solo, gain and devices for a lane |
| DELETE | `/api/stories/{id}/tracks/{track_index}` | Delete the lane and everything on it |
| GET | `/api/stories/{id}/segments` | Lines and clips |
| POST | `/api/stories/{id}/segments` | Add one → `201` |
| PUT | `/api/stories/{id}/segments/reorder` | Set the reading order |
| PATCH / DELETE | `/api/stories/{id}/segments/{segment_id}` | Update or delete one |
| POST | `/api/stories/{id}/segments/{segment_id}/generate` | Read one line → job |
| POST | `/api/stories/{id}/segments/{segment_id}/split` | Cut a clip in two |
| POST | `/api/stories/{id}/export` | Mix down to one sound → job |
| POST | `/api/stories/{id}/studio/replies/{request_id}` | The open studio's answer to a request sent down its event stream |

The same work is available to agents as MCP tools; see
[MCP tools](./MCP.md#stories).

## Stories

```bash
curl -X POST http://127.0.0.1:17494/api/stories \
  -H 'Content-Type: application/json' \
  -d '{"title": "Gate scene", "builder": "script"}'
```

| Field | Type | Meaning |
|---|---|---|
| `title` | string | Up to 200 characters |
| `project_id` | string | The project to file it in. `null` on a PATCH takes it out |
| `builder` | string | `script` (the default) or `music`: which builder opens it. Set on create only |
| `request_options` | object | PATCH only. The story's default delivery, applied to every line without its own. `{}` puts every line back on the model's defaults |

A `PATCH` must carry `title`, `project_id` or `request_options`, or it gets
`422`.

`GET /api/stories?limit=50` lists stories (`limit` 1 to 200). Each item also
carries `timeline`, a short list of `{ t, s, d }` (lane, start and length in
seconds) for drawing the arrangement as a thumbnail. A story also carries
`segment_count` and `studio`, a guess at what it holds: `voice`, `music`,
`sfx` or null.

`DELETE /api/stories/{id}` → `204`. The audio stays in the library unless you
pass `?delete_sounds=true`.

`POST /api/stories/from-sound` opens a library sound as a new timeline:

```json
{
  "sound_id": "uuid",
  "separate": true,
  "stems": {
    "keep": ["vocals", "drums"],
    "rest": "merge"
  }
}
```

With `separate`, the sound is split into stems first and each lands on its own
lane. `model` picks the separation model; omit it to use a ready one.

## Lines and clips

A segment is a line to be spoken, a pause, or a library sound placed on the
timeline. Everything is optional on create, so an empty line is a valid start.

```json
{
  "kind": "line",
  "speaker": "Guard",
  "voice_id": "v_guard",
  "text": "Halt! Who goes there?",
  "track_index": 0
}
```

| Field | Type | Meaning |
|---|---|---|
| `kind` | string | `line` (default) or `pause`, a beat of silence `duration_s` long |
| `text` | string | Up to 20,000 characters |
| `speaker` | string | Display name, up to 80 characters |
| `voice_id` | string | The saved voice that reads it |
| `language` | string | Up to 20 characters |
| `track_index` | integer | Lane, −16 to 16. Default 0 |
| `start_s` | seconds | Where it starts on the timeline |
| `position` | integer | Place in the reading order. Omit to append |
| `sound_id` | string | Place an existing library sound instead of a line to speak |
| `duration_s` | seconds | A pause's length, or how much of the sound plays. Up to 600 |
| `trim_start_s` | seconds | How far into the source sound the clip starts |
| `fade_in_s`, `fade_out_s` | seconds | 0 to 60 |
| `gain_db` | number | −40 to 24 |
| `muted` | boolean | Leave this clip out |
| `request_options` | object | How this line is read. Omit to follow the story's default |
| `midi` | object | A MIDI take's notes; see below |

A `PATCH` takes the same fields except `kind` and `position`. On a patch,
`sound_id` points the clip at different audio while keeping its place and trim
(this is how a repaint lands), `request_options: {}` puts the line back on the
story's default, and `midi: null` forgets the notes.

`GET /api/stories/{id}/segments` returns every segment with its `sound`
filled in, so the timeline has every clip's peaks in one request.

`PUT /api/stories/{id}/segments/reorder` takes the whole new order,
`{ "segment_ids": [...] }`, and answers with the segments. An order that no
longer matches the story's lines, for example because another tab added one,
is `409`.

`POST /api/stories/{id}/segments/{segment_id}/split` takes `{ "at_s": 1.5 }`:
where to cut, in seconds from the clip's left edge as it plays on the timeline.
It answers with the two halves.

### Reading a line

`POST /api/stories/{id}/segments/{segment_id}/generate` reads one line:

```json
{
  "model": "audiocpp-supertonic-3",
  "seed": 7
}
```

→ `202 { "job_id": "..." }`. `steps`, `cfg`, `load_options` and
`request_options` are optional. `request_options` here applies to this take
only, overriding the line's and the story's, so you can audition a setting
without saving it. For Fish Audio the voice's clips need transcripts; see
[Clips and transcripts](./API-VOICES.md#clips-and-transcripts).

### MIDI takes

A clip rendered from a MIDI take keeps its notes, so it can be reopened in the
piano roll and rendered again into the same place.

```json
{
  "notes": [
    { "note": 60, "velocity": 0.8, "start_s": 0.0, "duration_s": 0.5 }
  ],
  "bpm": 120,
  "instrument": "keys",
  "cover": null,
  "role": "dry",
  "take_id": "take-1"
}
```

| Field | Meaning |
|---|---|
| `notes` | 1 to 10,000 notes. `note` 0 to 127, `velocity` 0 to 1, times in seconds from the start of the take |
| `bpm` | 20 to 240, for the roll's bar grid |
| `instrument` | The dry synth preset the take was rendered with |
| `cover` | `{ prompt, strength }` for the ACE-Step cover, or null for a take placed dry |
| `role` | `dry` (default) or `cover` |
| `take_id` | Shared by the dry clip and its cover, so one can find the other |

## Lanes and devices

`GET /api/stories/{id}/tracks` lists lane settings. A `PATCH` creates the
lane's settings if they don't exist yet:

```json
{
  "name": "Dialogue",
  "muted": false,
  "soloed": false,
  "gain_db": -3,
  "devices": [
    { "kind": "compressor" },
    { "kind": "reverb", "params": { "wet": 0.2 }, "bypassed": false }
  ]
}
```

`devices` replaces the lane's whole chain, up to 16 devices, and `[]` empties
it. `kind` is `compressor`, `eq`, `reverb`, `delay`, `distortion`, `gate`,
`limiter` or `autotune`. Unknown knobs are dropped, values are clamped to range,
and missing knobs take defaults. With any lane soloed, only soloed lanes are
heard.

> [!NOTE]
> Devices are heard in the studio's playback only. The export mixdown is dry.

`DELETE /api/stories/{id}/tracks/{track_index}` removes the lane and the clips
on it, and the lanes above slide down. It answers `{ "removed_clips": n }`.

## Export and live updates

`POST /api/stories/{id}/export` mixes the story down to one library sound →
`202 { "job_id": "..." }`.

`GET /api/stories/{id}/events` is an SSE stream of changes to the story. The
studio holds it open, so a script an agent writes over MCP appears as it is
written. The first event says whether an agent is working on the story:
`{ "type": "agent", "active", "label", "count" }`. With `?answer=1` the client
says it is an open studio that can answer requests (its live state, or edits to
apply); it posts each answer to `/studio/replies/{request_id}` as
`{ ok, result?, error? }`, and a request that has timed out is `404`.

## Sampled instruments

The studio's MIDI dry render can play the eight VSCO 2 CE sampled instruments.
See [the studio](./STUDIO.md#sampled-instruments).

| Method | Path | What it does |
|---|---|---|
| GET | `/api/instruments` | The eight instruments: label, family, size, whether installed |
| GET | `/api/instruments/{id}` | An installed instrument's SFZ regions. `404` if not installed |
| POST | `/api/instruments/{id}/download` | Download its samples → job |
| DELETE | `/api/instruments/{id}` | Delete its samples |
| GET | `/api/instruments/{id}/files/{path}` | One sample file, by its path in the instrument's manifest |
