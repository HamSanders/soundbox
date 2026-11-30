# audio.cpp

audio.cpp is the inference engine behind every model Mirli runs on your
machine. It is a [ggml](https://github.com/ggerganov/ggml)-based C++ runtime
that implements 50+ audio model families behind one CLI, with CUDA, HIP,
Metal, Vulkan and CPU backends. There is no Python in the inference path.

Because of that, adding a model that runs through audio.cpp takes only a
catalogue entry: an id, a repo and a few defaults. See
[Adding models](./AUDIOCPP-MODELS.md).

## Installing it

```bash
soundbox model install audiocpp
soundbox model status audiocpp
```

The first command downloads the release asset for your OS and GPU, verifies
it and caches it under `<data dir>/bin/audiocpp/<version>/`. The second shows
what is installed and which backend was detected. Checksums, the cache layout
and the `--backend` and `--version` flags are on
[Engines and GPU backends](./INSTALL-ENGINES.md).

The installer selects CUDA, Metal, Vulkan and CPU builds. For an AMD ROCm
(HIP) build, download it yourself and set `MIRLI_AUDIOCPP_BIN`.

### CUDA builds

From 0.9.x, upstream publishes one CUDA build per toolkit (CUDA 12.4 and 13.3
on Windows), each with a matching `cudart` package of runtime DLLs.

- The installer picks the newest build your NVIDIA driver supports, from the
  "CUDA Version" line of `nvidia-smi`, and fetches the matching `cudart`
  alongside. If it can't read the driver version, it picks the oldest.
- Linux assets are named `ubuntu`.
- The `lib`, `server-config` and Colab packages contain no `audiocpp_cli`,
  so the installer never picks them.

> [!NOTE]
> Some catalogue entries need audio.cpp 0.9.2 or newer. If a model fails with
> an unknown-family error, run `soundbox model install audiocpp` again to get
> the latest release.

## Using a binary you already have

| Source | How |
|---|---|
| Prebuilt packages | The [releases page](https://github.com/0xShug0/audio.cpp/releases) |
| Homebrew (macOS) | `brew tap 0xShug0/audio-cpp`, then `brew install audio-cpp` |
| Linux with an NVIDIA card | Upstream's Linux packages include no CUDA `audiocpp_cli`. Build one with `scripts/build_linux.sh --backend cuda --target audiocpp_cli`, or use the CUDA [Docker image](./INSTALL-DOCKER.md#nvidia-gpus). |

Then point Mirli at the binary, or put `audiocpp_cli` on your `PATH`:

```bash title="macOS / Linux"
export MIRLI_AUDIOCPP_BIN=/path/to/audiocpp_cli
```

```powershell title="Windows"
$env:MIRLI_AUDIOCPP_BIN = "C:\path\to\audiocpp_cli.exe"
```

`soundbox model status audiocpp` reports which binary it resolved and how. A
managed install shows its version; a binary of yours shows `external (env)`
or `external (PATH)`. The prompt-assistant engine follows the same routes in
the same order through `MIRLI_LLAMA_SERVER_BIN` (`soundbox model status
llm`). On macOS both also check the Homebrew prefixes directly, because a
desktop launcher's `PATH` often leaves them out.

## Choosing a backend

Mirli detects a backend and falls back to CPU. To override the guess, or to
compare backends, force one:

```bash title="macOS / Linux"
export MIRLI_AUDIOCPP_BACKEND=cuda
```

```powershell title="Windows"
$env:MIRLI_AUDIOCPP_BACKEND = "cuda"
```

The values are `cpu`, `cuda`, `vulkan`, `metal`, `hip` and `best`.

If a generation is far slower than expected, it is usually running on CPU.
`GET /api/health` reports the backend in force as `device`.
`soundbox model status audiocpp` shows the detected one and ignores the
override.

## Where weights go

Each model's weights go in audio.cpp's own package folder under
`<models dir>/audiocpp/`, for example:

```text
<models dir>/audiocpp/Stable-Audio-3-Small-SFX-GGUF/
```

Entries that are builds of one package share a folder (the ACE-Step entries
all use `ACE-Step1.5-GGUF`). The layout is the one a standalone audio.cpp
uses, so the two can share a models folder.

Weights do not go in the Hugging Face cache. The GGUF repos hold every family
audio.cpp supports, and Mirli downloads only the files for the model you
asked for.

## How Mirli drives it

Loading a model puts it in memory. Mirli runs audio.cpp's server
(`audiocpp_server`, which comes in the same release archive as the CLI) and
keeps the loaded model resident there, so the next generation does not pay
the load again. If your binary has no server, or was built without its
model-management endpoints, each generation runs `audiocpp_cli` once and
loads the model itself.

- **Cancelling.** audio.cpp has no way to cancel one request, so cancelling a
  job stops the audio.cpp process, and the next generation loads the model
  again.
- **Errors.** When a run fails, Mirli shows the last lines audio.cpp printed,
  so you see the real error.
- **Downloads.** A model download never installs the runtime; install it with
  `soundbox model install audiocpp`.
- **Tests.** The adapter tests drive a fake CLI that speaks the same
  protocol, so they cover the integration without the real binary or real
  weights.
