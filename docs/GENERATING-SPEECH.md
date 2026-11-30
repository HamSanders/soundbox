# Turn text into speech

Pick a voice on the **Speech** tab of the **Create** panel, enter the words, and
have them read aloud.

![The Speech tab with the Narrator voice picked and one line entered, and the Text to Speech page's list of earlier reads](../site/public/docs/making/docs-making-speech.webp)

## Before you begin

- Download a text-to-speech model on the **Models** page.
- Optional: make or save a voice in the Voice Lab. See
  [Make and try voices](./GENERATING-VOICES.md).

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
  name in the [Voice Lab](./GENERATING-VOICES.md).

Some models have no voice of their own and can only speak in a cloned one. With
those, **Model default** is not offered, and if you have no saved voices yet,
the list tells you to clone one first.

A clone made on one model does not sound like the same person on another. That
is why each voice keeps its model, and why this tab has no separate model list.
To hear one line in several voices before you choose, use
[Compare voices](./GENERATING-VOICES.md#compare-voices) in the Voice Lab.

## Write text that reads well

- **Use punctuation for timing.** Most models pause briefly at a comma and
  longer at a full stop, and lift the end of a question.
- **Spell out what should be said.** "Twenty-four" usually reads more reliably
  than "24", and "doctor" than "Dr."
- **Keep each read to a sentence or a short paragraph.** Long passages are
  easier to fix one line at a time in a script.

> [!IMPORTANT]
> Stage directions in the text are read aloud. Writing "(whispering)" makes the
> voice say the word "whispering". How a line is performed is set in the
> studio's script instead, for the models that support it.

## Read a whole script

For a scene with several characters, a narration or a trailer, use the
**Script Builder** in the [studio](./STUDIO.md). You write the script line by
line and give each line a voice. Every line is read and placed on a timeline you
can rearrange, and you can read one line again without touching the rest.

## Turn a read into a voice

1. In the **Text to Speech** list, on the read's row, click **⋯**.
2. Select **Make a voice from this**. The **Clone a voice** page opens with the
   read as its first clip.

## What's next

- [Make and try voices](./GENERATING-VOICES.md) in the Voice Lab.
- [Find and manage your reads](./LIBRARY.md) in the library.
- Build a scene line by line in the [studio](./STUDIO.md).
