# Sound tools

The sounds group makes, splits and finds sounds in the library, plus `search_docs` for Mirli's own documentation. Every
sound in a result carries an absolute path to a WAV on this machine. For speech, see
[Speech and stories](./MCP-STORIES.md): `generate` does not say words.

| Tool | What it does | Waits on a job |
|---|---|---|
| `soundbox.generate` | Render one or more sounds from a text description | Yes |
| `soundbox.separate` | Split a library sound into stems | Yes |
| `soundbox.enhance_prompt` | Rewrite a vague prompt into concrete ones | No |
| `soundbox.list_models` | Models with status, licence, capabilities and `delivery` | No |
| `soundbox.list_sounds` | Search the library | No |
| `soundbox.get_sound` | One sound by id, with its path | No |
| `soundbox.delete_sound` | Permanently delete a sound and its file | No |
| `soundbox.search_docs` | Search the README and `docs/` | No |

## `soundbox.generate`

Generates one or more sounds and saves them to the library. It **blocks until the audio is written to disk**, which
can be seconds to a minute depending on model and length. See
[Progress and timeouts](./MCP-CONNECT.md#progress-and-timeouts) for long renders.

| Argument | Type | Default | Notes |
|---|---|---|---|
| `prompt` | string | required | Describe material, action and space. With `lyrics`, it sets genre and instrumentation instead |
| `duration_s` | number | `5.0` | 0.5–300. A value above the model's `max_duration_s` (see `list_models`) is refused with an error |
| `model` | string | loaded model | Falls back to the first installed one. A model that bills per render (an off-network custom endpoint) is never picked by default; name it to use it |
| `negative_prompt` | string | none | Ignored by models that don't support it |
| `seed` | integer ≥ 0 | random | For reproducibility |
| `variations` | integer | `1` | 1–4 distinct takes |
| `tags` | string[] | none | Library tags |
| `lyrics` | string | none | Up to 4,000 characters for a lyrics-conditioned music model to sing, e.g. `[verse]\nGame over`. Omit for an instrumental |
| `track_name` | string | none | The track's title, used only with `lyrics` |
| `source_sound_id` | string | none | Edit an existing sound instead of rendering fresh. The result's `parent_id` is this sound |
| `edit` | `extend` / `cover` / `repaint` | none | What to do with `source_sound_id` |
| `edit_options` | object | none | Options for the edit, listed with the edits |

The three edits:

| `edit` | Result | Options |
|---|---|---|
| `extend` | Continues the source so the result is `duration_s` long, which must exceed the source. The original stays intact at the start | none |
| `cover` | Re-renders the source in the style of `prompt` (and `lyrics`) at the source's length | `cover_strength` 0–1: 1 stays close to the source |
| `repaint` | Regenerates the span from `repaint_start_s` to `repaint_end_s` | Both bounds required; `repaint_mode` (`balanced`, `conservative`, `aggressive`) and `repaint_strength` 0–1 optional |

`lyrics` is ignored by a model that does not take lyrics. An `edit` on a model that does not support it fails with an
error. `list_models` reports both as `supports`. In the shipped catalogue the ACE-Step models support lyrics, extend,
cover and repaint, and MiniMax Music 3 supports lyrics only.

Arguments for two takes of a three-second effect:

```json title="soundbox.generate arguments"
{
  "prompt": "heavy wooden door slamming in a stone corridor",
  "duration_s": 3,
  "variations": 2,
  "tags": ["door", "dungeon"]
}
```

## `soundbox.separate`

Splits a library sound into its stems (vocals, drums, bass, other), each saved as its own sound with its own absolute
path. **Blocks until the audio is on disk.** Needs a separation model installed: `task: "sep"` in `list_models`.

| Argument | Type | Default | Notes |
|---|---|---|---|
| `sound_id` | string | required | The library sound to split |
| `model` | string | installed separator | Prefers one already loaded |
| `stems` | string[] | all | Which stems to keep, e.g. `["vocals"]`. A name nothing answers to is reported back, not dropped |
| `rest` | `discard` / `merge` | `discard` | What happens to the stems not named. `merge` sums them into one "rest" sound: the original minus what you took out. Ignored when `stems` is omitted |

## `soundbox.enhance_prompt`

Rewrites a vague prompt ("scary sound") into one or more concrete ones. It returns the rewrites and a few suggested
library tags, which go in `generate`'s `tags`, not in the prompt.

| Argument | Type | Default | Notes |
|---|---|---|---|
| `prompt` | string | required | 1–2,000 characters |
| `n` | integer | `1` | 1–5 variations |
| `category` | `sfx` / `music` | `sfx` | Which kind of model the prompt is for |
| `lyrics` | boolean | none | True when the prompt sets the genre for a model that will sing lyrics |
| `model` | string | none | The id you intend to generate with, so the rewrite follows that model's prompting conventions |

It requires the prompt assistant to be on, local or external. When it is off, the tool returns a plain-text explanation
instead of an error; surface that reply to the user.

## `soundbox.list_models`

No arguments. Returns every model, generation and otherwise, with its status and licence.

| Field | Meaning |
|---|---|
| `task` | `gen` for `generate`, `tts` for the speech tools, `sep` for `separate`. Calling a model on the wrong surface is refused |
| `commercial_use` | `yes`, `no` or `conditional`. Check it before generating for a commercial project |
| `max_duration_s` | The longest `duration_s` the model accepts |
| `supports` | Six booleans for `generate`'s optional arguments: `negative_prompt`, `seed`, `lyrics`, `extend`, `cover`, `repaint` |
| `delivery` | Text-to-speech models only: the parameters the model accepts, each with its range and default |

`delivery` is read from audio.cpp's own parameter table. Use these names: audio.cpp accepts unknown options silently, so
a name taken from a model card raises no error and has no effect. A model with no `delivery` list has no such
parameters, and only its text and voice control the output.

The stdio bridge returns the same `supports` flags.

## `soundbox.list_sounds`, `get_sound`, `delete_sound`

| Tool | Arguments | Returns |
|---|---|---|
| `list_sounds` | `q` (matches prompt or name), `tag`, `voice_id`, `limit` (1–100, default 20) | Matching sounds |
| `get_sound` | `sound_id` | One sound with its absolute path |
| `delete_sound` | `sound_id` | `Deleted <SOUND_ID>` |

Searching before generating is usually faster than regenerating. `voice_id` answers "what has this voice already said"
without re-reading it; a multi-voice dialogue is not filed under any one speaker.

> [!CAUTION]
> `delete_sound` **permanently** removes the row and the file on disk. Sounds derived from it are kept. A sound that is
> on a story's timeline is refused with an error that names the story.

## `soundbox.search_docs`

Needs no studio open. Returns the sections of Mirli's README and `docs/` that match, each with its `source` file,
`heading` and `text`, so an agent can quote the manual instead of guessing.

| Argument | Type | Default |
|---|---|---|
| `query` | string | required |
| `limit` | integer | `4`, range 1–8 |
