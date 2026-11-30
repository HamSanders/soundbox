# Adding sound

There are five ways to get audio onto the timeline: generate it from a description, drag it from your library,
import a file from your computer, write a line to be spoken, or record from your microphone. Right-click an empty part
of a lane to reach most of them from one menu.

![The right-click menu on an empty part of a lane, headed with the time and track, listing Create voice line, New recording, New prompt, Insert sample, Import from computer, Split all at playhead, Paste here and Add track](../site/public/docs/studio/lane-menu.webp)

The menu is headed with the time and the track you clicked, which is where most of these land.

## Generate a sound or music

![The Prompt panel with a model picker, a Styles box and the Generate & insert button](../site/public/docs/studio/prompt.webp)

1. Open the **Prompt** panel with `⌘/Ctrl + P`, or choose **New prompt** from the lane menu.
2. Pick a model and describe what you want. The panel is the same form as the music and sound-effect pages under
   **Create**.
3. Press **Generate & insert**.

While it renders, a placeholder clip shows on its lane. The finished take lands on the timeline and in your library.
For how to write a prompt each model understands, see [Generating](./GENERATING.md).

If you asked for the result to be separated into stems, each stem gets its own lane below the others. If you asked
for several variations, only the first goes on the timeline; the rest are in the **Library** panel for you to drag
in.

## Drag from the library

Open the **Library** panel (`⌘/Ctrl + B`, or **Insert sample** in the lane menu) and drag a sound onto a lane. It
starts where you let go. If that stretch of the lane is already taken, the sound goes onto a new track instead.

## Import a file from your computer

Choose **Import from computer…** from the lane menu, or drop an audio file from your desktop straight onto a lane.
The file is added to your library and placed exactly where you put it.

## Write a spoken line

In the Script Builder, write lines in the **Script** panel. To add one at a particular spot instead:

1. Right-click an empty part of a lane and choose **Create voice line**, or click **+** in the timeline's toolbar to
   add one at the playhead.
2. Type what the line says and press `Enter`.
3. Right-click the new clip and choose **Read this line**.

This works in the Music Builder too, which has no Script panel.

## Record from your microphone

1. Put the playhead where the take should start.
2. Press the record button (the circle) in the timeline's toolbar, or choose **New recording** from the lane menu.
3. Allow the microphone if your browser or the desktop app asks.
4. Watch the counter and the level meter beside the button. If the meter does not move, the microphone is not
   picking you up.
5. Press the record button again to stop.

The take goes onto a **new track** starting at the playhead, even if you chose **New recording** on a lane that has
room. Moving the playhead while you record does not move the take. The take is saved to your library as *Take*
followed by the time, such as *Take 14:32*.

> [!NOTE]
> If recording cannot start, the record button's tooltip says why: permission was denied, no microphone was found,
> or the browser cannot record. There is no pop-up message, so hover the button to find out.

## Where new audio lands

New audio never lands on top of audio you already placed unless you put it there yourself, because clips that
overlap on one lane crossfade into each other.

| What you add | Where it goes |
| --- | --- |
| A recording or a MIDI take | A new track below the others, at the playhead |
| A generated sound | The lane the Devices panel points at, if that stretch is free; otherwise a new track |
| A sound dragged from the Library | The lane you aimed at, where you let go; a new track if that stretch is taken |
| A file you imported | Exactly where you put it |

A generated sound starts at the playhead while the story is playing, otherwise at the start of the selected clip,
otherwise at the very beginning. Selecting a clip also points the Devices panel at its lane, so selecting a clip is
the quickest way to choose where a generated sound goes.

You can always drag a clip to another lane afterwards.

## The History panel

The **History** panel (`⌘/Ctrl + I`) lists every prompt you have run into this story, finished or failed, and every
edit applied from the Chat panel. It is kept with the story, so it is still there after a reload.
