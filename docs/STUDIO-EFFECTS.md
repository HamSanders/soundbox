# Studio effects

The eight effects in the studio's device rack, in the order the **Add device** menu lists them. Each sits on one
track, before the track's volume slider. Effects are heard in the studio's playback and are not applied to the
export.

## Controls

Values are shown in the units the card displays.

| Effect | What it does | Control | Range | Default |
| --- | --- | --- | --- | --- |
| **Gate** | Shuts the track between phrases | **Thresh** | −80 to 0 dB | −45 dB |
| | | **Smooth** | 10 to 500 ms | 60 ms |
| **Autotune** | Pulls a sung take onto the nearest note | **Key** | C to B | C |
| | | **Scale** | Chromatic, Major, Minor | Chromatic |
| | | **Retune** | 0 to 400 ms | 80 ms |
| | | **Amount** | 0 to 100% | 100% |
| **EQ** | Three bands: low, mid, high | **Low** | −24 to +12 dB | 0 dB |
| | | **Mid** | −24 to +12 dB | 0 dB |
| | | **High** | −24 to +12 dB | 0 dB |
| | | **Lo × Mid** | 80 to 1000 Hz | 400 Hz |
| | | **Mid × Hi** | 1000 to 10000 Hz | 2500 Hz |
| **Compressor** | Evens out a take that swings between quiet and loud | **Thresh** | −60 to 0 dB | −24 dB |
| | | **Ratio** | 1:1 to 20:1 | 4:1 |
| | | **Attack** | 1 to 300 ms | 6 ms |
| | | **Release** | 10 to 1000 ms | 150 ms |
| **Distortion** | Adds grit, from light to heavy | **Drive** | 0 to 1 | 0.3 |
| | | **Mix** | 0 to 100% | 50% |
| **Delay** | Repeats, fed back on themselves | **Time** | 10 to 1000 ms | 250 ms |
| | | **Feedback** | 0 to 0.95 | 0.3 |
| | | **Mix** | 0 to 100% | 25% |
| **Reverb** | Places the sound in a room | **Decay** | 0.1 to 10 s | 1.8 s |
| | | **Pre** | 0 to 300 ms | 20 ms |
| | | **Mix** | 0 to 100% | 25% |
| **Limiter** | Holds the level under a ceiling | **Ceiling** | −24 to 0 dB | −1 dB |

## Behaviour

- **Limiter**: an effect placed after the limiter can raise the level past the ceiling.
- **Autotune**: the **Chromatic** scale contains every note, so it moves a note to the nearest semitone without
  imposing a key. Long **Retune** times follow the singer's own drift; the shortest times snap each note into place,
  the hard-tuned sound. Unvoiced consonants such as "s" and "t" are ignored.
- **Reverb**: while you drag **Decay** or **Pre**, the reading on the card changes; the sound changes when you let
  go.
- **All effects**: changing a control, or adding, removing or bypassing an effect, does not interrupt playback.

To use the rack, see [Add effects with the device rack](./STUDIO-DEVICES.md).
