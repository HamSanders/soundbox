# Add sound to the timeline

Put audio into a story: generate it from a description, drag it from your library, import a file, record your
microphone, or write a line to be spoken.

## Before you begin

- Open a story in the studio. To start one, see [Turn a script into a scene](./STUDIO-SCRIPT.md) or, for music and
  sound effects, click **Studio**, then **New**, then **Music & SFX**.

New audio does not land on top of audio you already placed unless you drop it there, because clips that overlap on
one lane crossfade into each other. Each procedure says where its audio lands.

## Generate a sound or music into the story

1. In the **Panels** menu, select **Prompt**.
2. In the **Prompt** panel, select a model in the **Model** list.
3. Describe the sound or music you want. For how to write a prompt each model understands, see
   [Generating](./GENERATING.md).
4. Optional: to choose the lane, click a clip on that lane first. The sound goes onto that lane if the stretch it
   needs is free, and onto a new track if not.
5. Click **Generate & insert**. A placeholder clip shows while it renders. The finished sound lands on the timeline
   and in your library, and the attempt is listed in the **History** panel.

![The Prompt panel with the Model list, the Styles box and the Generate & insert button](../site/public/docs/studio/prompt.webp)

The sound starts at the playhead while the story is playing, otherwise at the start of the selected clip, otherwise
at the beginning. If **Quantity** is more than 1, only the first take goes on the timeline and the rest wait in the
**Library** panel. If **Split into tracks** is on, each stem gets its own new lane.

## Drag in a sound from your library

1. In the **Panels** menu, select **Library**.
2. Drag a sound from the **Library** panel onto a lane. It starts where you let go. If that stretch of the lane is
   taken, it goes onto a new track instead.

## Import a file from your computer

1. Right-click an empty part of a lane, at the time you want the file to start.
2. Select **Import from computer…**.
3. Choose the audio file. It is added to your library and placed exactly where you clicked.

You can also drag an audio file from your desktop straight onto a lane.

![The menu for an empty part of a lane, headed 26s · track 1, with Create voice line, New recording, New prompt, Insert sample, Import from computer, Split all at playhead, Paste here and Add track](../site/public/docs/studio/lane-menu.webp)

## Record from your microphone

1. Click the ruler to put the playhead where the take should start.
2. On the timeline toolbar, click **Record onto a new track at the playhead** (the circle).
3. If your browser or the desktop app asks, allow the microphone.
4. Check that the level meter that appears with the timer moves while you speak. If it stays still, the microphone is not
   picking you up.
5. To stop, click **Stop recording**. The take goes onto a new track starting at the playhead, and into your library
   as *Take* followed by the time, such as *Take 14:32*.

![The timeline toolbar while recording: the record button lit, the elapsed time at 3.0s and the level meter](../site/public/docs/studio/recording.webp)

If recording cannot start, point to the record button: its tooltip says why, such as permission denied or no
microphone found.

## Add a spoken line at a particular spot

1. Right-click an empty part of a lane at the time you want the line.
2. Select **Create voice line**.
3. In the box, enter what the line says and press <kbd>Enter</kbd>. A written line appears on the lane.
4. Right-click the new clip and select **Read this line**. The line is read in the story's default voice.

This works in a Music Builder story too, which has no **Script** panel.

## What's next

- [Arrange clips on the timeline](./STUDIO-TIMELINE.md) to move, trim and fade what you added.
- [Mix the tracks](./STUDIO-MIXING.md) to balance the lanes.
- [Record a MIDI take](./STUDIO-MIDI.md) to play a melody in.
