# OpenAI-compatible routes

Four routes under `/v1/` take the same requests as OpenAI's audio API, so a
program with an "OpenAI base URL" setting (a chat UI, a voice agent framework,
a workflow tool, or OpenAI's own SDK) can use Mirli for speech. They run the
same models through the same queue as [`/api/speak`](./API-VOICES.md#speak-a-script)
and [`/api/transcribe`](./API-VOICES.md#transcription).

| Method | Path | What it does |
|---|---|---|
| POST | `/v1/audio/speech` | Text to speech; answers with the audio |
| POST | `/v1/audio/transcriptions` | Speech to text, from a multipart upload |
| GET | `/v1/models` | The speech and transcription models that are ready, as an OpenAI list |
| GET | `/v1/audio/voices` | Saved voices and the ready models' own voices |

Set the base URL to `http://127.0.0.1:17494/v1`. The API key can be any
string, unless the server has an [access token](./INSTALL.md#access-token).
Then the token is the key, since both travel as `Authorization: Bearer ...`.

```bash title="curl"
curl http://127.0.0.1:17494/v1/audio/speech \
  -H 'Content-Type: application/json' \
  -d '{"model": "tts-1", "input": "Hello from Mirli.", "voice": "default", "response_format": "wav"}' \
  -o hello.wav
```

```python title="Python"
from openai import OpenAI

client = OpenAI(base_url="http://127.0.0.1:17494/v1", api_key="mirli")

with client.audio.speech.with_streaming_response.create(
    model="tts-1", voice="default", input="Hello from Mirli.", response_format="wav",
) as response:
    response.stream_to_file("hello.wav")

with open("hello.wav", "rb") as clip:
    print(client.audio.transcriptions.create(model="whisper-1", file=clip).text)
```

## Speech

`POST /v1/audio/speech` takes:

| Field | Default | Meaning |
|---|---|---|
| `input` | required | The text, up to 20,000 characters |
| `voice` | the model's default | A saved voice by id or by name (case does not matter), one of a model's own voice names, or `default`. OpenAI's `{ "id": "..." }` form works too |
| `model` | see below | A Mirli speech model, by id or by name |
| `response_format` | `mp3` | `wav`, `pcm` or `mp3` |
| `speed` | `1` | 0.25 to 4. Passed to models that have a `speed` setting, held to the range the model allows; the others read at their own pace |
| `instructions` | | Passed to models that have an `instruct` setting; ignored by the others |
| `stream_format` | `audio` | `audio` for the bytes, `sse` for events |
| `keep` | `false` | Mirli's own: `true` saves the read in the library. By default it is deleted once sent, so a chat client does not fill the library |

### Which model reads it

1. The model named in `model`, when it is a speech model on this server.
2. Otherwise the model the voice was made on, when that model is ready.
3. Otherwise a ready speech model, preferring the one in memory and never one
   that may charge per read.

A name this server has never heard of (`tts-1`, which many clients send without
being asked) falls through to the next step, so a client with a fixed model
name still works. The answer says what was used in `X-Soundbox-Model` and
`X-Soundbox-Voice`.

### Formats

| `response_format` | What comes back |
|---|---|
| `wav` | The file as the model made it, at the model's sample rate |
| `pcm` | Headerless 16-bit little-endian mono at 24 kHz, the format OpenAI documents, resampled from whatever the model produced |
| `mp3` | Needs `ffmpeg` on the server's `PATH`, as the app's own MP3 export does |
| `opus`, `aac`, `flac` | `400`: nothing in the server encodes them |

If you ask for `mp3` by name and ffmpeg is missing, the answer is a `400` that
names the formats that work. With no `response_format` at all and no ffmpeg,
the answer is the WAV with `X-Soundbox-Format-Fallback: wav`.

### Streaming

When the model can stream (`supports.streaming` in `GET /api/models`) and the
format is `wav` or `pcm`, the audio is sent while it is still being made,
through the same path as
[`/api/speak/stream`](./API-VOICES.md#streaming-speech). A streamed WAV
carries a header with open-ended sizes. If the model cannot stream, or the GPU
is busy with another job, the read goes through the queue and arrives whole.

`stream_format: "sse"` sends `speech.audio.delta` events with base64 PCM in
`audio` (24 kHz mono), then `speech.audio.done`. It takes
`response_format: "pcm"` or none. Mirli counts no tokens, so the `usage` in the
last event is zeros.

## Transcription

`POST /v1/audio/transcriptions` takes a `multipart/form-data` body with the
audio in `file`.

```bash
curl http://127.0.0.1:17494/v1/audio/transcriptions \
  -F file=@hello.wav \
  -F model=whisper-1
```

| Field | Meaning |
|---|---|
| `file` | WAV is read directly. Other formats (MP3, M4A, WebM and so on) are decoded with `ffmpeg` when it is installed, and refused with `400` when it is not |
| `model` | A transcription model on this server, by id or name. Any other value (`whisper-1`) means a ready one |
| `language` | A hint |
| `response_format` | `json` (the default, `{ "text": "..." }`), `text` (plain text) or `verbose_json` (`{ task, language, duration, text }`, without segments or word timings) |

`srt`, `vtt` and `stream: true` are a `400`. With no transcription model
installed the answer is `404`.

## Models and voices

`GET /v1/models` lists the speech and transcription models that are ready, in
OpenAI's list shape, plus `name` and `task` (`speech` or `transcription`).
`created` is always `0`.

```json
{
  "object": "list",
  "data": [
    {
      "id": "audiocpp-supertonic-3",
      "object": "model",
      "created": 0,
      "owned_by": "Supertone",
      "name": "Supertonic 3 (audio.cpp)",
      "task": "speech"
    }
  ]
}
```

`GET /v1/audio/voices` is Mirli's own, since OpenAI's API creates and deletes
custom voices there but has no route that lists them. It answers
`{ "object": "list", "data": [...], "voices": [...] }`, the same entries under
both keys:

```json
{
  "id": "v_ada",
  "object": "audio.voice",
  "name": "Ada",
  "kind": "clone",
  "model": "audiocpp-supertonic-3"
}
```

`kind` is `clone` or `builtin` for a saved voice, `builtin` for a model's own
voice, and `default` for the entry that means the model's default voice. Pass
an entry's `id` or `name` as `voice`.

## Errors

Every error from these routes, including a refused `Host` and a missing access
token, is OpenAI's envelope:

```json
{
  "error": {
    "message": "No voice is called 'shimmer'. Voices on this server: Narrator, alloy. ...",
    "type": "invalid_request_error",
    "param": "voice",
    "code": "voice_not_found"
  }
}
```

| `type` | When |
|---|---|
| `invalid_request_error` | The request is wrong |
| `rate_limit_error` | The queue is full |
| `server_error` | The read failed |

A read that fails while it runs is a `500` whose `message` is the same
explanation the app shows for that failure and whose `code` is its topic, such
as `gpu_oom` or `model_not_installed`. The raw text of the failure is in
`error.detail`, a field of Mirli's own. A wrong or missing token is a `401`
with `code: "invalid_api_key"`.

## Requests from a browser

`POST` requests here do not need the `X-Soundbox` header that `/api/` asks
for. A JSON body is safe for the same reason it is under `/api/`: a page on
another site cannot send one without a preflight, which the server's CORS
policy refuses. A "simple" body (multipart, form-encoded, plain text or none)
is refused with `403` when it carries an `Origin` the server does not trust, or
`Sec-Fetch-Site: cross-site`. Browsers add those to every cross-site `POST`;
scripts and SDKs send neither.
