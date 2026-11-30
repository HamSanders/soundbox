/**
 * Strings for the /music page (app/src/routes/music/hub.tsx).
 *
 * Track titles, artist names, genres, lyrics and prompts come from
 * content/music/* and content/sfx/game-music.ts and stay in English: they are
 * catalogue data, and what the audio actually says.
 */
export default {
  seo: {
    title: "Free AI music generator: songs and instrumentals | Mirli",
    description:
      "Make instrumentals and songs with lyrics from a text prompt. Mirli is a free, open-source AI music generator. Hear {count} tracks, from amapiano and drill to orchestral and chiptune, and copy the exact prompt behind each one.",
    /** The breadcrumb and playlist names in the page's structured data. */
    breadcrumb: "Music",
    playlist: "Music made with Mirli",
  },
  /** The left rail: where a listener goes, then where a reader goes. */
  rail: {
    listen: "Listen",
    learn: "Learn",
    /** By the id of the section each link jumps to. */
    links: {
      featured: "Featured",
      trending: "Popular now",
      instrumental: "Instrumental",
      vocal: "Sung with lyrics",
      "game-music": "Game music",
      artists: "More samples",
      "music-flow": "How a track is made",
      craft: "How to prompt",
      agents: "For agents",
      why: "Free and open",
      faq: "Questions",
    },
    cta: {
      title: "Make your own",
      body: "Every prompt here is yours to copy, edit and render again.",
      action: "Open the generator",
    },
  },
  player: {
    play: "Play {title}",
    pause: "Pause {title}",
    copyPrompt: "Copy prompt",
    copyCurrent: "Copy this track's prompt",
  },
  /** After a track's genre on its row: "Synthwave · sung". */
  kind: {
    sung: "sung",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Free · Open source · {count} tracks to hear",
    title: "Free AI music generator",
    lede: "Describe a track and Mirli makes it: an instrumental from a style prompt, or a full song that sings the lyrics you wrote. It is a free, open-source alternative to Suno, with no account and no per-track billing.",
    body: "Every track on this page comes with the exact prompt that made it. Press play, copy the prompt, change the instruments or the tempo, and make your own.",
    generate: "Generate your own",
    listen: "Listen first",
    featured: "Featured",
  },
  featured: {
    title: "Featured",
    lede: "A cross-section of the catalogue, from synthwave to orchestral hybrid to sung power pop. Press play on a cover to hear it, or open it to read the prompt and the lyrics.",
  },
  trending: {
    title: "Popular now",
    lede: "{count} current scenes, from amapiano and melodic drill to corridos tumbados, hyperpop and UK garage, each a twenty-second take in a genre you already know.",
    note: "The genre list is a snapshot of current scenes. None of these prompts names an artist or a record. They name instruments, rhythms and production techniques, and that is what the models respond to.",
  },
  instrumental: {
    title: "Instrumental music",
    lede: "{count} loops and cues built to sit under gameplay, dialogue and film, made with Stable Audio 3.0 Small Music. Each row shows the prompt behind it, so you can copy one and change the instruments, the tempo or the mood.",
  },
  vocal: {
    title: "Songs with lyrics",
    lede: "{count} songs from ACE-Step, the model that takes a lyric sheet and sings it. Write the words, describe the style, and it performs them. Every track page shows the exact lyrics behind the take.",
  },
  gameMusic: {
    title: "Game music",
    lede: "{count} themes, loops and stings from the sound-effect pages: 8-bit and chiptune scores, boss themes, fanfares and choir cues. Each links to its sample page, where its category's other sounds are.",
  },
  artists: {
    title: "More samples",
    lede: "Twenty more tracks, each in its own style. Press play to hear one, or copy its prompt and add your own brief to make something like it.",
    /** Under an act's name in the player bar. */
    sub: "More samples · {genre}",
    play: "{name}, signature track",
    copy: "Copy the {name} persona prompt",
  },
  craft: {
    title: "How to prompt for music",
    lede: "Three habits change the result more than anything else.",
    items: {
      instruments: {
        heading: "Name the instruments and how they are played",
        body: "“Epic battle music” gives a model nothing to voice. “Staccato low string ostinato, brass ensemble stabs, taiko drum hits on the downbeat” names each part and how it is played, and the render comes back as an arrangement. Naming the parts makes the biggest difference between a first take you keep and one you re-roll.",
      },
      tempo: {
        heading: "Set the tempo in BPM",
        body: "A BPM number moves the output further than “fast”, “driving” and “intense” together, because the model has nothing to interpret. Set it whenever rhythm matters (165 for a racing cue, 68 for a slow blues) and use adjectives for timbre.",
      },
      lyrics: {
        heading: "Keep lyrics short enough to fit the render",
        body: "ACE-Step sings the lyrics block verbatim, and a 20-second render has room for a handful of lines. Give it a full verse and it rushes the syllables or silently drops the tail. Use two or four short repeated lines, tagged [verse] or [chorus]. Put the voice description in the prompt: the lyrics field is read only as words to sing.",
      },
    },
  },
  agents: {
    title: "Let an agent write the soundtrack",
    mcp: "Mirli runs an MCP server, so a coding agent can make music the same way you do. It calls <code>soundbox.generate</code> with a prompt, and a lyrics block if the track should be sung, and gets back the path to a WAV it can drop straight into a game, a video or an app.",
    api: "Every track on this page was produced through the HTTP API that server is built on, so what you hear is what an agent can make.",
    connect: "Connect an agent",
    reference: "API and MCP reference",
  },
  why: {
    title: "Free, open source and yours to keep",
    free: "Mirli is MIT-licensed and free. There is no account, no API key and no per-track billing, and it puts no terms of its own on what you generate.",
    local:
      "The music models are open-weight and run on your own machine, so your prompts and your tracks stay with you, and it keeps working with the network off once the weights are downloaded.",
    terms:
      "Each track names the model that made it, because the terms for commercial use come from the model. The sung tracks use ACE-Step, which is MIT. The instrumentals use Stable Audio 3.0 Small Music, which is free for commercial use below USD $1M in annual revenue. <terms>Read every model’s terms</terms>.",
  },
  faq: {
    title: "Questions",
    items: {
      commercial: {
        question: "Can I use this music in a commercial game or video?",
        answer:
          "It depends on which model rendered the track; every row names it. The instrumentals come from Stable Audio 3.0 Small Music, under the Stability AI Community License: free for commercial use below USD $1M annual revenue, Enterprise licence required above it. The sung tracks come from ACE-Step 1.5, whose LICENSE file is MIT: commercial use is permitted with no threshold. The game music comes from ACE-Step 1.5 XL Turbo (the trailer choir from ACE-Step 1.5 Turbo), under the same MIT licence. Mirli itself is MIT and imposes no terms on what you generate.",
      },
      length: {
        question: "How long can a generated track be?",
        answer:
          "Stable Audio 3.0 Small Music renders up to 120 seconds in one pass and ACE-Step up to 60. The catalogue tracks are about 20 seconds and the game music runs 8 to 30, loop or cue length. For anything longer than the limit, generate sections and arrange them.",
      },
      vocals: {
        question: "Which model should I use for music with vocals?",
        answer:
          "ACE-Step. Stable Audio has no vocal path and cannot sing words; ask it for a chorus and you get an instrumental with a lead line where the voice would be. ACE-Step takes a separate lyrics field and sings it verbatim, and the prompt sets genre and instrumentation.",
      },
      cloud: {
        question: "Does this run in the cloud?",
        answer:
          "No. Both models run on your own machine through audio.cpp, a native binary, from quantised GGUF weights. There is no Python stack, account, API key or per-track billing. Once the weights are downloaded it works with the network off. The tracks on this page were rendered this way on one desktop GPU.",
      },
      durations: {
        question: "Why do the durations not match what was requested?",
        answer:
          "Every track here asked for 20 seconds and came back between 10.7 and 20.0. Diffusion audio models render to a latent length that maps only approximately to seconds, so the requested duration is a target. If you need an exact length, generate longer than you need and trim.",
      },
      agents: {
        question: "Can an agent generate these instead of me?",
        answer:
          "Yes. Mirli exposes an MCP server, so a coding agent can call soundbox.generate with a prompt and a lyrics block and get back an absolute path to a WAV it can drop into a project. Every track on this page was produced through the HTTP API that server is built on.",
      },
    },
  },
  related: {
    title: "Related collections",
    lede: "More game soundtracks, and the rest of the catalogue.",
    links: {
      "8bit": "8-bit background music",
      chiptune: "Chiptune music",
      sfx: "All sound effect collections",
      models: "The models Mirli runs",
    },
  },
  footer:
    "No real artist, release or record is depicted on this page. The audio was made by the models named on each track and encoded to MP3 for the web; each file downloads in full. <github>Mirli on GitHub</github>.",
};
