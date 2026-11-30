# Models and downloads

You can download models from the Models page in the app or with the
`soundbox` CLI. Both use the same catalogue and the same download code. The
CLI works without the server or the app running.

## From the command line

```bash
soundbox list
soundbox pull audiocpp-stable-audio-3-sfx
soundbox run audiocpp-stable-audio-3-sfx "glass breaking" --out test.wav
soundbox rm audiocpp-stable-audio-3-sfx
```

| Command | What it does |
|---|---|
| `list` | The catalogue, with what you have downloaded. |
| `pull <id>` | Download a model's weights. |
| `run <id> "<prompt>" --out <file>` | Render one sound. Offers to pull a model you don't have; `--yes` skips the question. |
| `rm <id>` | Delete a model's weights. |

These commands read `MIRLI_DATA_DIR`, not `--data-dir`, which applies to the
server only. Set the variable if your data folder is somewhere other than the
default. See [Configuration](./INSTALL-CONFIG.md).

## What a model is

Each model is an audio.cpp package of GGUF files. The catalogue entry's
`weights_glob` names the files, and Mirli downloads only those, not the whole
Hugging Face repo. To add your own model, see
[Adding models](./AUDIOCPP-MODELS.md).

The catalogue has two tiers:

- **Listed** models appear in the model pickers and are ready to download.
- **Extras** are catalogued but stay out of the pickers until you click
  **Add** on their row on the Models page. They run through the same code,
  and adding one puts it in the pickers immediately.

Every model shows its licence before you download it. Some licences allow
open use of the weights but forbid selling what the model makes.

## When a download is interrupted

Models are large, and a download that stops partway picks up where it left
off. Mirli's own downloader handles the prompt assistant, the artwork models
and the engines. It also handles audio models when the audio.cpp runtime has
no package manager of its own. When it has one, audio.cpp does the transfer
and Mirli reports its progress.

Mirli's downloader works like this:

| Stage | What happens |
|---|---|
| Before it starts | It compares what is left to download, plus 2 GB to keep free, with the free space on the drive that holds the models folder. If it won't fit, nothing is downloaded and the message names the three sizes and the folder. Engines and sampled instruments are checked without the 2 GB margin. |
| While it runs | Bytes go to `<file>.part`, with a small `<file>.part.meta` beside it that records which version of the file they came from. The progress line shows the rate and the time left. |
| Connection drops, stalls, 429 or 5xx | It waits and tries again, up to five tries, waiting longer each time. A `Retry-After` of a minute or less is followed. A 401, 403 or 404 is not retried; see [Gated models](#gated-models). |
| Each new try | It continues from the `.part` with an HTTP `Range` request. If the file changed upstream, or the server can't continue it, it starts again from the beginning. |
| Finished | The file is checked for size, and against its SHA-256 where the source publishes one, before it is renamed into place. |
| Every try failed | The `.part` is kept. The model shows as **Incomplete** on the Models page with the reason, and **Repair** continues from where it stopped, even after a restart. The reason is kept in `models/download-failures.json` until a download succeeds, the weights are deleted or you dismiss it. |
| Cancelled, disk full, wrong size or checksum | The `.part` is removed, so nothing half-written is left behind. |

## Gated models

The audio models come from public GGUF repos on Hugging Face, most of them
from `audio-cpp/audio.cpp-gguf`. None is gated: their licences still apply,
but there is nothing to sign. One optional artwork model, Stable Diffusion 3.5
Medium, is gated, as is any custom catalogue entry that points at a gated
repo. Mirli cannot accept the terms for you.

1. Sign in to Hugging Face and accept the licence on the model's page
   (`huggingface.co/stabilityai/stable-diffusion-3.5-medium`).
2. Create a **read** token at <https://huggingface.co/settings/tokens>.
3. Paste it into Settings in the app, or set `HF_TOKEN` in the server's
   environment.

The token is stored in `~/.mirli/settings.json` and the API never returns it.
`GET /api/settings` reports only the boolean `hf_token_set`.
