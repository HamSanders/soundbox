# Instruments

No music model in Mirli takes notes as input, so a MIDI take becomes an instrument in two steps. First the notes are
played on a synth or a sampled instrument, which gets every pitch and every timing exactly right. Then a music model
re-renders that recording as the instrument you describe, and only has to change the sound, not find the notes.

```text
your notes ──▶ synth or samples ──▶ dry clip ──▶ music model ──▶ "solo violin, large hall"
```

Both controls live at the bottom of the [MIDI panel](./STUDIO-MIDI.md) and of the [piano roll](./STUDIO-PIANO-ROLL.md).

## Generate an instrument

1. Under **Instrument**, pick what plays the dry take: one of the four synths, or a sampled instrument you have
   downloaded.
2. In **Play it as**, describe the instrument you want, for example *solo violin, warm vibrato, large concert hall*.
3. Set **Keep the notes**. High keeps your melody and changes only its sound; low lets the model write notes of its
   own. It starts at 80%.
4. Press **Generate instrument**.

The dry take lands on a new track at the playhead, and the model's version lands on the track below it when it is
ready. Solo one and then the other to compare them. If the result is not right, change the prompt and generate again
from the same dry take.

Press **Place dry** instead to skip the model and place only the dry take.

The model's version is trimmed to the length of your take. A very short phrase comes back from the model with
silence at the end (ACE-Step renders at least about five seconds); that audio is hidden, not lost, so drag the clip's
right edge to get it back.

> [!NOTE]
> **Generate instrument** needs a model that can cover a clip. Today that is ACE-Step. Without one, the panel says
> so and you can only place the take dry.

For room sound, use the **Reverb** on the [device rack](./STUDIO-DEVICES.md) rather than putting a room in the
prompt. A room in the prompt smears the start of each note, and the rack's reverb can be turned down afterwards.

## The synths

| Synth | Sounds like |
| --- | --- |
| **Bowed** | Slow attack and vibrato: strings and pads |
| **Plucked** | Short decay: guitar, harp, pizzicato |
| **Keys** | Struck and decaying: piano, mallets |
| **Reed** | Breathy and nasal: winds and brass |

They are bright and full on purpose, because the model keeps notes better when it starts from a rich sound than
from a pure tone. Whichever instrument plays it, the dry take runs a moment past the last note so the release is not
cut off, and its level is evened out so a chord is not louder going into the model than a single note.

## Sampled instruments

A real recording gives the model a real instrument's tone and attack to work from, so it can keep your notes at a
higher **Keep the notes** setting without them drifting.

![The Sampled instruments dialog listing eight instruments with their sizes and a Download button for each](../site/public/docs/studio/samples.webp)

1. Press **Samples**, next to the **Instrument** menu.
2. Press **Download** beside the instruments you want. Each one is a separate download.
3. Pick it from the **Instrument** menu, under **Samples · VSCO 2 CE**.

| Instrument | Download |
| --- | --- |
| Solo violin | 71 MB |
| Violin section | 44 MB |
| Cello section | 69 MB |
| Harp | 34 MB |
| Flute | 24 MB |
| Clarinet | 57 MB |
| Trumpet | 39 MB |
| French horn | 48 MB |

All eight come to about 385 MB, and none of them is part of the install. They are recordings from **VSCO 2
Community Edition** by Versilian Studios, released as CC0: free for any use, commercial included. Once downloaded,
an instrument is shared by every profile on the machine.

The samples play everywhere the synths do: while you play, in **Preview**, and in the dry take. While an
instrument's samples are loading, the keys sound on the Bowed synth.

What to expect from the recordings:

- A note outside the real instrument's range is silent, as it would be on the instrument. The violin's lowest note is
  G3.
- How hard you play picks a soft or loud recording and sets the level.
- The recordings do not loop, so a note held longer than its recording stops when the recording does. The solo
  violin's notes last 13 to 16 seconds.
- If you pick an instrument whose samples have since been removed, **Place dry** and **Generate instrument** play the
  take on the Bowed synth instead and tell you so.

Developers can list and download the instruments over the [HTTP API](./API.md).
