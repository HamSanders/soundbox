# Arranging clips

A **clip** is one sound placed on a lane: where it starts, how long it plays, and which part of its sound you hear.
Nothing you do on the timeline changes the sound file itself. Right-click a clip for [the clip menu](./STUDIO-CLIP-MENU.md).

![The timeline with five lanes of clips and two dialogue clips selected](../site/public/docs/studio/timeline.webp)

## The toolbar

The buttons along the top of the **Timeline** panel, from left to right:

| Button | What it does |
| --- | --- |
| Play | Play or stop from the playhead (`Space`) |
| Record (circle) | Record from your microphone onto a new track. See [Adding sound](./STUDIO-ADDING.md#record-from-your-microphone) |
| Add (+) | Write a new line at the playhead |
| Scissors | Split the selected clip at the playhead |
| Duplicate | Copy the selected clip |
| Speaker | Mute or unmute the selected clip |
| Loop | Loop the marked region, or the selected clip |
| Undo and Redo | Step back and forward through your edits |
| Bin | Delete the selected clip |
| Zoom out and Zoom in | Show more or less time across the lanes |

The toolbar's duplicate, mute and delete buttons act on the main clip (see below). `⌘/Ctrl + D` and `Delete` act on
everything you have selected.

## Select clips

| To | Do this |
| --- | --- |
| Select one clip | Click it |
| Add or remove a clip | `Shift`-click or `⌘/Ctrl`-click it |
| Select a group | Drag across an empty part of a lane. Every clip the box touches is selected |
| Select every clip | `⌘/Ctrl + A` |
| Clear the selection | `Escape` (click in the timeline first) |

One clip in a selection is the **main clip**: the one you clicked without `Shift`, or the first one you selected. The
**Sample** and **Devices** panels follow it, and copy, mute and split act on it. If you `Shift`-click the main clip out
of the selection, another selected clip takes its place.

Clicking an empty part of a lane moves the playhead and keeps your selection. A box selection starts once you drag a
few pixels.

## Move clips

Drag a clip to move it in time or onto another lane. Drag any clip in a selection and the whole group moves
together, keeping its spacing. A group move is one step of undo.

In the Script Builder the script reads in timeline order, so moving a line on the timeline moves it in the script
too.

**Snapping.** A dragged clip snaps to the starts and ends of other clips, the playhead, the start of the story and
the nearest marks on the ruler. Both ends of the clip look for something to snap to, so you can butt a clip against the one
before it or the one after it. Hold `Alt` while you drag to turn snapping off.

## Trim

Drag either end of a clip to shorten or lengthen it. Trimming only hides part of the sound: drag the edge back out
to get it back. Dragging the start keeps the rest of the audio where it was in time. A very narrow clip has no
trim handles, so you can always grab it to move it.

## Split

Put the playhead inside a clip, select the clip, and press `S` or click the scissors. Other ways:

- With the playhead outside the clip, click the scissors to arm them, then click the clip where you want the cut.
  `Escape` disarms them.
- Right-click a clip and choose **Split at playhead**.
- Right-click an empty part of a lane and choose **Split all at playhead**. It cuts every clip the playhead crosses.

Only a clip that has audio can be split.

## Fades and crossfades

Each top corner of a clip has a small fade handle. Drag it inward to fade the clip in or out; the fade is drawn over
the waveform. A fade can be at most half the clip.

Clips that overlap on the same lane crossfade across the overlap on their own, so there is no jump in level and no
click. To layer two sounds at full level, put them on different lanes.

## Copy, paste, duplicate and delete

| Keys | What it does |
| --- | --- |
| `⌘/Ctrl + D` | Duplicate everything selected |
| `Delete` or `Backspace` | Delete everything selected |
| `⌘/Ctrl + C` | Copy the main clip |
| `⌘/Ctrl + X` | Copy the main clip, and delete the whole selection |
| `⌘/Ctrl + V` | Paste at the playhead, on the copied clip's own lane |

To paste somewhere else, right-click an empty part of a lane and choose **Paste here**. A copied line keeps its words
and its voice, even if it has not been read yet.

## Mute and loop

Press `M` to mute or unmute the main clip. A muted clip is left out of the export.

To loop part of the story, hold `Shift` and drag along the ruler to mark a region, then press the loop button. With
no region marked, the loop button loops the selected clip. Turning the loop off keeps the marks, drawn dashed, so you
can come back to the same region.

## Zoom and scroll

| To | Do this |
| --- | --- |
| Zoom around the pointer | `Ctrl` + scroll wheel, or pinch on a trackpad |
| Zoom in steps | The zoom buttons in the toolbar |
| Scroll sideways through time | `Shift` + scroll wheel, or a two-finger swipe |
| Move the playhead | Click or drag on the ruler, or click an empty part of a lane |
