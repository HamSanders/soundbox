# Make and try voices

The Voice Lab is where you make the voices that the **Speech** tab and the
studio's scripts read with, and where you try them out. To open it, click
**Voice Lab** in the sidebar.

![The Voice Lab page with five voices as cards and the details panel for Mara open, showing Try it and her recent reads](../site/public/docs/making/docs-making-voice-lab.webp)

Each card is one voice. Its badge says how it was made, **Clone** or
**Built-in**, and the card shows the model it speaks through and your notes. To
narrow the list, click the **All**, **Cloned** or **Built-in** tab, or use the
**Model** filter.

## Try a voice

1. On the **Voice Lab** page, click a voice's card. Its details panel opens.
2. Under **Try it**, enter a line.
3. Click **Read it**. The take plays and is added to **Recent reads**.

Each voice's **⋯** menu has the other commands: **Edit** (name and notes),
**Clips** (the recordings a clone is made from), **History** (every read in
this voice), **Export voice file** and **Delete**.

## Compare voices

**Compare voices** reads one line in two to four voices, one after another, and
shows the takes side by side.

1. On the **Voice Lab** page, go to **Compare voices**.
2. Select two to four voices.
3. Enter the line.
4. Click **Read it in 2 voices** (the number matches how many you selected).

## Choose how to make a voice

To make a voice, click **New voice**. The **Voice creation** page offers three
ways:

| Way | What you need | Use it for |
| --- | --- | --- |
| **Clone** | One to five recordings of one person | A specific voice: yours, an actor's, a character's |
| **Built-in** | Nothing | Keeping one of a model's own voices in your cast |
| **Import** | A voice file exported from Mirli | Moving a voice from another computer, or restoring a backup |

## Clone a voice

Before you begin, download a text-to-speech model that can clone. The **Model**
list on the clone page shows only those, and links to **Models** if you have
none.

> [!IMPORTANT]
> Clone your own voice, or someone who has said yes. Most of these models'
> licences do not ask for consent, so getting it is on you.

1. On the **Voice creation** page, under **Clone**, click **Create**.
2. Add audio of the person speaking: click **Upload files** or **Record audio**,
   or drag files onto the page. Each clip can be 1 to 60 seconds, with up to
   five clips and 90 seconds in all.
3. Optional: on each clip, click **Transcribe**, or enter what is said. Most
   models do not need a transcript; Fish Audio does.
4. In **Name**, enter a name for the voice.
5. In the **Model** list, select the model to clone with.
6. Optional: in **Notes**, describe the voice: accent, tone, where the recording
   came from. An [avatar](./ARTWORK.md) is drawn from these notes.
7. Leave **Tidy the clip** turned on. It trims silence from both ends and pulls
   back a clipping peak, without changing the voice.
8. Click **Save voice**. The Voice Lab opens with the new voice's card.

![The Clone a voice page with Upload files and Record audio, the empty clip list with its 90-second ring, and the Name, Model, Notes and Tidy the clip fields](../site/public/docs/making/docs-making-voice-clone.webp)

For a good clone, record one speaker with clean speech: music, other voices and
room noise end up in the clone. A few seconds is enough to start, and more clips
of the same person give the model more to go on. To add or remove clips later,
use the voice's **Clips** command.

## Make a voice from a sound in your library

1. In the library, on the sound's row, click **⋯**.
2. Select **Make a voice from this**. The **Clone a voice** page opens with the
   sound as its first clip.
3. Continue from step 3 of [Clone a voice](#clone-a-voice).

## Save a built-in voice

1. On the **Voice creation** page, under **Built-in**, click **Create**.
2. In the **Voice** list, select a voice. Every model that ships named voices
   offers them here.
3. Click **Save voice**.

The voice is saved under the model's own name for it. To rename it or add notes,
use its **Edit** command. A built-in voice stays tied to its model, and cannot
be the target of **Convert a voice**.

## Move a voice to another computer

1. On the first computer, in the voice's **⋯** menu, select **Export voice
   file**.
2. On the second computer, on the **Voice creation** page, under **Import**,
   click **Choose file**, and then select the exported file.

The clips travel with the voice. The avatar does not; draw it again from the
notes.

## Convert a voice

With a voice conversion model installed, the **Voice Lab** page has a
**Convert a voice** panel. It keeps the performance of a sound from your library
and changes the speaker to one of your cloned voices.

1. In **Model**, select the conversion model.
2. In **Source sound**, select the sound to convert.
3. In **Target voice**, select one of your cloned voices.
4. Click **Convert**.

## What's next

- [Turn text into speech](./GENERATING-SPEECH.md) with your new voice.
- Give your voices [avatars](./ARTWORK.md).
- Cast a script in the [studio](./STUDIO.md).
