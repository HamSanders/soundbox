# Clone a voice

A cloned voice reads any text in the voice of the person in your recordings.
You make one from one to five clips of that person speaking.

![The Clone a voice page with Upload files and Record audio, the empty clip list with its 90-second ring, and the Name, Model, Notes and Tidy the clip fields](../site/public/docs/making/docs-making-voice-clone.webp)

## Before you begin

- Download a text-to-speech model that can clone, on the **Models** page. The
  **Model** list on the clone page shows only those, and links to **Models** if
  you have none.
- Have permission to clone the voice. See
  [About consent and permitted use](./VOICE-LAB-CONSENT.md).
- Have, or be ready to record, clean speech of one person. See
  [Record a good sample](./VOICE-LAB-SAMPLE.md).

## Clone a voice from recordings

1. In the sidebar, click **Voice Lab**.
2. Click **New voice**.
3. On the **Voice creation** page, under **Clone**, click **Create**.
4. Add audio of the person speaking: click **Upload files** or **Record audio**,
   or drag audio files onto the page. Each clip can be 1 to 60 seconds, with up
   to five clips and 90 seconds in all. The ring fills as you add them.
5. Optional: on each clip, click **Transcribe**, or enter what is said. Most
   models do not need a transcript; Fish Audio does.
6. In **Name**, enter a name for the voice.
7. In the **Model** list, select the model to clone with.
8. Optional: in **Notes**, describe the voice: accent, tone, where the recording
   came from. An [avatar](./ARTWORK.md) is drawn from these notes.
9. Leave **Tidy the clip** turned on. It trims silence from both ends and pulls
   back a clipping peak, without changing the voice.
10. Click **Save voice**. The Voice Lab opens with the new voice's card.

To hear the result, click the new card and use **Try it**. See
[Try a voice](./VOICE-LAB.md#try-a-voice).

## Clone a voice from a sound in your library

Any read or recording in your library can be the first clip.

1. In the library, on the sound's row, click **⋯**.
2. Select **Make a voice from this**. The **Clone a voice** page opens with the
   sound as its first clip.
3. Continue from step 5 of
   [Clone a voice from recordings](#clone-a-voice-from-recordings).

## Add or remove clips later

1. On the **Voice Lab** page, in the voice's **⋯** menu, select **Clips**.
2. Add or remove clips in the dialog that opens.

## Choose the model to clone with

A clone belongs to the model it was made on. The same clips on another model do
not sound like the same person, so a voice keeps its model, and picking the
voice on the **Speech** tab picks the model too.

Check the model's licence badge before you choose. Several of the models that
clone are **Non-commercial**, so audio read in a voice cloned on them cannot be
used in anything you sell.

## Fix common problems

**"That clip is almost silent."** The recording came from the wrong input, or
the level was too low. Check the **Input** list before you record, or pick a
louder clip.

**"That clip is … long."** A clip under 1 second carries too little speech, and
one over 60 seconds makes the model slower without sounding more like the
person. Cut the best stretch out of a long recording, or add it as several
shorter clips.

**The clone does not sound like the person.** Music, other voices and room noise
end up in the clone. Replace the clips with cleaner ones; see
[Record a good sample](./VOICE-LAB-SAMPLE.md).

## What's next

- [Make speech and narration](./GENERATING-SPEECH.md) with the new voice.
- [Control how a line is read](./VOICE-LAB-DELIVERY.md) in a studio script.
- [Compare voices](./VOICE-LAB.md#compare-voices) on the same line.
