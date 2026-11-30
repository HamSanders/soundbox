# Send generation to another server

A custom endpoint sends generation to a server you already run, or to a
hosted provider with your own key, instead of a model Mirli downloads and
runs. Use one when a machine on your network already serves the model, when
the machine running Mirli can't download weights, or when it has no GPU and
you would rather pay a provider for each render.

Each endpoint appears as one model in the pickers, with the id
`endpoint:<ID>`. Sounds made with it go into the library like any other, and
work in the editor, the studio and over MCP the same way.

> [!IMPORTANT]
> An endpoint sends your prompts, lyrics and any voice clip to the host in
> its URL. An endpoint outside your local network is marked **Off-network**.
> Hosted providers bill your account for every render, including **Test**.

## Before you begin

- Know the URL your server or provider takes requests on, with its path.
- Have its API key, if it needs one.
- For a provider or server that answers in MP3, FLAC, Opus or AAC, put
  `ffmpeg` on the `PATH` of the machine running Mirli.

## Add an endpoint

1. Go to **Settings > Models & engines > Custom endpoints** and click
   **Add endpoint**.
2. Optional: In the **Start from** list, select a preset. The presets are
   listed in the [endpoint reference](./ENDPOINTS-REFERENCE.md#presets).
3. In **Used for**, select what the endpoint makes: sound effects, music or
   speech. This decides which picker it appears in.
4. In **URL**, enter the full URL to POST to, path included, such as
   `http://192.168.1.20:8080/v1/sound-generation`.
5. Optional: In **API key (optional)**, enter the key. It is sent as
   `Authorization: Bearer <KEY>` unless you change **Key header** and
   **Before the key**. For ElevenLabs, set **Key header** to `xi-api-key` and
   leave **Before the key** empty; for fal, set **Before the key** to `Key `.
6. In **Body template**, review the JSON request body. Placeholders such as
   `{{prompt}}` are filled in for each render; see
   [Templates](./ENDPOINTS-REFERENCE.md#templates).
7. If the server wraps the audio in JSON, enter where it is in
   **Response path (JSON only)**, such as `audio.url`.
8. For speech, list the server's voices in **Voices**.
9. Click **Test**.

   Mirli sends one short request and reports the length and format of the
   audio that came back, or the server's error. Nothing is added to the
   library.

10. Click **Save**.

Once saved, the key is never shown again. To keep it while editing, leave
**API key (optional)** blank. If you change the URL to another host, the
saved key is dropped and you have to enter it again.

## Use another Mirli

A Mirli can send its renders to another Mirli, such as a desktop with a big
GPU or a rented GPU server. The far machine does the work through its
[`/api/render`](./API-GENERATE.md#render-and-wait) route, and the result
lands in the near machine's library.

1. On the far machine, install the models you want to use.
2. On the far machine, start Mirli where the near machine can reach it, with
   an access token, as described in
   [Reach Mirli from another machine](./INSTALL-REMOTE.md).
3. On the near machine, add an endpoint, and in **Start from**, select one of
   the **Another Mirli** presets.
4. In **URL**, replace `gpu-box:17494` with the far machine's address.
5. In **Body template**, set `"model"` to the id of a model installed on the
   far machine. Its **Models** page shows the ids, as does `GET /api/models`.
6. In **API key (optional)**, enter the far machine's access token.
7. For speech, list voices saved on the far machine in **Voices**, by name.
   Leave the list empty to use the model's default voice.
8. Click **Test**, then click **Save**.

The presets send `"keep": false`, so the far machine does not keep a second
copy of every render. To keep them there too, remove it from the template.

## What's next

- [Custom endpoint reference](./ENDPOINTS-REFERENCE.md)
- [Reach Mirli from another machine](./INSTALL-REMOTE.md)
- [Run Mirli in Docker](./INSTALL-DOCKER.md#run-without-local-models)
