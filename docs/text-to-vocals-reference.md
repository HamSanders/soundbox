# Text to vocals: what the reference tools do

Research for [the text-to-vocals spike](./text-to-vocals-spike.md), read on 2026-12-01 from public pages
only (no login). Paraphrased. This file records **behaviour** to learn from; Mirli copies none of Audimee's
text, branding or look.

Items marked **unverified** were not stated on any page we could read.

## Audimee: Text to Vocals (labelled Beta)

Pages read: <https://audimee.com/text-to-vocals>, <https://audimee.com/faq>,
<https://audimee.com/pricing>, <https://audimee.com/faq/product/voice-library>,
<https://audimee.com/faq/subscription/commercial-use>.

### Inputs

| What | Status | Source |
|---|---|---|
| Typed lyrics laid on a melody in a piano roll | Stated | /text-to-vocals, /faq |
| MIDI file import: drop in a `.mid`, type the words, the voice sings the notes where they sit | Stated | /faq |
| An example MIDI shown on the page (13 notes at 120 BPM) | Shown | /text-to-vocals |
| A rough existing vocal imported as the starting melody | Stated | /faq |
| Tempo and key controls | **Unverified** (only the 120 BPM example) | |
| Languages | **Unverified** | |

### Controls

| What | Status | Source |
|---|---|---|
| Voice picker: 41 named voices tagged by genre (pop, EDM, rap, gospel, afrobeat, ...) | Stated | /text-to-vocals |
| A **phoneme lane** for shaping each syllable | Stated | /faq |
| Per-word and per-note edits, then **Re-sing**, which re-renders only the part that changed | Stated | /faq |
| Style, vibrato, timing or expression knobs | **Unverified** ("Pitch editor" is listed under the conversion tools on /pricing, not clearly under Text to Vocals) | /pricing |
| Syllable splitting rules | **Unverified** | |

### Editor layout

- A piano roll for notes, with a phoneme lane under it (/faq, /text-to-vocals).
- The only screenshot is captioned as the editor; nothing more is described. A 3:47 demo video exists and could
  not be read. **Unverified:** where lyrics are typed (per note or as a block), how takes are kept.

### Outputs

| What | Status | Source |
|---|---|---|
| WAV 16/24-bit at 44.1/48 kHz, or MP3 | Stated on /faq; /pricing lists only WAV 44.1 kHz and MP3, so **exact formats unverified** | /faq, /pricing |
| One file per singer, or one master; dry stems for a DAW | Stated | /faq, /text-to-vocals |
| MIDI export of the melody, on every tier | Stated | /faq, /pricing |
| Clip length cap, number of takes per render | **Unverified** | |

### Limits and pricing (Black Friday prices at the time of reading)

- Generations are unlimited on every plan; **downloads** are what is metered.
- Free: listen in the app only, personal use, 1 singer per project, 6 voices, up to 4 unison layers.
- Starter (about $8.50/mo): 15 min of downloads a month, 6 singers per project, 4 unison layers, commercial use.
- Pro (about $15/mo): 60 min of downloads, 16 unison layers. Ultimate (about $24/mo): unlimited downloads.
- Paid plans may release vocals commercially without credit, and keep that right after cancelling
  (/faq, /faq/subscription/commercial-use).

### Around it

- Text to Vocals sits under a "Studio" heading, apart from the conversion tools (nav).
- Sister tools: Convert vocals (200+ voices), Make harmonies, Train your voice (from about 10 minutes of audio;
  custom-voice slots 0/2/5/12 by tier), Mix voices, Isolate vocals, Stem splitter (/pricing, nav).
- **Unverified:** whether a voice you trained yourself can sing in Text to Vocals. Neither FAQ page says so.
  For Mirli this is the whole point, so we do not depend on the answer.

## ACE Studio (interaction patterns only)

Page read: <https://acestudio.ai/> (home page; the Help Center and Wiki URLs were not linked in a readable way).
Lower confidence: the page is long and the later part was summarised by the fetch tool.

- Vocal synth input is **MIDI notes plus lyrics**. How lyrics attach (per note or pasted across) is **unverified**.
- Expression: phrasing, pitch bend, vibrato, phoneme editing are mentioned. Tension and breathiness are not.
- **Vocal to MIDI & Lyrics**: a recording becomes editable notes and lyrics, which can be re-sung in an AI voice.
  This is the pattern behind Mirli's path (c).
- Choir mode (several voices stacked), voice cloning, a stem splitter, a DAW bridge plugin over MIDI.
- Rendering runs in the cloud (their FAQ). Mirli renders locally.

## Synthesizer V Studio

**Unverified.** <https://manual.synthesizerv.com/> and <https://docs.dreamtonics.com/> failed to resolve,
<https://dreamtonics.com/synthesizerv/> returned 403, and a wiki mirror returned 402. Nothing in the spike
relies on Synthesizer V specifics. The general piano-roll vocal-synth conventions the spike uses (a syllable
label on each note, a held syllable spanning notes, a lyrics box that fills the selected notes in order) are
common to the genre, but are written here from memory and **must be checked** before the real editor is built.

## What we take from this

1. **The note is the unit.** A melody note carries its syllable. Editing a word or a note re-sings that span,
   not the song. (Audimee "Re-sing", stated.)
2. **Three ways in for the melody:** draw it, import a `.mid`, or bring a rough vocal. (Audimee, stated; ACE
   Studio vocal-to-MIDI.)
3. **Outputs are dry stems plus the MIDI**, so the vocal goes on into a DAW. In Mirli that DAW is Studio.
4. **Voice choice is the last step and is swappable**: the same notes and words can be sung again by another
   voice. In Mirli the voice that matters most is the one you trained.
