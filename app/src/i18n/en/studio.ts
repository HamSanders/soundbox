/**
 * Strings for the /studio page (app/src/routes/studio-marketing.tsx).
 *
 * The page's four sections (the Reveal* components) draw the app's own
 * English UI as mock-ups, so only the frame around them is here.
 */
export default {
  seo: {
    title: "Multi-track studio for generated audio | Mirli",
    description:
      "Cast a script across speakers, lay music and sound effects on a timeline, add per-track effects and mix down to one file. Everything is generated and arranged on your own machine.",
    imageAlt:
      "The Mirli studio: a script cast across three voices above a timeline with narration, dialogue, a music bed, ambience and sound effects on five lanes",
  },
  /** The page's h1, read by screen readers only. */
  heading: "The Mirli studio",
  close: {
    eyebrow: "Running it",
    title: "The studio ships with Mirli",
    /** `{address}` is the local server's address. */
    body: "There is no account and nothing extra to buy. The timeline runs against the same local server on <code>{address}</code> as the rest of the app, and generates with the models you downloaded. Read each model's licence first: it decides what you may do with the output.",
    install: "Install guide",
    models: "Browse the models",
    docs: "Read the docs",
  },
};
