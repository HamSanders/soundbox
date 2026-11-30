# Make music

Describe a style on the **Music** tab of the **Create** panel, add lyrics if you
want singing, and make a track. Then make it longer with **Extend**, or render
it again in another style with **Cover**.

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
6. Optional: to get several versions, raise **Quantity**, up to 4.
7. Click **Create**. The track appears first in the Music list while it renders.

While a track renders, the button reads **Queue another**. Click it to queue a
second request.

## Build the style

The **Styles** box is the prompt. These helpers add text to it for you:

- **Style chips**, such as **+ Upright Bass** or **+ Keys**, add that phrase.
  The dice icon deals five new chips.
- **Tempo**, **Frequency** and **Key** each have a **+** that writes the value
  into the styles, such as "120 BPM" or "C minor".

Name specific instruments ("muted funk guitar", not "guitar"), a tempo, and a
production word or two ("lo-fi", "wide stereo", "tape saturation"), and add a
mood last. A long list of genres pulls the model in several directions at once.

If the prompt assistant is on, the sparkle icon in the **Styles** box rewrites a
rough idea into a prompt for the model you picked.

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

## Make a track longer

1. In the Music list, on the track's row, click **Extend**. The panel shows
   **Extending** with the track's name and its new length, such as
   2:08 → 2:38, and fills in the original's styles.
2. Optional: click **More settings**, and then enter the total length you want
   in **Extend to**, up to five minutes.
3. Click **Extend**.

![The Music tab extending Ember Run from 2:08 to 2:38, with the Extend button at the end of the panel](../site/public/docs/making/docs-making-music-extend.webp)

The result is a new track that starts with the original. The original stays in
your library unchanged.

## Cover a track in a new style

1. In the Music list, on the track's row, click **⋯**, and then select **Cover
   in a new style**. The panel shows **Covering** with the track's name.
2. In the **Styles** box, enter the new style.
3. Drag the **Stay close to the original** slider. At 100% the cover follows
   the original closely; lower values let it wander further.
4. Click **Cover**. The new track has the same length as the original.

Extend and Cover need a model that can do them. If the selected model cannot,
the panel says so and offers to switch to one that can. To cancel either, click
**X** on the **Extending** or **Covering** card.

## What's next

- [Split a track into stems](./LIBRARY-EDITING.md#split-a-track-into-stems), or
  trim and edit it.
- Arrange tracks with sound effects and voices in the [studio](./STUDIO.md).
- [Add cover art](./ARTWORK.md) to your tracks.
