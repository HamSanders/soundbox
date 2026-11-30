# The studio over MCP

A story is also a timeline: lanes of clips, each lane with a mix and a device rack. Two groups of tools work on it. The
arrangement tools change the saved story and need nothing open. The open-studio tools work on the studio as the user
sees it right now, through its own controls.

## What the user sees

An agent can build and edit a story without the studio being open. When it is open, the agent's changes stream into
the page as they happen, with no refresh. While a tool is working on a story, the studio shows a notice and pauses
editing so the two cannot race; the work usually takes seconds.

`studio_apply` goes further: its edits run through the same handlers a click uses, so they land on the user's undo
stack. Device-rack changes and adding a track are not undoable, whoever makes them.

## Arrangement

| Tool | Arguments | What it does |
|---|---|---|
| `soundbox.open_in_studio` | `sound_id`, `separate`, `stems`, `rest` | Lay a library sound out on a new timeline, split into stems where possible. **Waits on the split** |
| `soundbox.mix_track` | `story_id`, `track_index`, `name`, `muted`, `soloed`, `gain_db` | Name, mute, solo or set the level of one lane |
| `soundbox.remove_track` | `story_id`, `track_index` | Delete a lane and everything on it |
| `soundbox.add_device` | `story_id`, `track_index`, `kind`, `params`, `bypassed`, `position` | Put a device on a lane's rack |
| `soundbox.set_device` | `story_id`, `track_index`, `device`, `params`, `bypassed` | Turn a device's knobs, or bypass it |
| `soundbox.remove_device` | `story_id`, `track_index`, `device` | Take a device off |

`track_index` runs from −16 to 16 and `gain_db` from −40 to 24.

### `open_in_studio`

`separate` (default `true`) splits the sound into stems first; it is ignored for a sound that is already a stem or an
edit. `stems` picks which ones get a track (omit for all), and `rest` either discards (default) or merges the ones you
didn't name onto one "rest" track. It reuses stems the sound already has instead of separating it again.

### `mix_track` and `remove_track`

These settings apply to the lane as a whole; the clips on it keep their own. With any track soloed, only soloed tracks
are heard.

> [!CAUTION]
> `remove_track` **deletes the lane and everything on it**, and higher-numbered lanes move up one. Call `get_story`
> first if you are not certain what is on it.

### The device rack

`kind` is one of eight: `compressor`, `eq`, `reverb`, `delay`, `distortion`, `gate`, `limiter`, `autotune`. A new
device starts at its defaults, so `params` only needs the knobs you mean to change. `position` is the place in the
chain, from 0; omit it to add the device last.

`device` in `set_device` and `remove_device` is the id `add_device` returned, or the kind when the lane has only one
device of that kind. With two EQs on a lane, the error lists their ids. `bypassed: true` takes a device out of the
signal path and keeps its settings.

Arguments that put a compressor on lane 2 with two knobs changed:

```json title="soundbox.add_device arguments"
{
  "story_id": "<STORY_ID>",
  "track_index": 2,
  "kind": "compressor",
  "params": {
    "threshold": -18,
    "attack": 0.02
  }
}
```

`<STORY_ID>` comes from `create_story`, `list_stories` or `open_in_studio`.

Knob values are in the units the device stores: seconds for times (an attack of 6 ms is `0.006`), dB for levels and
thresholds, `0`–`1` for mixes. The names, ranges and defaults are in the `params` description of each tool's input
schema, built from the same table as the rack. A value past the end of a knob's range lands at the end, and the result
lists it under `clamped`. A knob the device does not have is an error rather than being ignored.

Every call returns the lane's whole chain, so the next call can use an id from it. `get_story` returns the chains too,
under `tracks`.

> [!IMPORTANT]
> Devices are heard in the studio's timeline playback only. `export_story` mixes dry, without them. Tell the user if
> they are about to export.

## The open studio

`studio_context` and `studio_apply` need Mirli open in a browser or the desktop app with a studio showing. The server
asks that tab and waits a few seconds for its answer. Both take an optional `story_id`: omit it when one studio is open;
with several open, the error lists them.

### `studio_context`

Returns what the studio shows:

- the lanes, each with name, muted, soloed and the effect kinds on its rack
- every clip with its `id`, lane, start, length and label (the line's words, or the sound's name)
- the playhead in seconds and the selected clip ids
- the voices a line can be cast to

Read it before `studio_apply`: its ids are the only ones that will apply.

### `studio_apply`

| Argument | Notes |
|---|---|
| `actions` | Required. See [Actions](#actions) |
| `story_id` | Omit when one studio is open |
| `summary` | One line shown in the studio's toast and history |
| `allow_delete` | `delete_clip` actions are held unless this is true. Confirm with the user first |

#### Actions

The actions are the vocabulary the studio's own Chat panel uses. Each is an object with a `type`:

| `type` | Fields | What it does |
|---|---|---|
| `set_track` | `track_index`, `muted`, `soloed`, `gain_db` | Mute, solo or set a track's gain |
| `rename_track` | `track_index`, `name` | Give a track a name |
| `move_clip` | `clip_id`, `start_s`, `track_index` | Move a clip in time, onto another track, or both |
| `set_clip` | `clip_id`, `muted`, `text`, `speaker`, `voice_id`, `gain_db`, `fade_in_s`, `fade_out_s`, `duration_s`, `trim_start_s` | Mute a clip, rewrite or recast its line, set gain, fades and trim |
| `delete_clip` | `clip_id` | Remove a clip. Held unless `allow_delete` |
| `add_clip` | `track_index`, `start_s`, `text` | Write a new line onto a track at a time |
| `add_lines` | `lines` (spoken lines and `{"kind": "pause", "duration_s": 0.6}`) | Write several script lines and pauses, in order |
| `speak_lines` | `clip_ids` | Read written lines aloud |
| `add_device`, `remove_device` | `track_index`, `kind` | Put a device on a track's rack, or take it off |
| `set_device` | `track_index`, `kind`, `params` | Turn a device's knobs |
| `generate_clip` | `track_index`, `start_s`, `prompt` | Generate audio from a prompt and place it |
| `show_panel` | `panel` (`script`, `insert`, `library`, `history`, `sample`, `devices`), `open` | Open or close a panel |
| `start_recording` | none | Start a take |

#### Selecting many clips

Any clip action can take `select` instead of `clip_id` to mean many clips. The selectors combine with AND:

| `select` | Matches |
|---|---|
| `{"scope": "all"}` | Every clip |
| `{"scope": "selected"}` | The user's selection |
| `{"from_track": 2}` | Every clip on track 2 |
| `{"matching": "vocal"}` | Clips whose label contains the text |

Arguments that turn lane 2 down, name lane 1 and fade in every clip on lane 3:

```json title="soundbox.studio_apply arguments"
{
  "summary": "Quieter drums, named lanes",
  "actions": [
    { "type": "set_track", "track_index": 2, "gain_db": -6 },
    { "type": "rename_track", "track_index": 1, "name": "Narration" },
    { "type": "set_clip", "select": { "from_track": 3 }, "fade_in_s": 0.5 }
  ]
}
```

Every action is checked against the live studio before anything is sent. An action naming a clip, lane, voice or
effect that is not there is dropped and counted under `dropped`; `add_clip` may name the next free lane, and
`generate_clip` with an unknown lane goes on the next free one. `delete_clip` is held, and counted under
`held_deletes`, unless `allow_delete` is true. Generating and reading lines run in the background: read the context
again to see the clips fill in.
