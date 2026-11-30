# Edit notes in the piano roll

Fix a wrong note, draw a part you cannot play, or change a take you already placed on the timeline. The **Piano
roll** edits the same take as the [MIDI panel](./STUDIO-MIDI.md), and what it shows is what gets rendered.

![The piano roll with a short melody and two held chords, a keyboard along the pitch axis, bars along the time axis, and the instrument controls](../site/public/docs/studio/piano-roll.webp)

## Set up the grid

1. In the **Panels** menu, select **Piano roll**.
2. In **BPM**, enter the tempo of the take. The bars on the grid follow it.
3. In the **Snap** list, select **Off**, **1/4**, **1/8**, **1/16** or **1/32**.

The MIDI panel records without a click, so set the BPM to the speed you played at if you want notes to line up with
the bars.

## Draw a note

1. Drag across an empty part of the grid at the pitch you want. The note is as long as your drag, and you hear its
   pitch as you draw.

## Move or resize a note

1. To move a note in time or pitch, drag it.
2. To change its length, drag the end of the note.
3. To place it without snapping, hold <kbd>Alt</kbd> (<kbd>Option</kbd> on macOS) while you drag.

To nudge the selected note, use the arrow keys: up and down move it a semitone, and the other two move it one grid
step. With <kbd>Shift</kbd>, the same keys move it an octave or four grid steps.

## Delete a note

1. Right-click the note. It is removed.

## Change a take you already placed

1. On the timeline, right-click the take: the dry clip or the instrument version.
2. Select **Edit notes**. The piano roll opens with the take's notes, instrument, tempo, prompt and strength, and a
   line names the take you are editing.
3. Edit the notes.
4. Click one of these:
   - **Re-render dry**: replaces the dry clip's audio in place, keeping its lane, start, fades and volume. Its
     instrument version still plays the old notes.
   - **Re-render instrument**: replaces the dry clip's audio, and then the instrument version's audio when the
     model is done.
   - **Place as new instead**: stops editing this take; the next render places a new take at the playhead.

Undo restores the old audio and notes, and earlier renders stay in your library. If the MIDI panel held notes you
had not placed, **Edit notes** sets them aside and its message offers **Bring it back**.

If a take has no **Edit notes**, it was split on the timeline, which drops its notes, or it was placed by a version
of Mirli that did not keep notes.

## What's next

- [Turn notes into an instrument](./STUDIO-INSTRUMENTS.md) to render the take as a real-sounding instrument.
- [Keyboard shortcuts](./STUDIO-SHORTCUTS.md) for every key the piano roll uses.
