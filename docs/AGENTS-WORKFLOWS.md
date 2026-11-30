# Sequence MCP calls

Call orders that work for the common jobs an agent does with Mirli. Each recipe assumes the agent is connected over
Streamable HTTP; the stdio bridge has only the sound tools. Arguments and results for every tool are in the
[MCP server reference](./MCP.md).

## Before you begin

- Mirli is running and the agent is connected. See [Connect an AI agent to Mirli](./CONNECT-AGENT.md).
- The agent can read files it is given a path to. Results carry absolute paths on the machine Mirli runs on.

## Make sound effects

1. Call `soundbox.list_models` and pick a model whose `task` is `gen`. If the user's project is commercial, pick one
   whose `commercial_use` is `yes`.
2. Optional: call `soundbox.list_sounds` with `q` set to the idea. The sound may already exist.
3. Call `soundbox.generate` with a physical description, a `duration_s` within the model's `max_duration_s`, and
   `variations` for several takes in one call.

   The result's `sounds` each carry a `path`.

4. Copy the chosen file into the project with the agent's own file tools.

If `generate` fails because no model is installed, tell the user to download one on the **Models** page. A retry gets
the same error.

## Voice a scene

1. Call `soundbox.list_voices` and cast each character to a voice `id`.
2. Call `soundbox.list_models` and read the `delivery` list of each voice's `model_id`.
3. Call `soundbox.create_story` with a `title`, and a `delivery` for the whole script if it needs one.

   The result carries the `story_id` and an `open_in_studio` link.

4. Call `soundbox.add_lines` with every line in order: `text`, `speaker`, `voice_id`, and a per-line `delivery` for any
   exception. Use `{"kind": "pause", "duration_s": 0.6}` for a beat of silence.
5. Call `soundbox.speak_story` with the `story_id` and no `model`, so each line is read on its own voice's model.

   This blocks until every line is read, which can take minutes. The result's `notes` says when a voice's model was
   not installed and another model read the line; pass that on to the user.

6. Call `soundbox.get_story` and check that every line has `voiced: true`.
7. Give the user the `open_in_studio` link.
8. Optional: call `soundbox.export_story` for one mixed file.

> [!WARNING]
> Lines appended together to a lane that already has audio all get the same `start_s`, because a spoken line has no
> length until it is read. In a new story this does not happen. When appending to a voiced lane, give each line its own
> `start_s`, or move the lines with `soundbox.update_line` after `speak_story`.

Stage directions written into `text`, such as `(whispering)`, are read aloud. Put performance in `delivery`.

## Rework a line

1. Call `soundbox.update_line` with the new `text`, `voice_id` or `delivery`.

   The old audio stays until the line is read again.

2. Call `soundbox.speak_story` with the `story_id`. Only lines without audio are read, so add `regenerate: true` only
   when every line should be read again.

## Mix a lane

1. Call `soundbox.get_story` to see the lanes and what is on them.
2. Call `soundbox.mix_track` to name, mute, solo or set the gain of a lane.
3. Call `soundbox.add_device` to put an effect on a lane, then `soundbox.set_device` with the returned `device` id to
   change it.

Devices are heard in the studio's playback only. If the user is about to export, tell them `export_story` mixes without
the devices.

## Edit the studio the user has open

1. Call `soundbox.studio_context`. Use only the lane numbers, clip ids and voice ids it returns.
2. Call `soundbox.studio_apply` with the actions and a short `summary` in the user's words. The actions are in the
   [studio action vocabulary](./AGENTS-STUDIO-ACTIONS.md).
3. If the result's `held_deletes` is more than 0, ask the user, then send the same deletes with `allow_delete: true`.
4. If you sent `generate_clip` or `speak_lines`, call `soundbox.studio_context` again after a few seconds to see the
   clips fill in.

## Do a sound pass over a project

1. Read the project's code or design and list every event that needs a sound: interactions, impacts, ambience, UI.
2. For each event, follow [Make sound effects](#make-sound-effects), and name the files after the events.
3. Wire each file into the project where its event fires.

The `soundbox-sound-pass` skill holds the full method. See [Skills and call logs](./MCP-SKILLS.md#skills).

## What's next

- [About Mirli for agent authors](./AGENTS-ABOUT.md): why the server behaves as it does.
- [Studio action vocabulary](./AGENTS-STUDIO-ACTIONS.md): every action `studio_apply` takes.
