/**
 * Strings for the /voices page (app/src/routes/voices.tsx).
 *
 * The app mock-ups on the page (the Voice Studio card and the story timeline)
 * draw the app's own English UI and the words a voice reads, so they stay in
 * the page and out of here.
 */
import type { Plural } from "../format";

export default {
  seo: {
    title: "Text to speech, voice cloning and scripts | Mirli",
    description:
      "Text-to-speech, voice cloning and multi-speaker scripts on your own machine. {count} open-weight voice models, each listed with its licence. Several are non-commercial.",
  },
  hero: {
    badge: "Text to speech · voice cloning · local",
    title: "Text to speech, voice cloning and scripts",
    lede: "Type a line and get it read as a clip in your library. Clone a voice from a WAV you upload or a sound you already made, and use it anywhere a built-in speaker would go. Write a script with speakers, pauses and deliveries, and the studio reads it line by line onto a timeline you can rearrange. It runs on your own machine, with open-weight models you choose and download.",
    install: "Install guide",
    models: "See the voice models",
  },
  /** The caption under the story timeline picture. */
  storyCaption:
    "Each line of the script is a clip on its speaker's lane. Drag one earlier and the script reorders to match: the timeline sets the reading order.",
  oneLine: {
    title: "One line, one clip",
    lede: "The simplest case is a single read.",
    library:
      "Type a line, pick a voice, press Speak. The result is an ordinary sound in your library: you can tag it, search for it and export it as WAV, and it stays there after you leave the page.",
    /** `{cue}` is the text typed into a line, `{word}` what the model then says; both stay English. */
    delivery:
      "Delivery is set separately from the text. Writing <code>{cue}</code> into the text makes the model say the word “{word}” out loud, so delivery has its own controls. Mirli reads each model family's parameter table, and the controls you see are the ones that model accepts. A model with no delivery controls shows none.",
  },
  hear: {
    title: "Hear a voice",
    lede: "The opening of a post from this site's blog, read by a voice on Chatterbox.",
  },
  stories: {
    title: "A script that stays",
    lede: "A story is an ordered list of lines. Each line has a place in the script and a position on the timeline.",
    perLine:
      "Write lines, give each a speaker, and voice them one at a time. Generation is per line, so when one read is wrong (a mispronounced word, a flat take) you regenerate that line and leave the rest of the script alone.",
    timeline:
      "The lines sit on a multi-track timeline. You can move clips, split them, reorder them and mute a lane. When you are done, the story exports as one mixed WAV. Deleting a story keeps its audio in the library unless you choose to remove that as well.",
    fromAudio:
      "A story can also start from existing audio: hand it a library sound and it opens as a story, optionally split into stems with each stem on its own lane.",
  },
  cast: {
    title: "Building a cast",
    lede: "Voices have a library of their own. Pick a built-in speaker or clone one from a clip.",
    builtIn: {
      title: "Built-in voices",
      body: "Many model families ship named speakers. Saving one as a voice gives it a name and notes of your own, so you can cast “the tired dispatcher” in every script and get the same speaker.",
    },
    cloned: {
      title: "Cloned voices",
      body: "Models that support cloning take a reference clip (a sound already in your library, or a WAV you upload) and read new text in that voice. In the Voice Lab you audition each voice with a test read before you use it in a script.",
    },
    consent:
      "Almost none of these models' licences require a speaker's permission before you clone their voice. Getting that consent is your responsibility.",
  },
  tuning: {
    title: "Controls for each model",
    lede: "The parameter panel is built from what each model accepts. Switching models rebuilds the controls.",
    definitions:
      "Mirli ships parameter definitions for <num>29 model families</num>, <num>165 controls</num> in total, across sliders, numbers, toggles, choices and text. They are vendored from audio.cpp's own parameter file and checked against its per-family source. Delivery settings (“how should this line be said”) and sampler settings (“how hard should the sampler work”) are grouped separately.",
    unknownKeys:
      "These are request options, and audio.cpp accepts unknown keys silently, so a misspelled parameter produces no error. Because the panel is built from the real definitions, it never shows a control that the model would ignore.",
    demo: "The demo shows two behaviours from the app. Some parameters do nothing until another is on, so dependent controls grey out until their gate is set. Only values you change are sent: if you change nothing, the request carries no options and the model's own defaults apply.",
    shared:
      "The same panel drives sound effects and music. It is shown here because voice models have the most to tune.",
  },
  agents: {
    title: "Agents can write and voice scripts too",
    lede: "The story tools are on the same MCP surface as everything else in Mirli.",
    tools:
      "A connected agent can speak a one-off line, create a story, add lines with speakers and per-line delivery, revise them, and voice the result, through the same endpoints the app uses. Every generated file comes back with an absolute path, so the agent can pass narration to ffmpeg or drop it into a video project.",
    live: "The story page holds a live connection open, so lines an agent writes appear as they are written, without a refresh. The Agents page attributes every call to the client that made it.",
  },
  models: {
    title: "{count} voice models, each with its licence and verified status",
    lede: "Voice is the largest category in the catalog: {count} of {total} models are text-to-speech, voice conversion or cloning. Their licences also vary the most.",
    /** `{count}` is how many voice models are verified, `{total}` how many there are. */
    verified: {
      one: "Every voice model in the catalog is opt-in: it appears in the app's picker only after you enable it on the Models page. One of the {total} has been verified end to end; the rest come from audio.cpp's shipped model list and are marked unverified. Each model page says which.",
      other:
        "Every voice model in the catalog is opt-in: it appears in the app's picker only after you enable it on the Models page. {count} of the {total} have been verified end to end; the rest come from audio.cpp's shipped model list and are marked unverified. Each model page says which.",
    } as Plural,
    licences:
      "The licences vary widely. Of the {count}: {nonCommercial} are non-commercial, {conditional} permit commercial use only under conditions (revenue caps, attribution duties, per-speaker voice licences), and {unknown} have no confirmed licence and are treated as non-commercial. For commercial work, read the entry for the specific model before you generate anything you plan to ship.",
    cta: "Read the licence write-ups on /models",
  },
  close: {
    eyebrow: "Running it",
    title: "Voices ship with the app",
    /** `{address}` is the local server's address. */
    body: "The Voice Studio, stories and the Voice Lab are part of Mirli. They use the same local server on <code>{address}</code> and the same library, with no account. Before your first read you need a text-to-speech model. Check its licence first: voice licences vary more than any other category in the catalog.",
    install: "Install guide",
    models: "Browse the models",
    studio: "The studio",
  },
};
