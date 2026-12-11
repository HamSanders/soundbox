/**
 * The tool registry: every self-contained thing Mirli can do, once.
 *
 * The Tools page draws its grid from this list, and a new tool gets onto that
 * page by adding an entry here and a lazy route in App.tsx. Nothing else has
 * to know it exists. A tool behind a build flag (lib/features.ts) is left out
 * of the list entirely, so the grid never shows a card that leads nowhere.
 */

import {
  AudioLinesIcon,
  AudioWaveformIcon,
  BookOpenIcon,
  ChartNoAxesGanttIcon,
  KeyboardIcon,
  MessageSquareTextIcon,
  MicIcon,
  MicVocalIcon,
  MusicIcon,
  PhoneIcon,
  ScrollTextIcon,
  SlidersHorizontalIcon,
  type LucideIcon,
} from "@/lib/icons";
import { CALLS_ENABLED, SING_ENABLED } from "@/lib/features";

export interface Tool {
  id: string;
  name: string;
  /** One line, shown on the card. Search matches it too. */
  blurb: string;
  /** Where the tool opens: a route inside the shell. */
  to: string;
  icon: LucideIcon;
  /** Not released yet: the card carries a tag. */
  beta?: boolean;
  /** Extra words search should find it by. */
  keywords?: string;
}

export const TOOLS: Tool[] = [
  {
    id: "music",
    name: "Music",
    blurb: "Songs and instrumentals from a prompt",
    to: "/library/music",
    icon: MusicIcon,
    keywords: "song track lyrics generate",
  },
  {
    id: "sfx",
    name: "Sound Effects",
    blurb: "Effects, foley and ambience from a prompt",
    to: "/library/sfx",
    icon: AudioLinesIcon,
    keywords: "sfx foley ambience generate",
  },
  {
    id: "speech",
    name: "Text to Speech",
    blurb: "Text read in any voice",
    to: "/library/speech",
    icon: MessageSquareTextIcon,
    keywords: "tts narration voiceover read",
  },
  {
    id: "script-builder",
    name: "Script Builder",
    blurb: "Cast a script and lay it on a timeline",
    to: "/studio?builder=script",
    icon: ScrollTextIcon,
    keywords: "studio dialogue scene story podcast",
  },
  {
    id: "music-builder",
    name: "Music Builder",
    blurb: "Arrange takes, stems and effects on a timeline",
    to: "/studio?builder=music",
    icon: ChartNoAxesGanttIcon,
    keywords: "studio daw arrange mix",
  },
  {
    id: "clone-voice",
    name: "Clone a Voice",
    blurb: "A new voice from a short recording",
    to: "/voice/new/clone",
    icon: MicIcon,
    keywords: "voice lab clone record",
  },
  {
    id: "audiobooks",
    name: "Audiobooks",
    blurb: "A manuscript narrated chapter by chapter",
    to: "/audiobooks",
    icon: BookOpenIcon,
    keywords: "book narrate chapters listen",
  },
  ...(SING_ENABLED
    ? [
        {
          id: "convert-vocals",
          name: "Convert Vocals",
          blurb: "A vocal re-sung in another voice",
          to: "/voice/convert",
          icon: MicVocalIcon,
          beta: true,
          keywords: "singing voice swap cover",
        },
        {
          id: "singing-voices",
          name: "Singing Voices",
          blurb: "Train a voice that sings",
          to: "/voice/singing",
          icon: AudioWaveformIcon,
          beta: true,
          keywords: "sing train vocals",
        },
      ]
    : []),
  ...(CALLS_ENABLED
    ? [
        {
          id: "calls",
          name: "Calls",
          blurb: "Live voice calls with characters",
          to: "/calls",
          icon: PhoneIcon,
          beta: true,
          keywords: "real-time talk character conversation",
        },
      ]
    : []),
  {
    id: "console",
    name: "Console",
    blurb: "Generate from a hardware-style front panel",
    to: "/console",
    icon: SlidersHorizontalIcon,
    keywords: "knobs panel generate",
  },
  {
    id: "chat",
    name: "Chat",
    blurb: "Describe a sound and refine it in a thread",
    to: "/chat",
    icon: KeyboardIcon,
    keywords: "generate assistant conversation",
  },
];

/** The tools whose name, blurb or keywords contain every word typed. */
export function searchTools(query: string, tools: Tool[] = TOOLS): Tool[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return tools;
  return tools.filter((t) => {
    const hay = `${t.name} ${t.blurb} ${t.keywords ?? ""}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
