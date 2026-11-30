# Adding models

Every model Mirli runs locally is an entry in a JSON catalogue that tells
[audio.cpp](./AUDIOCPP.md) which family to load, where the weights are and
what the model supports. Adding or correcting a model is a JSON edit, with no
new dependency, adapter or environment.

## The catalogue

The shipped catalogue is `server/src/models/audiocpp_models_catalog.json`.
Models come in two tiers:

- **Listed** models appear in the model picker.
- **Extras** are catalogued but hidden until you opt in, with the **Add**
  button on the model's row on the Models page, or over the API. Enabling one
  adds it to `GET /api/models` immediately, with no restart.

```http
PATCH /api/settings
Content-Type: application/json

{
  "enabled_audiocpp_models": ["<model id>"]
}
```

`GET /api/models/audiocpp/catalog` returns the whole catalogue, all tiers.

Every entry declares its licence, and the UI shows it before you download.
Some of these models have open weights but a non-commercial licence.

## Bring your own model

Entries in `<data dir>/models/custom.json` are loaded alongside the shipped
catalogue, in the same shape:

```json title="<data dir>/models/custom.json"
{
  "models": [
    {
      "id": "my-ace-step-finetune",
      "name": "ACE-Step (my finetune)",
      "vendor": "me",
      "description": "Q8 quantisation of my own finetune.",
      "family": "ace_step",
      "category": "music",
      "weights_path": "/models/ace-step-mine-q8_0.gguf",
      "max_duration_s": 240,
      "sample_rate": 44100,
      "channels": 2,
      "vram_estimate_mb": 8000,
      "defaults": {
        "duration_s": 30,
        "steps": 27,
        "cfg": 4.0
      },
      "supports": {
        "seed": true,
        "steps": true,
        "cfg": true,
        "lyrics": true
      },
      "license": {
        "name": "Apache-2.0",
        "commercial": "yes",
        "url": "https://…"
      }
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `weights_path` | An **absolute** path to weights already on your disk: a file, or a folder for `weights_layout: "directory"`. Nothing is downloaded, and Mirli never deletes the file. |
| `hf_repo` + `weights_glob` | Instead of `weights_path`: download like a shipped entry, into `<models dir>/audiocpp/<your id>/`. |
| `family` | Must be one audio.cpp knows (`audiocpp_cli --list-loaders`). |
| `license` | If you leave it out, the model shows as **Unspecified / not commercial**, since Mirli can't know the terms for weights on your disk. |
| Everything else | `defaults`, `supports`, `edit_routes`, `voice_ids`, `request_options` and the rest mean the same as for a shipped entry. |

How custom entries behave:

- They are always enabled; there is no toggle in Settings.
- They are never marked verified, because "verified" means someone ran the
  model end to end through this adapter.
- They use the same download and load flow in the app, and `soundbox list`
  tags them `[custom - from your custom.json]`.
- The file is re-read whenever it changes, so you can edit it while the
  server runs.
- A malformed file, or an entry missing `id`, `name` or `family`, or naming
  neither `weights_path` nor `hf_repo`, is skipped with a warning on the
  server's console.
- An id that matches a shipped model **replaces** it. Use this to point an
  existing model at your own quantisation.

## Capabilities

Each family supports a different set of features. The catalogue declares
what each one supports, and the app offers only what is declared.

| Capability | Notes |
|---|---|
| Generation | Duration, steps, guidance and seed are common across `gen` loaders. |
| Lyrics | Lyrics-conditioned vocal models (ACE-Step, MiniMax Music 3). Some *require* lyrics; see [Lyrics](#lyrics). |
| Separation | `htdemucs`, `bs_roformer` and `mel_band_roformer` split a mix into stems. |
| Extend | Continue a clip past its end, with the original kept bit for bit. |
| Cover | Re-render a clip in a new style, at the source's length. |
| Repaint | Regenerate a window inside a clip. |

audio.cpp has no negative-prompt flag. A family that accepts one takes it as
a request option, and Mirli offers the field only for entries that declare
both `supports.negative_prompt` and a `request_options.negative_prompt`
mapping. ControlFoley is the only one so far.

### Lyrics

A lyrics-conditioned model takes the sung words separately from the prompt.
The prompt sets genre and production; the lyrics are what is sung. Some
models, including MiniMax Music 3, **refuse to run without lyrics**. For
those, Mirli supplies an explicit `[instrumental]` marker when you give none.

### Separation

Separation is its own task mode. Two constraints produce confusing errors if
you miss them:

- The source is passed as the **audio input**, not as a reference input. The
  reference input is for voice conversion and style transfer, and using it
  for plain separation fails with an unrelated-sounding contract error.
- **htdemucs requires exactly 44.1 kHz.** Other rates fail with a sample-rate
  mismatch, so Mirli resamples the source to the model's rate first.
  Splitting a 48 kHz ACE-Step render is the common case.

htdemucs emits four stems: `vocals`, `drums`, `bass`, `other`.

### Audio-to-audio routes

| Route | What you get |
|---|---|
| `extend` | The source unchanged, followed by new material up to the target length. Implemented as a repaint whose window starts past the end of the source, so the original is kept sample for sample. |
| `cover` | The clip re-rendered in the style of a new prompt, locked to the source's length. Takes a strength that sets how closely it follows the original. |
| `repaint` | A window inside the clip regenerated, with a strength and a mode. The sound editor's Repaint tool runs it on a highlighted range (`POST /api/repaint`, or `generate` with `edit: "repaint"`). |

Each route is available on models that declare it. The source is resampled
to the model's rate first, as with separation.

## Writing a catalogue entry

Most models are a single GGUF file, and an entry naming the repo and the file
pattern is enough. Two cases need more care.

### Package models

Some models ship a *folder* of components instead of one file. MiniMax Music
3 has five (condition encoder, language model, transformer, RVQ depth
decoder, vocoder) plus config and tokenizer JSON. Passing only the largest
file to the loader would drop the rest without an error.

These fields cover it. All have defaults, so existing entries are unaffected:

| Field | What it does |
|---|---|
| `weights_layout` | `"file"` or `"directory"`. `"directory"` passes the whole weights folder to the loader. |
| `weights_required` | Every file that must be present. The model counts as downloaded only when all of them are, so a half-finished download reports "not downloaded" instead of failing inside ggml. |
| `weights_root` | For a bring-your-own package whose files sit in a subfolder of the folder you point at: that subfolder, relative to it, to pass as `--model`. Shipped entries don't need it, because Mirli strips the package's repo prefix on download the way audio.cpp's own installer does (`audiocpp_strip_prefix`). |
| `weights_glob` | Accepts a list, which keeps a download bounded. One of these repos is 58 GB and the entry pulls 8.45 GB of it. |

### Undeclared request options

From 0.9.x, audio.cpp refuses any request option a family's spec doesn't
list, with an error like:

```text
unknown MiDashengLM-Gen request option: duration_seconds
```

Mirli sends a generation the generic fields `duration_seconds`,
`num_inference_steps` and `guidance_scale`. Most `gen` families accept all
three, but not every one. Two catalogue fields cover that:

| Field | Effect |
|---|---|
| `supports.steps: false`, `supports.cfg: false` | Mirli sends no step count or guidance scale at all, rather than a default the family rejects. |
| `duration_option: "<name>"` | Mirli sends the target length as that request option (for example `duration_sec`) instead of `duration_seconds`. |

The family's accepted options are in `model_specs/<family>.json` beside the
binary, or embedded in it.

### Component filenames come from the binary

For a package model, the loader reads its component filenames from a package
spec **compiled into the binary**, and checks those files exist *before it
parses any option*. Overriding a component path with a session or load
option does not work, because the check has already failed.

So the catalogue entry has to match the package the installed binary ships.
Read it out of the binary, where the spec is embedded as plain JSON:

```bash
node -e "const d=require('fs').readFileSync('audiocpp_cli.exe','latin1'); const i=d.indexOf('minimax_music3_q4_0'); console.log(d.slice(i-3000,i+1500))"
```

Watch for two things:

- A package's name doesn't describe all of its contents: a "q4_0" package
  can ship a q8_0 component.
- The per-component option defaults in the same spec can disagree with the
  package's file list. Take the filenames from the `files` array.
