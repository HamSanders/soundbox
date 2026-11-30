# Prompt assistant

The prompt assistant is an optional language model. It rewrites a terse prompt
("scary sound") into a descriptive one, writes lyrics, answers questions about
Mirli, and turns studio instructions into edits. It is off by default
(`llm_mode: "off"`).

| `llm_mode` | What runs |
|---|---|
| `off` | Nothing. `/api/enhance` and `/api/assistant/chat` answer `400` with a message saying what to set up |
| `managed` | A small model Mirli installs and manages: `llama-server` and a curated GGUF |
| `external` | Any OpenAI-compatible endpoint you point it at, such as one already running on this machine |

Set the mode with [`PATCH /api/settings`](./API-SERVER.md#settings). Check
`detected` in [`/api/llm/status`](#engine-and-models) before pointing someone
at the managed install.

| Method | Path | What it does |
|---|---|---|
| POST | `/api/enhance` | Rewrite a prompt |
| POST | `/api/enhance/lyrics` | Write lyrics |
| POST | `/api/assistant/chat` | One turn of the assistant |
| POST | `/api/assistant/openers` | Suggested first messages |
| POST | `/api/studio/command` | Turn a studio instruction into a plan of edits |
| GET | `/api/llm/status` | Engine and model install state, detected local endpoints |
| POST | `/api/llm/engine/install` | Install `llama-server` → job |
| POST | `/api/llm/models/{id}/download` | Download an assistant model → job |
| DELETE | `/api/llm/models/{id}` | Delete its weights → `204` |
| GET / POST | `/api/conversations` | List or create chat history |
| GET / PATCH / DELETE | `/api/conversations/{id}` | Read, rename or delete one |
| GET / POST | `/api/conversations/{id}/entries` | Read or append entries |

## Rewrite a prompt

```bash
curl -X POST http://127.0.0.1:17494/api/enhance \
  -H 'Content-Type: application/json' \
  -d '{"prompt": "scary sound", "category": "sfx", "model": "audiocpp-stable-audio-3-sfx"}'
```

```json
{
  "variations": ["heavy wooden door slamming shut in a stone corridor"],
  "tags": ["door", "slam"]
}
```

| Field | Type | Meaning |
|---|---|---|
| `prompt` | string, required | 1 to 2,000 characters |
| `n` | integer | 1 to 5 variations. Default 1 |
| `category` | string | `sfx` or `music` |
| `lyrics` | boolean | Whether the prompt is for a lyrics model |
| `model` | string | The model you will generate with, so the rewrite follows that model's own prompting conventions. Without it the rewrite uses generic guidance |

`tags` are suggestions for the library's tags field, not part of the prompt.

`POST /api/enhance/lyrics` writes the song itself. It takes
`{ "theme": "...", "style"? }`, where `style` is the current style prompt so the
lyrics' tags agree with it, and answers `{ "lyrics": "..." }`.

## Assistant chat

`POST /api/assistant/chat` is one turn of the assistant, which answers questions
about Mirli from its documentation and the installed models. It keeps no
state, so send the whole thread each time.

```json
{
  "messages": [
    { "role": "user", "content": "Which model should I use for a door slam?" }
  ],
  "draft": {
    "model": "audiocpp-stable-audio-3-sfx",
    "prompt": "door slam"
  }
}
```

```json
{
  "reply": "...",
  "links": [{ "to": "/models", "label": "Models" }],
  "sources": ["..."]
}
```

| Field | Meaning |
|---|---|
| `messages` | 1 to 60 turns of `{ role: "user" \| "assistant", content }` |
| `draft` | The composer's current contents: `model`, `prompt`, and optionally `negative_prompt`, `lyrics`, `track_name`, `duration_s` and `tags` |
| `studio` | The open timeline: `tracks`, `clips`, `playhead_s` and `selected_ids` |

In the answer, `links` are pages in the app the reply points at, and `sources`
names the documentation sections it drew on. The assistant runs nothing and
proposes no request.

`POST /api/assistant/openers` takes `{ "studio"? }` and answers
`{ "openers": [{ "label", "text" }] }`: chips for an empty chat.

## Studio commands

`POST /api/studio/command` turns an instruction into a plan of edits for the
open timeline:

```json
{
  "instruction": "take the reverb off the vocal",
  "context": {
    "tracks": [
      { "track_index": 0, "name": "Vocal", "devices": ["reverb"] }
    ],
    "clips": [],
    "playhead_s": 0,
    "selected_ids": [],
    "voices": []
  }
}
```

The answer is a plan: `intent` (`edit`, or `generate` when the text describes
audio to make rather than a change), `actions` (the edits), and `summary` (one
line for the user about what is about to happen). `context.voices` lists the
saved voices a written line may be cast to, as `{ id, name, kind, notes? }`.

## Engine and models

`GET /api/llm/status` reports the install state and what it found on this
machine:

```json
{
  "mode": "off",
  "engine": {
    "installed": false,
    "version": null,
    "backend": null
  },
  "model": null,
  "catalog": [
    {
      "id": "qwen3-1.7b",
      "name": "Qwen3 1.7B",
      "vendor": "Alibaba",
      "license": "Apache-2.0",
      "size_bytes": 1834426016,
      "description": "...",
      "recommended": true,
      "installed": false
    }
  ],
  "external": {
    "base_url": "",
    "model": "",
    "api_key_set": false
  },
  "running": false,
  "detected": [
    {
      "label": "Ollama",
      "base_url": "http://127.0.0.1:11434",
      "models": ["llama3.1"]
    }
  ]
}
```

`detected` is a best-effort probe of the well-known local ports for Ollama, LM
Studio and a bare `llama-server`. Each one that answers its OpenAI-compatible
`/v1/models` is listed, so the app can offer to use it instead of installing a
second local server.

- `POST /api/llm/engine/install` with `{ "version"? }` →
  `202 { "job_id": "..." }`. Installs `llama-server`.
- `POST /api/llm/models/{id}/download` → `202 { "job_id": "..." }`. Pulls one
  catalogue model's GGUF.
- `DELETE /api/llm/models/{id}` → `204`. Deletes its weights.

## Chat history

The studio's History panel keeps conversations so a reopened timeline shows
what happened in it.

| Call | What it does |
|---|---|
| `GET /api/conversations?limit=50` | The most recent conversations. `limit` 1 to 200 |
| `GET /api/conversations?story_id=...` | The conversation for one story, as a list of zero or one |
| `POST /api/conversations` with `{ "title"?, "story_id"? }` | Create one → `201` |
| `PATCH /api/conversations/{id}` with `{ "title" }` | Rename |
| `DELETE /api/conversations/{id}` | Delete → `204` |
| `GET /api/conversations/{id}/entries` | Read the entries |
| `POST /api/conversations/{id}/entries` | Append 1 to 50 entries → `201` |

An entry carries words, effects and results together:

```json
{
  "entries": [
    {
      "role": "assistant",
      "content": "Added a door slam at 0:04.",
      "actions": ["Added clip on lane 2"],
      "sound_ids": ["uuid"],
      "job_id": null
    }
  ]
}
```
