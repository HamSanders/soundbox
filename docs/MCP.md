# Using Mirli from an AI agent

Mirli exposes its generation pipeline over [MCP](https://modelcontextprotocol.io).
An agent can generate sound effects, music and speech as part of a larger
task, and arrange longer pieces on a timeline it can return to later.

The MCP server runs inside the main Mirli process at
`http://127.0.0.1:17494/mcp`, so Mirli has to be running for a client to
connect. There is no separate daemon to start.

## Connecting

### HTTP (preferred)

Every client below talks to the same URL, `http://127.0.0.1:17494/mcp`, over
Streamable HTTP. There is no auth to configure unless the server was started
with an access token (see [stdio](#stdio) below). Use the URL without a
trailing slash. Mirli answers on `/mcp` directly and never redirects, so
clients that don't follow a 307 on POST work.

Each entry links to the vendor's own instructions, which it was last checked
against in November 2026. The same instructions, with one-click install links,
are on the site's MCP page.

#### Claude Code

See the [vendor's instructions](https://code.claude.com/docs/en/mcp).

```bash
claude mcp add --transport http soundbox http://127.0.0.1:17494/mcp
```

Add `--scope user` to make it available in every project. In a hand-written `.mcp.json`, `type` is
required: `{"mcpServers":{"soundbox":{"type":"http","url":"http://127.0.0.1:17494/mcp"}}}`.

#### Claude Desktop

See the [vendor's instructions](https://modelcontextprotocol.io/docs/develop/connect-local-servers).

`claude_desktop_config.json` takes stdio servers only, and Settings →
Connectors connects from Anthropic's cloud, which cannot reach 127.0.0.1. Use
the `mcp-remote` bridge (needs Node.js), or Mirli's own bridge below:

```json
{"mcpServers":{"soundbox":{"command":"npx","args":["-y","mcp-remote","http://127.0.0.1:17494/mcp"]}}}
```

The file is in `%APPDATA%\Claude\` (Windows),
`~/Library/Application Support/Claude/` (macOS) or `~/.config/Claude/`
(Linux). Quit Desktop fully and reopen it after editing.

#### Cursor

See the [vendor's instructions](https://cursor.com/docs/context/mcp).

`~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{"mcpServers":{"soundbox":{"url":"http://127.0.0.1:17494/mcp"}}}
```

#### VS Code / GitHub Copilot

See the [vendor's instructions](https://code.visualstudio.com/docs/copilot/customization/mcp-servers).

```bash
code --add-mcp '{"name":"soundbox","type":"http","url":"http://127.0.0.1:17494/mcp"}'
```

Or run **MCP: Add Server** from the Command Palette and choose HTTP.
`.vscode/mcp.json` uses a `servers` key, not `mcpServers`.

#### Codex

See the [vendor's instructions](https://learn.chatgpt.com/docs/extend/mcp?surface=cli).

```bash
codex mcp add soundbox --url http://127.0.0.1:17494/mcp
```

Or in `~/.codex/config.toml`:

```toml
[mcp_servers.soundbox]
url = "http://127.0.0.1:17494/mcp"
```

#### Antigravity, formerly Gemini CLI

See the [vendor's instructions](https://antigravity.google/docs/mcp?tab=cli).

`~/.gemini/config/mcp_config.json` (or `.agents/mcp_config.json`):

```json
{"mcpServers":{"soundbox":{"serverUrl":"http://127.0.0.1:17494/mcp"}}}
```

Antigravity rejects `httpUrl`. The legacy Gemini CLI is the other way round:
it wants `httpUrl`, and `url` there means SSE. Its command is
`gemini mcp add --transport http soundbox http://127.0.0.1:17494/mcp`.

#### Devin Desktop, formerly Windsurf

See the [vendor's instructions](https://docs.devin.ai/cli/extensibility/mcp/configuration).

```bash
devin mcp add soundbox http://127.0.0.1:17494/mcp
```

Or `.devin/mcp_config.json`: `{"mcpServers":{"soundbox":{"url":"http://127.0.0.1:17494/mcp","transport":"http"}}}`.

#### Zed

See the [vendor's instructions](https://zed.dev/docs/ai/mcp).

Go to Settings → AI → MCP Servers → Add Remote Server, or add this to the
settings file:
`"context_servers": {"soundbox": {"url": "http://127.0.0.1:17494/mcp"}}`.

#### Cline

See the [vendor's instructions](https://docs.cline.bot/mcp/configuring-mcp-servers).

Open MCP Servers → Configure and add the entry below. Keep `type`, or Cline
falls back to SSE:
`{"mcpServers":{"soundbox":{"type":"streamableHttp","url":"http://127.0.0.1:17494/mcp"}}}`.

#### Goose

See the [vendor's instructions](https://goose-docs.ai/docs/getting-started/using-extensions).

Run `goose configure` and choose Add Extension → Remote Extension (Streamable
HTTP), or add this to `~/.config/goose/config.yaml` (the key is `uri`):

```yaml
extensions:
  soundbox:
    name: soundbox
    type: streamable_http
    uri: http://127.0.0.1:17494/mcp
    enabled: true
```

#### LM Studio

See the [vendor's instructions](https://lmstudio.ai/docs/app/mcp).

In the Program tab choose Install → Edit mcp.json and add
`{"mcpServers":{"soundbox":{"url":"http://127.0.0.1:17494/mcp"}}}`.

#### opencode

See the [vendor's instructions](https://opencode.ai/docs/mcp-servers/).

```bash
opencode mcp add soundbox --url http://127.0.0.1:17494/mcp
```

Remote servers default to OAuth in opencode; Mirli has none, so set
`"oauth": false` if you write the entry by hand.

#### Continue

See the [vendor's instructions](https://docs.continue.dev/customize/deep-dives/mcp).

```yaml
mcpServers:
  - name: soundbox
    type: streamable-http
    url: http://127.0.0.1:17494/mcp
```

#### Anything else

Add a remote server with the URL and the Streamable HTTP transport. If the
client only speaks stdio, wrap it with `npx -y mcp-remote http://127.0.0.1:17494/mcp`.

### stdio

Use the stdio bridge for clients that only speak stdio. It is a thin proxy
onto the running server. It does not load models, so there is never a second copy of a model on
your GPU.

```json
{
  "mcpServers": {
    "soundbox": {
      "command": "node",
      "args": ["/absolute/path/to/soundbox/server/dist/mcp/stdio.js"]
    }
  }
}
```

Use the absolute path to the script. Neither `npx soundbox-mcp` nor a bare
`soundbox-mcp` works: the package is private, so npx cannot fetch it, and
`npm install` links the `soundbox-mcp` bin only into the checkout's own
`node_modules/.bin`, which is not on the `PATH` your editor starts an MCP
server with.

`server/dist/mcp/stdio.js` exists only after `npm run build` (or
`npm run build --workspace server`); a fresh clone does not have it.

The **Agents** page shows the command (`node` followed by the resolved path to
`stdio.js`) for the install you are running. Copy it from there.

The bridge covers six tools: `generate`, `enhance_prompt`, `list_models`,
`list_sounds`, `get_sound` and `delete_sound`. For `separate`, speech,
stories and arrangement, use the HTTP transport. Over the bridge a sound comes
back as the HTTP API's object, with a `file` URL such as `/files/<id>.wav` and
no absolute path, so use the HTTP transport when the agent needs a path.

Set `MIRLI_URL` if the server listens somewhere other than
`http://127.0.0.1:17494`, and `MIRLI_API_TOKEN` if that server requires an
access token. Over HTTP, send the token as a header instead:
`claude mcp add --transport http soundbox <url>/mcp --header "Authorization: Bearer <token>"`.
See [Access token](./INSTALL-REMOTE.md#access-token).

A client that reaches `/mcp` by any name other than `localhost`, `127.0.0.1` or
`[::1]` also needs that name in `MIRLI_ALLOWED_HOSTS` on the server, or the
endpoint answers `403`. This holds even when the server is bound to `0.0.0.0`.
See [Reverse proxy or another machine](./INSTALL-REMOTE.md#reverse-proxy-or-another-machine).

## Tools

There are twenty-seven tools in six groups: sounds, voices, stories,
arrangement, the open studio and documentation. The authority is `server/src/mcp/server.ts`: the `MCP_TOOLS` table for names and
descriptions, and the zod `inputSchema` on each `registerTool` call for
arguments. Where this file and that one disagree, that one is right.

### Sounds

#### `soundbox.generate`

Generates one or more sounds and saves them to the library. **Blocks until the
audio is written to disk**, which can be seconds to a minute depending on model
and length.

A long music render can outlast a client's tool-call timeout, and some clients
cut a call off at 60 seconds. If the request carries `_meta.progressToken`,
Mirli sends `notifications/progress` while the job runs: `progress` from 0
to 1 (`total: 1`) and the job's own `message` ("loading model", "sampling",
and so on). It sends one when the job moves, at most once a second, plus one
every 5 seconds while nothing moves, such as while weights load. A client that
resets its timeout on progress keeps the call alive this way. The same applies
to every tool that waits on a job: `speak`, `speak_story` (one bar across all
the lines it reads), `separate`, `export_story` and `open_in_studio`, over HTTP
and over the stdio bridge (which only has `generate`). A client that sends no
token gets no notifications. If the client neither sends a token nor resets on
progress, raise its tool timeout, or ask for a shorter `duration_s`.

| Argument | Type | Default | Notes |
|---|---|---|---|
| `prompt` | string | — | Describe material, action and space |
| `duration_s` | number | 5.0 | 0.5–300. A value above the model's `max_duration_s` (see `list_models`) is refused with an error |
| `model` | string? | loaded model | Falls back to the first installed one. A model that bills per render (an off-network custom endpoint) is never picked by default; name it to use it |
| `negative_prompt` | string? | — | Ignored by models that don't support it |
| `seed` | int? | random | For reproducibility |
| `variations` | int | 1 | 1–4 distinct takes |
| `tags` | string[]? | — | Library tags |
| `lyrics` | string? | — | Words for a lyrics-conditioned music model to sing |
| `track_name` | string? | — | The track's title, used with `lyrics` |
| `source_sound_id` | string? | — | Edit an existing sound instead of rendering fresh |
| `edit` | string? | — | `extend` / `cover` / `repaint`, paired with `source_sound_id` |
| `edit_options` | object? | — | `cover_strength` (0–1) for `cover`. For `repaint`: `repaint_start_s` and `repaint_end_s` (both required), `repaint_mode` and `repaint_strength` (0–1) |

Returns each sound with an **absolute filesystem path**, which the agent can
pass to ffmpeg or copy into a project.

`lyrics` is ignored by a model that does not take lyrics. An `edit` on a model
that does not support it fails with an error. `list_models` reports these
capabilities for each model as `supports` (`supports.lyrics`,
`supports.extend`, `supports.cover`, `supports.repaint`). In the shipped
catalogue the ACE-Step models support lyrics, extend, cover and repaint, and
MiniMax Music 3 supports lyrics only.

#### `soundbox.separate`

Splits a library sound into its stems (vocals, drums, bass, other), each saved
as its own sound with its own absolute path. **Blocks until the audio is on
disk.** Needs a separation model installed (`task: "sep"` in `list_models`).

| Argument | Type | Default | Notes |
|---|---|---|---|
| `sound_id` | string | — | The library sound to split |
| `model` | string? | installed separator | Prefers one already loaded |
| `stems` | string[]? | all | Which stems to keep, e.g. `["vocals"]`. A name nothing answers to is reported back, not dropped |
| `rest` | `discard` / `merge` | `discard` | What happens to the stems not named. `merge` sums them into one "rest" sound (the original minus what you took out). Ignored when `stems` is omitted |

#### `soundbox.enhance_prompt`

Rewrites a vague prompt ("scary sound") into one or more concrete ones. Takes
`prompt`, `n` (1–5), `category` (`sfx` / `music`), `lyrics` (a boolean: true
when the prompt sets the genre for a model that will sing lyrics) and `model`.
Pass the id you intend to generate with and the rewrite follows that model's
prompting conventions. It returns the rewrites and a few suggested library
tags, which go in `generate`'s `tags`, not in the prompt.

Requires the prompt assistant to be on, local or external. When it is off, the tool returns a
plain-text explanation instead of an error; surface that reply to the user.

#### `soundbox.list_models`

Models with status and licence, including `commercial_use` (`yes` / `no` /
`conditional`). Call it before generating anything for a commercial project.

Each model also carries `supports`, six true/false flags for the optional
arguments of `soundbox.generate`: `negative_prompt`, `seed`, `lyrics`, and the
`extend`, `cover` and `repaint` edits. The stdio bridge returns the same flags.

For a text-to-speech model it also returns `delivery`: the parameters that
model accepts, each with its range and default, read from audio.cpp's own
parameter table. Use these names. audio.cpp accepts unknown options silently,
so a name taken from a model card raises no error and has no effect. A model
with no `delivery` list has no such parameters; only its text and voice
control the output.

#### `soundbox.list_sounds` / `soundbox.get_sound` / `soundbox.delete_sound`

Search and manage the library. `list_sounds` takes `q`, `tag`, `voice_id` and
`limit`; searching before generating is usually faster than regenerating, and
`voice_id` answers "what has this voice already said" without re-reading it. `get_sound`
takes a `sound_id` and returns the one sound with its absolute path.
`delete_sound` takes a `sound_id` and **permanently** removes the row and the
file on disk. Sounds derived from it are kept. A sound that is on a story's
timeline is refused with an error that names the story.

### Voices

`soundbox.generate` does not produce speech. Use the voice tools below.

#### `soundbox.list_voices`

No arguments. Returns the saved voices a script can be read in. Call it before
writing a script so lines are cast to real voice ids. Each voice's `model_id` is
the model it was made on, and the one it is read with unless you pass `model`.

#### Which model reads a line

`speak` and `speak_story` pick a model per line, in this order:

1. `model`, when you pass it. Every line is read on it.
2. The line's voice's `model_id`, when that model is installed. A clone read on
   another family does not sound like the voice.
3. A ready text-to-speech model, preferring the one already loaded. This covers
   a line with no voice and a voice saved before voices carried a model. A
   model that bills per read is never picked here.

Lines cast to voices on different models are each read on their own. When a
voice's model is not installed, the line falls back to step 3 and the result
carries a `notes` entry saying so. `speak_story` returns `models`, a count of
lines read per model id; a `speak` dialogue across families returns the same
next to `model`.

#### `soundbox.speak`

One read, saved to the library. Takes `lines` (1–200 objects of `text`,
`voice_id`, `speaker`; several with different `voice_id`s make a dialogue),
`model`, `gap_s` (silence between lines, default 0.4), `name`, and `delivery`.
**Blocks until the audio is written.**

`speak` produces one finished WAV that cannot be edited afterwards. Use a story
for anything you want to keep, re-read or rearrange.

### Stories

A story is a persistent script. Each line has a position in time, can be voiced
individually, and stays in the library after the conversation ends.

#### `soundbox.create_story`

Takes `title` and `delivery`. Returns a summary with a `story_id` and an
`open_in_studio` URL. `add_lines`, `speak_story`, `delete_line`, `split_line`,
`remove_track` and `open_in_studio` return the same summary.

#### `soundbox.list_stories` / `soundbox.get_story`

`list_stories` takes `limit` (1–200, default 20), most recently worked on
first. `get_story` takes a `story_id` and returns every line: text, voice,
track, start, and whether it has been voiced yet. A clip placed from the
studio's MIDI panel also carries `midi`: its notes, tempo, dry instrument,
cover prompt and strength, whether it is the dry render or the cover, and the
`take_id` the two share. The notes are read-only over MCP; they are edited in
the studio's piano roll. The summary the other tools return omits the lines;
use `get_story` to read them.

#### `soundbox.add_lines`

Takes `story_id` and `lines` (1–200). Each line is a spoken line, a `pause` of
`duration_s` seconds, or an existing library `sound_id` placed on the
timeline. `track_index` picks the lane and `start_s` the position. Omit
`start_s` and the line starts where that track's last clip ends.

A spoken line has no length until it is voiced. In a new story that does not
matter, because the lines are laid end to end as they are read. Lines appended
together to a track that already has audio all get the same start, so give each
one a `start_s`, or move them with `update_line` after `speak_story`.

#### `soundbox.update_line`

Takes `line_id` plus whatever you are changing: `text`, `speaker`, `voice_id`,
`track_index`, `start_s`, `muted`, `gain_db`, `duration_s` (how much of the
clip plays), `trim_start_s` (how far into the source it begins), `delivery`.

Changing the words or the delivery does not re-read the line. The existing
audio stays until the line is voiced again.

#### `soundbox.speak_story`

Takes `story_id`, `model`, and `regenerate` (re-read lines that already have
audio, default false). Reads every silent line in its assigned voice, on that
voice's model, one at a time. **This is the slowest tool**: a forty-line script is forty reads.

#### `soundbox.delete_line` / `soundbox.split_line`

`delete_line` takes a `line_id` and removes it from the story; the audio it was
using stays in the library. `split_line` takes `line_id` and `at_s` (seconds
into the clip as it plays, after any trim) and produces two clips. The line
must already be voiced. The text stays with the first clip, since Mirli cannot
tell which words fall on each side of the cut.

#### `soundbox.export_story`

Takes `story_id`. Mixes the whole arrangement down to one sound, honouring
where each clip sits, its trim, its gain and whether it is muted. **Blocks**,
and returns the resulting sound with an absolute path.

### Arrangement

#### `soundbox.open_in_studio`

Takes `sound_id`, `separate` (split into stems first, default true), `stems`
(which ones get a track; omit for all) and `rest` (`discard` or `merge` the
ones you didn't name). Lays a library sound out on a timeline. Reuses stems the
sound already has instead of separating it again.

#### `soundbox.mix_track` / `soundbox.remove_track`

`mix_track` takes `story_id`, `track_index` and any of `name`, `muted`,
`soloed`, `gain_db`. These settings apply to the lane as a whole. With any
track soloed, only soloed tracks are heard. `remove_track` takes
`story_id` and `track_index` and **deletes the lane and everything on it**;
higher-numbered lanes move up one. Call `get_story` first if you are not certain what is
on it.

#### `soundbox.add_device` / `soundbox.set_device` / `soundbox.remove_device`

The studio's device rack, one lane at a time. `add_device` takes `story_id`,
`track_index`, `kind` (`compressor`, `eq`, `reverb`, `delay`, `distortion`,
`gate`, `limiter`, `autotune`) and optionally `params`, `bypassed` and
`position` (where in the chain, from 0; omit to add it last). The device starts
at its defaults, so `params` only needs the knobs you mean to change.

`set_device` takes `story_id`, `track_index`, `device` and either `params`,
`bypassed` or both. `device` is the id that `add_device` returned, or the kind
when the lane has only one device of that kind; with two EQs on a lane, the
error lists their ids. `bypassed: true` takes a device out of the signal path
and keeps its settings. `remove_device` takes the same `device` reference.

Knob values are in the units the device stores: seconds for times (an attack of
6 ms is `0.006`), dB for levels and thresholds, `0`–`1` for mixes. The ranges
and defaults are in the `params` description of the tool's input schema, from
the same table the rack is built from. A value past the end of a knob's range
lands at the end, and the result lists it under `clamped`. A knob the device
does not have is an error rather than being ignored.

Every call returns the lane's whole chain, so the next call can use an id from
it. `soundbox.get_story` returns the chains too, under `tracks`. The studio
shows each change as it lands.

> Devices are heard in the studio's timeline playback. `export_story` mixes
> dry, without them.

### The open studio

These two work on the studio as it is on screen, not on the saved story. They
need Mirli open in a browser or the desktop app with a studio showing; the
server asks that tab and waits a few seconds for its answer.

#### `soundbox.studio_context`

Takes an optional `story_id` (omit it when one studio is open; with several
open, the error lists them). Returns the lanes (name, muted, soloed and the
effect kinds on the rack), every clip with its `id`, lane, start, length and
label (the line's words, or the sound's name), the playhead in seconds, the
selected clip ids and the voices a line can be cast to.

#### `soundbox.studio_apply`

Takes `actions`, and optionally `story_id`, `summary` (shown in the studio's
toast and history) and `allow_delete`. The actions are the vocabulary the
studio's own Chat panel uses: `set_track`, `rename_track`, `move_clip`,
`set_clip` (mute, text, speaker, voice, gain, fades, length, trim),
`delete_clip`, `add_clip`, `add_lines`, `speak_lines`, `add_device`,
`remove_device`, `set_device`, `generate_clip`, `show_panel` and
`start_recording`. The tool description has the shape of each.

Any clip action can take `select` instead of `clip_id` to mean many clips:
`{"scope": "all"}`, `{"scope": "selected"}`, `{"from_track": 2}` or
`{"matching": "vocal"}` (label contains), combined with AND.

Every action is checked against the live studio before anything is sent. An
action naming a clip, lane, voice or effect that is not there is dropped and
counted under `dropped`. `delete_clip` is held, and counted under
`held_deletes`, unless `allow_delete` is true. The studio applies what is left
through the same handlers a click uses, so each edit is on the user's undo
stack. Generating and reading lines run in the background: read the context
again to see the clips fill in.

### Documentation

#### `soundbox.search_docs`

Needs no studio open. Takes `query` and optionally `limit` (1–8, default 4). Returns the sections of
Mirli's README and `docs/` that match, each with its `source` file, `heading`
and `text`.

### Delivery

Set how a line is performed with `delivery`, not in the text. Writing
`(whispering)` into a line makes the model say the word "whispering" aloud.
Pass `delivery` at the level it applies to:

| Where | Applies to |
|---|---|
| `soundbox.create_story` | Every line in the story that doesn't override it |
| `soundbox.add_lines` | One line, set as it is written |
| `soundbox.update_line` | One line, afterwards. `{}` puts it back on the story's |
| `soundbox.speak` | The whole one-off read |

The narrowest level wins: a line's own delivery overrides the story's. Changing
a delivery does not re-read anything; voice the line again to hear it.

## Watching what your agents do

Open the **Agents** page in the app (`/#/agents`) to see every client that has
connected: which agent, what it called, whether it worked, how long it took,
and every sound it produced, updated live. It also shows the endpoint and
stdio command above, and the bundled skills below.

Every call the server handles is:

- **Attributed.** The MCP handshake's `clientInfo` (name + version) is
  captured automatically, with no header to add. Sounds made with
  `soundbox.generate` are tagged with that identity
  (`Sound.source = "mcp"`, `Sound.client = "claude-code 2.1.0"`), and the
  Library can filter to what agents made. A `soundbox.speak` read is tagged
  `source = "mcp"` without the client name, and story lines and exports are
  not tagged.
- **Logged.** One line per call in the server's log (`grep mcp
  ~/.mirli/soundbox-17494.log`, or whatever port you run on), and persisted to `GET /api/mcp/calls` /
  `GET /api/mcp/status` for the app or your own tooling to read.
- **Optionally exported.** OpenTelemetry export is built in, with nothing extra
  to install. Set `otel_endpoint` with `PATCH /api/settings`:

  ```json
  { "otel_endpoint": "http://localhost:4318" }
  ```

  or set `OTEL_EXPORTER_OTLP_ENDPOINT` in the server's environment, which wins
  over the setting. Each call becomes a span carrying the client, session,
  tool, model and resulting sound ids on standard OTLP/HTTP: traces go to
  `<endpoint>/v1/traces` and metrics to `<endpoint>/v1/metrics`. This works
  with Jaeger, Tempo, Honeycomb, the OTel Collector, or anything else that
  speaks OTLP.

## Skills

Mirli ships agent skills under `server/skills/`:
`soundbox-sfx` (prompting technique, tool usage), `soundbox-sound-pass`
(inventorying and generating every sound event a whole project needs) and
`soundbox-voice-story` (writing, voicing and arranging spoken audio as a
story). They tell a connected agent how to prompt and call these tools.

Install them once per machine:

```bash
soundbox skills install                  # -> ~/.claude/skills/
soundbox skills install --target cursor  # -> ~/.cursor/skills/
soundbox skills list                     # see what's bundled/installed
```

or click **Install all skills** on the Agents page, which calls
`POST /api/mcp/skills/install`. Re-running overwrites, so reinstall after
upgrading Mirli to keep them current.

## Notes for agent authors

**Generation is serialised.** There is one GPU, so jobs run one at a time. Five parallel
`generate` calls are queued and run one after another. Use `variations` for
several takes of the same idea.

**Having no model installed is a normal state.** `generate` then returns an
error telling the user to download one from the Models page. Surface it instead
of retrying. A model that is installed but not loaded is loaded by the call.

**Prompt style matters more than parameters.** These models respond to physical
description (material, action, space) and ignore mood words. "Scary sound"
produces noise. "Low metallic groan of a ship's hull under pressure, distant,
reverberant" produces something usable. Several short clips layered in an
editor usually sound better than one long generation.

**Licences are per-model and some forbid commercial use.** If the user's
project is commercial, prefer a model whose `commercial_use` is `yes`.
