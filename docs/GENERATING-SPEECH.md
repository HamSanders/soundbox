# Make speech and narration

Read a line aloud on the **Speech** tab of the **Create** panel, or turn a
longer text into a narrated script in the studio.

![The Speech tab with the Narrator voice picked and one line entered, and the Text to Speech page's list of earlier reads](../site/public/docs/making/docs-making-speech.webp)

## Before you begin

- Download a text-to-speech model on the **Models** page.
- Optional: make or save a voice in the Voice Lab. See
  [Use the Voice Lab](./VOICE-LAB.md).

## Read a line aloud

1. In the sidebar, click **Create**, and then click the **Speech** tab.
2. In the text box, click the voice name. It reads **Default voice** until you
   pick one.
3. In the voice list, select a voice. Each voice shows the model it speaks
   through, and selecting the voice selects that model too.
4. In the text box, enter the words to be spoken.
5. Click **Speak**. The read appears first in the **Text to Speech** list, named
   after its first words.

A read is as long as its words, so there is no **Duration** setting on this
tab. **Seed**, **Project** and **Tags** work as they do for
[sound effects](./GENERATING-SFX.md#change-the-settings).

## Choose a voice

The voice list has two kinds of entry:

- **Model default** reads in the voice the model comes with. The model's name is
  shown with it.
- **Your saved voices** are the voices you cloned from a recording or saved by
  name in the [Voice Lab](./VOICE-LAB.md).

Some models have no voice of their own and can only speak in a cloned one. With
those, **Model default** is not offered, and if you have no saved voices yet,
the list tells you to clone one first.

A clone made on one model does not sound like the same person on another. That
is why each voice keeps its model, and why this tab has no separate model list.
To hear one line in several voices before you choose, use
[Compare voices](./VOICE-LAB.md#compare-voices) in the Voice Lab.

## Write text that reads well

Punctuation sets the timing, and numbers and abbreviations read best spelled
out. More tips are in
[Write prompts that work](./GENERATING-PROMPTS.md#write-text-for-speech).

> [!IMPORTANT]
> Directions in the text are read aloud. Writing "(whispering)" makes the voice
> say the word "whispering". Set how a line is performed with
> [delivery settings](./VOICE-LAB-DELIVERY.md) instead, on models that have
> them.

## Narrate a longer text

For a narration, a scene with several characters or a trailer, use a script in
the studio. Each line is read on its own and placed on a timeline, so you can
read one line again without touching the rest.

1. In the sidebar, click **Home**.
2. Click **New sound**.
3. In the **What are you making?** dialog, click **Voice & dialogue**. The
   studio opens with an empty script.
4. In the **Script** panel, click **Paste a script**.
5. Paste your text into the box. Prose is split into lines; screenplay cues such
   as "MARA:" are cast to a voice for each character.
6. Click **Add lines**. The button shows how many lines will be added.

Casting the lines, reading them and arranging the timeline are covered in
[the studio](./STUDIO.md).

## Turn a read into a voice

1. In the **Text to Speech** list, on the read's row, click **⋯**.
2. Select **Make a voice from this**. The **Clone a voice** page opens with the
   read as its first clip.

## What's next

- [Clone a voice](./VOICE-LAB-CLONE.md) in the Voice Lab.
- [Find and manage your reads](./LIBRARY.md) in the library.
- Build a scene line by line in the [studio](./STUDIO.md).
