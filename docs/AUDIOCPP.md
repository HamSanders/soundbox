# About audio.cpp

audio.cpp is the inference engine behind every model Mirli runs on your
machine. It is a [ggml](https://github.com/ggerganov/ggml)-based C++ runtime
that implements 50+ audio model families behind one CLI, with CUDA, HIP,
Metal, Vulkan and CPU backends. This page explains why Mirli is built on it
and how Mirli drives it.

## Why one native runtime

There is no Python in the inference path, so there is no virtual
environment, no PyTorch and no CUDA toolkit to install. One binary per
platform covers every model family it implements.

That also makes a new model cheap. A model audio.cpp already supports needs
only a catalogue entry: an id, a repository and a few defaults, with no new
dependency, adapter or environment. See
[Add your own model](./AUDIOCPP-MODELS.md) and the
[model catalogue reference](./AUDIOCPP-CATALOG.md).

## How Mirli picks a build

`soundbox model install audiocpp` downloads the release asset for your OS
and GPU, then verifies and caches it like the other
[engines](./INSTALL-ENGINES.md). It selects CUDA, Metal, Vulkan and CPU
builds. It does not select AMD ROCm (HIP) builds; for those, see
[Use your own audio.cpp build](./AUDIOCPP-BINARY.md).

From 0.9.x, upstream publishes one CUDA build per toolkit (CUDA 12.4 and 13.3
on Windows), each with a matching `cudart` package of runtime DLLs. The
installer reads the "CUDA Version" line of `nvidia-smi`, picks the newest
build that driver supports, and fetches the matching `cudart` alongside. If
it can't read the driver version, it picks the oldest, which runs on the most
drivers. Linux assets are named `ubuntu`. The `lib`, `server-config` and
Colab packages contain no `audiocpp_cli`, so the installer never picks them.

Some catalogue entries need audio.cpp 0.9.2 or newer. An unknown-family
error usually means the installed runtime is older than the catalogue; running
`soundbox model install audiocpp` again fetches the latest release.

## Where the weights live

Each model's weights go in audio.cpp's own package folder, for example:

```text
<MODELS_DIR>/audiocpp/Stable-Audio-3-Small-SFX-GGUF/
```

`<MODELS_DIR>` is the `models` folder in the data folder. Entries that are
builds of one package share a folder; the ACE-Step entries all use
`ACE-Step1.5-GGUF`. The layout is the one a standalone audio.cpp uses, so the
two can share a models folder.

The weights do not go in the Hugging Face cache. The GGUF repositories hold
every family audio.cpp supports, and Mirli downloads only the files for the
model you asked for.

## How Mirli drives it

Loading a model puts it in memory. Mirli runs audio.cpp's server,
`audiocpp_server`, which comes in the same release archive as the CLI, and
keeps the loaded model resident there, so the next generation does not pay
the load again. If a binary has no server, or was built without its
model-management endpoints, each generation runs `audiocpp_cli` once and
loads the model itself.

audio.cpp has no way to cancel one request. Cancelling a job therefore stops
the audio.cpp process, and the next generation loads the model again. When a
run fails, Mirli shows the last lines audio.cpp printed, so the real error
reaches you. A model download never installs the runtime; the two are
installed separately.

The adapter tests drive a fake CLI that speaks the same protocol, so they
cover the integration without the real binary or real weights.
