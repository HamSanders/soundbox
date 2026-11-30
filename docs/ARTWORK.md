# Add cover art and avatars

Mirli can draw cover art for your music and avatars for your saved voices, with
a small image model on your own computer. Artwork is off by default, and nothing
is downloaded until you turn it on.

The instrument icons on split stems are drawn by the app itself, so they appear
with artwork turned off.

## Turn on artwork

1. Go to **Settings > Prompt assistant & artwork**.
2. Under **Artwork**, in the **Mode** list, select **Local**.
3. For **Engine**, click **Install**.
4. Under **Model**, click **Download** for one of the image models. The model
   table in this section helps you choose.

![The Artwork settings with Mode set to Local, Install for the engine, and three image models to download, each with its licence badge](../site/public/docs/making/docs-making-artwork.webp)

Until the engine and a model are both installed, the settings say **Artwork
isn't set up yet**. Once they are, the draw commands appear in the app.

| Model | Size | Licence | Choose it when |
| --- | --- | --- | --- |
| **SD-Turbo (Q8)** | about 2 GB | Conditional | You want covers fast: it draws one in a single step. The recommended default. |
| **SDXL-Turbo (Q8)** | about 4 GB | Non-commercial | You want better composition and will not sell what it draws. |
| **Stable Diffusion 3.5 Medium** | about 11 GB | Conditional | You want full-size, detailed covers and have a graphics card with 16 GB. |

Under a non-commercial licence you cannot ship what the model draws.

## Use an image server you already run

If you run Automatic1111, Forge, ComfyUI's API or another image server, Mirli
can use it instead of downloading its own. If Mirli finds one on this computer,
the **Artwork** settings say so; click **Use it**. Otherwise:

1. Go to **Settings > Prompt assistant & artwork**.
2. Under **Artwork**, in the **Mode** list, select **External**.
3. In the **API** list, select **Automatic1111** (also for Forge, SD.Next and
   similar) or **OpenAI-compatible**.
4. In **Base URL**, enter the server's address, such as `http://localhost:7860`.
5. Optional: in **Checkpoint (optional)**, enter a model name. Leave it empty to
   use whatever the server has loaded.
6. Optional: in **API key (optional)**, enter a key and click **Save**. Most
   servers on your own computer do not need one.

Developers can find how the engine is installed and updated in
[Install](./INSTALL.md).

## Draw a cover

1. Open the track's full page: in the library, click **⋯** on its row and
   select **Open full page**.
2. On the full page, click **⋯**, and then select **Draw cover**.

The cover replaces the waveform tile on the track's page and in the library.
Once a track has a cover, the command reads **Redraw cover**.

The picture comes from the track's prompt, or its name if it has no prompt, and
its first few tags. Lyrics are left out, because image models tend to paint
words as text across the cover. A redraw gives the same picture unless the
track's prompt, name or tags changed since the last one. If a redraw fails, the
old cover stays.

## Draw covers automatically

To get a cover after every music render, turn on **Draw covers automatically**
in the **Artwork** settings.

It is off by default because the image model needs the same graphics memory as
the music model. With it on, a cover is drawn only after the track is finished
and saved, so it never slows the music down, and a cover that fails does not
affect the track.

## Draw an avatar for a voice

1. In the sidebar, click **Voice Lab**.
2. In a voice's **⋯** menu, select **Draw avatar**.

The avatar is drawn from the voice's **Notes**, or from its name if it has no
notes. A voice noted as "gravelly old sea captain, mid-Atlantic accent" gets a
portrait to match; one called "Voice 3" with no notes gets very little. To steer
the avatar, edit the notes with the voice's **Edit** command, and then select
**Redraw avatar**. Each redraw gives a new picture.

Avatars are drawn as stylised illustrations rather than photographs, so they do
not look like a real person.

## Turn off artwork

1. Go to **Settings > Prompt assistant & artwork**.
2. Under **Artwork**, in the **Mode** list, select **Off**.

Covers and avatars you already have stay; no new ones are drawn. To free the
disk space, click the delete icon on a downloaded model's row.

## What's next

- [Make music and write lyrics](./GENERATING-MUSIC.md) to put covers on.
- [Use the Voice Lab](./VOICE-LAB.md) to make and try voices.
- [Find and manage your sounds](./LIBRARY.md) in the library.
