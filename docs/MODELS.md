# Install a model

## Before you begin

- Pick the model. [Models by task](./MODELS-BY-TASK.md) lists them by what they make.
- Check that it fits your computer and that you have the disk space. See the
  [system requirements](./REQUIREMENTS.md).

## Install a model

1. In the sidebar, click **Models**. If the sidebar shows only icons, first click the sidebar button at the top left of
   the page to show the labels.

   ![The Models page with search, the kind tabs, the Installed, Commercial use and Fits my GPU filters, and a Download button in each model's row](../site/public/docs/start/models.webp)

2. Optional: To see only models that fit your graphics card, click **Fits my GPU**.
3. If the model's row says **Not in your list**, click **Add** in that row. The row then shows **Download**.
4. In the model's row, click **Download**.

   If the model's licence forbids commercial use, the **This model forbids commercial use** dialog opens. To go on,
   click **I understand, download anyway**.

   ![The dialog This model forbids commercial use, with Cancel and I understand, download anyway](../site/public/docs/start/noncommercial.webp)

5. Wait until the row says **Installed**.

   ![The Stable Audio 3.0 SFX row with the status Installed and a Load button](../site/public/docs/start/installed.webp)

If you leave the **Models** page while the download runs, it continues in the background.

## Install a gated model

A gated model's publisher asks you to accept their terms on Hugging Face before you download. None of the audio models
in Mirli's catalogue is gated. The Stable Diffusion 3.5 Medium artwork model is, and so can be a model you add
yourself.

Before you begin, create a free account at [huggingface.co](https://huggingface.co).

1. Open the model's page on Hugging Face and accept its licence. For a model on the **Models** page, its details
   panel links to that page.
2. On the [Hugging Face access tokens page](https://huggingface.co/settings/tokens), create a token with **Read**
   access and copy it.
3. In Mirli, go to **Settings > Models & engines**.
4. In the **Hugging Face token** box, paste the token and click **Save token**.

   ![The Hugging Face token setting, with an empty token box and the Save token button](../site/public/docs/start/hf-token.webp)

5. Download the model again, from the **Models** page or, for an artwork model, from
   **Settings > Prompt assistant & artwork**.

## Finish an interrupted download

If a download stops partway, the row says **Incomplete**.

- In the model's row, click **Repair**. Mirli downloads only what is missing.

## Remove a model

1. On the **Models** page, click the model's name to open its details.

   ![The details panel for Stable Audio 3.0 SFX, with its description, licence and specs](../site/public/docs/start/model-details.webp)

2. Click **Delete weights**.
3. In the **Delete cached weights?** dialog, click **Delete weights**.

Sounds you made with the model stay in your library.

## What's next

- [Make your first sound](./GET-STARTED.md) with a model you installed.
- [About model licences](./MODELS-LICENCES.md) explains what each licence label lets you do.
- If a download fails, see [A model does not download](./TROUBLESHOOTING.md#a-model-does-not-download).
