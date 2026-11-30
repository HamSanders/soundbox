# Choosing a model

A model is what turns your words into sound. Each one does one kind of job, has its own size and its own licence.
You download them from the **Models** page in the sidebar, and they stay on your computer.

![The Models page: search, the kind switch, filters, and a row per model with its size, licence, status and a Download button](../site/public/docs/start/models.webp)

## The kinds of model

The switch at the top of the list filters by kind:

| Kind | What it makes | Where you use it |
|---|---|---|
| **SFX** | Sound effects, foley, ambience | **Create → SFX** |
| **Music** | Instrumental tracks and loops; some sing lyrics | **Create → Music** |
| **Speech** | A voice reading your text. Several can clone a voice from a short recording | **Create → Speech**, the **Voice Lab** |
| **Separation** | Splits a track into vocals, drums, bass and the rest | **Split into stems…** on any sound |

Four models are on the list from the start, and each has been run end to end:

| Model | Good for | Commercial use |
|---|---|---|
| Stable Audio 3.0 SFX | Sound effects | Conditional: free below $1M revenue a year |
| Stable Audio 3.0 Small Music | Instrumental music, loops | Conditional: free below $1M revenue a year |
| ACE-Step 1.5 Turbo | Songs with lyrics | Yes (MIT) |
| MiniMax Music 3 | Songs with lyrics, needs about 10 GB of video memory | Conditional |

About sixty more are in the same list marked **Not in your list**: most are speech models, plus more music, sound
effect, separation and voice-change models. Click **Add** on one to put it in your list, then **Download** it.

## Reading a row

- **The size** (2.4 GB, 600 MB) is how much video memory the model needs while it runs. Downloads run from about
  1 to 10 GB each.
- **The licence chip** says whether you can use what it makes commercially. See [Licences](#licences-and-commercial-use).
- **Unverified** means nobody has made a sound with this model through Mirli yet. It may work fine, but its
  defaults, and even its licence, are not confirmed.
- **The status** says where the model is: **Not installed**, **Downloading**, **Installed** (on disk, ready),
  **Loaded** (in memory now), **Incomplete** (the download stopped partway) or **Error**.

The button on the right is the next thing to do: **Download**, **Load**, **Unload**, **Repair** for an incomplete
download, or **Add** for a model not in your list yet.

Only one model sits in video memory at a time. Generating with another one unloads the first, so you never need to
manage this by hand.

## Will it run on my computer?

Turn on **Fits my GPU** to see only the models whose estimate fits your graphics card. Mirli knows your card's
memory only for NVIDIA cards, so the filter appears only there.

- **NVIDIA:** most models fit in a few GB. MiniMax Music 3 wants about 10 GB.
- **Apple silicon:** models run on the Mac's graphics. None of the four above has been confirmed on a Mac yet.
- **AMD, Intel or no graphics card:** models run on the processor. It works, but a clip that takes seconds on a
  graphics card takes minutes. Developers can try the [Vulkan backend](./AUDIOCPP.md#choosing-a-backend).

**Show packs** at the top offers one model each for sound effects, music and voice in four sizes, from **Fast** to
**Max**, with the total download size. Packs leave out non-commercial models.

## Details and licence

Click a row's name to open its details on the right: what the model is for, its licence, how long a clip it can make,
and **Delete weights** to free the disk space.

![The details panel for Stable Audio 3.0 SFX: the description, a Conditional licence chip with the licence summary, and the specs](../site/public/docs/start/model-details.webp)

## Licences and commercial use

Mirli itself is free and open source. The models are not all free to use commercially, and each row says which:

| Chip | Meaning |
|---|---|
| **Commercial OK** | You can sell or publish what it makes. |
| **Conditional** | Commercial use with conditions, such as a revenue limit. The details panel says which. |
| **Non-commercial** | Personal and research use only. |
| **Unconfirmed** | The terms could not be confirmed, so treat it as non-commercial. |

**Commercial use** above the list hides everything that is not **Commercial OK**. Downloading a non-commercial model
asks you to confirm first:

![The dialog This model forbids commercial use, with Cancel and I understand, download anyway](../site/public/docs/start/noncommercial.webp)

> [!IMPORTANT]
> The chips summarise each licence; they are not legal advice. Use **Read the licence** in the details panel
> before you ship something made with a model.

## Gated models and the Hugging Face token

Models download from Hugging Face. None of the audio models needs an account. A few others do, such as the optional
Stable Diffusion 3.5 Medium artwork model: the publisher wants you to accept its terms first. Mirli calls these
**gated**, and the details panel lists both steps:

1. Sign in at [huggingface.co](https://huggingface.co), open the model's page and accept its licence.
2. Create a token with **read** access at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. In Mirli, open **Settings → Models & engines → Hugging Face token**, paste the token and click **Save token**.

![The Hugging Face token setting under Models & engines, with an empty token field and Save token](../site/public/docs/start/hf-token.webp)

Then click **Download** again. A token on its own is not enough: if you skip the first step, Hugging Face still
refuses the download.

## Freeing space

Open the model's details and click **Delete weights**. You can download it again later. Sounds you made with it are
kept. The weights live in a `models` folder inside the `.mirli` folder in your home folder.
