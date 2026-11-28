/**
 * The read-along in the /make/audiobooks hero: A Christmas Carol, Stave One,
 * Scrooge and his nephew. Rendered with Kokoro, one voice per speaker; how is
 * in `site/public/examples/renders.json` under `audiobook-carol`. Times are
 * seconds into `/examples/audiobook-carol.mp3`, measured from the joined lines.
 */

export type Speaker = "Narrator" | "Scrooge" | "Fred";

export interface Cue {
  /** Paragraph index. */
  p: number;
  who: Speaker;
  text: string;
  start: number;
  end: number;
}

export const CAROL_VOICES: Record<Speaker, string> = {
  Narrator: "Narrator",
  Scrooge: "Scrooge",
  Fred: "Fred, his nephew",
};

export const CAROL_CUES: Cue[] = [
  { p: 0, who: "Fred", text: "“A merry Christmas, uncle! God save you!”", start: 0.4, end: 2.84 },
  { p: 0, who: "Narrator", text: "cried a cheerful voice. It was the voice of Scrooge’s nephew, who came upon him so quickly that this was the first intimation he had of his approach.", start: 3.06, end: 10.86 },
  { p: 1, who: "Scrooge", text: "“Bah!”", start: 11.51, end: 12.21 },
  { p: 1, who: "Narrator", text: "said Scrooge.", start: 12.43, end: 13.43 },
  { p: 1, who: "Scrooge", text: "“Humbug!”", start: 13.65, end: 14.42 },
  { p: 2, who: "Narrator", text: "He had so heated himself with rapid walking in the fog and frost, this nephew of Scrooge’s, that he was all in a glow; his face was ruddy and handsome; his eyes sparkled, and his breath smoked again.", start: 15.07, end: 25.67 },
  { p: 3, who: "Fred", text: "“Christmas a humbug, uncle!”", start: 26.32, end: 28.57 },
  { p: 3, who: "Narrator", text: "said Scrooge’s nephew.", start: 28.79, end: 30.14 },
  { p: 3, who: "Fred", text: "“You don’t mean that, I am sure?”", start: 30.36, end: 32.39 },
  { p: 4, who: "Scrooge", text: "“I do,”", start: 33.04, end: 33.75 },
  { p: 4, who: "Narrator", text: "said Scrooge.", start: 33.97, end: 34.97 },
  { p: 4, who: "Scrooge", text: "“Merry Christmas! What right have you to be merry? What reason have you to be merry? You’re poor enough.”", start: 35.19, end: 40.96 },
  { p: 5, who: "Fred", text: "“Come, then,”", start: 41.61, end: 42.48 },
  { p: 5, who: "Narrator", text: "returned the nephew gaily.", start: 42.7, end: 44.21 },
  { p: 5, who: "Fred", text: "“What right have you to be dismal? What reason have you to be morose? You’re rich enough.”", start: 44.43, end: 48.61 },
];
