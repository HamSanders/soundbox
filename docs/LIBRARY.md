# Find and manage your sounds

Everything you make is saved when it finishes. The **Library** page lists every
sound effect, track and read, newest first. To open it, click **Library** in the
sidebar.

![The Library page with the ⋯ menu open for Vault door slam, showing Split into stems, Open in Studio, Rename, Download, Open in Finder and Delete](../site/public/docs/making/docs-making-library-menu.webp)

## Find a sound

- To see one kind of sound, click the **All**, **Music**, **SFX** or **Speech**
  tab.
- To search names, prompts and tags, enter text in the search box.
- To narrow the list, use the **Tag** and **Model** filters.
- To see only the sounds you starred, click **Favourites**.
- To see only what an AI agent made for you over MCP, click **By agents**.
- To change the order, open the sort menu and select **Newest first**,
  **Oldest first**, **Longest first**, **Shortest first** or **Name A–Z**.

## Play a sound and see its details

1. To play a sound, click its row. It plays in the player bar.
2. To see how it was made, click **⋯** on the row, and then select **Details**.
   A panel opens with the waveform, the prompt, the model and the seed.
3. To open the sound's own page, with its editing tools, select **Open full
   page** from the same menu.

The row also has quick commands for **Split stems**, **Open in Studio** and,
for music, **Extend**. Right-clicking a row opens the same menu as **⋯**.

## Rename, favourite, download or delete a sound

All four commands are in the row's **⋯** menu:

| Command | What happens |
| --- | --- |
| **Rename** | A dialog opens; enter the new name and click **Save**. |
| **Add to favourites** | The sound shows under **Favourites**. On the sound's page, the star does the same. |
| **Download** | A copy is saved where your browser or the app saves downloads. |
| **Delete** | Mirli asks you to confirm, then removes the sound and its file. |

Deleting a sound never deletes other sounds. A stem or an edited version made
from it stays in your library and only loses its link back to the original.

> [!NOTE]
> A sound placed on a story's timeline in the studio cannot be deleted. Mirli
> names the story that uses it; take the sound off that timeline first.

To trim, reverse or otherwise change a sound, or to split a track into stems,
see [Edit a sound and split stems](./LIBRARY-EDITING.md).

## File sounds into projects

A project is a folder you file sounds into, such as everything for one game or
one episode.

1. In the sidebar, click **Projects**.
2. Click **New project**.
3. Enter a name for the project, and then press <kbd>Enter</kbd>.
4. In the library, on a sound's row, click the folder icon, and then select the
   project. On a sound's full page, the same command is **Add to a project** in
   the **⋯** menu, or **Move to another project** if it is already filed.
5. To see everything in a project, click it on the **Projects** page.

To file new sounds as you make them, set the **Project** box in the **Create**
panel. Deleting a project keeps its sounds; they stay in the library, unfiled.

## Find the files on your computer

Every sound is an ordinary audio file.

- To show a sound's file, select **Open in Finder** in its row's **⋯** menu
  (it opens File Explorer on Windows), or **Show the file** in the **⋯** menu on
  its full page.
- To see or change where new sounds are written, go to
  **Settings > Storage > Sounds folder**. **Browse** moves the folder, and your
  existing sounds move with it.
- To choose what **Download** gives you, go to
  **Settings > Sound & files > File format**. WAV keeps full quality; MP3 is
  smaller. MP3 needs ffmpeg installed; without it you get the WAV, and the app
  tells you.

## Back up your library

Copy the folder shown in **Settings > Storage > Data directory**, and the sounds
folder too if you moved it. Together they hold your sounds and the library
itself, which cannot be downloaded again. Models are kept separately and can be
downloaded again.

Developers can list and fetch sounds over the [HTTP API](./API.md). The folder
layout is in [Architecture](./ARCHITECTURE.md).

## What's next

- [Edit a sound and split stems](./LIBRARY-EDITING.md).
- Arrange your sounds on a timeline in the [studio](./STUDIO.md).
- [Make sound effects](./GENERATING-SFX.md) or [make music](./GENERATING-MUSIC.md).
