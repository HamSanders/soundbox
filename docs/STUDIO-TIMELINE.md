# Arrange clips on the timeline

Move, trim, split, fade and loop the clips in a story. Editing a clip changes only how the story uses the sound,
never the sound file, so you can always drag a change back or undo it.

![The Timeline panel with five lanes of clips and two dialogue clips selected](../site/public/docs/studio/timeline.webp)

## Select clips

1. To select one clip, click it.
2. To add a clip to the selection or take it out, hold <kbd>Shift</kbd> and click it.
3. To select a group, drag across an empty part of a lane. Every clip the box touches is selected.

The clip you clicked without <kbd>Shift</kbd> is the **main clip**. The **Sample** and **Devices** panels follow it,
and the toolbar's duplicate, mute and delete buttons act on it. To clear the selection, click in the timeline and
press <kbd>Esc</kbd>.

## Move clips

1. Select the clips you want to move.
2. Drag any one of them to a new time, a new lane, or both. A selection moves together and keeps its spacing.

A dragged clip snaps to the edges of other clips, the playhead, the start of the story and the marks on the ruler.
To place it without snapping, hold <kbd>Alt</kbd> (<kbd>Option</kbd> on macOS) while you drag.

## Trim a clip

1. Point to the start or end edge of the clip until the pointer changes.
2. Drag the edge inward to hide part of the sound, or outward to bring it back. Dragging the start keeps the rest of
   the audio where it was in time.

## Split a clip

1. Click the ruler to put the playhead where you want the cut.
2. Click the clip to select it.
3. On the timeline toolbar, click **Split the selected clip at the playhead** (the scissors). The clip becomes two
   clips.

To cut every clip the playhead crosses, right-click an empty part of any lane and select **Split all at playhead**.
Only a clip that has audio can be split.

## Fade a clip in or out

1. Find the clip's small square fade handles: one just inside its start for a fade in, one just inside its end for
   a fade out.
2. Drag the handle toward the middle of the clip. The fade is drawn over the waveform, up to half the clip's length.

Clips that overlap on the same lane crossfade across the overlap without a fade handle. To layer two sounds at full
level, put them on different lanes.

![Close-up of a clip's start, with the trim strip along its edge and the small square fade handle outlined](../site/public/docs/studio/fade-trim.webp)

## Copy and paste a clip

1. Click the clip.
2. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> (<kbd>Command</kbd>+<kbd>C</kbd> on macOS).
3. Right-click an empty part of a lane where you want the copy.
4. Select **Paste here**. A copied line keeps its words and voice, even if it has not been read yet.

To place a copy straight after the original instead, click **Duplicate the selected clip** on the toolbar.

## Mute or delete a clip

1. Click the clip.
2. On the timeline toolbar, click **Mute the selected clip** or **Delete the selected clip**.

A muted clip stays on the timeline but is left out of playback and the export. Deleting a clip takes it off the
timeline only; its sound stays in your library.

## Loop part of the story

1. Hold <kbd>Shift</kbd> and drag along the ruler to mark the region.
2. On the timeline toolbar, click **Loop the marked region**. Playback repeats the region.

With no region marked, the same button loops the selected clip. Turning the loop off keeps the region, drawn dashed,
so you can loop it again later.

![A region marked on the ruler with a Shift-drag, shaded across the lanes, over two dialogue clips](../site/public/docs/studio/ruler-region.webp)

## Zoom in and out

1. On the timeline toolbar, click **Zoom in** or **Zoom out**.

To zoom around a point, hold <kbd>Ctrl</kbd> (<kbd>Control</kbd> on macOS) and scroll, or pinch on a trackpad. To
scroll through time, hold <kbd>Shift</kbd> and scroll.

## What's next

- [Regenerate, extend or repaint a clip](./STUDIO-CLIP-MENU.md) to change the audio inside a clip.
- [Mix the tracks](./STUDIO-MIXING.md) to set the level of each lane.
- [Keyboard shortcuts](./STUDIO-SHORTCUTS.md) to do all of this from the keyboard.
