# Spike: text to vocals

Status: spike, 2026-12-01. A design and a clickable mock, not a feature. Nothing here ships until the engine
questions in [What does not exist yet](#what-does-not-exist-yet) are answered.

**Goal.** Type words, give them a melody, and hear them sung in a voice you trained, then keep the take in
Studio next to the rest of the song.

Reference research, with sources and what we could not verify: [text-to-vocals-reference.md](./text-to-vocals-reference.md).
Builds on two open PRs: Convert vocals (HamSanders/soundbox#235) and Train your singing voice
(HamSanders/soundbox#234).

## Recommendation (read this if nothing else)

**Round 2 (after a look at the page):** Studio is the home, and the page is a tools-page front door. The part
worth building first, whatever the path, is **seeing which word sits on which note, in which key**: words on the
notes in the piano roll, the key shaded, a words-and-pitches sheet under the grid, and the singer's range on top.
That is now in the prototype, inside full-frame Studio ([Words and key in Studio](#round-2-words-and-key-in-studio)).
The order below still holds for the engine work; the editor lives in Studio rather than on the page.

1. **Build path (a) first, as a page.** Lyrics and a style go to ACE-Step, the vocal is separated and converted
   to the trained voice, and the result comes back as a dry vocal and a mix. Every step already runs in Mirli or
   in the proven `pipeline.sh`. It is one server job chaining existing jobs, plus one page. It gives the user a
   song in their own voice this week, with no new model.
2. **Make every take a Studio clip that remembers how it was made** (words, notes, voice, shift, seed). That
   one data shape is what lets the later paths drop in without another redesign.
3. **Spend one engine day on path (b) before designing its editor further.** Measure two ways to make a guide
   vocal follow drawn notes (below) with the melody-tracking metric the convert session already uses. Build the
   lyric roll only if one of them keeps the melody on 90% or more of voiced frames.
4. **Path (c) is mostly done** once #235 lands: the coach becomes the recording step, and Convert does the rest.
   Its remaining piece is turning a sung take into notes, which path (b) needs too.

## What Audimee's feature does, in one paragraph

Typed lyrics are laid on a melody in a piano roll. The melody comes from notes you draw, an imported `.mid`, or a
rough vocal. A phoneme lane shapes each syllable. Editing a word or note and pressing Re-sing re-renders only that
part. You choose from about 41 stock voices. Output is a dry stem per singer or a mix, plus the melody as MIDI.
Whether your own trained voice can sing in it is not stated anywhere public. Details and sources are in the
reference file.

## What Mirli already has

| Piece | Where | State |
|---|---|---|
| Lyrics-conditioned song generation | ACE-Step 1.5 (`audiocpp-ace-step*`), `lyrics` field | Shipped. No melody control: it writes its own tune. |
| Cover / repaint of an existing clip with ACE-Step | `edit: "cover"`, `"repaint"` | Shipped for music. Never tried with a dry synth melody as the source. |
| Stem separation | HTDemucs, BS-RoFormer, Mel-Band RoFormer; `soundbox.separate` | Shipped |
| Convert a vocal to a trained voice, with pitch shift and auto-octave | RVC / Seed-VC singing, `/voice/convert` | #235, open |
| Train a singing voice, `trained` voice metadata (`f0_median_hz`, ...) | Applio sidecar, `/voice/singing` | #234, open |
| Pitch detection, `hzToMidi`, scale snapping | `app/src/lib/pitch.ts`; YIN in `server/src/audio/pitch.ts` | Shipped |
| Notes: record, import/export `.mid`, piano roll, quantise | `lib/midi.ts`, `midi-store`, `components/piano-roll.tsx` | Shipped |
| A clip that remembers its notes and can be re-rendered | `ClipMidi` on a story clip (`role: "dry" \| "cover"`) | Shipped |
| Device rack with autotune | `soundbox.add_device` `autotune` | Shipped |
| Recording coach (live pitch roll, exercises, take checks) | outside the repo, a local HTML page | Prototype |
| RVC `pitch_path` (a CSV of F0 that overrides the extracted pitch) | audio.cpp RVC option table | Listed by the binary, **never tried** |

## The three paths

### (a) Lyrics + style → ACE-Step → separate → convert to my voice

```
lyrics ─┐
style  ─┴─► ACE-Step song ─► separate ─► vocal ─► octave into my range ─► RVC (my voice) ─┐
                                   └──────► instrumental ──────────────────────────────────┴─► mix, level
```

- **Exists:** every box. `pipeline.sh` runs it end to end; the user trained a voice and heard results.
- **Missing:** a server job that chains generate → separate → convert → mix and reports progress as one job;
  the shift choice (median sung pitch against the voice's `f0_median_hz`, octave steps only so the key is kept)
  moved from Python into the server; a page. The user does not choose the melody. If they want a different tune,
  they render another seed.
- **Limits:** ACE-Step's tune and phrasing are its own. Lyrics are sometimes dropped or repeated; the ASR check
  in `pipeline.sh` (Qwen3-ASR) can flag that as a take check. The trained voice is weak on highs, so a melody
  that sits high after the octave shift will sound thin. Show that before rendering (see Range below).

### (b) Lyrics + a melody (MIDI or drawn notes) → a guide vocal → convert

This is Audimee's core feature, and Mirli has no model that sings given notes. There is no singing-synthesis
model in the audio.cpp catalogue. Three ways to get a guide vocal, in the order to try them:

| Option | How | What it needs | Risk |
|---|---|---|---|
| b1. **Forced pitch** | Speak each syllable with a TTS voice, stretch each one to its note's length, then RVC with `pitch_path` set to an F0 curve drawn from the notes | Syllable splitting, per-syllable TTS or alignment (Qwen3-ASR timestamps, if it gives them, **unverified**), time-stretch, `pitch_path` CSV writer. All local, all deterministic. | Sounds like sung speech: vowels too short, consonants smeared by the stretch. `pitch_path` untested. |
| b2. **ACE-Step cover of a synth melody** | Render the notes dry (the existing `renderNotes` with a voice-like preset), then ACE-Step `cover` with the lyrics and a "solo vocal, a cappella" style | Nothing new to build to test it | ACE-Step may not keep the melody. Measure it with the YIN melody-tracking score (share of voiced frames within 1 st). |
| b3. **A real singing-synthesis model** | A DiffSinger-family model, as OpenUtau uses | Not in audio.cpp; a sidecar like the Applio one; a licence read for every voicebank | The most work, and the best result if b1 and b2 fall short. |

A fourth, hybrid route is **(a) then fix it**: render with ACE-Step, turn the separated vocal into notes, let the
user correct the notes, and re-convert with RVC `pitch_path` set from the corrected notes. That fixes wrong
notes, but not words or rhythm.

- **Missing, whichever option wins:** a syllable splitter (English first), notes-with-lyrics as data, notes →
  F0 CSV, the lyric roll editor, Re-sing of a selected range (render, then crossfade the span into the take).

### (c) Sing it into the coach → convert

```
coach (record, live pitch, take checks) ─► take ─► Convert vocals (#235) ─► my trained voice
```

- **Exists:** recording and conversion (#235), the coach as a separate page.
- **Missing:** the coach inside the app as the recording step. This is also the step for recording training
  takes in #234. Also missing: a sung take turned into notes (YIN frames → note segments), which opens the take
  in the lyric roll. That is ACE Studio's "vocal to MIDI" pattern, and b1/b3 can use it as their input.

## UX: the standalone page

Route: `/voice/sing`, under Voice next to Convert and Train. One column, no panels in panels, hairlines between
sections, top to bottom in the order the decisions are made: words, tune, voice, then takes.

```
 Sing                                                     
 Type words, give them a tune, hear them in your voice.   
 ──────────────────────────────────────────────────────── 
 Words                                                    
 ┌──────────────────────────────────────────────────────┐ 
 │ [verse]                                              │ 
 │ Lights on the harbour, I'm walking home              │ 
 └──────────────────────────────────────────────────────┘ 
 ──────────────────────────────────────────────────────── 
 Tune     ( Write one for me )( My notes )( I'll sing it )
                                                          
   Write one for me → a style line + seed            (a)  
   My notes         → the lyric roll ▼               (b)  
   I'll sing it     → record with the coach          (c)  
 ──────────────────────────────────────────────────────── 
 Voice    [● My voice · trained ▾]    Shift  [-12] st  ◦ auto octave
          your range  C2 ━━━━━━━━━━━━━ G3  · 3 notes above it
 ──────────────────────────────────────────────────────── 
 4 lines, 0:18 · ACE-Step + RVC                [ Sing ]   
 ──────────────────────────────────────────────────────── 
 Takes                                                    
  ▶ Take 3  ~~~▁▃▅▇▅▃▁~~~  0:18  My voice  ★  ⤓  Studio ↗
  ▶ Take 2  ~~~▁▂▅▆▄▂▁~~~  0:18  My voice     ⤓  Studio ↗
```

### The lyric roll (path b, and path c after a take becomes notes)

```
 BPM [92]  Key [A minor ▾]  Snap [1/8 ▾]   [Import .mid]  [Fit words to notes]
     ┌────────┬────────┬────────┬────────┬────────┐
  G3 │░░░░░░░░░░░░░░░ above your range ░░░░░░░░░░│   ← shaded band, from the voice
  E3 │             ┌Lights┐                       │
  D3 │  ┌on─┐┌the┐ │      │┌har──┐         ┌home┐ │
  C3 │  └───┘└───┘ └──────┘└─────┘┌bour┐┌I'm┐     │
  A2 │                            └────┘└───┘     │
     └────────┴────────┴────────┴────────┴────────┘
       words: Lights · on · the · har-bour · I'm · walk-ing · home
              ↑ the next unplaced syllable is underlined
```

- Drag on the grid to draw a note, the gestures of the existing piano roll.
- **Fit words to notes** hands out the syllables in order, one per note. A note whose label is `-` holds the
  previous syllable. Double-click a note to change its syllable.
- Notes above or below the chosen voice's range are outlined in `warn`. The voice's range comes from the
  trained voice's metadata. Auto octave moves the whole tune by octaves until the most notes fit.
- Select notes, then **Re-sing selection** renders only that span into the take. (Audimee's Re-sing, stated.)
- No phoneme lane in v1. It is the most expensive editor piece and depends on which engine wins (b1 exposes
  timing per syllable; b2 exposes nothing).

### States

| State | What the page shows |
|---|---|
| No trained voice | The voice list offers RVC's packaged voices and a line linking to Train your voice |
| Missing models | One line per missing model (ACE-Step, separator, RVC) with Install, as Convert does |
| Rendering | The take row appears at once with the job's stage (Writing the song → Separating → Converting → Mixing) |
| Words dropped | The ASR check marks the take: "2 lines not heard". The take is still kept. |

## UX: in Studio

Studio is the timeline and story editor. The page above is a front door; Studio is where takes live.

### Round 2: words and key in Studio

Feedback on the page: it is harder to approach than full-frame Studio, but knowing what words land on what
notes, in what key, is the useful part. So the second prototype puts that in Studio, on the panels it already has.

- **The Vocal lane** shows each clip's words along its bottom edge, at the time each is sung. A word that would
  overlap the one before is skipped, so a zoomed-out clip stays readable.
- **Double-click a sung clip** (or right-click → Edit words and notes) to open it in the existing Piano roll
  panel; there is no new editor. The clip is selected, the roll's header says "editing" and the clip's name, and
  the clip's word strip gets a signal line and follows the roll live, so a word renamed in the roll changes on
  the clip as you type. Other clips still open the Sample panel on double-click. In the mock, an edit lives in
  the roll until a re-sing would save it; reloading drops it.
- **The roll** gains, for a sung take:
  - the syllable above each note; double-click a note to change its word;
  - a **Key** picker with **Detect**. Rows outside the key go grey, the keyboard names only the notes in the key,
    and the root gets a signal tick. A note off the key gets a dashed rust edge;
  - the singer's **range** as two dashed rust lines ("above my voice's range", "below"). A note outside it is
    filled rust;
  - a **Words and notes** sheet under the grid: the lyric line by line, each syllable over its pitch and scale
    degree (`har E3 5`), with a summary ("A minor · 1 off key · 1 outside my voice's range"). Click a word to find
    its note;
  - **Re-sing changed phrases** in place of the synth render buttons, plus a line saying how the take was made.
- **Detect** is a plain count: for each of the 24 major and minor keys, how much of the melody's length sits in
  it, plus a bonus when the last note is the root. That is enough for one phrase. A real build should read the
  key from the backing track's chords, since a melody alone often fits two keys (C major and A minor here).

Why this shape: the two warnings answer different questions. Rust fill means "your voice can't reach this";
a dashed edge means "this isn't in the song's key". Together they tell you whether to move the whole song, one
phrase, or one note. For path (a), where ACE-Step writes the tune, this is how you see what it wrote before your
voice sings it, and fix one word's note.

### A Vocal lane

```
 ┌ Lane 3 · Vocal · My voice ─────────── M S ── [Autotune][EQ][Comp] ┐
 │ ┌Take 3 ────────────────┐┌Take 3 ──────────┐                     │
 │ │ Lights on the harbour  ││ walking home    │   ← words on the clip│
 │ │ ▁▃▅▇▅▃▁▁▂▅▆▄           ││ ▂▄▆▅▃▁          │                     │
 │ └───────────────────────┘└─────────────────┘                     │
 │   └ 2 more takes ▾  (stacked, pick one per phrase)                │
 └───────────────────────────────────────────────────────────────────┘
```

- A Vocal lane is an ordinary lane whose clips carry vocal provenance. The lane header names the voice.
- **Double-click a clip** to open the lyric roll in the Piano roll panel. The roll gains a words row when the
  clip is a vocal. This is the existing "Edit notes" flow, not a second editor.
- **Right-click a clip:** Re-sing, Re-sing in another voice, New take (same notes, new seed), Convert...
  (opens Convert with this clip as the source), Use as training take (sends it to Train, for sung takes only),
  Export MIDI.
- **Takes stack** on the lane as alternates. Pick one per phrase. The others stay one click away.
- The device rack already has autotune, EQ and compression, so a vocal lane needs no new devices.
- **From the page:** "Studio ↗" on a take creates or opens a story, adds a Vocal lane, and places the dry vocal
  at 0:00 and the instrumental (path a) on its own lane under it.

### Data: one shape for every path

Extend `ClipMidi` rather than add a parallel type. The round 2 prototype adds `lyric`, `role: "vocal"` and a
`vocal` block to the app's type (`app/src/lib/api.ts`), with the range and key standing in for `voice_id` until a
voice record carries its range. The server's `clipMidiSchema` accepts and stores the same fields, so a sung clip
survives a reload on a real dev server. The proposal:

```ts
interface ClipMidi {
  notes: { note: number; velocity: number; start_s: number; duration_s: number; lyric?: string }[];
  bpm?: number;
  instrument: string;
  role: "dry" | "cover" | "vocal";            // + "vocal"
  vocal?: {
    path: "song" | "notes" | "sung";          // (a) | (b) | (c)
    lyrics: string;                           // the words box, verbatim
    voice_id: string;                         // the trained voice
    semitone_shift: number;
    style?: string; seed?: number;            // path (a)
    source_sound_id?: string;                 // path (c): the recorded take
  };
  take_id: string;
}
```

Path (a) fills `notes` from the separated vocal after the fact, so every vocal clip can open in the roll.

### MCP

The tool table and `registerTool` calls must agree (`site/plugins/developer-facts.ts`), so this is listed rather
than added: a `soundbox.sing` tool (`lyrics`, `voice_id`, optional `notes` or `style`, `story_id` to land as a
Vocal lane) and a `studio_apply` op to re-sing a clip. An agent writing a song can then sing it in the user's
voice.

## What does not exist yet

| Need | For | Size |
|---|---|---|
| Chained job: generate → separate → convert → mix, one progress stream | (a) | Medium. Server only. Every step exists. |
| Shift choice from the vocal's median pitch against the voice's `f0_median_hz` | (a), (c) | Small. The maths is in `pipeline.sh`. |
| ASR lyric check on a take | (a) | Small. Qwen3-ASR is in the catalogue. |
| `ClipMidi.role: "vocal"` + `lyric` per note + `vocal` provenance | all | Small, schema + migration |
| Audio → notes (YIN frames into note segments) | (a) notes view, (c) | Medium |
| A guide vocal that follows drawn notes | (b) | **Unknown.** The engine day decides between b1, b2 and b3. |
| Syllable splitter (English), notes → F0 CSV for RVC `pitch_path` | (b) | Small to medium |
| Lyric roll (words row on the piano roll, Fit words, range band) | (b), (c) | Medium. The prototype has a sketch. |
| Re-sing a selection and crossfade it in | (b) | Medium |
| Coach inside the app | (c), training | Medium. It exists as a page. |

## Licences to keep in view

ACE-Step 1.5 XL: MIT, commercial yes. RVC: shown as conditional in the catalogue because of its bundled
components. HTDemucs: see its catalogue entry. Vevo2 (which registers an `svc` task) is CC-BY-NC-ND, so it is
not a candidate for a feature people release songs with. A singing-synthesis voicebank (b3) needs its own licence
read before it is offered.

## The real pipeline (path a), behind flags

A working version of path (a): type lyrics and a style, pick a trained voice, and get a sung take back. It is the
hand-run recipe in `mirli-voice-training/pipeline.sh`, moved into the server as one job.

**Turn it on** (nothing changes without both flags):

```bash
MIRLI_SING=1 VITE_SING=1 MIRLI_SING_VOICES_DIR=<folder with voices/<slug>/voice.pth and model/*.pth> npm run dev
```

then open `#/voice/sing`. In mock mode the same route still shows the clickable mock.

**What one take does** (`server/src/sing.ts`, the `sing` job):

1. ACE-Step (XL Turbo when it is on disk) sings the lyrics with a stand-in singer, in the voice's own style. The
   style is the prompt of the site track the voice was trained on (`app/src/content/music/tracks.ts`), and you can
   edit it. It renders 1 to 3 tries.
2. Each try is separated with HTDemucs at 44.1 kHz, and its vocal is transcribed with Qwen3-ASR. The try with the
   lowest word error rate against the lyrics is kept. AI singers mumble, and this gate is the fix.
3. The stand-in's median pitch picks a whole-octave shift toward the voice's median, so the key and the backing still
   fit. RVC converts with the voice's `.pth` and `.index` (blend 0.5), and retries with `split_center_sec=24`, then
   `20`, on the padding-crop error.
4. ffmpeg mixes the converted vocal over bass, drums and other. The mix is levelled to -14 LUFS / -2 dBTP, the
   vocal to -18 and the backing to -16, and all three are saved to the library without the library's own
   normalising. The forced aligner times the *written* words against the converted vocal.

The page plays the mix and underlines each word as it is sung (click a word to jump there). It links the vocal and
backing on their own and shows what each try sang and how many of the words came through.

**Guard rails.** The job refuses to start with less than about 9 GB of VRAM free and says why. ACE-Step XL next
to a voice-training run has crashed the training with out-of-memory. Everything runs on the single generation
worker, so nothing else uses the GPU during a take.

**First real renders (2026-12-01, RTX 5080, Sunday Coat, the default lyrics):**

| Run | Length, tries | Time | Kept try | Words heard | Shift | Audio QA (mix / vocal / backing) |
|---|---|---|---|---|---|---|
| 1 | 30 s, 2 | 77 s | 2 | 37% | +12 (rounded up from a near-tie) | PASS: -13.7 / -17.0 / -16.3 LUFS, -2.0 dBTP |
| 2 | 45 s, 2 | 93 s | 1 | 56% | 0 | PASS: -13.5 / -17.2 / -15.8 LUFS, -2.0 dBTP |

The first run is why the shift now waits for a clear octave (9 semitones or more) and the default length is 45 s:
at 30 s ACE-Step spends about 10 s on an intro and the chorus is cut. "Words heard" is the ASR gate against the
written lyrics. ACE-Step still slurs some lines ("harbour" was heard as "horizon"), and three tries and longer
takes are the cheap fixes. Audio QA checks only levels, not whether the words are clear.

![The real page after a take](./text-to-vocals/13-real-sing-sunday-coat.jpg)

**Not production-ready:** the voices come from a folder, not the voice library. The style is per voice, not
learned. The take is not yet a Studio clip with notes. A 30-second take with two tries takes a couple of minutes.

## The prototype

Behind mock mode only (`npm run dev:mock`, then open `#/voice/sing`). The route is not registered in a normal
build, and nothing links to it. It shows:

- the one-column page with all three tune modes,
- a working lyric roll: draw notes, Fit words, double-click to rename a syllable, the range band and out-of-range
  outlines for the mock trained voice, auto octave,
- Sing, which adds a take row that walks through the job's stages and plays the notes as a plain synth guide
  (no model; it is there so the flow can be felt),
- Studio ↗ on a take, which only shows what would land in Studio.

Screenshots, taken headlessly from the mock build:

| | |
|---|---|
| ![My notes, light, auto octave on](./text-to-vocals/01-notes-light.png) | ![My notes, dark](./text-to-vocals/01-notes-dark.png) |
| Lyric roll with words fitted; the tune moved down an octave into the trained voice's range | The same in dark |
| ![Auto octave off: notes above the range in rust](./text-to-vocals/01b-out-of-range.png) | ![Another voice, dark](./text-to-vocals/07-other-voice-dark.png) |
| Auto octave off: the trained voice's weak highs show as rust notes | A packaged voice with a higher range |
| ![A take rendering](./text-to-vocals/02-rendering.png) | ![Song mode with takes](./text-to-vocals/03-song-mode-takes.png) |
| A take lists at once and walks the job's stages | Write one for me, with a take check ("1 line not heard") |
| ![Recording](./text-to-vocals/05-sing-recording.png) | ![The sung take as notes](./text-to-vocals/06-sing-as-notes.png) |
| I'll sing it: the coach's slot | The sung take turned into notes you can fix |

![Studio hand-off](./text-to-vocals/04-to-studio.png)

Studio ↗ on a take says what would land in Studio, and links to the seeded song below.

### Round 2: in Studio

Mock mode also seeds a song, **Harbour lights (vocal spike)**, at `#/studio/music/story-spike-vocal`. It has a
Backing lane and a Vocal lane whose clip carries 19 sung syllables. On purpose, one note is above the trained
voice's range and one is off the key. The changes are in `piano-roll.tsx` (key, range, words, sheet),
`story-timeline.tsx` (words on the clip, the menu label), `midi-store.ts` (key, range, vocal), `lib/vocal.ts` (key
detection and helpers) and `mock.ts` (the seed). A MIDI take without words gets only the Key picker; everything
else appears only when notes have words.

| | |
|---|---|
| ![The Vocal lane with its words](./text-to-vocals/08-studio-vocal-lane.png) | ![The roll with words, key and range](./text-to-vocals/09-roll-words-key.png) |
| The Vocal lane: the words under the waveform, at the time each is sung | Edit words and notes: A minor shaded, range edges, "No" in rust above the range, "night" off key |
| ![An off-key word, renamed](./text-to-vocals/10-off-key-word.png) | ![Dark](./text-to-vocals/11-roll-words-key-dark.png) |
| Clicking "night" in the sheet finds its note. Double-clicking renamed it "dark"; Detect named A minor | The same in dark |

![Double-click opens the roll](./text-to-vocals/12-double-click-opens-roll.png)

Double-clicking the clip opens it in the roll. Renaming "night" to "dark" there changes the clip's words at once.
