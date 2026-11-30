# Troubleshooting

When something fails, Mirli says so in a card where the sound would have appeared. The bold title says what
happened, the line under it says why and what to do, and the buttons take you to the fix.

![A failure card titled The GPU ran out of memory, with Retry, Pick a smaller model, the Details section open and Copy diagnostic](../site/public/docs/start/failure.webp)

- **Retry** runs the same request again. It is worth a try when the cause was temporary, such as a dropped
  connection.
- **Details** shows the raw error. **Copy diagnostic** copies everything a bug report needs.
- **Activity** in the sidebar shows the app's own log, newest last. Click a job id in it to see only that job.

Find the title you see below.

## A model will not download

| What you see | What to do |
|---|---|
| "… runs on the audio.cpp binary, which isn't on this machine yet" | Mirli needs its engine, audio.cpp, before it can download a model, and the app cannot install it for you yet. Install it once as described in [audio.cpp: Installing it](./AUDIOCPP.md#installing-it), then download again. |
| **Hugging Face refused the download** | The model is gated. Accept its licence on Hugging Face and add a token: see [Gated models](./MODELS.md#gated-models-and-the-hugging-face-token). |
| **The server could not reach huggingface.co** | Check your internet connection, VPN or proxy, then **Retry**. Models already downloaded keep working offline. |
| **The download stopped receiving data** or **ended before the whole file arrived** | **Retry**. What already arrived is kept, so the download continues from there. |
| **There is not enough disk space** | Free space on the drive that holds the `.mirli` folder in your home folder, then download again. **Details** shows the sizes involved. |
| The model shows **Incomplete** | The download stopped partway. Click **Repair**: it fetches only what is missing. |

## The GPU ran out of memory

The model needed more video memory than your graphics card had free. This is not the same as your computer's
memory (RAM). Any of these helps:

- A shorter **Duration**, or fewer **Variations** or **Steps**.
- A smaller model. On the Models page, **Fits my GPU** shows the ones that fit.
- Closing other programs that use the graphics card, such as games, video editors or a browser with many tabs.

Sounds already in your library are never affected.

Two related cards: **The machine ran out of system memory** means RAM. Close other programs or pick a smaller model.
**Windows could not map the model into memory** (Windows error 1455) means the Windows paging file is too small, even
with RAM to spare. Let Windows manage the paging file size in its virtual memory settings, then try again.

## A generation fails

| What you see | What to do |
|---|---|
| **The model's weights are not on this machine** | Download the model on the Models page, then generate again. |
| **The model file could not be read** | The download was probably cut short. Open the model's details, click **Delete weights**, then **Download** it again. |
| **audio.cpp did not finish in time** | Try a shorter duration, fewer steps or a lighter model. On a computer without a graphics card, long clips can take many minutes. |
| **audio.cpp ran but produced nothing** | Open **Details**: the last lines usually name the cause, such as a prompt this model cannot take. |
| **The audio.cpp runtime is missing or cannot start** | Install the engine as in the first row of [A model will not download](#a-model-will-not-download). |
| **The CUDA runtime cannot use this GPU driver** | Update your NVIDIA driver from nvidia.com, then restart Mirli. |
| **The queue is full** | Too many jobs are waiting. Let one finish, then try again. |

A generation that sits waiting is usually behind another one: Mirli makes one sound at a time, and the counter at
the top right says how many are queued.

## You hear nothing

If Mirli says **Your audio output isn't playing**, the sound is going to a device that is not producing it, most
often a wireless headset that is switched off or out of range.

1. Open **Settings → Sound & files → Playback device**.
2. Pick another device under **Output**. Click **Show device names** if the list shows no names.
3. Click **Play test tone**. A one-second tone confirms the sound reaches you.

![The Playback device setting with the Output menu and the Play test tone button](../site/public/docs/start/playback.webp)

If the test tone plays but you still hear nothing, check the volume in your system and on the device itself.

## The app will not start

While Mirli starts, it shows a splash screen. If starting fails, the splash says **Mirli could not start** with the
reason under it.

```text title="Windows"
SmartScreen blocks the installer: click More info, then Run anyway.
"Mirli did not start in time": restart Mirli. If it happens again,
open the log in C:\Users\<you>\.mirli (the file whose name starts with soundbox).
```

```bash title="macOS"
# "Soundbox is damaged and can't be opened": clear the download's quarantine flag
xattr -dr com.apple.quarantine /Applications/Soundbox.app
```

```text title="Linux"
A blank window, or a crash with "Error 71", is a known problem with some NVIDIA drivers.
The fix is a setting in front of the launch command: see the Linux section of the Desktop app page.
AppImages also need FUSE 2: libfuse2 on Ubuntu 22.04, libfuse2t64 on 24.04.
```

The Linux fix is in [Desktop app: blank window or crash on NVIDIA](./DESKTOP.md#linux-blank-window-or-crash-on-nvidia).

If the app opens but stops responding, **Activity → Restart backend** restarts the part of Mirli that runs the
models, without closing the window.

## Still stuck

Open an issue on [GitHub](https://github.com/HamSanders/soundbox/issues) and paste what **Copy diagnostic** gave you.
Developers running Mirli from source have their own list in [Install: Troubleshooting](./INSTALL.md#troubleshooting).
