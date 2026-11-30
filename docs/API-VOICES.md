# Voices and speech

Speech has its own routes because a voice is part of the request: which saved
voice reads each line, and how.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/speak` | Text to speech → job |
| POST | `/api/speak/stream` | One line of speech, sent as it is generated. Not a job |
| POST | `/api/convert` | Voice conversion → job |
| GET | `/api/voices` | Saved voices |
| GET | `/api/voices/{id}` | One voice |
| POST | `/api/voices` | Create a voice from JSON → `201` |
| POST | `/api/voices/upload` | Clone from a WAV → `201` |
| PATCH | `/api/voices/{id}` | Rename, edit notes or transcripts |
| DELETE | `/api/voices/{id}` | Delete the voice and every clip file → `204` |
| POST | `/api/voices/{id}/samples` | Add a clip to a clone → `201` |
| DELETE | `/api/voices/{id}/samples/{sample_id}` | Remove a clip. Refused for a voice's last one |
| GET | `/api/voices/{id}/export` | The voice as a `.soundbox-voice.json` download |
| POST | `/api/voices/import` | Import an exported file under a new id → `201` |
| POST | `/api/transcribe` | Speech to text |

Avatars are drawn and removed at `POST` and `DELETE /api/voices/{id}/artwork`;
see [Artwork](./ARTWORK.md). The [OpenAI-compatible routes](./API-OPENAI.md)
reach the same models through OpenAI's request shapes.

## Speak a script

A single read is a one-line script, and a dialogue is several lines.

```json
{
  "model": "audiocpp-supertonic-3",
  "lines": [
    { "speaker": "Guard", "voice_id": "v_guard", "text": "Halt! Who goes there?" },
    { "speaker": "Ada", "voice_id": "v_ada", "text": "A friend." }
  ],
  "gap_s": 0.4,
  "name": "Gate scene"
}
```

→ `202 { "job_id": "..." }`. Each line is read on its own and the results are
joined, with `gap_s` of silence between turns.

| Field | Type | Meaning |
|---|---|---|
| `model` | string, required | A model whose `task` is `tts` |
| `lines` | array, required | 1 to 200 lines; see the next table |
| `gap_s` | number | Silence between lines, 0 to 5 seconds. Default 0.4 |
| `seed` | integer | 0 to 2³¹−1 |
| `steps`, `cfg` | number | As on [`/api/generate`](./API-GENERATE.md#generate-a-sound) |
| `request_options` | object | How the lines are read: the knobs named in the model's `params` ([`GET /api/models`](./API-MODELS.md#list-models)), values as strings |
| `load_options` | object | Load-time settings as string values, such as PocketTTS' `language` |
| `name` | string | Name for the saved sound, up to 200 characters |
| `tags` | string[] | Normalised as on `/api/generate` |
| `session_id`, `project_id` | string | As on `/api/generate` |

| Line field | Type | Meaning |
|---|---|---|
| `text` | string, required | 1 to 20,000 characters |
| `voice_id` | string | A saved voice. Omit for the model's default voice |
| `speaker` | string | Display name in the app ("Narrator"). Not sent to the model |
| `model` | string | Read this line on a different model, for a dialogue between voices made on different families |

For Fish Audio, every clip of the chosen voice needs a transcript; see
[Clips and transcripts](#clips-and-transcripts).

## Streaming speech

`POST /api/speak/stream` speaks one line and sends the audio while it is still
being made, for game dialogue and chat agents. It is not a job: it holds the
GPU while you listen, and closing the connection cancels it. Nothing is saved
unless you pass `"save": true`.

```json
{
  "model": "audiocpp-supertonic-3",
  "text": "Halt! Who goes there?",
  "voice_id": null,
  "format": "sse",
  "save": false
}
```

It takes the fields of one `/api/speak` line plus `format`, `save`, `seed`,
`steps`, `cfg`, `request_options`, `name`, `tags` and `project_id`. `text` is up
to 5,000 characters.

| `format` | What comes back |
|---|---|
| `sse` (default) | `event: start` with `sample_rate`, `channels` and `encoding: "pcm_s16le"`; then `event: audio` with base64 PCM in `pcm`; then `event: done` with `duration_s`, `ttft_ms`, `model_ttft_ms` and `sound_id`. A failure after audio has started arrives as `event: error` |
| `pcm` | Raw interleaved 16-bit little-endian PCM, `Content-Type: audio/L16; rate=…; channels=…`, with the same values in `X-Soundbox-Sample-Rate` and `X-Soundbox-Channels` |

Streams never queue. The route answers `409` with `reason: "unsupported"` when
the model can't stream on this audio.cpp build, or `reason: "busy"` plus
`Retry-After` when a generation holds the GPU. Which models stream is
`supports.streaming` in `GET /api/models`. Client examples and limits are in
[STREAMING.md](./STREAMING.md).

## Voice conversion

`POST /api/convert` re-voices a library sound through a model whose `task` is
`vc`.

```json
{
  "model": "audiocpp-seed-vc",
  "source_sound_id": "uuid",
  "voice_id": "v_ada"
}
```

→ `202 { "job_id": "..." }`. `voice_id` must be a clone voice, since
conversion needs reference audio. `seed`, `session_id` and `project_id` are
optional.

## Saved voices

A voice is either a `clone` (made from clips of a real speaker) or a `builtin`
(one of a model's own voices, by its audio.cpp voice id). Each voice is tied to
the model it speaks through, `model_id`.

`GET /api/voices` lists them. Each carries `read_count` and, for a clone,
`samples: [{ id, file, duration_s, created_at, reference_text }]`. Each also
carries `artwork`: a served `/artwork/<file>.png` URL, or null.

`POST /api/voices` creates one from JSON:

| Field | Type | Meaning |
|---|---|---|
| `name` | string, required | Up to 120 characters |
| `kind` | string | `clone` (default) or `builtin` |
| `voice_id` | string | `builtin` only: the model's own voice id |
| `model_id` | string | The model this voice speaks through |
| `notes` | string | Up to 2,000 characters. Also the prompt for its avatar |
| `source_sound_id` | string | `clone` only: a library sound to use as the first clip, instead of uploading one |
| `reference_text` | string | The clip's exact transcript |
| `tidy` | boolean | Clean the clip up first. Default false |

`POST /api/voices/upload` clones from a WAV sent as the body. Pass the other
fields as query parameters, URL-encoded: `name` (required), `notes`,
`model_id`, `tidy` and `reference_text`.

```bash
curl -X POST "http://127.0.0.1:17494/api/voices/upload?name=Ada&tidy=true" \
  -H 'Content-Type: audio/wav' \
  --data-binary @ada.wav
```

`PATCH /api/voices/{id}` takes `{ name?, notes?, samples? }`, where `samples`
is `[{ id, reference_text }]`: transcripts updated by clip id, without changing
the audio or its order.

### Clips and transcripts

A clone voice holds one to five clips of the same speaker. audio.cpp takes a
single `--voice-ref`, so with more than one the server joins them: each made
mono, levelled to the median loudness of the set, with 0.3 s between them.
`reference_file` is that joined file, or the only clip.

A clip is refused if it is under 1 s, over 60 s or almost silent. A voice's
clips together stay under 90 s, because past that length models read the start
of the reference and ignore the rest.

`POST /api/voices/{id}/samples` adds a clip: either a WAV body (with
`?tidy&reference_text=...`) or JSON `{ source_sound_id, tidy?, reference_text? }`.

Each clip's nullable `reference_text` is its exact spoken transcript, up to
20,000 characters, editable in Voice Lab under **Reference Transcript**.

> [!IMPORTANT]
> For Fish Audio, every clip must have a non-blank transcript. `/api/speak`
> and segment generation return `400` before queueing if any is missing, naming
> the voice and the clips to fix. Other models do not need transcripts.

For Fish Audio, Mirli builds `request_options.reference_text` from the voice's
clip transcripts, in the same `created_at, id` order used to join their audio,
separated by spaces. This overrides any story, line, request or catalogue
transcript, over HTTP and over MCP alike.

`tidy` is off by default over the API and on by default in the app. It takes
out DC offset, cuts near-silence off both ends with a little padding left on,
and pulls a peak above full scale back under it. It never makes a clip louder
or changes its tone, since both are part of how the voice sounds.

### Export and import

An export is JSON:

```json
{
  "format": "soundbox-voice",
  "version": 1,
  "exported_at": "2026-11-29T10:00:00Z",
  "voice": {
    "name": "Ada",
    "kind": "clone",
    "voice_id": null,
    "model_id": "audiocpp-supertonic-3",
    "notes": "Warm, low, unhurried"
  },
  "samples": [
    {
      "wav_base64": "UklGR...",
      "duration_s": 8.2,
      "reference_text": "The quick brown fox."
    }
  ]
}
```

The clips travel and the joined file does not; import rebuilds it. The avatar
is not included and can be redrawn from the notes. On import, a name already in
the library gets " (2)", and a `model_id` this Mirli does not know is dropped
rather than failing the import.

## Transcription

`POST /api/transcribe` turns speech into text. Send a WAV as the body, or pass
`?sound_id=` for a library sound. `model` and `language` are optional query
parameters.

```json
{
  "text": "Halt! Who goes there?",
  "language": "en",
  "model": "audiocpp-qwen3-asr-0-6b"
}
```

| Status | When |
|---|---|
| `404` | `sound_id` names no sound |
| `409` | No transcription model is installed (`code: "no_transcription_model"`), or the job was cancelled |
| `500` | The transcription failed. The body carries `detail` and `job_id` |
