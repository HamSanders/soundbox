# Library and sessions

Every sound Mirli makes or imports is a row in the library with a WAV file
behind it. These routes search the library, change a sound's name, tags and
project, make edited copies, add audio from disk, and serve the files. Sessions
and projects, the two ways sounds are grouped, are at the end.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/sounds` | Search the library |
| GET | `/api/sounds/{id}` | One sound |
| PATCH | `/api/sounds/{id}` | Rename, favourite, tag or file it |
| DELETE | `/api/sounds/{id}` | Delete the row and the file → `204` |
| POST | `/api/sounds/upload` | Add a WAV from disk or the microphone → `201 Sound` |
| POST | `/api/sounds/{id}/edit` | Non-destructive edit into a new sound → `201 Sound` |
| POST | `/api/sounds/{id}/reveal` | Show the file in the OS file manager → `204` |
| GET | `/api/tags` | Tags with counts |
| GET | `/files/{id}.wav` | The audio |
| GET | `/artwork/{file}` | Generated cover art and avatars |
| GET / POST | `/api/sessions` | List or create sessions |
| GET / PATCH / DELETE | `/api/sessions/{id}` | Read, update or delete a session |
| GET / POST | `/api/projects` | List or create projects |
| DELETE | `/api/projects/{id}` | Delete a project |

## Search the library

```bash
curl "http://127.0.0.1:17494/api/sounds?q=door&tag=impact&limit=20"
```

The answer is `{ "items": Sound[], "total": n }`. Every query parameter is
optional:

| Parameter | Meaning |
|---|---|
| `q` | Text search |
| `tag` | One tag |
| `favorite` | `true` for favourites only |
| `model` | One model id |
| `models` | Several model ids |
| `session_id` | One session's thread |
| `project_id` | One project |
| `parent_id` | Sounds derived from this one: stems, edits, split halves |
| `voice_id` | What one saved voice has read: single-voice reads and conversions, not multi-voice dialogues |
| `source` | Where the request came from: `app`, `api` or `mcp` |
| `sort` | `newest`, `oldest`, `longest`, `shortest` or `name` |
| `limit` | 1 to 500. Default 100 |
| `offset` | Default 0 |

A `Sound` looks like this:

```json
{
  "id": "uuid",
  "created_at": "2026-11-29T10:00:00Z",
  "model": "audiocpp-stable-audio-3-sfx",
  "prompt": "heavy wooden door slam, dry room",
  "negative_prompt": null,
  "duration_s": 3.0,
  "seed": 1234,
  "steps": 8,
  "cfg": 1.0,
  "sample_rate": 44100,
  "channels": 2,
  "file": "/files/uuid.wav",
  "peaks": [0.0, 0.12, 0.4],
  "favorite": false,
  "tags": ["door", "impact"],
  "name": "Door slam 01",
  "size_bytes": 529244,
  "session_id": "uuid"
}
```

`peaks` holds 256 normalised peaks for drawing the waveform; the example is
cut short. The example is also abridged: a sound carries `lyrics`,
`track_name`, `project_id`, `source`, `client`, `parent_id`, `voice_id` and
`artwork` too. `artwork` is a served `/artwork/<file>.png` URL, or null; see
[Artwork](./ARTWORK.md) for drawing it.

## Change, edit and delete

`PATCH /api/sounds/{id}` takes any of these and answers with the `Sound`:

```json
{
  "name": "Door slam 01",
  "favorite": true,
  "tags": ["door", "impact"],
  "project_id": "uuid"
}
```

`"project_id": null` takes the sound out of its project. Leaving the field out
leaves the project alone.

`POST /api/sounds/{id}/edit` writes a new sound derived from this one, and
leaves the original as it was:

```json
{
  "op": "trim",
  "start_s": 0.2,
  "end_s": 2.5
}
```

| `op` | Fields it reads |
|---|---|
| `trim` | `start_s`, `end_s` |
| `normalize` | `target_lufs`, −40 to 0 |
| `reverse` | none |
| `gain` | `gain_db`, −40 to 24 |
| `highpass`, `lowpass` | `cutoff_hz`, up to 20,000 |
| `pitch` | `semitones`, −24 to 24 |
| `stretch` | `rate`, above 0.25 and up to 4 |

`DELETE /api/sounds/{id}` → `204`, and the file goes too. Sounds derived from
it stay, and their `parent_id` becomes null.

> [!NOTE]
> A sound that sits on a story's timeline can't be deleted. The answer is `409`
> with a `detail` naming the story, such as `This sound is on the timeline of
> the story "Gate scene". Remove it from that timeline first, then delete it.`

## Upload

`POST /api/sounds/upload` adds audio from disk or the microphone. The body is a
WAV file of up to 256 MB.

```bash
curl -X POST "http://127.0.0.1:17494/api/sounds/upload?name=Footsteps&source=import" \
  -H 'Content-Type: audio/wav' \
  --data-binary @footsteps.wav
```

| Parameter | Meaning |
|---|---|
| `name` | Default "Recording" |
| `source` | `recording` (the default), `import` or `midi` |
| `project_id` | The project to file it in |

An empty or unreadable body is `400`, and an unknown `source` is `422`.

## Audio files

`GET /files/{id}.wav` serves the audio, with byte ranges so a player can seek.
`?format=mp3` transcodes it when `ffmpeg` is installed and caches the result.
Without ffmpeg the answer is the WAV, with `X-Soundbox-Format-Fallback: wav`.

`GET /artwork/{file}` serves generated cover art and voice avatars.

`GET /api/tags` answers with every tag and how many sounds carry it:

```json
[
  { "tag": "impact", "count": 12 }
]
```

## Sessions

A session groups a run of related generations so the app can show them as one
thread. Some sounds have no session: anything generated before sessions
existed, uploads and recordings, and audio made inside a story (line reads,
splits and exports). The Library view lists every sound regardless of session.

A generation submitted without a `session_id` creates a session titled from
the prompt. The resolved id comes back on the job's `request`; pass it on later
generations to keep adding to the same thread. A `session_id` that no longer
exists starts a fresh session, and the generation still runs. Every new sound
bumps its session's `updated_at`, so the sidebar can order by last worked on.
Sessions that produce no audio (the job was cancelled or failed) are pruned
automatically.

`GET /api/sessions?limit=50` → `Session[]`, newest activity first:

```json
{
  "id": "uuid",
  "title": "Glass bottle shattering on tile",
  "created_at": "2026-11-29T10:00:00Z",
  "updated_at": "2026-11-29T10:04:00Z",
  "sound_count": 2
}
```

| Call | Answer |
|---|---|
| `POST /api/sessions` with `{ "title": "..." }` | `201 Session`. Rarely needed, since generating creates one |
| `GET /api/sessions/{id}` | `Session` |
| `PATCH /api/sessions/{id}` with `{ "title"?, "project_id"? }` | `Session`. An empty body is `422` |
| `DELETE /api/sessions/{id}` | `204` |

> [!CAUTION]
> Deleting a session deletes every sound in it, audio files included.

To read one session's thread, filter the library:
`GET /api/sounds?session_id={id}`.

## Projects

A project is a named folder for sounds and sessions.

- `GET /api/projects` lists them.
- `POST /api/projects` with `{ "name": "..." }` → `201`.
- `DELETE /api/projects/{id}` → `204`.
