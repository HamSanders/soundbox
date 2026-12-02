/**
 * Genre families: the `/music/genre/:slug` pages and the "Browse by genre"
 * rows on `/music`.
 *
 * A family groups the catalogue songs, the style samples and the game music
 * by what a listener would search for. Each member is a key into one of those
 * lists: `track:<slug>` (content/music/tracks.ts), `sample:<slug>`
 * (content/music/artists.ts) or `game:*` for every piece in
 * content/sfx/game-music.ts.
 *
 * A family only gets a page once it has `MIN_FAMILY_TRACKS` members, so no
 * genre page goes live with one or two tracks on it. Until then it is listed
 * nowhere and is not prerendered.
 */

export const MIN_FAMILY_TRACKS = 4;

export interface MusicFamily {
  slug: string;
  /** Rail and row label. */
  name: string;
  /** The page's h1. */
  heading: string;
  /** One or two sentences under the h1: what the family covers and what its
   *  prompts lean on. Written per family, never templated. */
  intro: string;
  metaTitle: string;
  metaDescription: string;
  members: string[];
}

export const MUSIC_FAMILIES: MusicFamily[] = [
  {
    slug: "pop",
    name: "Pop",
    heading: "AI pop music",
    intro:
      "Dance-pop, ballads, 80s synth-pop, K-pop, dream pop and indie pop. The prompts that work name the hook instrument, the vocal and the tempo, and leave the mood for last.",
    metaTitle: "Free AI pop music generator: songs with prompts | Mirli",
    metaDescription:
      "Hear AI-generated pop songs and instrumentals, from dance-pop and K-pop to dream pop, each with the exact prompt and lyrics that made it. Make your own free with Mirli.",
    members: [
      "track:glow-in-the-dark",
      "track:hold-the-light",
      "track:midnight-telephone",
      "track:starfire",
      "sample:the-glass-arcade",
      "sample:paper-satellites",
    ],
  },
  {
    slug: "hip-hop-rnb",
    name: "Hip hop and R&B",
    heading: "AI hip hop and R&B",
    intro:
      "Melodic trap, an R&B slow jam, lo-fi study beats and drift phonk. Name the drums and the bass precisely: 808 slides, swung hi-hats and a BPM do more than any mood word.",
    metaTitle: "Free AI hip hop and R&B beat generator with prompts | Mirli",
    metaDescription:
      "Hear AI-generated trap, R&B, lo-fi and phonk tracks, each with the exact prompt behind it. Copy a prompt and make your own beats free with Mirli.",
    members: [
      "track:no-ceiling",
      "track:slow-burn",
      "track:study-window",
      "track:midnight-drift",
      "sample:dust-and-circuit",
    ],
  },
  {
    slug: "latin",
    name: "Latin",
    heading: "AI Latin music",
    intro:
      "Reggaeton, corridos tumbados and Brazilian funk, sung in Spanish and Portuguese. Naming the rhythm (dembow, tamborzão) is what makes the genre.",
    metaTitle: "Free AI Latin music generator: reggaeton and more | Mirli",
    metaDescription:
      "Hear AI-generated reggaeton, corridos tumbados and Brazilian funk sung in Spanish and Portuguese, each with its prompt and lyrics. Make your own free with Mirli.",
    members: ["track:hasta-que-salga-el-sol", "track:desde-abajo", "track:baile-ate-de-manha"],
  },
  {
    slug: "dance-electronic",
    name: "Dance and electronic",
    heading: "AI dance and electronic music",
    intro:
      "UK garage, liquid drum and bass, amapiano, Afrobeats, synthwave, synth funk and industrial. Electronic genres are defined by their groove, so the prompts name the drum pattern first.",
    metaTitle: "Free AI electronic and dance music generator with prompts | Mirli",
    metaDescription:
      "Hear AI-generated UK garage, drum and bass, amapiano, Afrobeats and synthwave, each with the exact prompt behind it. Make your own free with Mirli.",
    members: [
      "track:night-bus-home",
      "track:rain-on-glass",
      "track:soweto-sundown",
      "track:steady-wine",
      "sample:chrome-sunset-division",
      "sample:velvet-modem",
      "sample:foundry-choir",
    ],
  },
  {
    slug: "rock-folk-country",
    name: "Rock, folk and country",
    heading: "AI rock, folk and country",
    intro:
      "Modern country, indie folk, pop-punk, retro soul, blues, shoegaze and post-rock. Band genres respond to how each instrument is played: palm-muted, fingerpicked, brushed.",
    metaTitle: "Free AI rock, folk and country music generator | Mirli",
    metaDescription:
      "Hear AI-generated country, folk, pop-punk, soul, blues and post-rock, each with the exact prompt and lyrics that made it. Make your own free with Mirli.",
    members: [
      "track:tailgate-prayer",
      "track:kitchen-floor",
      "track:burn-the-yearbook",
      "track:sunday-coat",
      "sample:low-lamp-trio",
      "sample:redline-prophets",
      "sample:static-bloom",
      "sample:ember-fields",
      "sample:lanternwood",
      "sample:iron-lullaby",
    ],
  },
  {
    slug: "cinematic-ambient",
    name: "Cinematic and ambient",
    heading: "AI cinematic and ambient music",
    intro:
      "A trailer cue, an orchestral battle theme, chamber strings, a synth choir and two ambient pieces. Scoring prompts work when they name sections and articulations, not feelings.",
    metaTitle: "Free AI cinematic and ambient music generator | Mirli",
    metaDescription:
      "Hear AI-generated trailer music, orchestral cues and ambient pieces, each with the exact prompt behind it. Make your own free with Mirli.",
    members: [
      "track:titan-rising",
      "sample:battalion-of-strings",
      "sample:moth-orchestra",
      "sample:the-hologram-choir",
      "sample:the-slow-cavern",
      "sample:gravity-well-ensemble",
    ],
  },
  {
    slug: "game-music",
    name: "Game music",
    heading: "AI game music",
    intro:
      "8-bit and chiptune themes, boss loops, fanfares and choir stings, plus two chiptune style samples. Loops are prompted as loops, and the chip (NES, Game Boy, SID, Genesis) sets the sound.",
    metaTitle: "Free AI game music generator: 8-bit, chiptune, loops | Mirli",
    metaDescription:
      "Hear AI-generated game music: 8-bit and chiptune themes, boss loops, fanfares and choir stings, each with its exact prompt. Make your own free with Mirli.",
    members: ["game:*", "sample:pixelheart-parade", "sample:bitrate-bandits"],
  },
];

export function familyBySlug(slug: string | undefined): MusicFamily | undefined {
  return MUSIC_FAMILIES.find((f) => f.slug === slug);
}

/** How many members a family resolves to; `game:*` counts every game cue. */
export function familySize(family: MusicFamily, gameCount: number): number {
  return family.members.reduce((n, key) => n + (key === "game:*" ? gameCount : 1), 0);
}
