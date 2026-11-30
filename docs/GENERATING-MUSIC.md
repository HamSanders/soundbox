# Make music and write lyrics

Describe a style on the **Music** tab of the **Create** panel, add lyrics if you
want singing, and make a track.

![The Music tab with Instrumental turned off, a verse and chorus in the Lyrics box, and a synthwave style in the Styles box](../site/public/docs/making/docs-making-music.webp)

## Before you begin

- Download a music model on the **Models** page. To sing lyrics, it has to be a
  model that can sing, such as ACE-Step.

## Make a track

1. In the sidebar, click **Create**, and then click the **Music** tab.
2. In the **Model** list, select a model. The licence badge for the model shows
   its terms; check them before you use a track in something you sell.
3. In the **Styles** box, enter the genre, instruments, tempo and production,
   such as "90 BPM boom bap, dusty Rhodes chords, upright bass, vinyl crackle".
4. Optional: to add singing, turn off **Instrumental**, and then enter the
   words in the **Lyrics** box. See [Add lyrics](#add-lyrics).
5. Optional: enter a **Song name**.
6. Optional: to get several versions, click **+** next to **Quantity**, up to 4.
7. Click **Create**. The track appears first in the Music list while it renders.

While a track renders, the button reads **Queue another**. Click it to queue a
second request.

## Build the style with the helpers

The **Styles** box is the prompt. The helpers in it add text for you:

- To add a phrase, click a style chip, such as **+ Upright Bass** or **+ Keys**.
  To see five other chips, click the dice icon.
- To add a tempo, enter it in **Tempo**, and then click its **+**. "120 BPM" is
  added to the styles.
- To add a key, select it in the **Key** list, and then click its **+**.
- To add a frequency, enter it in **Frequency**, and then click its **+**.

What to write in the styles, and how the prompt assistant can rewrite them, is
in [Write prompts that work](./GENERATING-PROMPTS.md#describe-a-music-style).

## Add lyrics

With a model that cannot sing, **Instrumental** stays on and cannot be turned
off. With one that can, turn it off and enter lyrics with section tags:

```text
[verse]
Game over, you have fallen
The screen goes dark again

[chorus]
Insert coin, insert coin
```

- The words are sung exactly as written.
- Tags in brackets, such as `[verse]` and `[chorus]`, mark the structure and are
  not sung.
- A short track has room for a few lines only. Two or four lines per section
  fit.

If the prompt assistant is on, click **Write lyrics** to draft a lyric sheet
from your styles.

## Change more settings

Click **More settings** to open the rest:

| Setting | What it changes |
| --- | --- |
| **Length** | How long the track should be. |
| **Split into tracks** | Separates the render into stems (vocals, drums, bass, other) before it comes back. The full mix stays in your library behind them. Needs a separator model. |
| **Steps** | How many passes the model makes. More is slower and usually cleaner, up to a point. |
| **Guidance** | How closely the model follows your styles. |
| **Seed** | The random starting point. Lock it to make the same track again. |
| **Tags** | Labels you can filter by in the library. |
| **Project** | The [project](./LIBRARY.md#file-sounds-into-projects) the track is filed into. |

## What's next

- [Extend or cover a track](./GENERATING-EXTEND.md) you already made.
- [Split a track into stems](./LIBRARY-EDITING.md#split-a-track-into-stems), or
  trim and edit it.
- [Add cover art](./ARTWORK.md) to your tracks.
