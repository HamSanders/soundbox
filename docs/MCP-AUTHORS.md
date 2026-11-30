# Agent behaviour, skills and telemetry

How the server behaves under an agent, the skills it ships for agents, and the records it keeps of what agents did.

## Behaviour

| Topic | Behaviour |
|---|---|
| Queueing | Jobs run one at a time on the one GPU. Five parallel `generate` calls are queued and run one after another. `variations` gives several takes of one prompt in one call |
| No model installed | A normal state, not a transient one. `generate` returns an error telling the user to download a model from the **Models** page; a retry returns the same error. A model that is installed but not loaded is loaded by the call |
| Prompts | The models respond to physical description (material, action, space) and ignore mood words. "Scary sound" produces noise; "low metallic groan of a ship's hull under pressure, distant, reverberant" produces something usable. Several short clips layered usually sound better than one long generation. `enhance_prompt` with the target `model` rewrites a vague prompt in that model's style |
| Licences | Per model. Some forbid commercial use: `commercial_use` in `list_models` is `yes`, `no` or `conditional` |
| Speech | `speak_story` reads one line at a time and blocks until every silent line is read: minutes on a long script. See [Progress and timeouts](./MCP-CONNECT.md#progress-and-timeouts) |
| Stage directions | Text in brackets is read aloud. Performance goes in `delivery`. See [Delivery](./MCP-STORIES.md#delivery) |
| Deletion | `delete_sound` is permanent, `remove_track` removes everything on the lane, and `studio_apply` holds `delete_clip` unless `allow_delete` is true. `studio_apply`'s description tells the model to confirm a delete with the user first |

## Skills

Mirli ships agent skills under `server/skills/`. They tell a connected agent how to prompt and call these tools.

| Skill | What it teaches |
|---|---|
| `soundbox-sfx` | Prompting technique and tool usage for effects, foley and ambience |
| `soundbox-sound-pass` | Inventorying and generating every sound event a whole project needs |
| `soundbox-voice-story` | Writing, voicing and arranging spoken audio as a story |

Install them once per machine from a terminal; the three commands install for Claude Code, install for Cursor, and
list what is bundled and installed:

```bash
soundbox skills install
soundbox skills install --target cursor
soundbox skills list
```

The first installs to `~/.claude/skills/` and the second to `~/.cursor/skills/`. The **Install all skills** button on the Agents page's **Skills** tab does the same through
`POST /api/mcp/skills/install`, with Claude Code, Cursor and Codex (`~/.codex/skills/`) as targets. Re-running
overwrites, so reinstall after upgrading Mirli to keep them current.

## Watching what agents do

The **Agents** page in the app (`/#/agents`) shows every client that has connected: which agent, what it called,
whether it worked, how long it took and every sound it produced, updated live.

Every call the server handles is:

- **Attributed.** The MCP handshake's `clientInfo` (name and version) is captured automatically, with no header to
  add. Sounds made with `generate` are tagged with that identity (`Sound.source = "mcp"`,
  `Sound.client = "claude-code 2.1.0"`), and the Library can filter to what agents made. A `speak` read is tagged
  `source = "mcp"` without the client name. Story lines and exports are not tagged.
- **Logged.** One line per call in the server's log, and persisted for `GET /api/mcp/calls` and `GET /api/mcp/status`. To read the log
  lines:

  ```bash
  grep mcp ~/.mirli/soundbox-17494.log
  ```

  The file name carries the port the server runs on.
- **Optionally exported.** OpenTelemetry export is built in, with nothing extra to install. Set the collector in
  **Settings**, or with this `PATCH /api/settings` body:

  ```json title="PATCH /api/settings"
  {
    "otel_endpoint": "http://localhost:4318"
  }
  ```

  `OTEL_EXPORTER_OTLP_ENDPOINT` in the server's environment wins over the setting. Each call becomes a span carrying
  the client, session, tool, model and resulting sound ids on standard OTLP/HTTP: traces go to `<ENDPOINT>/v1/traces`
  and metrics to `<ENDPOINT>/v1/metrics`. This works with Jaeger, Tempo, Honeycomb, the OTel Collector, or anything
  else that speaks OTLP.

The call log endpoints are in the [HTTP API reference](./API.md).
