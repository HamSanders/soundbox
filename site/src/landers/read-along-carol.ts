/**
 * The read-along in the /make/audiobooks hero: A Christmas Carol, Stave One,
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
export const CAROL_DURATION = 193.08;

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
  { p: 0, who: "Fred", text: "“A merry Christmas, uncle! God save you!”", start: 5.4, end: 8.91 },
  { p: 0, who: "Narrator", text: "cried a cheerful voice. It was the voice of Scrooge’s nephew, who came upon him so quickly that this was the first intimation he had of his approach.", start: 9.21, end: 17.53 },
  { p: 1, who: "Scrooge", text: "“Bah! Humbug!”", start: 18.23, end: 20.06 },
  { p: 2, who: "Narrator", text: "He had so heated himself with rapid walking in the fog and frost, this nephew of Scrooge’s, that he was all in a glow; his face was ruddy and handsome; his eyes sparkled, and his breath smoked again.", start: 20.76, end: 32.92 },
  { p: 3, who: "Fred", text: "“Christmas a humbug, uncle! You don’t mean that, I am sure?”", start: 33.62, end: 37.24 },
  { p: 4, who: "Scrooge", text: "“I do! Merry Christmas! What right have you to be merry? What reason have you to be merry? You’re poor enough.”", start: 37.94, end: 46.74 },
  { p: 5, who: "Fred", text: "“Come, then. What right have you to be dismal? What reason have you to be morose? You’re rich enough.”", start: 47.44, end: 54.86 },
  { p: 6, who: "Narrator", text: "Scrooge, having no better answer ready on the spur of the moment, said,", start: 55.56, end: 59.69 },
  { p: 6, who: "Scrooge", text: "“Bah!”", start: 59.99, end: 60.48 },
  { p: 6, who: "Narrator", text: "again; and followed it up with", start: 60.78, end: 62.82 },
  { p: 6, who: "Scrooge", text: "“Humbug!”", start: 63.12, end: 63.75 },
  { p: 7, who: "Fred", text: "“Don’t be cross, uncle!”", start: 64.45, end: 66.08 },
  { p: 8, who: "Scrooge", text: "“What else can I be when I live in such a world of fools as this? Merry Christmas! Out upon merry Christmas! What’s Christmastime to you but a time for paying bills without money; a time for finding yourself a year older, and not an hour richer; a time for balancing your books, and having every item in ’em through a round dozen of months presented dead against you? If I could work my will every idiot who goes about with ‘Merry Christmas’ on his lips should be boiled with his own pudding, and buried with a stake of holly through his heart. He should!”", start: 66.78, end: 94.61 },
  { p: 9, who: "Fred", text: "“Uncle!”", start: 95.31, end: 96.01 },
  { p: 9, who: "Narrator", text: "pleaded the nephew.", start: 96.31, end: 97.16 },
  { p: 10, who: "Scrooge", text: "“Nephew! Keep Christmas in your own way, and let me keep it in mine.”", start: 97.86, end: 102.89 },
  { p: 11, who: "Fred", text: "“Keep it! But you don’t keep it.”", start: 103.59, end: 105.12 },
  { p: 12, who: "Scrooge", text: "“Let me leave it alone, then. Much good may it do you! Much good it has ever done you!”", start: 105.82, end: 111.85 },
  { p: 13, who: "Fred", text: "“There are many things from which I might have derived good, by which I have not profited, I dare say. Christmas among the rest. But I am sure I have always thought of Christmastime, when it has come round—apart from the veneration due to its sacred name and origin, if anything belonging to it can be apart from that—as a good time; a kind, forgiving, charitable, pleasant time; the only time I know of, in the long calendar of the year, when men and women seem by one consent to open their shut-up hearts freely, and to think of people below them as if they really were fellow-passengers to the grave, and not another race of creatures bound on other journeys. And therefore, uncle, though it has never put a scrap of gold or silver in my pocket, I believe that it has done me good and will do me good; and I say, God bless it!”", start: 112.55, end: 158.63 },
  { p: 14, who: "Narrator", text: "The clerk in the tank involuntarily applauded. Becoming immediately sensible of the impropriety, he poked the fire, and extinguished the last frail spark forever.", start: 161.23, end: 173.53 },
  { p: 15, who: "Scrooge", text: "“Let me hear another sound from you and you’ll keep your Christmas by losing your situation! You’re quite a powerful speaker, sir,”", start: 174.23, end: 181.34 },
  { p: 15, who: "Narrator", text: "he added, turning to his nephew.", start: 181.64, end: 183.57 },
  { p: 15, who: "Scrooge", text: "“I wonder you don’t go into Parliament.”", start: 183.87, end: 186.58 },
];
