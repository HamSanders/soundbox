# The clip menu

Right-click a clip on the timeline to work on that one clip: read it again, cut it up, make it longer, or change part
of it. Items that do not apply to the clip are greyed out, and some only appear when you have a model that can do
them.

![The right-click menu on a dialogue clip, from Regenerate down to Delete](../site/public/docs/studio/clip-menu.webp)

| Item | What it does | When you see it |
| --- | --- | --- |
| **Read this line** / **Regenerate** | Read a written line in its voice, or read it again | Greyed out unless the clip is a spoken line |
| **Edit notes** | Open the notes of a MIDI take in the piano roll | On a take placed from the MIDI panel |
| **Split at playhead** | Cut the clip in two where the playhead is | Greyed out unless the playhead is inside the clip |
| **Split into stems…** | Separate the clip into vocals, drums, bass and the rest | When a separator model is installed |
| **Duplicate** | Place a copy right after it | Always |
| **Extend this track** | Make the music longer | When an installed model can extend |
| **Cover in a new style** | Render the same music in a new style | When an installed model can cover |
| **Repaint this clip** | Regenerate a stretch of the clip and keep the rest | When an installed model can repaint |
| **Mute** / **Unmute** | Leave the clip out of playback and the export | Always |
| **Delete** | Take the clip off the timeline | Always |

Deleting a clip only removes it from this story. The sound stays in your library.

## Read a line again

A spoken line can be read as many times as you like. **Regenerate** reads it again in the same voice and swaps the
new take in at the same place. Earlier takes stay in your library.

To change the words or the voice first, edit the line in the **Script** panel, then regenerate. Changing the words
does not re-read the line on its own.

## Split into stems

1. Right-click the clip and choose **Split into stems…**.
2. Pick the stems you want to keep.
3. Press **Split into tracks**.

The clip is replaced by one new lane per stem you kept, each starting where the clip started. To split a sound from
your library instead, use **Open in Studio** on it; see [The studio](./STUDIO.md#start-a-story).

## Extend or cover

**Extend this track** and **Cover in a new style** fill in the **Prompt** panel with that sound and its description,
ready to generate. Open the Prompt panel with `⌘/Ctrl + P` if it is closed.

- **Extend** sets the length 30 seconds longer than the sound. The original stays intact at the start.
- **Cover** keeps the length and re-renders the music in the style you describe.

Change the description if you want, then press **Generate & insert**. The new take lands on the timeline as described
in [Adding sound](./STUDIO-ADDING.md#where-new-audio-lands).

## Repaint part of a clip

Repaint regenerates a stretch inside a clip and leaves everything around it untouched. It is the tool for one bad
moment in an otherwise good take.

1. Hold `Shift` and drag along the ruler to mark the stretch you want redone. The menu item now names those seconds,
   for example *Repaint 1.8s–5.3s*. With nothing marked, it repaints the whole clip.
2. Right-click the clip and choose the repaint item.
3. In the **Repaint** dialog, fill in:
   - **What should be there**: a description of the new part. Leave it empty to reroll with the clip's own
     description.
   - **Strength**: low keeps the original performance and varies it; high replaces it.
   - **Mode**: **Conservative** follows the music around it, **Aggressive** follows your new description, and
     **Balanced** sits between them.
4. Press **Repaint**.

The new audio goes back into the same clip. The clip does not move or change length, and the audio outside the
stretch is unchanged. Undo brings back the previous take, and both takes stay in your library.

> [!NOTE]
> Repaint needs a model that can repaint. Today that is ACE-Step. The waveform editor on a sound's own page has the
> same tool, where you drag out the stretch by hand for a finer range.
