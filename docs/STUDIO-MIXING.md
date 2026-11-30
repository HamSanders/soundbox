# Tracks and mixing

Each lane on the timeline is a **track** with its own name, volume, mute and solo. Use them to balance the
dialogue against the music, check one part on its own, or keep the sound effects apart from the ambience.

![The track heads on the left of the timeline, with track 1 soloed and the other lanes dimmed](../site/public/docs/studio/tracks.webp)

## The track head

The controls at the left of each lane stay in view while you scroll along the timeline.

| Control | What it does |
| --- | --- |
| The coloured number | The track's number and colour. Its clips and its device rack share the colour |
| The name | Click to rename. `Enter` saves, `Escape` cancels, and an empty name clears it |
| **M** | Mute the track |
| **S** | Solo the track |
| The slider | The track's volume, from −30 dB to +6 dB in 1 dB steps |
| The bin | Remove the track. It appears when you hover over the head |

## Mute and solo

**Solo wins over mute.** As soon as any track is soloed, you hear only the soloed tracks, even one that is also
muted. Tracks you will not hear are drawn dimmed, as in the picture above.

Mute, solo and volume are saved with the story and the export follows them.

## Add a track

Any of these adds an empty lane at the bottom:

- the **Add track** row under the last lane;
- **Add track** in the menu you get by right-clicking an empty part of a lane;
- dragging a clip down onto the empty lane at the bottom.

Recordings, MIDI takes and some generated sounds make a new track for themselves. See
[Where new audio lands](./STUDIO-ADDING.md#where-new-audio-lands).

There are eight track colours. Each new track's colour sits across the colour wheel from the one before, so
neighbouring tracks are easy to tell apart. A ninth track repeats the first colour.

## Remove a track

Hover over the track head and click the bin.

> [!WARNING]
> Removing a track removes every clip on it, and undo does not bring it back. Mirli asks you to confirm when the
> track has clips on it. The sounds themselves stay in your library.

Tracks below the one you removed move up one place, and their effects move with them.

## Clip volume

There is no volume control on a single clip on the timeline. To change one clip's level, ask in the
[Chat panel](./STUDIO-CHAT.md), for example "turn the second explosion down 4 dB", or put it on a lane of its own
and use that track's slider.

## Effects

Every track can carry a chain of effects: compressor, EQ, reverb and more. See [The device rack](./STUDIO-DEVICES.md).
Effects are heard while you play the story but are not part of the export; [Exporting](./STUDIO-EXPORT.md) explains
what the mixdown includes.
