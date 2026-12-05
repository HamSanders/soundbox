# Make music and write lyrics

![The Music tab with Instrumental turned off, a verse and chorus in the Lyrics box, and a synthwave style in the Styles box](../site/public/docs/making/docs-making-music.webp)

## Before you begin

- Download a music model on the **Models** page. To sing lyrics, it has to be a
  model that can sing, such as ACE-Step.

## Make a track

1. In the sidebar, click **Create**, and then click the **Music** tab.
2. In the **Model** list, select a model.
3. In the **Styles** box, enter the genre, instruments, tempo and production,
   such as "90 BPM boom bap, dusty Rhodes chords, upright bass, vinyl crackle".
4. Optional: to add singing, turn off **Instrumental**, and then enter the
   words in the **Lyrics** box. See [Add lyrics](#add-lyrics).
5. Optional: enter a **Song name**.
6. Optional: to get several versions, click **+** next to **Quantity**, up to 4.
7. Click **Create**. The track appears first in the Music list while it renders.

## Build the style with the helpers

The **Styles** box is the prompt. The helpers in it add text for you:

- To add a phrase, click a style chip, such as **+ Upright Bass** or **+ Keys**.
- To add a tempo or a key, enter it in **Tempo** or select it in **Key**, and
  then click its **+**.

What to write in the styles is in
[Write prompts that work](./GENERATING-PROMPTS.md#describe-a-music-style).

## Add lyrics

Turn off **Instrumental** and enter lyrics with section tags:

```text
[verse]
Game over, you have fallen
The screen goes dark again

[chorus]
Insert coin, insert coin
```

- Tags in brackets, such as `[verse]` and `[chorus]`, mark the structure and are
  not sung.
- A short track has room for a few lines only. Two or four lines per section
  fit. A three-minute song takes about forty lines.
- Repeat the chorus word for word each time it comes back, so it lands as a
  hook.

If the prompt assistant is on, click **Write lyrics** to draft a lyric sheet
from your styles.

## Change more settings

Click **More settings** to open the rest:

| Setting | What it changes |
| --- | --- |
| **Length** | How long the track should be. |
| **Split into tracks** | Separates the render into stems (vocals, drums, bass, other) before it comes back. The full mix stays in your library behind them. Needs a separator model. |
| **Guidance** | How closely the model follows your styles. |

**Steps**, **Seed**, **Tags** and **Project** work as they do for
[sound effects](./GENERATING-SFX.md#change-the-settings).

## What's next

- [Extend or cover a track](./GENERATING-EXTEND.md) you already made.
- [Split a track into stems](./LIBRARY-EDITING.md#split-a-track-into-stems), or
  trim and edit it.
- [Add cover art](./ARTWORK.md) to your tracks.
