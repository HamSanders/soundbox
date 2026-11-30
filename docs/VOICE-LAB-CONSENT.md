# About consent and permitted use

Cloning copies a real person's voice, and what you may do with it depends on two
separate things: whether that person agreed, and what the model's licence
allows. Mirli runs on your computer and does not check either for you.

![The end of the Clone a voice page, with the consent reminder above Cancel and Save voice](../site/public/docs/making/docs-making-voice-consent.webp)

This page explains both. It is not legal advice: laws on using a person's voice
differ between countries, and for anything you publish or sell, ask someone
qualified where you live.

## Can I clone my own voice?

Yes. What you may then do with the audio depends only on the model's licence;
see [Can I sell or publish audio in a cloned voice?](#can-i-sell-or-publish-audio-in-a-cloned-voice).

## Can I clone someone else's voice?

Only with their permission. The app says so on the clone page: clone your own
voice, or someone who has said yes. Most of these models' licences do not ask
for consent, so getting it is on you.

Some model authors go further than their licence. The Irodori TTS model cards,
for example, ask that nobody clone a real person's voice without explicit
consent or make deepfakes. That is stated intent rather than a term of their
MIT licence, but it is the expectation you accept when you use them.

Being famous does not count as permission. A public figure's voice is still
theirs, and cloning it to make them say things they did not say is the misuse
these warnings are about.

Good practice when someone agrees:

- Get the agreement in writing, and say what the voice will be used for.
- Agree what happens to the clips and the voice afterwards. A voice file you
  export carries the original clips with it.
- Delete the voice if they change their mind.

## Can I sell or publish audio in a cloned voice?

Only if the person agreed to that use and the model's licence allows it. Every
model in Mirli carries one of four licence badges:

| Badge | What it means for a cloned voice |
| --- | --- |
| **Commercial OK** | The licence permits commercial use of what the model makes. |
| **Conditional** | Commercial use is allowed under conditions, such as a revenue limit or use restrictions. Read the note. |
| **Non-commercial** | Personal or research use only. You cannot sell or monetise what it reads. |
| **Unconfirmed** | Mirli has not confirmed the terms. Treat the badge as a pointer, not an answer. |

Several models that clone well are **Non-commercial**, including Fish Audio S2
Pro, IndexTTS2, Vevo2 and BreezeTTS 2. Others, such as Chatterbox, Dots TTS MF,
FireRedTTS3, MOSS TTS and VoxCPM, are **Commercial OK**. Licences change, so
check the model itself rather than this list.

A voice stays tied to the model it was cloned on. Changing your mind about the
licence means cloning again on another model.

## Where the licence terms are shown

Each model's badge appears in the model lists on the **Models** page. Click a
model to open its details, which show the licence name, a link to the full text
and a note in plain words about what it allows.

## What Mirli does with your voices

- Clips and voices stay on your computer. Nothing is uploaded unless you set up
  a [custom endpoint](./ENDPOINTS.md) that reads through another server.
- Mirli does not check who is speaking in a clip, and adds no watermark of its
  own. A few models watermark what they make, and their licence note says so.
- Deleting a voice in the Voice Lab deletes the voice and its clips from your
  computer. Reads you already made in that voice stay until you delete them
  too.

## What's next

- [Record a good sample](./VOICE-LAB-SAMPLE.md) once you have permission.
- [Clone a voice](./VOICE-LAB-CLONE.md).
- [Use the Voice Lab](./VOICE-LAB.md) to try and compare voices.
