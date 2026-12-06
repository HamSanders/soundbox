import type { Plural } from "../format";

/** Strings for the /sfx page (app/src/routes/sfx/hub.tsx). */
export default {
  seo: {
    title: "Free AI sound effects generator: {samples} samples with prompts | Mirli",
    description:
      "Make sound effects from a text prompt with Mirli, a free, open-source AI sound effects generator. Hear {samples} samples across {collections} collections, each with the exact prompt that made it, and download the MP3.",
  },
  /** The left rail: a jump link per collection family (the `groups` names), then the guide. */
  rail: {
    browse: "Browse",
    learn: "Learn",
    howToPrompt: "How to prompt",
    /** The rail heading and link for the browsable sound library (/sfx/library, English only). */
    library: "Library",
    soundLibrary: "Sound library",
    cta: {
      title: "Make your own",
      body: "Every prompt here is yours to copy, edit and generate again.",
      action: "Open the generator",
    },
  },
  hero: {
    eyebrow: "Free · Open source · {samples} samples to hear",
    title: "Free AI sound effects generator",
    lede: "Describe a sound and Mirli makes it: a heavy door slamming in a stone corridor, rain on a window, a laser, a level-up chime. It is a free, open-source alternative to ElevenLabs sound effects, with no account and no per-sound cost.",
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
  /** The line under the shelves: one tip, then a link to the prompting guide. */
  prompting: {
    tip: "Name the material, the action and the space.",
    /** The link to the guide. */
    title: "How to prompt for a sound effect",
  },
  download: "Download Mirli",
};
