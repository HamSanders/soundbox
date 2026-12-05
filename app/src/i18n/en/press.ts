/**
 * Strings for the /press page (site/src/routes/press.tsx).
 *
 * The facts (numbers, versions, file sizes, model and font names, addresses)
 * are the page's to fill in or are written as they are; only the words around
 * them are translated. Colour names (Dusk, Paper, Ink, Chalk, Beak) are the
 * brand's own token names and stay in English in the page.
 */
export default {
  seo: {
    title: "Press kit | Mirli",
    description:
      "Descriptions to quote, a fact sheet and downloadable films, screenshots and logos for anyone covering Mirli, the free app that generates sound effects, music and speech on your own computer.",
    imageAlt: "Mirli press kit",
  },
  hero: {
    eyebrow: "Press kit",
    title: "Mirli, for anyone writing or filming about it",
    lede: "Everything on this page is free to use in coverage of Mirli, and a credit is appreciated. The numbers come from the README, the model catalog and runs measured on one machine, and each file below downloads directly.",
    videos: "Videos",
    contact: "Contact",
  },
  describe: {
    title: "In a sentence",
    body: "Quote either of these as written. Mirli is one word, with a capital M. It was formerly called Soundbox, and the GitHub repository still carries that name.",
    copy: "Copy",
    line: {
      label: "One sentence",
      copyLabel: "Copy the one sentence",
      text: "Mirli is a free, open-source app that generates sound effects, music and speech on your own computer from open-weight AI models, with no account and nothing uploaded.",
    },
    paragraph: {
      label: "One paragraph",
      copyLabel: "Copy the one paragraph",
      /** "Four" is the verified model count, spelled out because it opens a sentence. */
      text: "Mirli is a free, MIT-licensed app for Windows and macOS that generates sound effects, music, songs with lyrics and speech on your own computer. It runs open-weight models through audio.cpp, a C++ runtime, so there is no Python to install. Nothing is uploaded and there is no account. Four models are verified end to end and on by default; another {optIn}, most of them text-to-speech, can be switched on, and each shows its licence before it downloads. On an RTX 5080 a five-second sound effect takes 1.3 seconds once the model is loaded. Clips can be arranged on a multi-track timeline, and a built-in MCP server lets coding agents such as Claude Code and Cursor make sounds and save them into a project.",
    },
  },
  facts: {
    title: "Fact sheet",
    /** The fact sheet's rows, by id: the term and what it says. */
    items: {
      price: { term: "Price", detail: "Free, with no subscription, credits or account." },
      licence: {
        term: "Licence",
        detail:
          "Mirli itself is MIT. Each model's weights carry their own licence, shown before download, and that licence decides what you may do with the output.",
      },
      runsOn: {
        term: "Runs on",
        detail:
          "Your own computer. NVIDIA GPUs use CUDA and Apple silicon uses Metal. Without a supported GPU it runs on the CPU, where a clip takes minutes rather than seconds. It works offline once the weights are downloaded.",
      },
      runtime: {
        term: "Runtime",
        /** `<link>` goes to the audio.cpp repository. */
        detail:
          "Every model runs through <link>audio.cpp</link>, a native C++ runtime, so neither Python nor the CUDA toolkit is needed.",
      },
      models: {
        term: "Models",
        detail:
          "{verified} verified end to end and on by default: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo and MiniMax Music 3. Another {optIn} can be switched on, 45 of them text-to-speech.",
      },
      makes: {
        term: "Makes",
        detail:
          "Sound effects and ambience, instrumentals, songs from a lyric sheet, speech, cloned voices, voice conversion and stem separation.",
      },
      install: {
        term: "Install",
        detail:
          "Installers for Windows 10 and 11 (x64) and macOS (Apple silicon and Intel). Linux x64 as an AppImage or .deb, and Docker for a headless server.",
      },
      agents: {
        term: "For agents",
        detail:
          "An MCP server with {tools} tools for Claude Code, Cursor and any other MCP client, three agent skills (including a full game sound pass), and a local HTTP API.",
      },
      data: {
        term: "Data",
        detail:
          "Audio is saved as WAV files under ~/.soundbox, and the library is one SQLite file beside them. Nothing is sent anywhere.",
      },
    },
  },
  timings: {
    title: "How long a generation takes",
    body: "Measured on an RTX 5080 (16 GB) with audio.cpp 0.9.2. Warm means the model was already loaded. A smaller GPU is slower, and on the CPU alone the same clip takes minutes.",
    request: "Request",
    model: "Model",
    time: "Time",
    /** The table's rows, by id: what was asked for and how long it took. */
    rows: {
      sfx: { what: "5 s sound effect", time: "1.3 s warm, 11.8 s cold" },
      instrumental: { what: "10 s instrumental", time: "8.0 s" },
      song: { what: "15 s song with lyrics", time: "15 s warm, 151 s first load" },
      orchestral: { what: "15 s orchestral piece", time: "42 s" },
    },
  },
  videos: {
    title: "Videos",
    body: 'Use them whole or cut down in coverage of Mirli, and a credit is appreciated. Each is an H.264 MP4 under 10 MB, which X accepts as it is. In the "Bring your ___ to life" films, every sound was generated in Mirli from the prompt shown on screen.',
    vertical: "Vertical",
    poster: "Poster",
    /**
     * `<old>` and `<new>` are the two addresses, set as code; `{version}` is
     * the release the film was cut at.
     */
    note: "The tour, under-the-hood and agents films end on the project's previous address, <old>{old}</old>, which redirects to <new>{new}</new>. The under-the-hood film was cut at {version}, so its version label is older than the current release.",
    /** The films, by id: the title and what each one is good for. */
    items: {
      vibe: {
        title: "The 30-second tour",
        goodFor: "What Mirli makes and who it is for, cut to a song that was generated in it.",
      },
      tech: {
        title: "Under the hood",
        goodFor:
          "audio.cpp in place of a Python setup, swapping models, and measured render times. Suits a technical audience.",
      },
      agents: {
        title: "Agents and MCP",
        goodFor:
          "An agent asks for a door slam over MCP and gets back the path to a WAV. Suits coverage of AI coding tools.",
      },
      games: {
        title: "Bring your games to life",
        goodFor: "Claude Code makes six sounds and wires them into a small Godot game.",
      },
      models3d: {
        title: "Bring your 3D models to life",
        goodFor: "A silent Blender creature wakes up, chatters and roars.",
      },
      playlist: {
        title: "Bring your playlist to life",
        goodFor:
          "Six tracks from three models fill an empty playlist. Two of them are songs with lyrics.",
      },
      hauntedHouse: {
        title: "Bring your haunted house to life",
        goodFor: "A silent haunted house gets seven sound effects and a music bed, for Halloween.",
      },
      gamesVertical: {
        title: "Bring your games to life (vertical)",
        goodFor: "The same film, cut for Shorts, Reels and TikTok.",
      },
      playlistVertical: {
        title: "Bring your playlist to life (vertical)",
        goodFor: "The same film, cut for Shorts, Reels and TikTok.",
      },
    },
  },
  stills: {
    title: "Screenshots and GIFs",
    body: "Taken from the running app in its dark theme. Click one for the full-size file.",
    gifs: "GIFs",
    /** The screenshots and GIFs, by id: alt text and caption. */
    items: {
      studio: {
        alt: "The Mirli studio: a script cast across three voices above a timeline with narration, dialogue, a music bed, ambience and sound effects on five lanes",
        caption: "The studio, with a script cast across three voices above the timeline.",
      },
      sfx: {
        alt: "The SFX page: the prompt composer beside ten sound effects with their licence badges, models and lengths",
        caption: "The sound effects page. Each take keeps its prompt, model and seed.",
      },
      music: {
        alt: "The Music page: a request form with model, licence, lyrics switch, styles and tempo beside seven generated tracks, with one in the player",
        caption: "The music page takes a style prompt or a lyric sheet.",
      },
      models: {
        alt: "The Models page: the Fast, Balanced, Quality and Max packs, each naming one model for sound effects, music and voice with its size",
        caption: "Model packs install one model each for sound effects, music and voice.",
      },
      agents: {
        alt: "The Agents page: call counts for the day, copy-paste connection commands and the MCP clients that have connected",
        caption: "The agents page lists each MCP client that has connected and what it called.",
      },
      library: {
        alt: "The Mirli library: music, sound effects and speech in one list with licence badges, models and lengths, above the player",
        caption: "Sound effects, music and speech in one library.",
      },
      voiceLab: {
        alt: "The Voice Lab: saved voices as cards and in a table, cloned from a clip or built into a model, with the number of reads each has made",
        caption: "Saved and cloned voices in the Voice Lab.",
      },
      threeModels: {
        alt: "The same prompt and seed rendered by Stable Audio 3.0 Small Music, MiniMax Music 3 and ACE-Step 1.5 Turbo, with measured render times on an RTX 5080",
        caption: "The same prompt on three music models, with render times.",
      },
      timings: {
        alt: "Render times for Mirli's verified models, measured on an RTX 5080",
        caption: "Render times measured on an RTX 5080.",
      },
      swapModels: {
        alt: "Switching the model behind a prompt in Mirli",
        caption: "Swapping the model behind a prompt.",
      },
      noPython: {
        alt: "The usual Python setup for one model struck out, replaced by one native audio.cpp binary",
        caption: "One native binary in place of a Python setup.",
      },
    },
  },
  brand: {
    title: "Mark, colours and type",
    body: "The mark is an M drawn in one pen line that starts as a sound wave, on a rounded tile. Use whichever tile suits your background, and please don't recolour or redraw it.",
    png: "PNG, 1024 px",
    /** The two versions of the mark, by id. */
    marks: {
      dusk: { label: "Dusk tile", alt: "The Mirli mark, dusk tile" },
      paper: { label: "Paper tile", alt: "The Mirli mark, paper tile" },
    },
    colours: "Colours",
    /** What each brand colour is for, by id. The names themselves stay English. */
    colourUses: {
      dusk: "The dark theme's background: a warm dark grey, never pure black.",
      paper: "The light theme's background, and text at dusk.",
      ink: "Text on paper, the mark and buttons.",
      chalk: "Labels and secondary text at dusk.",
      beak: "Where sound is happening: the playhead, a running model. A dot or a thin line, never text.",
    },
    type: "Type",
    /** `<display>`, `<inter>` and `<courier>` set each font's name in that font. */
    typeBody:
      "<display>Big Shoulders Display</display>, a condensed poster face, for the mark, the wordmark and page titles only; <inter>Inter</inter> for the interface and everything read at length; and <courier>Courier Prime</courier> for labels and the log line under every sound. All three are free under the SIL Open Font License.",
  },
  links: {
    title: "Links",
    items: {
      source: "Source code on GitHub",
      release: "Download the latest release",
      docs: "Documentation",
      sfx: "Sound effect samples",
      music: "Music samples",
      models: "Models and licences",
      mcp: "The MCP server",
    },
  },
  contact: {
    title: "Contact",
    /** While a press address is set: `{email}` is it, `{investorEmail}` the investors' address. */
    email:
      "Anthony Saviano is Mirli's founder. For interviews, review questions or a file in another format, email <mail>{email}</mail>. Investors and partners can write to <invest>{investorEmail}</invest>.",
    /** While there is no press address yet. */
    issue:
      "For interviews, review questions or a file in another format, <issue>open an issue on GitHub</issue>.",
  },
};
