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

## Keeping it up to date

A catalogue entry can name the oldest audio.cpp release that runs it
(`min_audiocpp_version`, for example `0.7.2` for CosyVoice3). It is the first
upstream tag whose `model_specs/<family>.json` lists the entry's package. Mirli
asks the binary its version with `audiocpp_cli --version`, which exists from
0.7.3. A binary that rejects the flag is older than that.

When the runtime is older than a model needs:

- The model shows **Needs update** in Models instead of **Installed**, and
  rendering with it fails with "needs audio.cpp 0.7.2 or newer" rather than
  audio.cpp's "unsupported model family".
- Downloading that model updates a managed runtime first, in the same job.
- **Update runtime**, at the top of Models and in Settings, installs the newest
  release. Models also offers it whenever a newer release is out, if update
  checks are on.

An update installs the new version beside the current one and runs
`--version` on both `audiocpp_cli` and `audiocpp_server` before switching. The
switch is one write to `<DATA_DIR>/bin/audiocpp/active.json`, so a download or
a build that won't start on this machine leaves the current version in use.
Mirli keeps the version it replaced and deletes older ones.
`POST /api/models/audiocpp/engine/rollback` goes back to it. A render already
running finishes on the old binary; the next one starts the new server.

Mirli doesn't replace a binary you set with `MIRLI_AUDIOCPP_BIN` or one it
found on your PATH. A model that needs a newer version names the binary and
the version it found.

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

## Voice conversion

The Convert vocals page (`/voice/convert`) and `POST /api/convert` re-sing a
vocal in another voice through two families. Their options come from the
option table `audiocpp_cli` embeds, and were checked on real sung vocals with
audio.cpp 0.6.1 on CUDA.

| Catalog entry | Route | Voice from | Pitch | Strength |
|---|---|---|---|---|
| `audiocpp-rvc` | `--task vc --family rvc` | a trained model: `voice_id` (packaged) or `voice_model_path` + `retrieval_index_path` | `semitone_shift` | `retrieval_blend` |
| `audiocpp-seed-vc-singing` | `--task svc --family seed_vc` with `f0_condition=true` | `--voice-ref`, any clip | `semitone_shift` | `inference_guidance_scale` |

Each entry declares this as `vc_controls`, so the server maps the request's
`semitones` and `strength` (0 to 1) onto the family's own options and refuses
a setting the family cannot honour.

What was measured:

- RVC ignores `--voice-ref`: its output is byte-identical with and without
  one. A voice is a trained checkpoint. A trained voice (Voice Lab → Singing
  voices) keeps its `model.pth` and `model.index` in `voice-models/<id>/`, and
  RVC loads them from there ([API-VOICES.md](API-VOICES.md)).
- Seed-VC's `svc` route needs `f0_condition=true`. Without it, 1 frame in 299
  of a sung line came out pitched. With it, the melody tracks at 94%.
  `auto_f0_adjust` moves the key toward the reference's speaking pitch, so it
  stays off.
- Both shift pitch exactly (-12.00 and -5.00 semitones measured), and both keep
  91 to 97% of a melody's frames within a semitone of the source.
- 0.6.1's CLI accepts `voice_model_path` but rejects `retrieval_index_path`
  ("unknown RVC request option"), although its own option table lists it.
  Later builds accept it. Only the packaged voices, whose indexes are built in,
  were converted end to end here; a user-trained checkpoint was not.
- RVC cuts input longer than 32 s at quiet points about every 30 s. On some
  vocals that leaves a last piece too short for its padding crop, and the run
  fails with "RVC synthesized audio is too short for Python padding crop"
  (seen on a 33.559 s vocal stem with 0.6.1 and 0.9.6, every voice). Mirli
  retries with `split_center_sec` 24, then 20, which moves the cuts. Turning
  splitting off also works, but runs out of memory on a 244 s vocal.
- RVC's packaged `default` voice crashes the binary (0xC0000005) whenever
  `retrieval_blend` is above 0. The catalog leaves it out. `manthos`, `chocola`
  and `fraise` run cleanly on 244 s of singing.
- Seed-VC's `svc` output runs hot (-11 to -15 LUFS, a few samples at full
  scale); RVC's runs quiet with isolated peaks. Conversions are levelled to the
  loudness setting with a -1 dBFS ceiling.
- When `audiocpp_server` drops the connection mid-conversion, the conversion
  runs again through the CLI.
