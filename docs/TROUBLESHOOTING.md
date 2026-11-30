# Troubleshoot Mirli

When something fails, Mirli shows a card where the result would have appeared. Its title says what happened, and
its buttons open the place to fix it:

![A failure card titled The GPU ran out of memory, with Retry, Pick a smaller model, the Details section open and Copy diagnostic](../site/public/docs/start/failure.webp)

## Quick fixes

| What you see | Fix |
|---|---|
| **The GPU ran out of memory** | Make a shorter sound, or use a smaller model. See [The GPU ran out of memory](#the-gpu-ran-out-of-memory). |
| A download stopped, or the row says **Incomplete** | Click **Retry** on the card, or **Repair** in the model's row. What arrived is kept. |
| **Hugging Face refused the download** | Accept the licence and save a token: see [Install a gated model](./MODELS.md#install-a-gated-model). |
| **The model's weights are not on this machine** | Download the model on the **Models** page. |
| A sound plays but you hear nothing | Pick another output in **Settings > Sound & files > Playback device**. See [You hear nothing](#you-hear-nothing). |
| A sound waits in the queue | Mirli makes one sound at a time. The counter at the top of the page shows the queue. |
| Mirli shows **Mirli could not start** | See [Mirli does not start](#mirli-does-not-start). |

## A model does not download

| Card title or message | What to do |
|---|---|
| "… runs on the audio.cpp binary, which isn't on this machine yet" | Mirli needs its engine, audio.cpp, before it can download a model, and the app cannot install it for you yet. Install it once as [audio.cpp: Installing it](./AUDIOCPP.md#how-mirli-picks-a-build) describes, then download again. |
| **Hugging Face refused the download** | The model is gated. Follow [Install a gated model](./MODELS.md#install-a-gated-model). |
| **The server could not reach huggingface.co** | Check your internet connection, VPN or proxy, then click **Retry**. Models already downloaded keep working offline. |
| **The download stopped receiving data** | Check your connection, then click **Retry**. The download continues from where it stopped. |
| **The download ended before the whole file arrived** | Click **Retry**. If it keeps happening, report it: the file may have changed upstream. |
| **There is not enough disk space** | Free space on the drive that holds the `.mirli` folder in your home folder, then download again. **Details** shows the sizes. |

## The GPU ran out of memory

The model needed more video memory than your graphics card had free. This is not your computer's system memory
(RAM).

1. Close other programs that use the graphics card, such as games and video editors.
2. In the **Create** panel, make the **Duration** shorter, or set fewer **Variations** or **Steps**.
3. Click **Retry** on the card.
4. If it fails again, click **Pick a smaller model** and install one that fits. On the **Models** page,
   **Fits my GPU** shows only those.

Sounds already in your library are not affected.

## A generation fails

| Card title | What to do |
|---|---|
| **The machine ran out of system memory** | Close other programs, or use a smaller model. |
| **Windows could not map the model into memory** | Let Windows manage the paging file size in its virtual memory settings, then try again. |
| **The model file could not be read** | Open the model's details on the **Models** page, click **Delete weights**, then download it again. |
| **audio.cpp did not finish in time** | Make a shorter sound, use fewer steps, or use a lighter model. Without a graphics card, long sounds can take many minutes. |
| **audio.cpp ran but produced nothing** | Open **Details** on the card. Its last lines usually name the cause, such as a prompt the model cannot take. |
| **The audio.cpp runtime is missing or cannot start** | Install the engine as in [A model does not download](#a-model-does-not-download). |
| **The CUDA runtime cannot use this GPU driver** | Update your NVIDIA graphics driver, then restart Mirli. |
| **The queue is full** | Wait for a sound to finish, then try again. |

## You hear nothing

If Mirli shows **Your audio output isn't playing**, the sound goes to a device that does not play it, most often a
wireless headset that is off or out of range.

1. Go to **Settings > Sound & files**.
2. Under **Playback device**, select another device in the **Output** list. If the list shows no device names,
   click **Show device names**.
3. Click **Play test tone**. You hear a one-second tone when the device works.

![The Playback device setting with the Output list and the Play test tone button](../site/public/docs/start/playback.webp)

If you hear the test tone but not your sounds, check the volume of your system and of the device.

## Mirli does not start

While Mirli starts, it shows a splash screen. If starting fails, the splash says **Mirli could not start** and gives
the reason. Follow the steps for your system:

```text title="Windows"
"Windows protected your PC": click More info, then Run anyway.
"Mirli did not start in time": quit Mirli and open it again.
If it happens again, report it with the logs in "Find the logs".
```

```bash title="macOS"
# If macOS says "Soundbox is damaged and can't be opened", clear the
# download's quarantine flag, then open the app again:
xattr -dr com.apple.quarantine /Applications/Soundbox.app
```

```text title="Linux"
A blank window or "Error 71": some NVIDIA drivers cause this.
See the link after this block.
The AppImage needs FUSE 2: libfuse2 on Ubuntu 22.04,
libfuse2t64 on 24.04.
```

For the NVIDIA fix, see [Linux: blank window or crash on NVIDIA](./DESKTOP.md#linux-blank-window-or-crash-on-nvidia).

If the window opens but stops responding, go to **Activity** in the sidebar and click **Restart backend**. The
window stays open.

## Find the logs

Mirli keeps two logs. The app log records every download and generation; **Activity** in the sidebar shows it, and
clicking a job id there shows only that job. The start-up log records only what happens before the window opens.

| System | App log | Start-up log |
|---|---|---|
| Windows | `C:\Users\<YOU>\.mirli\soundbox-17494.log` | `soundbox-desktop.log` in your `%TEMP%` folder |
| macOS | `~/.mirli/soundbox-17494.log` | `soundbox-desktop.log` in your `$TMPDIR` folder |
| Linux | `~/.mirli/soundbox-17494.log` | `/tmp/soundbox-desktop.log` |

`<YOU>` is your user name. An install from before Mirli's rename uses a `.soundbox` folder instead of `.mirli`. Older
app logs sit beside the current one with `.1`, `.2` or `.3` added to the name.

## Report a bug

Open an issue on [GitHub](https://github.com/HamSanders/soundbox/issues) and include:

1. What you did, and what you expected to happen.
2. The text from **Copy diagnostic** on the failure card, if there was one.
3. Your system: Windows, macOS or Linux, and your graphics card.
4. Your Mirli version, shown in **Settings > Updates & telemetry**.
5. The last lines of the app log, or the start-up log if Mirli did not start.

Developers running Mirli from source have their own list in [Install: Troubleshooting](./INSTALL-TROUBLESHOOTING.md).

## What's next

- [Install a model](./MODELS.md)
- [System requirements](./REQUIREMENTS.md)
