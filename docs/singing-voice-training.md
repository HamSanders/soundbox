# Spike: train your own singing voice

**Question.** Can Mirli let someone train a model of one singer's voice from
their own recordings and then sing in that voice, the way Audimee's custom
voice models do? Audimee trains one model per singer from 1–30 minutes of
recordings ([API docs](https://audimee.com/docs/api-reference/voice-models/create.md)),
trains asynchronously with a progress percentage, and does not say which model
it runs. The behaviour matches RVC-style per-voice training: a small model per
voice, trained on top of shared pretrained weights.

**Answer: yes, and only training needs anything new.** On this machine one
voice trained end to end in **about 22 minutes** (7 minutes of audio,
200 epochs, RTX 5080) with [Applio](https://github.com/IAHispano/Applio)'s RVC v2
trainer. **audio.cpp's existing `rvc` family loads the result directly**: no
GGUF conversion, and no Python at inference time. A sung line converted into
the trained voice kept its melody and moved clearly towards the trained
timbre (numbers in [section 5](#5-end-to-end-result)).

**Recommendation: build a local training sidecar first, then add a RunPod job
behind the same interface.**

- **Local** covers NVIDIA owners, who are most of the people already running
  Mirli's GPU models. It costs a one-time ~7 GB Python environment.
- **RunPod** later covers Macs, AMD cards and laptops for about $0.15–0.35 a
  voice. It needs the private gateway in `~/mirli-cloud` and is a separate PR.

Both paths produce the same two files: an RVC `.pth` and a FAISS `.index`.
They become a voice of a new kind, `trained`, that the Convert vocals page can
pick (see [section 7](#7-the-build)).

Everything below was measured on 2026-12-01 on an AMD Ryzen 9 9900X with an
RTX 5080 (16 GB, Blackwell sm_120) on Windows 11, unless a source is cited.

## 1. Which trainer

| Option | Code licence | What it is | Verdict |
| --- | --- | --- | --- |
| **Applio** (`IAHispano/Applio`, commit `b04a24b`, 2026-11-25) | **MIT**, © AI Hispano 2026 ([LICENSE](https://raw.githubusercontent.com/IAHispano/Applio/main/LICENSE)). The licence changed to MIT on 2024-05-24 ([history](https://github.com/IAHispano/Applio/commits/main/LICENSE)). | RVC v2 fork with a headless CLI (`core.py preprocess / extract / train / index`, [core.py](https://raw.githubusercontent.com/IAHispano/Applio/main/core.py)). It pins torch 2.11 from the cu128 index, which runs on Blackwell ([requirements-engine.txt](https://raw.githubusercontent.com/IAHispano/Applio/main/requirements-engine.txt), [run-install.bat](https://raw.githubusercontent.com/IAHispano/Applio/main/run-install.bat)). | **Use this.** It is the only one with a scriptable trainer that ran here unmodified. |
| RVC WebUI (`RVC-Project/Retrieval-based-Voice-Conversion-WebUI`) | MIT ([LICENSE](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/LICENSE)) | The original. Its README documents only `python webui.py`, so there is no CLI to drive ([README](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/docs/en/README.en.md)). | Same model format; harder to drive headless. |
| Seed-VC fine-tune (`Plachtaa/seed-vc`) | **GPL-3.0** for the code ([LICENSE](https://raw.githubusercontent.com/Plachtaa/seed-vc/main/LICENSE)) and the weights ([HF](https://huggingface.co/Plachta/Seed-VC)) | `train.py` fine-tunes on one speaker. The minimum is 100 steps, about 2 minutes on a T4. Inference still needs a reference clip ([README](https://raw.githubusercontent.com/Plachtaa/seed-vc/main/README.md)). | **No.** The copyleft would reach a training sidecar shipped with Mirli. Zero-shot Seed-VC through audio.cpp already covers "no training". |

Applio also publishes [Terms of Use](https://raw.githubusercontent.com/IAHispano/Applio/main/TERMS_OF_USE.md)
for its official build. They allow commercial use when you hold the rights to
the audio, ban deceptive or defamatory content, and ask commercial users to
contact them. We would run Applio's MIT code from a pinned commit, not its
official build, but the terms are worth linking from the consent copy. The
README says Applio now gets only maintenance updates
([README](https://raw.githubusercontent.com/IAHispano/Applio/main/README.md)),
which is another reason to pin a commit.

## 2. Licences of the weights training depends on

Training starts from four pretrained pieces. Applio downloads them from
`huggingface.co/IAHispano/Applio/.../Resources`
([prerequisites_download.py](https://raw.githubusercontent.com/IAHispano/Applio/main/rvc/lib/tools/prerequisites_download.py)).

| Piece | Used for | Size | Licence found | Source |
| --- | --- | --- | --- | --- |
| `f0G40k.pth` / `f0D40k.pth` (RVC v2 pretrained generator and discriminator, HiFi-GAN, 40 kHz) | Starting point for every voice | 70 MB + 137 MB | HF tag **MIT** on both `IAHispano/Applio` and `lj1995/VoiceConversionWebUI`. RVC says the base was pre-trained on about 50 hours of VCTK. VCTK is CC BY 4.0, which this spike did not re-check. | [IAHispano/Applio](https://huggingface.co/IAHispano/Applio), [lj1995/VoiceConversionWebUI](https://huggingface.co/lj1995/VoiceConversionWebUI), [RVC README](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/docs/en/README.en.md) |
| ContentVec / HuBERT base | Content features | 361 MB | The code is MIT. The original checkpoints sit on IBM Box with no stated terms. The copies we would download carry the HF **MIT** tag. | [auspicious3000/contentvec](https://github.com/auspicious3000/contentvec) |
| RMVPE (`rmvpe.pt`) | Pitch extraction | 173 MB | The paper repo is Apache-2.0 but publishes no checkpoint. The checkpoint's trainer repo (`yxlllc/RMVPE`) has no LICENSE file. The only licence found for the checkpoint is the HF **MIT** tag. | [Dream-High/RMVPE](https://github.com/Dream-High/RMVPE), [yxlllc/RMVPE](https://github.com/yxlllc/RMVPE) |
| Not used: TITAN, KLM pretrains | Alternative starting points | — | TITAN is tagged Apache-2.0 but was trained on Expresso, which is **CC BY-NC 4.0**. KLM repos are CC BY-NC 2.0 or custom licences. | [blaise-tk/TITAN](https://huggingface.co/blaise-tk/TITAN), [Expresso](https://speechbot.github.io/expresso), [KLM-X-10](https://huggingface.co/SeoulStreamingStation/RVC_KLM-X-10_Pretrained-Model) |

**How the catalogue should flag it.** Use `conditional`, which matches the
existing `audiocpp-rvc` entry's reasoning: everything we use is MIT-tagged, but
ContentVec's and RMVPE's upstream checkpoints carry no licence of their own.
This is not a placeholder: it records a specific, known gap. A trained voice
inherits that flag. The bigger licence question is the user's own: whose
voice they trained on (see [section 7](#7-the-build)).

## 3. How much data, and what kind

- **Minutes.** RVC recommends at least 10 minutes of low-noise speech
  ([README](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/docs/en/README.en.md)).
  Its FAQ suggests 10–50 minutes, or 5–10 for a clean, distinctive voice, and
  nothing under 1 minute
  ([FAQ](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/docs/en/faq_en.md)).
  Audimee caps training audio at 30 minutes. **This spike used 7 minutes** and
  got a usable voice.
- **What to record.** Dry and solo: no backing track, reverb or harmonies,
  and one voice only. For a singing model, include singing across the range
  you want back out, because RVC's timbre follows what it saw. Speech-only
  data works (this spike used speech), but high notes then lean on the
  pretrained base. Mirli already separates vocals (`soundbox.separate`), so a
  mixed song could be cleaned first, at some cost in artefacts.
- **Channels and rate.** The preprocess step reads any rate and resamples to
  the model rate (32, 40 or 48 kHz; we use 40 kHz to match the pretrains
  above). The audio is mixed down to mono.
- **Slicing is automatic.** Applio's `--cut-preprocess Automatic` splits on
  silence (−42 dB threshold, 1.5 s minimum segment, 0.5 s silence kept), then
  cuts 3 s windows with 0.3 s overlap
  ([preprocess.py](https://raw.githubusercontent.com/IAHispano/Applio/main/rvc/train/preprocess/preprocess.py)).
  Here 7 minutes became 166 slices. Users can upload whole takes.

## 4. Time, VRAM and cost

**Measured locally** (RTX 5080, batch size 8, 40 kHz, 200 epochs, 7 min of
audio):

| Step | Wall time |
| --- | --- |
| Preprocess (slice, resample, normalise) | 12 s |
| Extract (RMVPE pitch + ContentVec features, GPU) | 70 s |
| Train, 200 epochs | 20 min 0 s. That is ~5 s per epoch steady, plus ~75 s before the first step while Windows spawns the data-loader workers. |
| Build the FAISS index | included above (~30 s) |
| **Total** | **~22 min** |

- **VRAM.** With Mirli's server idle and holding 4.5 GB, the card sat at about
  9.9 GB while training and peaked at 12.6 GB, so training needs about 5.5 GB,
  peaking near 8 GB. A 12 GB card is enough. An 8 GB card should work with a
  smaller batch size; RVC's FAQ calls 4 GB marginal
  ([FAQ](https://raw.githubusercontent.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI/main/docs/en/faq_en.md)).
- **Epochs.** RVC's FAQ suggests about 200 for clean data and 20–30 for noisy
  data. Training time scales with minutes × epochs, so 30 minutes of audio at
  200 epochs would take about 1.5 hours on this card.
- **Disk and download.** The Python environment is **7.3 GB** installed
  (torch 2.11 cu128 and its CUDA libraries). The four pretrained files Mirli
  needs are 0.74 GB; Applio's own downloader fetches 1.9 GB because it takes
  every sample rate. Each trained voice is a **55 MB** `.pth` plus a
  **72 MB** `.index`. The 0.9 GB of resumable `G_*/D_*` checkpoints can be
  deleted after training.

**RunPod** (prices from [runpod.io/pricing](https://www.runpod.io/pricing),
read 2026-12-01, per hour, community / secure):

| GPU | VRAM | Community | Secure | Estimated cost per 7-minute voice |
| --- | --- | --- | --- | --- |
| RTX 4090 | 24 GB | $0.34 | $0.89 | ~$0.15 / ~$0.35 |
| L4 | 24 GB | $0.44 | $0.69 | slower card; ~$0.30 / ~$0.45 |
| A40 | 48 GB | $0.35 | $0.59 | ~$0.15 / ~$0.25 |

The estimates are not measured. They assume the job takes about as long as
on the 5080, plus a few minutes of image pull and model load. As an outside
reference, Replicate's hosted
[train-rvc-model](https://replicate.com/replicate/train-rvc-model) runs on an
L40S in under 5 minutes for about $0.27 per run, at its default epoch count.

## 5. End-to-end result

**Test data, with no real person involved.** The training audio is
7 minutes of narration (an original short story) read by Mirli's
"Lighthouse (blog demo)" voice. That voice was cloned from a Mirli-generated
read, not from a person, and the read was made with Chatterbox at 24 kHz.
The sung line is 23.6 s generated by ACE-Step (a "solo female vocal" folk
ballad, seed 4242), with the vocals then separated by HTDemucs.

**Training commands** (Applio at `b04a24b`, Python 3.11, torch 2.11.0+cu128):

```bash
python core.py prerequisites --pretraineds-hifigan --models --no-exe
python core.py preprocess --model-name lighthouse --dataset-path <dir> \
  --sample-rate 40000 --cpu-cores 8 --cut-preprocess Automatic --normalization-mode post
python core.py extract --model-name lighthouse --f0-method rmvpe --cpu-cores 8 \
  --gpu 0 --sample-rate 40000 --embedder-model contentvec
python core.py train --model-name lighthouse --save-every-epoch 50 --save-only-latest \
  --total-epoch 200 --sample-rate 40000 --batch-size 8 --gpu 0 --pretrained \
  --index-algorithm Auto --vocoder HiFi-GAN
```

**Conversion** with audio.cpp's existing `rvc` family and the catalogue's
`rvc-f16.gguf`. That GGUF holds HuBERT and RMVPE; the voice comes from the
`.pth`:

```bash
audiocpp_cli --task vc --family rvc --model RVC-GGUF/rvc-f16.gguf --backend cuda \
  --audio vocals.wav \
  --request-option voice_model_path=lighthouse.pth \
  --request-option retrieval_index_path=lighthouse.index \
  --request-option retrieval_blend=0.5 \
  --request-option semitone_shift=-12 \
  --out converted.wav
```

The output is 40 kHz mono. With audio.cpp v0.9.7 one conversion took 5–8 s
end to end, model load included. Compute alone was 1.7 s for 23.6 s of audio
(RTF 0.07).

**Audit.** First, the audio-qa script (`scripts/audio-qa.ts`) checks for
mechanical faults:

| File | Verdict | Loudness | True peak |
| --- | --- | --- | --- |
| source vocals | PASS | −15.9 LUFS | −4.9 dBTP |
| converted, no index, no shift | PASS | −18.2 LUFS | −3.3 dBTP |
| converted, index 0.5, no shift | PASS | −17.9 LUFS | −3.4 dBTP |
| converted, index 0.5, −12 semitones | PASS | −17.8 LUFS | −3.4 dBTP |

The audio-qa script cannot tell whose voice it is, so two more measurements
check that:

- **Speaker similarity**, as the cosine between
  [Resemblyzer](https://github.com/resemble-ai/Resemblyzer) embeddings.
- **Pitch**, using librosa's pYIN on voiced frames.

| | Similarity to the trained voice | Similarity to the source singer | Median F0 | Frames within 50 cents of the source melody |
| --- | --- | --- | --- | --- |
| Source vocals | 0.55 | — | 328 Hz | — |
| No index, no shift | 0.63 | 0.74 | 330 Hz | 93 % |
| Index 0.5, no shift | 0.64 | 0.72 | 330 Hz | 93 % |
| **Index 0.5, −12 semitones** | **0.82** | 0.67 | 165 Hz | 93 % |

**Reading the result.** The melody survives conversion: 93 % of voiced
frames stay within 50 cents of the source, offset by exactly the shift. The
trained voice speaks at a median of 117 Hz, against the 328 Hz source.

- **Without a shift**, the output is closer to the source singer than to the
  trained voice. RVC keeps the source pitch, and a male timbre forced up an
  octave does not read as that voice.
- **With a −12 semitone shift**, the output is clearly the trained voice:
  0.82 against 0.67.
- **The UI should suggest a shift.** Mirli can work it out from the two median
  pitches, here 12 × log2(117 / 328) ≈ −18, rounded to an octave: −12.
- **The index helps a little** (+0.01–0.02 similarity).

Nobody has listened to these files yet. Treat the numbers as "converted, on
pitch, towards the right speaker", not as a quality review. The files are in
the shared notes folder for whoever listens next.

## 6. Problems found

1. **audio.cpp 0.6.1 rejects the retrieval index.** The `retrieval_index_path`
   option fails with "unknown RVC request option", even though the runtime's
   own error text asks for it. Version 0.9.7 accepts it. This machine's Mirli
   still runs 0.6.1 (`~/.soundbox/bin/audiocpp/release-0.6.1`); the build must
   either require a newer binary for `trained` voices or convert without the
   index on old ones.
2. **audio.cpp wants the original RVC checkpoint layout.** Applio writes
   `f0` as a bool and `sr` as `40000`. audio.cpp (0.6.1 and 0.9.7 both) fails
   with "RVC voice checkpoint missing integer metadata: f0". Re-saving it as
   `{weight, config, info, sr: "40k", f0: 1, version: "v2"}` fixes it; the
   sidecar does this as its last step.
3. **Applio's CLI drops `--save-every-weights`.** `core.py train` never
   forwards it, so the inference `.pth` is written only at the end. The
   sidecar should call `rvc/train/train.py` directly with explicit arguments
   anyway, so that cancel can kill one process tree and progress can be read
   from its log lines (`epoch=N | step=… | lowest_value=…`).
4. **The existing `audiocpp-rvc` catalogue entry is misdescribed.** It says
   the model takes "a reference clip of the target voice" and sets
   `supports.voice_reference: true`. The `rvc` spec has no reference-clip
   input: with no `voice_model_path` it converts into one of four packaged
   voices (`default`, `manthos`, `chocola`, `fraise`). The build should fix
   that description and stop offering RVC for clone voices.

## 7. The build

**Recommendation: both paths behind one interface, local first.**

| | Local sidecar | RunPod job |
| --- | --- | --- |
| Who it serves | NVIDIA, 8 GB or more | Everyone else (Mac, AMD, small laptops) |
| Cost to the user | 7.3 GB one-time install, ~20 min of GPU per voice | ~$0.15–0.35 a voice; needs a Mirli Cloud account |
| Privacy | Recordings never leave the machine | Recordings are uploaded; needs its own consent line |
| Work | Python env manager, job runner, UI | Container, gateway route in `~/mirli-cloud` (private, PR + CI deploy), upload/download, billing |
| Inference | audio.cpp `rvc`, the same for both | |

**What was built (local).** Agreed on 2026-12-01 and built in the same PR.

- **Trainer sidecar.** `server/src/training/rvcTrainer.ts` runs Applio's
  `core.py` preprocess → extract → train (which also builds the index), then
  a small packaging script. That script re-saves the checkpoint in the
  original RVC layout and takes the median pitch from Applio's
  `f0_voiced/*.npy` (113 Hz for the test voice, against librosa's 117).
  - **Progress** comes from Applio's `epoch=N |` lines.
  - **Cancel** kills the process tree (`taskkill /T` on Windows, a process
    group elsewhere), since the data-loader workers outlive their parent.
  - **Failure** is judged by the files each step leaves behind, because
    Applio's CLI exits 0 even when a step fails.
  - **Cleanup:** Applio's 1.3 GB working folder is deleted whatever happens.
- **The environment.**
  - `MIRLI_RVC_PYTHON` plus `MIRLI_RVC_APPLIO_DIR` use an existing install.
  - Otherwise Mirli uses its own under `<data dir>/runtimes/rvc-train`. It is
    installed on request (`POST /api/trainer/install`, a job) with `uv`:
    Applio's tarball at the pinned commit, a Python 3.11 venv, the pinned
    requirements from the cu128 index, then Applio's own `prerequisites`
    download. That download is 1.9 GB, every sample rate, not the 0.74 GB
    actually needed; trimming it is a follow-up.
  - A marker file is written last, so a half-finished install never counts as
    installed.
- **The `trained` voice kind.**
  - **Storage:** a `voices` row with a `trained` JSON column. Training clips
    are `voice_samples` rows (`train-<id>-*.wav` in the sounds folder), and the
    model is `<data dir>/voice-models/<id>/model.pth` plus `model.index`.
  - **Visibility:** `GET /api/voices` still lists only the speech voices, so no
    script surface ever offers a trained voice; `?kind=trained` lists them.
    Speaking in one is refused.
  - **Crash recovery:** a server restart resets a voice left mid-training.
- **Conversion.** `POST /api/convert` with a trained voice runs on
  `audiocpp-rvc` and passes `voice_model_path`, `retrieval_index_path`
  (blend 0.5) and `semitone_shift`.
  - **The suggested shift** is whole octaves. An octave is taken only once
    the gap passes 9 semitones: the spike's own pair is 18.5 semitones apart,
    right where nearest-octave rounding flips between −12 and −24.
  - **Old binaries:** on an audio.cpp that refuses the index option, the
    conversion is retried without it.
- **The page.** Voice Lab → Singing voices (`/voice/singing`):
  - New voice: a name, plus a consent checkbox that gates Create (the server
    also refuses without `consent: true`).
  - Clips: upload takes, record a take, or add a folder, with a minutes meter
    toward 10.
  - The trainer install panel, and a prompt to download the RVC model when it
    is missing.
  - Train with a length choice, a progress bar, and Cancel.
  - Mock mode (`npm run dev:mock`) runs the whole flow.
- **Live check of the built trainer.** On the spike's Applio install it ran
  20 epochs on the 7-minute set in 291 s end to end, and audio.cpp 0.9.7
  converted with the packaged model and index.
- **Shared with the Convert vocals page.** The page lists both kinds:
  `listVoices()` for clones and `listTrainedVoices()` (or
  `useTrainedVoices()`) for trained voices. It sends `voice_id` and,
  optionally, `semitones` or `auto_octave: true`.

**Later PR (cloud):** a RunPod serverless worker built from the same pinned
Applio commit, and a gateway route in `~/mirli-cloud` that takes the sliced
dataset and returns the `.pth` and `.index`. The local job runner gains a
`where: "local" | "cloud"` switch. Nothing else changes, because the outputs
are the same files.

**What would make this impractical.** Nothing found so far. The risks are the
size of the Python environment (7 GB) and Applio being in maintenance mode.
Pinning a commit and calling `train.py` directly limits our exposure to the
latter.
