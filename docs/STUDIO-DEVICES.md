# The device rack

The **Devices** panel holds the effects on one track: a compressor to even out a voice, an EQ to cut the mud, a
reverb to put a line in a room. Each track has its own chain, and you hear changes while the story plays.

![The Devices panel for track 2, with a Compressor and a Reverb in the chain and the Add device button](../site/public/docs/studio/devices.webp)

## Add an effect to a track

1. Open the **Devices** panel with `⌘/Ctrl + F`. It sits under the timeline.
2. Pick the track with the numbered buttons in the panel's header. Selecting a clip on the timeline also switches
   the rack to that clip's track. A dot beside a number means that track already has effects.
3. Press **Add device** and choose one. It is added to the end of the chain.

The **Add device** menu lists the effects in the order they usually go in a chain, so adding them from the top down
gives a sensible order.

## Adjust, bypass, reorder, remove

| To | Do this |
| --- | --- |
| Turn a dial | Drag it up or down. Hold `Shift` for finer steps |
| Turn a dial from the keyboard | Click it, then use the arrow keys (`Shift` + arrow for bigger steps, `Home` and `End` for the ends) |
| Change Mix or Amount | Drag the slider |
| Bypass an effect | Press the power button at the left of its card. Its settings are kept |
| Move it earlier or later in the chain | The arrow buttons on its card |
| Remove it | The bin on its card |

Turning a dial, adding, removing or bypassing an effect does not interrupt playback, so you can adjust while you
listen. Effects sit before the track's volume slider, so the slider does not change how hard a compressor or gate
works.

> [!IMPORTANT]
> Effects are heard on the timeline but **are not in the export**. The exported file is the dry mix: clip and track
> volume, mute, solo, trims and fades, without any devices.

Effects are saved with the story, so they are there on every machine that opens it, and an AI agent can change them
too. Changes made by an agent appear in an open studio as they happen.

## The effects

Values are shown in the units you would tune by, which is why several times are in milliseconds.

| Effect | What it is for | Controls (range, default) |
| --- | --- | --- |
| **Gate** | Shuts the track between phrases, so room tone does not pile up | Thresh (−80 to 0 dB, −45 dB), Smooth (10 to 500 ms, 60 ms) |
| **Autotune** | Pulls a sung take onto the nearest note | Key (C to B, C), Scale (Chromatic, Major, Minor), Retune (0 to 400 ms, 80 ms), Amount (0 to 100%, 100%) |
| **EQ** | Three bands: lift the body, cut the mud, open the top | Low, Mid, High (−24 to +12 dB, 0 dB); Lo × Mid (80 to 1000 Hz, 400 Hz); Mid × Hi (1000 to 10000 Hz, 2500 Hz) |
| **Compressor** | Evens out a take that swings between a whisper and a shout | Thresh (−60 to 0 dB, −24 dB), Ratio (1:1 to 20:1, 4:1), Attack (1 to 300 ms, 6 ms), Release (10 to 1000 ms, 150 ms) |
| **Distortion** | Grit, from a warm edge to a broken radio | Drive (0 to 1, 0.3), Mix (0 to 100%, 50%) |
| **Delay** | Repeats, fed back on themselves | Time (10 to 1000 ms, 250 ms), Feedback (0 to 0.95, 0.3), Mix (0 to 100%, 25%) |
| **Reverb** | Puts the line in a room | Decay (0.1 to 10 s, 1.8 s), Pre (0 to 300 ms, 20 ms), Mix (0 to 100%, 25%) |
| **Limiter** | A ceiling the level does not go over | Ceiling (−24 to 0 dB, −1 dB) |

The defaults are set so a new effect is audible without wrecking the take.

## Tips for particular effects

- **Limiter**: put it last. Anything after it can push the level back over the ceiling.
- **Autotune**: the default scale, **Chromatic**, contains every note, so it pulls a flat note onto the nearest
  semitone without forcing a key. Use it when you do not know the key. **Retune** sets how fast the correction
  happens: long values follow the singer's own drift and sound natural, and the shortest values snap each note into
  place for the well-known hard-tuned sound. Consonants such as "s" and "t" do not make it jump.
- **Reverb**: when you drag Decay or Pre, the number on the card changes as you drag, and the sound updates when you
  let go.
- **For a room on a MIDI instrument**, use the Reverb here rather than asking for a room in the prompt. See
  [Instruments](./STUDIO-INSTRUMENTS.md).
