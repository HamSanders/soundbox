# Playing MIDI

The **MIDI** panel lets you play a melody in, or bring one in from a MIDI file, and turn it into a clip. You can
place it as it is, with a simple synth sound, or have a music model play it as the instrument you describe.

> [!NOTE]
> The MIDI panels are new and may change.

![The MIDI panel with an imported phrase drawn on its strip, the instrument controls, the on-screen keyboard and the Place dry and Generate instrument buttons](../site/public/docs/studio/midi.webp)

## Play a take

1. Open the **MIDI** panel with `⌘/Ctrl + N`. It sits under the timeline, beside the device rack.
2. Press **Record**, play, and press **Stop**. The notes are drawn on the strip as they arrive.
3. Press **Preview** to hear the take, or **Clear** to throw it away and start again.

There are three ways to play:

| Way | How |
| --- | --- |
| A MIDI keyboard | Press **Connect MIDI** and allow MIDI when asked. If several devices are connected, pick one or **All MIDI inputs** |
| The on-screen keyboard | Click the keys. Or click the keyboard once and play from your computer keyboard: `A S D F G H J K L ;` are the white keys and `W E T Y U O P` the black ones. **−** and **+** shift the octave |
| A MIDI file | **Import** a `.mid` file to bring in a piece of music without playing it |

A MIDI keyboard needs Web MIDI, which Chromium-based browsers such as Chrome and Edge have. The macOS desktop app
does not; play on screen there.

> [!TIP]
> If Chrome has blocked MIDI for the site, the panel says *Blocked for this site*. Allow MIDI devices from the padlock
> menu in the address bar, then reload.

## Tidy the timing

**Quantise** moves each note's start onto a grid, picked in **Quantise to**: 0.25, 0.125 or 0.0625 seconds. It
changes the take itself, so what you see is what will be rendered. Note ends stay where you played them.

For finer editing, open the [piano roll](./STUDIO-PIANO-ROLL.md) (`⌘/Ctrl + O`). It shows the same take.

## Put it on the timeline

The bottom of the panel shows how many notes you have, how long they last, and where they will land (the playhead).

- **Place dry** renders the notes with the instrument picked under **Instrument** and puts the clip on a new track at
  the playhead.
- **Generate instrument** places the dry clip and then has a music model play it as what you wrote in **Play it
  as**. The model's version lands on the next track.

[Instruments](./STUDIO-INSTRUMENTS.md) explains the second step, the **Keep the notes** slider, and the sampled
instruments behind **Samples**.

## Save the take as a MIDI file

**Export** saves the take as `take.mid`, so you can play it on an instrument in another music program. Drag the
rendered audio back onto a lane when you are done. The file keeps each note's velocity and uses the piano roll's
tempo, so the bars in your other program line up with the roll's bars. The piano roll's header has the same export
button.

## Map your controller's knobs, pads and pedal

![The Mapping section open under the MIDI panel, with the monitor line, the Controller layout menu set to General MIDI, and a row per action with a Learn button](../site/public/docs/studio/midi-mapping.webp)

Press **Mapping**, at the right of the keyboard row, to make a controller's knobs, pads, wheels and pedal do
something. Controls you have not mapped do nothing.

1. Check the **monitor** line first. It shows the last message your controller sent and which control it was, so you
   can see whether anything is arriving at all.
2. Pick a starting point under **Controller layout**:

   | Layout | What it sets up |
   | --- | --- |
   | **General MIDI** | Only the controls every keyboard agrees on: mod wheel, volume and the sustain pedal |
   | **M-Vave SMK-25 / 25 II** | The sustain pedal, the eight pads, and the first two knobs (cover strength and roll tempo) |
   | **Sustain pedal only** | Just the pedal |
   | **Nothing mapped** | Keys and wheels only; you learn the rest |

3. For anything that does not respond, press **Learn** on its row and move the control you want for it. Notes are not
   played or recorded while Learn is waiting, so setting up does not add stray notes to your take.

A control drives one action at a time: learning it for a new action moves it off the old one. The M-Vave layout
assumes the pads and knobs are on their factory settings; if you have changed them in M-Vave's own editor, use Learn.

You can map **Sustain**, **Record**, **Preview**, **Clear**, **Quantise**, **Octave −**, **Octave +**, **Place dry**,
**Generate instrument**, **Cover strength** and **Roll tempo**. **Sustain** works like a piano's pedal: a key you let
go of while it is down keeps sounding, and the take records it as a held note.

The mapping belongs to your controller, not to the story, so it applies to every story and survives a reload. It is
kept in this browser or this copy of the desktop app.
