# About the studio

The studio is where separate clips become one finished piece of audio: a trailer, a scene, a podcast segment or a
song. You place clips on lanes, balance the lanes, add effects, and export the result as one sound in your library.

## Stories

Everything you build in the studio is a **story**: a saved arrangement of clips. A clip points at a sound in your
library and records where it starts, how long it plays and which part of the sound you hear. Editing a clip never
changes the sound file, and each clip keeps its place in time, so you can regenerate one line or one sound without
moving anything around it.

## Two builders, one kind of story

You choose a builder when you start a story, in the **What are you making?** dialog:

- **Voice & dialogue** opens the **Script Builder**, which starts with a script to write and cast.
- **Music & SFX** opens the **Music Builder**, which starts with a prompt to describe a track or an effect.

The builder decides only which panels open first. Both make the same kind of story, so a script can have a music
bed under it, and a story that started as stems can have a spoken line added to it.

## The layout

![The studio with the Chat panel, the Script and Timeline panels and the Library panel, each numbered](../site/public/docs/studio/layout.webp)

1. **Chat**: change the story by asking in plain words. It exists when the prompt assistant is turned on.
2. **Script**: the lines, who reads them and how. Script Builder only.
3. **Timeline**: the lanes of clips, with the toolbar and each track's controls.
4. **Library**: your sounds, ready to drag onto a lane.
5. **Export**: mixes the story down to one sound.
6. **Panels**: the menu that opens and closes every panel and switches between the **Columns** and **Canvas**
   layouts.

The other panels open from the **Panels** menu:

- **Prompt** generates a sound or music straight onto the timeline.
- **Devices** holds the effects on one track.
- **MIDI** and **Piano roll** turn notes you play or draw into a clip.
- **Sample** shows the selected clip's waveform and what made it.
- **History** lists every prompt run into this story and every edit applied from Chat.
- **Logs** shows what the app was doing while the story was made.

## Why effects are not in the export

Effects on the device rack run in the studio while you play the story. The export is mixed by the Mirli server,
which works from the sound files and does not run those effects, so the exported file is the dry mix: clip and
track volume, mute, solo, trims and fades, without devices.

## Tasks in the studio

- [Turn a script into a scene](./STUDIO-SCRIPT.md)
- [Split a song into stems](./STUDIO-STEMS.md)
- [Add sound to the timeline](./STUDIO-ADDING.md)
- [Arrange clips on the timeline](./STUDIO-TIMELINE.md)
- [Regenerate, extend or repaint a clip](./STUDIO-CLIP-MENU.md)
- [Mix the tracks](./STUDIO-MIXING.md)
- [Add effects with the device rack](./STUDIO-DEVICES.md)
- [Record a MIDI take](./STUDIO-MIDI.md), [edit notes in the piano roll](./STUDIO-PIANO-ROLL.md) and
  [turn notes into an instrument](./STUDIO-INSTRUMENTS.md)
- [Edit the story with the Chat panel](./STUDIO-CHAT.md)
- [Export the mix](./STUDIO-EXPORT.md)
- [Arrange the studio's panels](./STUDIO-PANELS.md)

The [keyboard shortcuts](./STUDIO-SHORTCUTS.md) and the [studio effects](./STUDIO-EFFECTS.md) are reference
tables.

An AI agent can also build and edit stories; see the [AI agent docs](./MCP.md). While an agent works on a story,
the studio shows a notice and pauses editing until it finishes.
