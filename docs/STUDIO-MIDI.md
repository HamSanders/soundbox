# Record a MIDI take

Play a melody in, or import one from a MIDI file, tidy its timing, and place it on the timeline. The **MIDI** panel
records notes; the [piano roll](./STUDIO-PIANO-ROLL.md) edits the same notes.

![The MIDI panel with an imported phrase on its strip, the instrument controls, the on-screen keyboard and the Place dry and Generate instrument buttons](../site/public/docs/studio/midi.webp)

## Before you begin

- Optional: connect a MIDI keyboard. It needs Web MIDI, which Chromium-based browsers such as Chrome and Edge have.
  The macOS desktop app does not have it; play on screen there.

## Record a take

1. In the **Panels** menu, select **MIDI**.
2. Optional: to use a MIDI keyboard, click **Connect MIDI** and allow MIDI when asked. If several devices are
   connected, select one in the list, or **All MIDI inputs**.
3. Click **Record**.
4. Play on your MIDI keyboard or on the on-screen keyboard. To play the on-screen keyboard from your computer
   keyboard, click it once, then use the keys from <kbd>A</kbd> to <kbd>;</kbd> for white keys and <kbd>W</kbd>,
   <kbd>E</kbd>, <kbd>T</kbd>, <kbd>Y</kbd>, <kbd>U</kbd>, <kbd>O</kbd> and <kbd>P</kbd> for black keys. The notes
   are drawn on the strip as they arrive.
5. Click **Stop**.
6. Click **Preview** to hear the take. To start again, click **Clear**.

If Chrome has blocked MIDI for the site, the panel says *Blocked for this site*. Allow MIDI devices in the padlock
menu in the address bar, then reload the page.

## Import a MIDI file

1. In the **MIDI** panel, click **Import**.
2. Choose a `.mid` file. Its notes replace the take, and a message gives the note count and length.

## Tidy the timing

1. In the **Quantise to** list, select a grid: **0.25s**, **0.125s** or **0.0625s**.
2. Click **Quantise**. Each note's start moves onto the grid; its end stays where you played it.

## Place the take on the timeline

1. Click the ruler to put the playhead where the take should start.
2. In the **Instrument** list, select the sound that plays the notes.
3. Click **Place dry**. The take is rendered and lands on a new track at the playhead.

To have a music model play the take as a real instrument instead, see
[Turn notes into an instrument](./STUDIO-INSTRUMENTS.md).

## Save the take as a MIDI file

1. In the **MIDI** panel, click **Export**. The take is saved as `take.mid`, with each note's velocity and the piano
   roll's tempo, so another music program shows the same bars.

## Map a controller's knobs, pads and pedal

1. In the **MIDI** panel, click **Mapping**.
2. Move a control on your controller and read the monitor line. It shows the last message the panel received, so
   you can tell whether anything is arriving.
3. In the **Controller layout** list, select the closest match:
   - **General MIDI**: the mod wheel, volume and the sustain pedal, which every keyboard agrees on.
   - **M-Vave SMK-25 / 25 II**: the sustain pedal, the eight pads, and two knobs for cover strength and roll tempo.
   - **Sustain pedal only**: the pedal and nothing else.
   - **Nothing mapped**: keys and wheels only.
4. For each action that does not respond, click **Learn** on its row, then move the control you want for it. Notes
   are not recorded while **Learn** is waiting.

![The Mapping options with the monitor line, the Controller layout list set to General MIDI, and a row per action with a Learn button](../site/public/docs/studio/midi-mapping.webp)

A control drives one action at a time; learning it for a new action moves it off the old one. The mapping belongs
to your controller, so it applies to every story and is kept in this browser or this copy of the desktop app.

You can map **Sustain**, **Record**, **Preview**, **Clear**, **Quantise**, **Octave −**, **Octave +**, **Place
dry**, **Generate instrument**, **Cover strength** and **Roll tempo**.

## What's next

- [Edit notes in the piano roll](./STUDIO-PIANO-ROLL.md) to fix a wrong note.
- [Turn notes into an instrument](./STUDIO-INSTRUMENTS.md) to have the take played as a violin, a flute or anything
  you describe.
