# Make a sound

Mirli makes three kinds of audio on your own computer: sound effects, music and
speech. You make all three in the **Create** panel.

![The Create panel on the SFX tab with a door-slam prompt entered, and the SFX page's list of earlier sound effects](../site/public/docs/making/docs-making-create.webp)

## Before you begin

- Download at least one model for the kind of sound you want, on the **Models**
  page. Until you have one, the panel's main button is unavailable, and on the
  **SFX** and **Speech** tabs a line explains why, with a link such as
  **Download it in Models**.
- Check the model's licence badge. **Commercial OK** means you can ship what it
  makes. **Conditional** and **Non-commercial** mean you need to read the terms
  first.

## Make a sound

1. In the sidebar, click **Create**. The panel opens on the kind you used last,
   or on **Music** the first time.
2. Click the tab for what you want to make: **Music**, **SFX** or **Speech**.
3. Enter what you want. On **SFX**, describe the sound in the large text box.
   On **Music**, describe the style in the **Styles** box. On **Speech**, enter
   the words to be spoken.
4. Click the panel's main button: **Create** on the **Music** tab, **Generate**
   on **SFX**, or **Speak** on **Speech**. The new sound appears first in the
   page's sound list while it renders, and is saved when it finishes.

There is no save button. Every take is kept in your library with the prompt,
model and seed that made it, until you delete it.

The first sound after you start Mirli takes longer than the ones after it,
because the model has to load into memory first.

## Choose a guide for the kind of sound

| Tab | What you enter | Guide |
| --- | --- | --- |
| **SFX** | What the sound is made of, what happens to it, and where | [Make sound effects](./GENERATING-SFX.md) |
| **Music** | Styles (genre, instruments, tempo), and lyrics if you want singing | [Make music](./GENERATING-MUSIC.md) |
| **Speech** | The words, and the voice to read them | [Turn text into speech](./GENERATING-SPEECH.md) |

To clone a voice or compare your voices on the same line, use the Voice Lab:
see [Make and try voices](./GENERATING-VOICES.md).

## Where your audio goes

With a model on your computer, nothing leaves it. The one exception is a
[custom endpoint](./ENDPOINTS.md): if you set one up, your prompt is sent to
that server.

Developers can run the same generations over the [HTTP API](./API.md) or from
an agent over [MCP](./MCP.md).

## What's next

- [Find and manage your sounds](./LIBRARY.md) in the library.
- Arrange sounds and spoken lines on a timeline in the [studio](./STUDIO.md).
- [Add cover art and avatars](./ARTWORK.md) to your tracks and voices.
