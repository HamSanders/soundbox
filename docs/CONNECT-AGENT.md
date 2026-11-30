# Connect an AI agent to Mirli

Connect Claude Code, Cursor, Codex or another AI assistant to Mirli so it can make sound for you: effects written
straight into your project, or a voiced scene laid out in the studio for you to keep editing. It all runs on your
computer, and every sound lands in your library.

## Before you begin

- Mirli is open. The connection is on whenever the app runs; there is nothing to turn on.
- Your assistant supports MCP servers. Every assistant in this guide does.

## Find the address

1. In the Mirli sidebar, click **Agents**.

   The **Agents** page opens, with the address in the **Connect an agent** card.

   ![The Agents page, with the Connect an agent card showing the MCP address and the Connected agents card listing three assistants](../site/public/docs/agents/connect.webp)

2. Under **Streamable HTTP (preferred)**, check the address. If it is not `http://127.0.0.1:17494/mcp`,
   use yours in the next section.

## Connect your assistant

1. Add Mirli to your assistant. Run the command, or add the entry to the file named on the tab. If the file already
lists other servers, add the `soundbox` entry next to them instead of replacing them.

The command or entry for each assistant:

```bash title="Claude Code"
claude mcp add --transport http -s user soundbox http://127.0.0.1:17494/mcp
```

```bash title="Codex"
codex mcp add soundbox --url http://127.0.0.1:17494/mcp
```

```json title="Cursor: ~/.cursor/mcp.json"
{
  "mcpServers": {
    "soundbox": {
      "url": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```json title="VS Code: .vscode/mcp.json"
{
  "servers": {
    "soundbox": {
      "type": "http",
      "url": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```json title="Claude Desktop: claude_desktop_config.json"
{
  "mcpServers": {
    "soundbox": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://127.0.0.1:17494/mcp"]
    }
  }
}
```

```json title="Antigravity: ~/.gemini/config/mcp_config.json"
{
  "mcpServers": {
    "soundbox": {
      "serverUrl": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```bash title="Devin Desktop"
devin mcp add soundbox http://127.0.0.1:17494/mcp
```

```json title="Zed: settings.json"
{
  "context_servers": {
    "soundbox": {
      "url": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```json title="Cline: cline_mcp_settings.json"
{
  "mcpServers": {
    "soundbox": {
      "type": "streamableHttp",
      "url": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```yaml title="Goose: ~/.config/goose/config.yaml"
extensions:
  soundbox:
    name: soundbox
    type: streamable_http
    uri: http://127.0.0.1:17494/mcp
    enabled: true
    timeout: 300
```

```json title="LM Studio: mcp.json"
{
  "mcpServers": {
    "soundbox": {
      "url": "http://127.0.0.1:17494/mcp"
    }
  }
}
```

```bash title="opencode"
opencode mcp add soundbox --url http://127.0.0.1:17494/mcp
```

```yaml title="Continue: config.yaml"
mcpServers:
  - name: soundbox
    type: streamable-http
    url: http://127.0.0.1:17494/mcp
```

For any other assistant, add a remote or HTTP server with the address.

2. If your assistant is in this table, do what it says:

   | Assistant | What to do |
   |---|---|
   | Claude Desktop | Install [Node.js](https://nodejs.org) first. Open the file with **Settings > Developer > Edit Config**. Its **Connectors** page cannot reach Mirli. |
   | Cursor | In **Cursor Settings > MCP**, turn on `soundbox`. |
   | VS Code | Switch Copilot Chat to Agent mode. |
   | Cline | Open the file with **MCP Servers > Configure**. Keep the `type` line, or Cline cannot connect. |

3. Quit your assistant completely and start it again, so it loads the new server.

The [Mirli MCP page](https://mirli.app/mcp) has one-click install links for Cursor, VS Code, Goose and LM Studio.

## Check the connection

1. Ask your assistant to "list Mirli's models".

   The assistant answers with the models you have installed.

2. In Mirli, go to the **Agents** page.

   Your assistant appears in **Connected agents**, and its request appears in **Recent calls** with a tick. A cross
   means it failed; click the row to see the error.

If **Connected agents** still says **No agent has connected yet**, see
[Troubleshoot the connection](#troubleshoot-the-connection).

## Install the skills

Skills are instruction files that teach an assistant to write good sound prompts, check licences, voice a script and
do a sound pass over a whole project.

1. On the **Agents** page, click the **Skills** tab.

   ![The Skills tab on the Agents page, with the assistant list and the Install all skills button](../site/public/docs/agents/skills.webp)

2. In the list, select your assistant: **Claude Code**, **Cursor** or **Codex**. An assistant marked **(not found)**
   is not installed on this computer.
3. Click **Install all skills**.
4. Optional: after each Mirli update, click **Install all skills** again so the skills match the new version.

## Ask for your first sound

1. Ask your assistant for a sound, describing what makes it. For example:

   ```text
   Make three takes of a wooden crate breaking, two seconds each,
   and copy the best one into assets/sfx.
   ```

   The assistant waits while Mirli renders, then the sounds appear in your library.

> [!TIP]
> Describe the material, the action and the space. "Low metallic groan of a ship's hull under pressure, distant" works
> far better than "scary sound".

Other requests that work well:

- "Go through this game's code, list every event that needs a sound, and make them all."
- "Write a short scene between a guard and a thief, cast it to my saved voices and open it in the studio."

Mirli makes one sound at a time, so ten sounds take ten times as long as one.

## Troubleshoot the connection

| Problem | What to do |
|---|---|
| The assistant says it cannot reach the server | Open Mirli and try again. |
| It still cannot connect | Compare the address with the **Agents** page, including the port, with no slash at the end. |
| The `soundbox` tools don't appear | Quit the assistant completely and start it again. |
| The **Agents** page says **This server doesn't offer agent connections** | This is a hosted copy of Mirli. Agents connect only to Mirli on your own computer. |
| Long music stops partway | Ask for a shorter clip, or raise the assistant's tool timeout. |

## What's next

- [About AI agents in Mirli](./AGENTS.md): what an assistant can do, and when to use the HTTP API instead.
- [The studio](./STUDIO.md): edit what your assistant arranged.
- [MCP server reference](./MCP.md): every tool and argument, for developers building on Mirli.
