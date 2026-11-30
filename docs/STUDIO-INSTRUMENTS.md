# Turn notes into an instrument

Have a music model play your MIDI take as the instrument you describe, such as a solo violin or a flute. The take is
first played on a synth or a sampled instrument, which gets every note right, and the model then changes only the
sound.

## Before you begin

- Record or import a take in the [MIDI panel](./STUDIO-MIDI.md), or draw one in the
  [piano roll](./STUDIO-PIANO-ROLL.md).
- Install a model that can cover a clip, such as ACE-Step, from the **Models** page. Without one, the panel says so
  and you can only place the take dry.

## Generate an instrument

1. Click the ruler to put the playhead where the take should start.
2. In the **MIDI** panel or the **Piano roll**, in the **Instrument** list, select what plays the dry take: a synth
   or a downloaded sampled instrument.
3. In **Play it as**, describe the instrument, such as *solo violin, warm vibrato, large concert hall*.
4. Set **Keep the notes**. High keeps your melody and changes only its sound; low lets the model write notes of its
   own. It starts at 80%.
5. Click **Generate instrument**. The dry take lands on a new track at the playhead, and the model's version lands
   on the next track when it is ready.
6. Solo each track in turn to compare them. To try another description, change **Play it as** and generate again.

The model's version is trimmed to the length of your take. For a phrase shorter than about five seconds, the model
adds silence at the end, which the trim hides; drag the clip's end to see it.

For room sound, add a **Reverb** with the [device rack](./STUDIO-DEVICES.md) rather than describing a room in **Play
it as**. A room in the prompt blurs the start of each note.

## Choose a synth

Select one of these in the **Instrument** list, under **Synth**:

| Synth | Sounds like |
| --- | --- |
| **Bowed** | Slow attack and vibrato: strings and pads |
| **Plucked** | Short decay: guitar, harp, pizzicato |
| **Keys** | Struck and decaying: piano, mallets |
| **Reed** | Breathy and nasal: winds and brass |

## Download a sampled instrument

A sampled instrument is a real recording, which lets the model keep your notes at a higher **Keep the notes**
setting.

1. In the **MIDI** panel or the **Piano roll**, click **Samples**.
2. In the **Sampled instruments** dialog, click **Download** for each instrument you want.
3. Close the dialog. The instrument appears in the **Instrument** list under **Samples · VSCO 2 CE**.

![The Sampled instruments dialog listing eight instruments with their sizes and a Download button for each](../site/public/docs/studio/samples.webp)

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

The recordings are from VSCO 2 Community Edition by Versilian Studios, released as CC0, so they are free for any
use, commercial included. All eight come to about 385 MB, and each one is shared by every profile on the machine.

While an instrument's samples load, keys sound on the **Bowed** synth. A note outside the real instrument's range is
silent; the violin's lowest note is G3. A note held longer than its recording, 13 to 16 seconds for the solo violin,
stops when the recording ends. If an instrument's samples have been removed, **Place dry** and **Generate
instrument** use the **Bowed** synth and say so.

## What's next

- [Mix the tracks](./STUDIO-MIXING.md) to balance the instrument against the rest.
- [Add effects with the device rack](./STUDIO-DEVICES.md) to add reverb.
