# The piano roll

The **Piano roll** shows a MIDI take as notes on a grid, so you can fix a wrong note, draw a part you cannot play,
or tighten the timing. It edits the same take as the [MIDI panel](./STUDIO-MIDI.md): notes you play there appear
here, and what you see here is what gets rendered.

![The piano roll with a short melody and two held chords, the keyboard down the left, bars across the top, and the instrument controls underneath](../site/public/docs/studio/piano-roll.webp)

## Open it

Press `⌘/Ctrl + O`, or choose **Piano roll** from the **Panels** menu. Pitch runs up the left edge, with a keyboard
to show where you are, and the bars run across the top.

The header holds the tempo (**BPM**, 100 to start with, anywhere from 20 to 240), the number of notes, and a button
that saves the take as a MIDI file. Under it, **Snap** sets the grid (**Off**, **1/4**, **1/8**, **1/16** or
**1/32**), and the magnifier buttons zoom in and out.

## Edit notes

| To | Do this |
| --- | --- |
| Draw a note | Drag on an empty part of the grid. Keep dragging to set its length |
| Move a note | Drag it, in time and pitch |
| Change its length | Drag its right edge |
| Nudge the selected note | Arrow keys: up and down a semitone, left and right one grid step |
| Nudge further | `Shift` + arrow keys: an octave, or four grid steps |
| Delete a note | Select it and press `Delete`, or right-click it |
| Place without snapping | Hold `Alt` while you drag |

You hear a note's pitch as you draw or move it.

The roll's grid is in bars and beats and follows the **BPM**. The MIDI panel records in seconds, with no click, so
set the BPM to match what you played if you want the bars to line up.

## Put it on the timeline

The bottom of the roll has the same controls as the bottom of the MIDI panel: **Instrument**, **Play it as**,
**Keep the notes**, **Place dry** and **Generate instrument**. You can finish a take from either panel. See
[Instruments](./STUDIO-INSTRUMENTS.md) for what each one does.

## Change a take you already placed

A take placed from the MIDI panel or the roll keeps its notes. It plays and exports as audio like any other clip,
but you can open its notes again and render it anew.

1. Right-click the take on the timeline, either the dry clip or the instrument version, and choose **Edit notes**.
2. The piano roll opens with those notes, with the instrument, tempo, prompt and strength they were placed with. A
   line above the buttons names the take you are editing.
3. Change the notes, then press one of:
   - **Re-render dry**: replaces the dry clip's audio in place. The clip keeps its lane, start, fades and volume. Its
     instrument version still plays the old notes until you re-render that too.
   - **Re-render instrument**: replaces the dry clip's audio, and then the instrument version's audio when the model
     is done.
   - **Place as new instead**: stops editing this take. The next press places a new take at the playhead and leaves
     the old one alone.

Undo puts the old audio and the old notes back, and the earlier renders stay in your library. If you deleted the dry
clip, a re-render puts a new one on a free lane. If you deleted both clips, the next press places the notes as a new
take.

If the MIDI panel held notes you had not placed yet, **Edit notes** puts them aside and its message offers **Bring it
back**.

> [!NOTE]
> Splitting a take on the timeline drops its notes, because half a take no longer matches them. A take placed by a
> version of Mirli before notes were kept has no **Edit notes** either.
