# Desktop app

The desktop app is a thin [Tauri](https://v2.tauri.app) shell around the same
server and web app you can run from source. It carries its own Node and
server, so nothing else needs installing. This page covers installing it,
checking a download, and updates. To build it yourself, see
[Build the desktop app](./DESKTOP-BUILD.md).

## Installing

Download the installer from the [download page](https://mirli.app/download/),
which picks the right one for your system, or from the
[latest release](https://github.com/HamSanders/soundbox/releases/latest).
Run it, then download model weights from the Models page on first use.

| System | File |
|---|---|
| Windows | `Soundbox_<version>_x64-setup.exe` |
| macOS | The `.dmg`: `aarch64` for Apple silicon, `x64` for Intel |
| Linux (x64) | `Soundbox_<version>_amd64.AppImage`, or the `.deb` for Debian and Ubuntu |

The installers are not signed yet, so the first launch asks you to confirm:

| System | What to do |
|---|---|
| Windows | SmartScreen says it "protected your PC". Choose **More info → Run anyway**. |
| macOS | The app is ad-hoc signed but not notarized, so macOS refuses the first open. Open **System Settings → Privacy & Security**, find the note about `Soundbox` (the app bundle keeps that name for now) and choose **Open Anyway**. |
| Linux | Make the AppImage executable and run it, or install the `.deb`. |

If macOS says the app is "damaged", the download's quarantine flag is the
cause. Clear it:

```bash
xattr -dr com.apple.quarantine /Applications/Soundbox.app
```

On Linux:

```bash title="AppImage"
chmod +x Soundbox_*.AppImage
./Soundbox_*.AppImage
```

```bash title=".deb"
sudo apt install ./Soundbox_*.deb
```

AppImages need FUSE 2: `libfuse2` on Ubuntu 22.04, `libfuse2t64` on 24.04.
The packages are built on Ubuntu 22.04, so they need glibc 2.35 or newer
(Ubuntu 22.04, Debian 12, Fedora 36 and later).

## Checking a download

From 0.6.3 on, each release carries `SHA256SUMS.txt`: the SHA-256 of each
installer, computed by the release workflow from the files attached to the
release. Download it from the same
[release](https://github.com/HamSanders/soundbox/releases/latest), put it in
the folder with the installer, and compare:

```powershell title="Windows"
(Get-FileHash .\Soundbox_<version>_x64-setup.exe -Algorithm SHA256).Hash
Select-String -Path .\SHA256SUMS.txt -Pattern "x64-setup.exe"
```

```bash title="macOS"
shasum -a 256 --ignore-missing -c SHA256SUMS.txt
```

```bash title="Linux"
sha256sum --ignore-missing -c SHA256SUMS.txt
```

On Windows, check that the two hashes printed are the same. On macOS and
Linux each installer you have is reported as `OK`, and `--ignore-missing`
skips the ones you didn't download. A `FAILED` line, or hashes that differ,
means the file is not the one the release built: delete it and download it
again from the release page.

A matching hash shows the file arrived intact and is the one attached to the
release. It does not replace code signing, and the list sits beside the
installers, so it can't vouch for a file from anywhere else. In-app updates
don't use it; they are verified against the updater key (see
[Updates](#updates)).

## Linux: blank window or crash on NVIDIA

The Linux app draws its window with the system's WebKitGTK, which has known
trouble with some NVIDIA drivers, mostly under Wayland. If the window stays
blank, or the app exits with `Error 71` or `AcceleratedSurfaceDMABuf was
unable to construct a complete framebuffer`, set one of these in front of the
command, trying them in the order Tauri's
[Linux graphics guide](https://v2.tauri.app/develop/debug/linux-graphics/)
suggests:

| Variable | Cost |
|---|---|
| `__NV_DISABLE_EXPLICIT_SYNC=1` | None. |
| `WEBKIT_DISABLE_DMABUF_RENDERER=1` | Gives up the faster rendering path. |
| `WEBKIT_DISABLE_COMPOSITING_MODE=1` | Try it if the window dies on resize. |

```bash
__NV_DISABLE_EXPLICIT_SYNC=1 ./Soundbox_*.AppImage
```

The app does not set these itself, because most machines don't need them.
The models run on the GPU through audio.cpp either way, so none of them slows
generation.

## Updates

An installed copy checks the newest published GitHub Release once per launch,
on the splash screen, before the app window opens. When a newer version
exists it installs right there: the splash shows the download's progress, the
server stops, the installer runs (silently on Windows) and Mirli reopens on
the new version.

- The check waits at most 5 seconds. A failed check or download (offline,
  rate-limited) is logged and the app opens as usual.
- **Settings → Updates & telemetry → Check for updates** turns it off. With
  it off, the app makes no update request at all, not even to GitHub.
- A checkout run with `npm run desktop` never checks.
- Updates replace the app only. Models and projects live in the data folder
  and are kept.

On Linux the release carries signed update bundles for both the AppImage and
the `.deb`. Neither path has been tried on a real install yet. If an in-app
update fails, download the newer package from the releases page.

The check reads `latest.json` from `releases/latest`, so a draft release
reaches nobody until it is published. Every update is signed with the updater
key (separate from Apple and Windows code signing), and the app rejects
anything that doesn't verify against the public key in
`src-tauri/tauri.conf.json`. [RELEASING.md](./RELEASING.md#updater-key)
covers the key. The server's own daily version check is described in
[PRIVACY.md](./PRIVACY.md).

## Known gaps

- **No code signing yet.** See [Installing](#installing) for what you see on
  first launch, and [Signing](./DESKTOP-BUILD.md#signing) for how to turn it
  on.
- **Linux is unverified.** Releases include an AppImage and a `.deb` for x64,
  built on Ubuntu 22.04, but they have not been run on a real desktop before
  release. There is no arm64 Linux build, and no Flatpak or AUR package.
- **macOS is unverified.** Every model runs through
  [audio.cpp](./AUDIOCPP.md), which has a Metal backend, but none of the
  models marked as verified has been tested on a Mac. Web MIDI is unavailable
  in the macOS desktop shell.
