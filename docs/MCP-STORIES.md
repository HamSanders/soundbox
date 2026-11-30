# Speech and stories over MCP

Spoken words take a separate path from `soundbox.generate`, which will not say them. `speak` is a one-off read. A
story is a persistent script: each line has a place in time, can be re-read on its own, and stays in the library after
the conversation ends. Use a story for anything you want to keep, re-read or rearrange.

## Voices

| Tool | Arguments | What it does |
|---|---|---|
| `soundbox.list_voices` | none | The saved voices a script can be read in. Each voice's `model_id` is the model it was made on |
| `soundbox.speak` | `lines`, `model`, `gap_s`, `name`, `delivery` | One read, saved to the library. **Blocks until the audio is written** |

Call `list_voices` before writing a script, so lines are cast to real voice ids.

`speak` takes:

| Argument | Type | Default | Notes |
|---|---|---|---|
| `lines` | `{ text, voice_id?, speaker? }[]` | required | 1–200. Several lines with different `voice_id`s make a dialogue |
| `model` | string | per line | A text-to-speech model for every line. See [Which model reads a line](#which-model-reads-a-line) |
| `gap_s` | number | `0.4` | Silence between lines, 0–5 |
| `name` | string | none | The resulting sound's name in the library |
| `delivery` | object | none | How to read it. See [Delivery](#delivery) |

`speak` produces one finished WAV that cannot be edited afterwards.

### Which model reads a line

`speak` and `speak_story` pick a model per line, in this order:

1. `model`, when you pass it. Every line is read on it.
2. The line's voice's `model_id`, when that model is installed. A clone read on another family does not sound like the
   voice.
3. A ready text-to-speech model, preferring the one already loaded. This covers a line with no voice and a voice saved
   before voices carried a model. A model that bills per read is never picked here.

Lines cast to voices on different models are each read on their own. When a voice's model is not installed, the line
falls back to step 3 and the result carries a `notes` entry saying so; pass that on to the user. `speak_story` returns
`models`, a count of lines read per model id; a `speak` dialogue across families returns the same next to `model`.

## Delivery

Set how a line is performed with `delivery`, not in the text. Writing `(whispering)` into a line makes the model say
the word "whispering" aloud. The names are per model family, and `list_models` returns them as `delivery`. An unknown
name is ignored silently rather than rejected, so take them from there.

| Where | Applies to |
|---|---|
| `soundbox.create_story` | Every line in the story that doesn't override it |
| `soundbox.add_lines` | One line, set as it is written |
| `soundbox.update_line` | One line, afterwards. `{}` puts it back on the story's |
| `soundbox.speak` | The whole one-off read |

The narrowest level wins: a line's own delivery overrides the story's. Changing a delivery does not re-read anything;
voice the line again to hear it.

## Stories

| Tool | Arguments | What it does |
|---|---|---|
| `soundbox.create_story` | `title`, `delivery` | Start an empty story |
| `soundbox.list_stories` | `limit` (1–200, default 20) | Stories, most recently worked on first |
| `soundbox.get_story` | `story_id` | Every line, plus each touched track's mix and device chain |
| `soundbox.add_lines` | `story_id`, `lines` | Append spoken lines, pauses or library sounds |
| `soundbox.update_line` | `line_id` and the fields to change | Words, voice, delivery, position, gain, mute, trim |
| `soundbox.speak_story` | `story_id`, `model`, `regenerate` | Read every silent line. **The slowest tool** |
| `soundbox.delete_line` | `line_id` | Remove a line. Its audio stays in the library |
| `soundbox.split_line` | `line_id`, `at_s` | Cut a voiced line into two clips |
| `soundbox.export_story` | `story_id` | Mix the arrangement down to one sound. **Blocks** |

`create_story`, `add_lines`, `speak_story`, `delete_line`, `split_line`, `remove_track` and `open_in_studio` return the
same summary: `story_id`, `title`, the counts `lines`, `pauses` and `voiced`, `tracks` when there is more than one,
`duration_s`, the story's `delivery` when set, and an `open_in_studio` URL that opens the story in the app. Use `get_story` to read the lines themselves.

### `get_story`

Each line carries its text, voice, track, start, and whether it has been voiced yet. A clip placed from the studio's
MIDI panel also carries `midi`: its notes, tempo, dry instrument, cover prompt and strength, whether it is the dry
render or the cover, and the `take_id` the two share. The notes are read-only over MCP; they are edited in the
studio's piano roll.

### `add_lines`

`lines` holds 1–200 entries. Each is one of three kinds:

| Kind | Fields |
|---|---|
| Spoken line | `text`, `speaker`, `voice_id`, `delivery` |
| Pause | `kind: "pause"`, `duration_s` |
| Library sound | `sound_id` |

Any of them can take `track_index` (the lane) and `start_s` (the position). Omit `start_s` and the line starts where
that track's last clip ends.

> [!WARNING]
> A spoken line has no length until it is voiced. In a new story that does not matter, because the lines are laid end
> to end as they are read. Lines appended together to a track that already has audio all get the same start, so give
> each one a `start_s`, or move them with `update_line` after `speak_story`.

Arguments for two cast lines with a beat between them:

```json title="soundbox.add_lines arguments"
{
  "story_id": "<STORY_ID>",
  "lines": [
    {
      "speaker": "Guard",
      "voice_id": "<GUARD_VOICE_ID>",
      "text": "Who goes there?"
    },
    { "kind": "pause", "duration_s": 0.6 },
    {
      "speaker": "Thief",
      "voice_id": "<THIEF_VOICE_ID>",
      "text": "Just the wind."
    }
  ]
}
```

`<STORY_ID>` comes from `create_story`, and the voice ids from `list_voices`.

### `update_line`

Takes `line_id` plus whatever you are changing:

| Field | Notes |
|---|---|
| `text`, `speaker`, `voice_id` | `speaker` and `voice_id` accept `null` |
| `track_index` | −16 to 16 |
| `start_s` | Position on the timeline |
| `muted` | boolean |
| `gain_db` | −40 to 24 |
| `duration_s` | How much of the clip plays. Shortens it without deleting audio |
| `trim_start_s` | How far into the source the clip begins |
| `delivery` | Overrides the story's. `{}` puts it back |

Changing the words or the delivery does not re-read the line. The existing audio stays until the line is voiced again.

### `speak_story`

Reads every silent line in its assigned voice, on that voice's model, one at a time. `regenerate: true` also re-reads
lines that already have audio (default `false`). A forty-line script is forty reads, so expect minutes.

### `split_line`

`at_s` is seconds into the clip as it plays, after any trim, and must be greater than 0. The line must already be
voiced. The text stays with the first clip, since Mirli cannot tell which words fall on each side of the cut.

### `export_story`

Mixes the whole arrangement down to one sound, honouring where each clip sits, its trim, its gain and whether it is
muted. Returns the resulting sound with an absolute path. It mixes dry: devices on the lanes are not applied.
