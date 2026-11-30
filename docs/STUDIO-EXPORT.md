# Exporting

**Export** mixes the whole story down to one sound. The result goes into your library like any other sound, so you
can play it, download it, or drop it onto another story's timeline.

![The studio's top bar with the Export button highlighted, beside the layout button and the Panels menu](../site/public/docs/studio/export.webp)

## Export a story

1. Press **Export** at the top right of the studio.
2. A progress card appears under the top bar while the mix is made.
3. When it is done, *Story exported to the library* pops up, and the card shows the new sound with a player.

The new sound is named after the story. Export is greyed out until at least one clip has audio, and while an AI agent
is working on the story.

## What the mix includes

| Included | Left out |
| --- | --- |
| Every clip at its place in time, with silence in the gaps | Muted clips |
| Clips on different tracks, mixed together | Muted tracks, and every unsoloed track once any track is soloed |
| Crossfades where clips overlap on a track | Effects from the [device rack](./STUDIO-DEVICES.md) |
| Each clip's trim and fades | |
| Clip volume and track volume | |

> [!IMPORTANT]
> Effects are not in the export. Compressors, EQs, reverbs and the rest are heard while you play the story in the
> studio, but the exported file is the dry mix. If an effect matters to the finished piece, use another tool on the
> exported file for now.

The finished mix is brought to the loudness set under **Settings**, **Normalise loudness**, as a whole. The balance
between clips is kept, but the overall level can differ from what you heard while playing. Switch **Normalise
loudness** off to keep the level as it is.

## After exporting

- The story itself is unchanged, so you can keep editing and export again. Each export is a new sound.
- Find the exported sound in your [library](./LIBRARY.md), or drag it from the studio's **Library** panel onto a lane
  of another story.

## Delete a story

The **⋯** button at the far right of the top bar has two ways to delete the story:

- **Delete story, keep audio** removes the arrangement and leaves every sound it used in your library.
- **Delete story and its audio** also deletes the sounds the story generated.
