import type { Plural } from "../format";

/** Strings for the /sfx page (app/src/routes/sfx/hub.tsx). */
export default {
  seo: {
    title: "Free AI sound effects generator: {samples} samples with prompts | Mirli",
    description:
      "Make sound effects from a text prompt with Mirli, a free, open-source AI sound effects generator. Hear {samples} samples across {collections} collections, each with the exact prompt that made it, and download the MP3.",
  },
  hero: {
    eyebrow: "Free · Open source · {samples} samples to hear",
    title: "Free AI sound effects generator",
    lede: "Describe a sound and Mirli makes it: a heavy door slamming in a stone corridor, rain on a window, a laser, a level-up chime. It is a free, open-source alternative to ElevenLabs sound effects, with no account and no per-sound cost.",
    browseBody:
      "Browse {collections} collections below. Each one plays its samples, shows the exact prompt behind every sound and says what tends to go wrong, so you can copy a prompt and make your own.",
    generate: "Generate your own",
    browse: "Browse collections",
  },
  search: {
    placeholder: "Search collections and samples, e.g. “slam”, “riser”, “rain”",
    label: "Search sound effect collections",
    clear: "Clear search",
    matches: "{matches} of {total} collections match “{query}”.",
    summary: "{collections} collections, {samples} samples.",
    none: "Nothing matches. Collections cover families of sounds, so try a broader word, or <generate>generate it directly</generate>.",
  },
  /** The line under a collection's tile. The page uses `one` for 1, else `other`. */
  sampleCount: { one: "{count} sample", other: "{count} samples" } as Plural,
  /** Beside a group's heading. The page uses `one` for 1, else `other`. */
  collectionCount: { one: "{count} collection", other: "{count} collections" } as Plural,
  /** After the name of a collection that is not written yet. */
  planned: "(planned)",
  /** The hub's group headings (`SfxGroup` in content/sfx/categories.ts). */
  groups: {
    games: "Games",
    film: "Film & video",
    world: "World & nature",
    foley: "Foley & materials",
    vehicles: "Vehicles & transport",
    human: "Human & voice",
    interface: "Interface & motion",
  },
  /**
   * The collection names on the hub's tiles, by slug (content/sfx/categories.ts).
   * The tiles show a name and a sample count, no description. The collection
   * pages themselves stay English.
   */
  categories: {
    "8bit": { name: "8-bit" },
    "chiptune-music": { name: "Chiptune Music" },
    "8bit-music": { name: "8-Bit Music" },
    whoosh: { name: "Whoosh" },
    footsteps: { name: "Footsteps" },
    "retro-game": { name: "Retro game" },
    "video-game": { name: "Video game" },
    "coin-pickup": { name: "Coin pickup" },
    "power-up": { name: "Power-up" },
    "game-over": { name: "Game over" },
    laser: { name: "Laser" },
    magic: { name: "Magic" },
    weapon: { name: "Weapon" },
    explosion: { name: "Explosion" },
    impact: { name: "Impact" },
    horror: { name: "Horror" },
    "sci-fi": { name: "Sci-fi" },
    cinematic: { name: "Cinematic" },
    glitch: { name: "Glitch" },
    crowd: { name: "Crowd" },
    rain: { name: "Rain" },
    thunder: { name: "Thunder" },
    wind: { name: "Wind" },
    water: { name: "Water" },
    fire: { name: "Fire" },
    animal: { name: "Animal" },
    ambience: { name: "Ambience" },
    door: { name: "Door" },
    ui: { name: "UI" },
    notification: { name: "Notification" },
    transition: { name: "Transition" },
    machinery: { name: "Machinery" },
    glass: { name: "Glass" },
    metal: { name: "Metal" },
    wood: { name: "Wood" },
    paper: { name: "Paper" },
    cloth: { name: "Cloth" },
    keyboard: { name: "Keyboard & office" },
    clock: { name: "Clocks & timers" },
    bell: { name: "Bells & chimes" },
    car: { name: "Cars" },
    engine: { name: "Engines & motors" },
    train: { name: "Trains" },
    aircraft: { name: "Aircraft" },
    applause: { name: "Applause" },
    scream: { name: "Screams & vocal effort" },
    heartbeat: { name: "Heartbeat & body" },
    riser: { name: "Risers" },
    braam: { name: "Trailer hits & braams" },
    drone: { name: "Drones & soundscapes" },
    gunshot: { name: "Gunshots" },
    alarm: { name: "Alarms & sirens" },
    electricity: { name: "Electricity" },
    cartoon: { name: "Cartoon & comedy" },
    robot: { name: "Robots & mechs" },
    creature: { name: "Creatures & monsters" },
  },
  prompting: {
    title: "How to prompt for a sound effect",
    body1:
      "Name the material, the action and the space. “Scary sound” gives a model nothing to work with. “Heavy wooden door slamming in a stone corridor” tells it what is hit, how hard, and what the room does to the sound afterwards.",
    body2:
      "Every collection on this page is built on that idea. Open one to hear its samples next to the prompts that made them, then change a word and listen to what moves.",
  },
  agents: {
    title: "Let an agent do the sound pass",
    body: "Mirli runs an MCP server, so a coding agent can make sound effects the same way you do. It calls <code>{tool}</code> with a prompt and gets back the path to a WAV it can drop straight into a game, a video or an app.",
    connect: "Connect an agent",
    reference: "API and MCP reference",
  },
  free: {
    title: "Free, open source and yours to keep",
    body1:
      "Mirli is MIT-licensed and free. There is no account, no API key and no per-sound cost, and it puts no terms of its own on what you generate.",
    body2:
      "The models are open-weight and run on your own machine, so your prompts and your sounds stay with you. Each sample names the model that made it, because the terms for commercial use come from the model. <terms>Read every model’s terms</terms>.",
  },
};
