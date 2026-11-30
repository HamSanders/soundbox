# Edit a sound and split stems

Each sound has a full page with editing tools for its waveform, and a track can
be split into stems there. Every edit saves a new version, linked to the
original. The original is never overwritten.

To open a sound's full page, in the library, click **⋯** on its row and select
**Open full page**.

![A sound's full page: title, prompt and tags, Open in Studio and Split into stems, then the waveform with the Selection and Whole clip tools](../site/public/docs/making/docs-making-sound-page.webp)

## Edit a sound

1. On the sound's full page, find the tool you want in the **Selection** or
   **Whole clip** group. Each tool is described in the table in this section.
2. For **Trim** or **Repaint**, first drag across the waveform to select a
   range.
3. Click the tool. **Trim** and **Reverse** apply at once. The other tools open
   a small box with their settings and an apply button, such as **Apply gain**
   or **Apply pitch shift**; set the value, and then click it.
4. The new version opens. The original stays in your library.

| Tool | Acts on | What it does |
| --- | --- | --- |
| **Trim** | Selection | Keeps the selection and drops the rest. |
| **Repaint** | Selection | Makes the selection again and keeps the rest. Needs a model that can repaint. |
| **Reverse** | Whole clip | Plays it backwards. |
| **Volume** | Whole clip | Turns it up or down in dB, or evens its loudness to a target. |
| **EQ** | Whole clip | Cuts rumble below a frequency, or hiss above one. |
| **Pitch & speed** | Whole clip | Shifts the pitch without changing the length, or the speed without changing the pitch. |

To make a new take with the same prompt instead, click **⋯** on the full page
and select **Reuse prompt**. The prompt and settings go back into the **Create**
panel.

## Split a track into stems

Splitting separates a track into **stems**: vocals, drums, bass and other. Each
stem you keep becomes its own sound.

Before you begin, download a separator model on the **Models** page. Only an
original can be split, not a stem or an edited version.

1. On a music track's full page, click **Split into stems**. For other sounds,
   click **⋯** and select **Split into stems…**.
2. To leave a stem out, click it to clear its check mark.
3. If you left any out, select what happens to them: **Scrap them** (they are
   never written) or **Keep as one** (they are summed into one "rest" track, so
   the pieces still add up to the original).
4. Click **Split**. To get one studio lane per stem instead, click **Split and
   open in Studio**.

![The Split into stems dialog with Vocals cleared and the choice between Scrap them and Keep as one](../site/public/docs/making/docs-making-stems.webp)

The stems appear on the track's full page as one player, synced and starting
together, with **Open stems in Studio**. Each stem is also an ordinary sound in
your library, with its instrument's icon. In the library list, **Split stems**
on a row opens the same dialog.

## What's next

- Put your edits or stems on a timeline in the [studio](./STUDIO.md).
- [Find and manage your sounds](./LIBRARY.md) in the library.
- [Make music and write lyrics](./GENERATING-MUSIC.md) with stems split as it renders.
