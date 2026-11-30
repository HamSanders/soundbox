# Mirli HTTP API

The Mirli server answers on `http://127.0.0.1:17494`. The app does everything
through it, so you can script anything the app does. Requests
and responses are JSON unless a route says otherwise: uploads take a WAV body,
and some routes answer with audio or an event stream. The Vite dev server
proxies `/api`, `/mcp`, `/files` and `/artwork` to this port.

For a copy-paste quickstart and the MCP tool list, see the
[API and MCP reference](https://mirli.app/docs/reference/) on the website.

## Render and wait

The shortest way from a prompt to a file is `POST /api/render`. It runs one
job, holds the request open until the job finishes, and answers with the WAV.
Use it from a script, a render farm, or another Mirli that has this one set up
as a [custom endpoint](./ENDPOINTS.md#another-mirli).

```bash
curl -X POST http://127.0.0.1:17494/api/render \
  -H 'Content-Type: application/json' \
  -d '{"model": "audiocpp-stable-audio-3-sfx", "prompt": "door slam", "duration_s": 2}' \
  -o door.wav
```

The body is a [`/api/generate` body](./API-GENERATE.md#generate-a-sound), or a
[`/api/speak` body](./API-VOICES.md#speak-a-script) for speech. Speech also
takes a one-line shorthand, `{ "model", "text", "voice"? }`, where `voice` is
a saved voice's id or name in any case. Two fields belong to this route alone:

| Field | Default | Meaning |
|---|---|---|
| `task` | inferred | `"generate"` or `"speak"`. Omitted, a body with `text` or `lines` is speech and anything else is a generation |
| `keep` | `true` | `false` deletes the sound from this library once it has been sent, for a server that only renders for others |

A success is `200` with `Content-Type: audio/wav` and two headers:
`X-Soundbox-Job-Id` and `X-Soundbox-Sound-Id`. The sound id is empty when
`keep` is false.

| Status | When |
|---|---|
| `400` | Refused before anything runs: `variations` above 1 or `separate` (the answer is one file), both `text` and `lines`, or an unknown voice |
| `409` | The job was cancelled from the app |
| `422` | The body failed validation |
| `429` | The queue is full, or one client sent more than 60 calls in a minute |
| `500` | The render failed. The body is `{ detail, failure, job_id }` |

The job goes through the app's queue, so the wait includes any jobs ahead of
it, and it shows there while it runs. If the caller disconnects first, the job
is cancelled.

> [!WARNING]
> A proxy may cut a long wait; a GPU host's HTTP proxy often allows about 100
> seconds. Behind one, use [`/api/generate`](./API-GENERATE.md) for longer
> renders and follow the job.

## Request rules

Two checks run before any route, so that a web page open in your browser cannot
drive the server. A third runs when an access token is set.

**Host header.** Requests are served only when `Host` names `localhost`,
`127.0.0.1` or `[::1]` (any port), the host passed to `soundbox --host`, or a
name listed in `MIRLI_ALLOWED_HOSTS`. Anything else gets `403`, which blocks
DNS-rebinding attacks. Binding a wildcard (`--host 0.0.0.0`) turns the check
off, except on `/mcp`, which always wants a loopback name or one listed in
`MIRLI_ALLOWED_HOSTS`.

**Mutating requests.** `POST`, `PUT`, `PATCH` and `DELETE` under `/api/` must
send a non-"simple" `Content-Type` (`application/json`, or `audio/wav` or
`application/octet-stream` on the upload routes) or an `X-Soundbox` header
with any value. Anything else gets `403`: no body, `text/plain`, form-encoded
or multipart. Body-less calls therefore need the header:

```bash
curl -X POST -H 'X-Soundbox: 1' http://127.0.0.1:17494/api/sessions
```

The [`/v1/` routes](./API-OPENAI.md#requests-from-a-browser) have their own
form of this rule, since their clients send no such header.

**Access token.** When the server runs with `MIRLI_API_TOKEN`, every `/api/*`,
`/v1/*`, `/mcp`, `/files/*` and `/artwork/*` request needs
`Authorization: Bearer <token>` or the session cookie from the login route,
or it gets `401`. An address that sends 30 wrong tokens in ten minutes gets
`429` with `Retry-After`. See [Access token](./INSTALL.md#access-token).

```bash
curl -H "Authorization: Bearer $MIRLI_API_TOKEN" https://gpu-box.example/api/models
```

These routes stay open without a token:

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | See [Health](./API-SERVER.md#health) |
| GET | `/api/auth/status` | Answers `{ required, signed_in }` |
| POST | `/api/auth/login` | Takes `{ token }`, answers `204` and sets the session cookie |
| POST | `/api/auth/logout` | Clears the cookie |

## Errors

An error is a 4xx or 5xx with a `detail`:

```json
{
  "detail": "Sound not found"
}
```

A body that fails validation is `422`, with one `detail` entry per field:

```json
{
  "detail": [
    {
      "loc": ["body", "duration_s"],
      "msg": "Too big: expected number to be <=300",
      "type": "too_big"
    }
  ]
}
```

A full job queue is `429`. The `/v1/` routes answer in
[OpenAI's error envelope](./API-OPENAI.md#errors) instead.

## The rest of the reference

Slow work runs as a job: a route marked "→ job" answers
`202 { "job_id": "..." }` at once, and you follow it at
[`/api/jobs/{id}`](./API-GENERATE.md#jobs).

| Page | What it covers |
|---|---|
| [Generate and jobs](./API-GENERATE.md) | Text to audio, extend, cover, repaint, stems, following a job |
| [Voices and speech](./API-VOICES.md) | Speech, streaming, voice conversion, saved voices, transcription |
| [Library and sessions](./API-LIBRARY.md) | Sounds, audio files, sessions and projects |
| [Stories and the studio](./API-STORIES.md) | Scripts, lanes, clips, devices, export, sampled instruments |
| [Models](./API-MODELS.md) | Model lifecycle, the audio.cpp catalogue and runtime, image models |
| [Server, settings and profiles](./API-SERVER.md) | Health, capabilities, settings, logs, profiles, MCP activity |
| [Prompt assistant](./API-ASSISTANT.md) | Prompt rewriting, lyrics, assistant chat, studio commands |
| [OpenAI-compatible routes](./API-OPENAI.md) | Speech, transcription, models and voices under `/v1/` |

Elsewhere:

- The custom endpoint routes are in [Custom endpoints](./ENDPOINTS.md#api).
- `/mcp` is the MCP endpoint; see [MCP tools](./MCP.md).
- `/api/calls` and `/api/characters` exist only with `MIRLI_CALLS=1`; their
  contract is in `live/README.md`.
- `GET /` serves the built UI when it has been staged into `server/web`, and
  otherwise a JSON stub saying it has not.

Routes are registered in `server/src/routes/*.ts`. Where this reference lists
no body field, the zod schema in `server/src/schemas.ts` is the authority.
