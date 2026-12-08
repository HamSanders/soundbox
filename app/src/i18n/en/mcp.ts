/**
 * Strings for the /mcp page (site/src/routes/mcp.tsx) and the per-client
 * setup cards it shares with /docs/mcp (app/src/components/mcp-clients.tsx).
 *
 * The client setup data itself (steps, snippets, config paths, caveats) lives
 * in content/mcp/clients.ts and stays English, as do the tool names and
 * blurbs from content/mcp/tools.ts, the model taglines and the worked-example
 * chat.
 */
export default {
  seo: {
    title: "MCP Server for Audio Generation: SFX, Music, Speech | Mirli",
    description:
      "Connect Claude Code, Claude Desktop, Cursor or any MCP client to Mirli in one line. Sound effects, music and speech are generated on your own GPU and returned as absolute file paths. No API key, no account, no per-generation billing.",
    imageAlt: "The one command that connects Claude Code to Mirli's MCP server",
  },
  hero: {
    eyebrow: "MCP server",
    title: "An MCP server for audio generation",
    lede: "Sound effects, music and speech, generated on your own machine and handed back as file paths your agent can use. One line connects Claude, Cursor, VS Code, Codex or any MCP client.",
    /** The ticks under the lede. */
    facts: {
      noKey: "No API key or account",
      free: "Free per generation",
      gpu: "Runs on your GPU",
      paths: "Returns file paths",
    },
    download: "Download Mirli",
    reference: "Tool reference",
    running:
      "Mirli has to be running: the server lives inside the app, on <code>127.0.0.1:17494</code>. Nothing leaves your machine.",
  },
  setup: {
    title: "Set up your client",
    intro:
      "Install and start Mirli first (<install>the install guide</install> covers downloading model weights). There is no separate daemon: if the app is running, the server is up. Then pick your client. Every entry was checked against that vendor's own MCP docs, linked at the bottom of each.",
    /** `{prompt}` is the example request, which stays in English. */
    then: "Then ask for a sound in plain language, for example: “{prompt}”",
  },
  path: {
    title: "What comes back is a path",
    body: "Every result from <code>soundbox.generate</code> carries an absolute filesystem path to a WAV on your disk. The agent has no base64 to decode, no signed URL that expires, and no id to exchange for bytes in a second call. Its next step is ordinary shell work:",
    copy: "Copy the ffmpeg example",
    why: "This works because the agent and Mirli run on the same machine and share a filesystem.",
  },
  example: {
    title: "A worked example",
    intro: "One turn with one tool call, producing one file, as it appears in your agent's chat.",
    /** The chat itself stays in English: it is what was typed to the agent and what it said. */
    hear: "Hear a door like it",
    caption:
      "The second step is an ordinary shell copy, because the first step returned a path on the same disk. The chat wording is written for this illustration; the call and its result shape are real.",
    longer: "For a longer run, see <post>Claude Code making six sounds for a Godot game</post>, with the real calls, a jingle that failed and the retake.",
  },
  skills: {
    title: "Skills",
    body: "Mirli also ships three agent skills. One makes single sound effects, one writes and voices scenes and stories, and one does a full sound pass: it reads a game's code, works out every sound it needs, generates them and wires them in. Install them from the app's Agents page, or with <code>soundbox skills install</code>, and Claude Code picks them up. Cursor and Codex take the same skills. <docs>How skills work</docs>.",
  },
  tools: {
    title: "The tools your agent gets",
    intro:
      "{tools} of them, in {groups} groups. Arguments, defaults and return shapes are in <reference>the tool reference</reference>.",
    slow: "slow",
    destructive: "destructive",
    /** `MCP_TOOL_GROUPS` in content/mcp/tools.ts, by id. Tool names stay as written. */
    groups: {
      sounds: {
        title: "Sounds",
        intro:
          "Make a sound effect and find it again. Every sound-shaped result carries an absolute path to a WAV on this machine, so the agent can use its ordinary file tools from there.",
      },
      voices: {
        title: "Voices",
        intro:
          "Spoken words take a separate path: soundbox.generate will not say them. speak is the one-off read. Put anything you want to keep and rework in a story.",
      },
      stories: {
        title: "Stories",
        intro:
          "A story is a script that persists. Each line has a position in time, can be re-read on its own, and persists after the conversation that made it.",
      },
      arrangement: {
        title: "Arrangement",
        intro:
          "The timeline underneath a story: which lane a clip is on, how loud it is, and what the studio shows when you open it.",
      },
      studio: {
        title: "The open studio",
        intro:
          "The studio as the person sees it right now: the playhead, the selection, the panels. Edits go through the studio's own controls, so each one is on their undo stack. Needs a studio open in the app.",
      },
      audiobooks: {
        title: "Audiobooks",
        intro:
          "A book is chapters, and each chapter is a story. Import a manuscript, tidy its text and chapters, cast it, fix pronunciations, voice it, lay music under it, then master and export it, all from an agent. A deleted book goes to the trash.",
      },
    },
  },
  models: {
    title: "The models it reaches",
    intro:
      "Mirli runs open-weight models locally and does not train its own. Each model's licence is shown before you download it. The output is yours, and the model's terms govern what you may do with it. <code>list_models</code> reports the same thing as <code>commercial_use</code>, so an agent can check before it generates.",
    /** The licence badges, by `CommercialUse`. */
    licence: {
      yes: "Commercial OK",
      conditional: "Commercial (conditional)",
      no: "Non-commercial",
      unknown: "Licence unconfirmed",
    },
  },
  faq: {
    title: "Questions",
    setup: "Set up your client",
    reference: "Read the tool reference",
    /** In page order; also the page's FAQ structured data. */
    items: {
      what: {
        question: "What is MCP?",
        answer:
          "The Model Context Protocol is an open standard for giving an AI agent tools it can call. Mirli runs an MCP server inside its own process, so an agent connected to it can generate sound effects, music and speech, and arrange them, without you leaving the conversation you are already in.",
      },
      clients: {
        question: "Which clients work with it?",
        answer:
          "Anything that speaks MCP. Claude Code, Codex, Devin and opencode take the URL in a single command; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue and Antigravity take it in a config file, and Cursor, VS Code, Goose and LM Studio also have one-click install links. Claude Desktop only runs stdio servers from its config, so it connects through the mcp-remote bridge. The setup section on this page has the exact steps for each.",
      },
      key: {
        question: "Do I need an API key?",
        answer:
          "No. There is no key and no account, because there is no auth and no cloud: the server listens on 127.0.0.1 and the agent runs on the same machine. Over HTTP there is nothing to install on the agent's side.",
      },
      cost: {
        question: "What does it cost per generation?",
        answer:
          "Nothing. Generation runs on your own GPU from open-weight models you have downloaded, so there is no per-second billing and no subscription for model access. Mirli itself is MIT-licensed.",
      },
      time: {
        question: "How long does a generation take?",
        answer:
          "Seconds to a minute, depending on the model and the length of the clip. The tool call blocks until the audio is written to disk, so the agent receives a finished file and has no job id to poll.",
      },
      commercial: {
        question: "Can I use the output commercially?",
        answer:
          "It depends on the model. Each model's licence is stated on its page, and the list_models tool reports commercial_use as yes, no or conditional, so an agent working on something commercial can check before it generates.",
      },
      leaves: {
        question: "Does anything leave my machine?",
        answer:
          "No. The weights are on your disk, the inference runs on your machine, and the WAV is written to your filesystem.",
      },
      ownAgent: {
        question: "Can I use it with my own agent?",
        answer:
          "Yes. Any MCP client can connect over HTTP with the same URL; nothing in the server is Claude-specific. To skip MCP, call the HTTP API that the same local server exposes.",
      },
      open: {
        question: "Do I need to keep the app open?",
        answer:
          "Yes. The MCP server runs inside the main Mirli process, so there is no separate daemon to start. If the app is running, the tools are available. If it is not, the tools return an actionable error; they do not start a second copy that would compete for the GPU.",
      },
    },
  },
  /**
   * app/src/components/mcp-clients.tsx, the per-client setup cards. /docs/mcp
   * shows them too, in English. Client and vendor names stay as written.
   */
  clients: {
    picker: "MCP client",
    formerlyTitle: "{name} (formerly {formerly})",
    serverUrl: "Server URL",
    copyUrl: "Copy the MCP server URL",
    fullSetup: "Full {name} setup",
    needsNode: "Needs Node.js for the stdio bridge",
    formerly: "formerly {formerly}",
    http: "connects over HTTP directly",
    bridge: "connects through a stdio bridge",
    configLives: "Where the config lives",
    checkWorked: "Check it worked",
    clientList: "The MCP client list",
    vendorDocs: "{name}'s MCP docs",
  },
};
