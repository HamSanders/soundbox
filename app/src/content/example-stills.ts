/**
 * A picture for each example the hero cards play: a still of a shot that the
 * sound would fit, so a card reads as "this moment, with this sound".
 *
 * The stills are generated in the site's art style (one quiet subject, warm
 * charcoal and slate, one small amber light; see `site/public/art`). They are
 * placeholders for frames from real videos. Prompts are in
 * `scripts/gen-video-stills.tsv`. The files are served by the site build only.
 */

import { type ExampleId } from "@/content/examples";

export interface ExampleStill {
  /** Path under `site/public/`. */
  src: string;
  /** What is in the frame, for anyone who cannot see it. */
  alt: string;
  /** The corner word, when the render is more than one kind: the Carol scene
   *  is a narrator over foley and a score. Otherwise the card names its kind. */
  tag?: string;
}

export const EXAMPLE_STILLS: Partial<Record<ExampleId, ExampleStill>> = {
  "chip-impact": { src: "/art/stills/crate-drop.webp", alt: "A wooden crate landing on a warehouse floor" },
  "door-heavy-vault": { src: "/art/stills/vault-door.webp", alt: "A round steel vault door swinging open" },
  "chip-footsteps": { src: "/art/stills/boots-gravel.webp", alt: "Boots on a wet gravel path at night" },
  "laser-plasma-bolt": { src: "/art/stills/plasma-bolt.webp", alt: "A plasma bolt down a dark spaceship corridor" },
  "chip-ambience": { src: "/art/stills/rain-tin-roof.webp", alt: "A tin-roofed shed in heavy rain" },
  "chip-machinery": { src: "/art/stills/freight-lift.webp", alt: "An old freight lift in a brick shaft" },
  "song-own-machine": { src: "/art/stills/guitar-amp.webp", alt: "A guitar against an amplifier on an empty stage" },
  "inst-lofi": { src: "/art/stills/record-player.webp", alt: "A record player on a desk by a rainy window" },
  "voice-intro": { src: "/art/stills/booth-mic.webp", alt: "A microphone in a dark recording booth" },
  "voice-narrator-carol": { src: "/art/stills/foggy-street.webp", alt: "A foggy cobbled street at night under one gas lamp",
    tag: "Voice · SFX · Music",
  },
};
