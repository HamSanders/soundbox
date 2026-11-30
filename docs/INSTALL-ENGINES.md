# Engines and GPU backends

Mirli ships and vendors no native binaries. It uses three, each fetched from
its upstream GitHub releases when you ask for it and cached under your data
folder. Nothing is installed system-wide.

| Binary | Upstream | What it is | Fetched by |
|---|---|---|---|
| `audiocpp_cli` | [`0xShug0/audio.cpp`](https://github.com/0xShug0/audio.cpp) | The audio inference runtime | `soundbox model install audiocpp` |
| `llama-server` | [`ggml-org/llama.cpp`](https://github.com/ggml-org/llama.cpp) | The optional prompt assistant | `soundbox model install llm`, or the app when the prompt assistant is set to *managed* |
| `sd-server` | [`leejet/stable-diffusion.cpp`](https://github.com/leejet/stable-diffusion.cpp) | The optional artwork generator | Turning artwork on in the setup wizard or in Settings → Prompt assistant & artwork (`POST /api/image/engine/install`) |

## Install and check

```bash
soundbox model status audiocpp
soundbox model install audiocpp
soundbox model install audiocpp --backend cuda --version v0.9.6
soundbox model status llm
soundbox model install llm
soundbox model install llm --engine-only
```

| Command | What it does |
|---|---|
| `model status audiocpp` | The version, the detected backend and the resolved path. |
| `model install audiocpp` | Download the build for this machine. |
| `--backend`, `--version` | Download a different build. `--version` takes the release tag exactly as upstream's releases page shows it (`v0.9.6`, not `0.9.6`). |
| `model status llm` | The same for `llama-server`, plus the prompt-assistant models and whether each is downloaded. |
| `model install llm` | The engine plus the default model. `--engine-only` skips the weights. |

`status` says whether the binary is managed or your own. A managed install
reports its version. A binary of yours reports `external (env)` or
`external (PATH)` with no version, since Mirli did not install it.

For audio.cpp's own details (CUDA toolkit builds, Homebrew, building from
source), see [audio.cpp](./AUDIOCPP.md).

## Where they go

```text
<data dir>/bin/audiocpp/<version>/    audiocpp_cli, plus any companion runtime libraries
<data dir>/bin/llama/<version>/       llama-server, same layout
<data dir>/bin/sd/<version>/          sd-server, same layout
```

The engines live beside `models/`, not inside it, so you can clear runtimes
and weights separately: deleting your models keeps the engine, and
reinstalling the engine keeps your weights. Each version gets its own folder
and the most recently installed one wins, so an upgrade never overwrites the
copy you are running. Uninstalling means deleting a folder.

## Checksums

Every download is checked before anything is unpacked: against GitHub's
SHA-256 digest for the asset, and against the release's checksum manifest
when it publishes one. An asset covered by neither is refused. A checksum
mismatch is always refused.

To install a release with no published checksum anyway, set
`MIRLI_ALLOW_UNVERIFIED_BINARIES=1` for that run, or download the binary
yourself and point the environment override at it.

## How Mirli finds a binary

When Mirli needs one of the three, it checks, in order:

1. The environment override, an absolute path to a binary of yours:
   `MIRLI_AUDIOCPP_BIN`, `MIRLI_LLAMA_SERVER_BIN` or `MIRLI_SD_SERVER_BIN`.
2. The managed install under `<data dir>/bin/`.
3. `PATH`.
4. On macOS, `/opt/homebrew/bin` and `/usr/local/bin` directly. A server
   started from a desktop launcher often inherits a `PATH` without Homebrew.

The managed install comes before `PATH`, so a binary you installed through
Mirli wins over a stray system-wide copy.

```bash title="macOS / Linux"
export MIRLI_AUDIOCPP_BIN=/path/to/audiocpp_cli
soundbox
```

```powershell title="Windows"
$env:MIRLI_AUDIOCPP_BIN = "C:\tools\audiocpp\audiocpp_cli.exe"
npx soundbox
```

## Backends

The backend is detected per machine:

| Machine | audio.cpp | `llama-server`, `sd-server` |
|---|---|---|
| macOS | Metal | Metal |
| `nvidia-smi` answers | CUDA | CUDA |
| Anything else | CPU | Vulkan |

The detected backend decides which release asset is downloaded. To download
another build, pass `--backend` to `install`.

`MIRLI_AUDIOCPP_BACKEND` is a separate setting. It sets the backend audio.cpp
is asked to run with and does not change the download. See
[Choosing a backend](./AUDIOCPP.md#choosing-a-backend).

> [!TIP]
> If generation is far slower than you expect, it is usually running on CPU.
> `GET /api/health` reports the backend in force as `device`.
