# Get started

Mirli makes sound effects, music and speech on your own computer, with no account. This page takes you from the
download to your first sound.

## What you need

| Your computer | What to expect |
|---|---|
| NVIDIA graphics card | The fast path. A few GB of video memory runs most models. |
| Mac with Apple silicon | Runs on the Mac's graphics, but nobody has confirmed the main models on a Mac yet. |
| AMD or Intel graphics, or none | Works, slowly: a clip that takes seconds on a graphics card takes minutes. |

You also need free disk space for models: 1 to 10 GB each.

## 1. Download and install

Open the [download page](https://mirli.app/download/). It picks the installer for your system. Linux packages are
on the [latest release](https://github.com/HamSanders/soundbox/releases/latest) page. Mirli used to be called
Soundbox, and the installer files still carry that name.

The installers are not signed yet, so the first launch asks you to confirm:

```text title="Windows"
Run Soundbox_x.y.z_x64-setup.exe (Windows 10 or 11).
SmartScreen says it "protected your PC": click More info, then Run anyway.
```

```text title="macOS"
Open the .dmg (aarch64 for Apple silicon, x64 for Intel) and drag Soundbox to Applications.
The first open is refused. Open System Settings → Privacy & Security,
find the note about Soundbox and click Open Anyway.
```

```bash title="Linux"
chmod +x Soundbox_*.AppImage
./Soundbox_*.AppImage
```

On Debian or Ubuntu you can install the `.deb` instead. If macOS says the app is "damaged", or Linux shows a blank
window, see [Troubleshooting](./TROUBLESHOOTING.md#the-app-will-not-start).

## 2. Answer the setup questions

On first launch Mirli asks a few questions in a **Set up Mirli** window.

![The Set up Mirli window on its first step, Where it runs, with On this computer selected](../site/public/docs/start/setup.webp)

1. **Where it runs**: choose **On this computer**. (**Elsewhere** sends work to a server you already run.)
2. **What you make**: pick **Sound effects**, **Music**, **Speech & voices**, or all three.
3. **Licence**: choose **Something I'll sell or ship** if you plan to sell or publish what you make. Mirli then
   leaves out models whose licence forbids that.
4. **Models**: one model for each thing you picked, sized to your graphics card. Each has a switch, and the menu
   beside it swaps in a different model.
5. **Extras**: an optional prompt assistant and artwork model. You can add both later.

![The Models step, with one recommended model each for sound effects, music and speech](../site/public/docs/start/setup-models.webp)

Click **Install and start**. The window closes and the downloads continue in the background.

> [!TIP]
> Clicked **Skip setup**? Nothing is lost. The home page shows **No models installed yet** with a **Pick a model**
> button, and **Settings → Reset → Run setup again** brings the questions back.

## 3. Wait for the model to download

Open **Models** in the sidebar to watch the progress. A model is ready when its row says **Installed**.

![The Models page with Stable Audio 3.0 SFX downloading at 65 percent and the other models showing Download](../site/public/docs/start/models.webp)

To add another model later, click **Download** on its row. [Choosing a model](./MODELS.md) explains each row.

> [!NOTE]
> Every model runs through a small engine called audio.cpp. If a download fails with a message that the audio.cpp
> binary "isn't on this machine yet", see
> [Troubleshooting](./TROUBLESHOOTING.md#a-model-will-not-download).

## 4. Make your first sound

1. Click **Create** in the sidebar (the **+** at the top), then the **SFX** tab.
2. The model's name is at the top of the prompt box. Click it to switch.
3. Describe the sound: what it is made of, what happens, and where. "Rusty metal gate creaking open, wind outside"
   works far better than "scary sound".
4. Click **Generate**.

![The Create panel with a prompt typed and the Generate button, beside the list of sound effects](../site/public/docs/start/create.webp)

The first generation also loads the model, so it takes longer than the next ones.

## 5. Find what you made

The new sound appears at the top of the list beside the prompt box. Click the row to play it.

![The new sound, rusty metal gate creaking open, at the top of the SFX list](../site/public/docs/start/first-sound.webp)

Everything you make is also in **Library**. To get the file out, open the row's **⋯** menu:

- **Download** saves a copy of the file.
- **Open in Finder** shows the file in your file manager. The menu uses that name on Windows and Linux too.

The files themselves are WAVs in a folder named `.mirli` in your home folder (on Windows,
`C:\Users\<you>\.mirli\sounds`). **Settings → Storage → Sounds folder** moves them anywhere you like.

## Next

- [Choosing a model](./MODELS.md): what each kind of model does, sizes, and licences.
- [Generating sound](./GENERATING.md): prompts, duration, variations and seeds.
- [Troubleshooting](./TROUBLESHOOTING.md): when something does not work.
