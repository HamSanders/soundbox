# The studio

The studio turns clips into one finished piece of audio: a trailer, a scene, a podcast segment, a song. You place
clips on lanes, mix them, add effects, and export the result as one sound in your library.

Everything you build here is a **story**: a saved arrangement. Each clip keeps its place in time, so you can
regenerate one line or one sound without moving anything else.

## Start a story

There are two ways in.

1. Open **Studio** in the sidebar and press **New**. Mirli asks *What are you making?*
   - **Voice & dialogue** opens the **Script Builder**. Write a script, cast each line to a voice, and arrange the
     reads.
   - **Music & SFX** opens the **Music Builder**. Describe a track or an effect, then arrange the takes.
2. On any sound in your library, choose **Open in Studio**. The sound lands on a lane of a new Music Builder story.
   If a separator model is installed you can split it on the way, and each stem you keep gets its own lane. A sound
   that has been split already has **Open stems in Studio** on its page.

The builder only decides which panels the story opens with. Both make the same kind of story, so you can drop a
music bed under a script, or add a spoken line to a story that started as stems.

## The layout

![The studio with the Chat panel on the left, the Script and Timeline in the middle and the Library on the right, each numbered](../site/public/docs/studio/layout.webp)

1. **Chat**: ask for an edit in plain words. It appears when the prompt assistant is switched on.
2. **Script**: the lines, who reads them, and how. Script Builder only.
3. **Timeline**: lanes of clips, the toolbar and the track controls.
4. **Library**: your sounds. Drag one onto a lane to place it.
5. **Export**: mixes the arrangement down to one sound.
6. **Panels**: open and close every panel, and switch between the column and canvas layouts.

More panels (Prompt, Devices, MIDI, Piano roll, Sample, History and Logs) open from the **Panels** menu or with a
shortcut. Every panel can be moved, resized, closed, or popped out into a window of its own.

## Guides

| Page | What it covers |
| --- | --- |
| [Panels and layout](./STUDIO-PANELS.md) | Opening, resizing and popping out panels; the canvas |
| [Arranging clips](./STUDIO-TIMELINE.md) | Selecting, moving, trimming, splitting, fading, looping and zooming |
| [The clip menu](./STUDIO-CLIP-MENU.md) | Regenerating, splitting into stems, extending, covering, repainting |
| [Adding sound](./STUDIO-ADDING.md) | Generating, dragging from the Library, importing, recording |
| [Tracks and mixing](./STUDIO-MIXING.md) | Names, mute and solo, volume, adding and removing tracks |
| [The device rack](./STUDIO-DEVICES.md) | Compressor, EQ, reverb and the other effects on a track |
| [Playing MIDI](./STUDIO-MIDI.md) | Playing or importing notes, mapping a controller |
| [The piano roll](./STUDIO-PIANO-ROLL.md) | Drawing and fixing notes, and re-rendering a take you placed |
| [Instruments](./STUDIO-INSTRUMENTS.md) | Turning notes into an instrument; sampled instruments |
| [Editing by asking](./STUDIO-CHAT.md) | Using the Chat panel to make edits in plain words |
| [Exporting](./STUDIO-EXPORT.md) | Mixing the story down to one sound |
| [Keyboard shortcuts](./STUDIO-SHORTCUTS.md) | Every studio shortcut in one table |

> [!TIP]
> Press `?` anywhere outside a text box to see the shortcuts inside the app.

An AI agent can build and edit stories too, without the studio open. Developers can find the tools in the
[MCP reference](./MCP.md) and the endpoints in the [HTTP API](./API.md).
