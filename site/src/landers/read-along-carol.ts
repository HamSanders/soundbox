/**
 * The read-along in the /audiobooks hero: A Christmas Carol, Stave One,
 * Scrooge and his nephew, from the nephew's greeting to "I wonder you don't go
 * into Parliament." Narrator, Scrooge and Fred all on VoxCPM2, with foley and a
 * score from Stable Audio 3 Small; how is in
 * `site/public/examples/renders.json` under `audiobook-carol`. The text is what
 * Mirli's dialogue splitter makes of Dickens's paragraphs (speech tags that only
 * name the speaker are left out). Times are seconds into
 * `/examples/audiobook-carol.mp3`, measured from the joined lines; the first
 * 5 s are the City clocks striking three before anyone speaks.
 */

export type Speaker = "Narrator" | "Scrooge" | "Fred";

/** Length of `/examples/audiobook-carol.mp3`, in seconds. */
export const CAROL_DURATION = 190.02;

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
  { p: 0, who: "Fred", text: "“A merry Christmas, uncle! God save you!”", start: 5.4, end: 8.32 },
  { p: 0, who: "Narrator", text: "cried a cheerful voice. It was the voice of Scrooge’s nephew, who came upon him so quickly that this was the first intimation he had of his approach.", start: 8.62, end: 16.94 },
  { p: 1, who: "Scrooge", text: "“Bah! Humbug!”", start: 17.64, end: 19.47 },
  { p: 2, who: "Narrator", text: "He had so heated himself with rapid walking in the fog and frost, this nephew of Scrooge’s, that he was all in a glow; his face was ruddy and handsome; his eyes sparkled, and his breath smoked again.", start: 20.17, end: 32.33 },
  { p: 3, who: "Fred", text: "“Christmas a humbug, uncle! You don’t mean that, I am sure?”", start: 33.03, end: 36.89 },
  { p: 4, who: "Scrooge", text: "“I do! Merry Christmas! What right have you to be merry? What reason have you to be merry? You’re poor enough.”", start: 37.59, end: 46.39 },
  { p: 5, who: "Fred", text: "“Come, then. What right have you to be dismal? What reason have you to be morose? You’re rich enough.”", start: 47.09, end: 54.38 },
  { p: 6, who: "Narrator", text: "Scrooge, having no better answer ready on the spur of the moment, said,", start: 55.08, end: 59.2 },
  { p: 6, who: "Scrooge", text: "“Bah!”", start: 59.5, end: 60.0 },
  { p: 6, who: "Narrator", text: "again; and followed it up with", start: 60.3, end: 62.34 },
  { p: 6, who: "Scrooge", text: "“Humbug!”", start: 62.64, end: 63.27 },
  { p: 7, who: "Fred", text: "“Don’t be cross, uncle!”", start: 63.97, end: 65.18 },
  { p: 8, who: "Scrooge", text: "“What else can I be when I live in such a world of fools as this? Merry Christmas! Out upon merry Christmas! What’s Christmastime to you but a time for paying bills without money; a time for finding yourself a year older, and not an hour richer; a time for balancing your books, and having every item in ’em through a round dozen of months presented dead against you? If I could work my will every idiot who goes about with ‘Merry Christmas’ on his lips should be boiled with his own pudding, and buried with a stake of holly through his heart. He should!”", start: 65.88, end: 93.71 },
  { p: 9, who: "Fred", text: "“Uncle!”", start: 94.41, end: 94.88 },
  { p: 9, who: "Narrator", text: "pleaded the nephew.", start: 95.18, end: 96.03 },
  { p: 10, who: "Scrooge", text: "“Nephew! Keep Christmas in your own way, and let me keep it in mine.”", start: 96.73, end: 101.76 },
  { p: 11, who: "Fred", text: "“Keep it! But you don’t keep it.”", start: 102.46, end: 104.72 },
  { p: 12, who: "Scrooge", text: "“Let me leave it alone, then. Much good may it do you! Much good it has ever done you!”", start: 105.42, end: 111.45 },
  { p: 13, who: "Fred", text: "“There are many things from which I might have derived good, by which I have not profited, I dare say. Christmas among the rest. But I am sure I have always thought of Christmastime, when it has come round—apart from the veneration due to its sacred name and origin, if anything belonging to it can be apart from that—as a good time; a kind, forgiving, charitable, pleasant time; the only time I know of, in the long calendar of the year, when men and women seem by one consent to open their shut-up hearts freely, and to think of people below them as if they really were fellow-passengers to the grave, and not another race of creatures bound on other journeys. And therefore, uncle, though it has never put a scrap of gold or silver in my pocket, I believe that it has done me good and will do me good; and I say, God bless it!”", start: 112.15, end: 155.56 },
  { p: 14, who: "Narrator", text: "The clerk in the tank involuntarily applauded. Becoming immediately sensible of the impropriety, he poked the fire, and extinguished the last frail spark forever.", start: 158.16, end: 170.46 },
  { p: 15, who: "Scrooge", text: "“Let me hear another sound from you and you’ll keep your Christmas by losing your situation! You’re quite a powerful speaker, sir,”", start: 171.16, end: 178.27 },
  { p: 15, who: "Narrator", text: "he added, turning to his nephew.", start: 178.57, end: 180.5 },
  { p: 15, who: "Scrooge", text: "“I wonder you don’t go into Parliament.”", start: 180.8, end: 183.52 },
];
