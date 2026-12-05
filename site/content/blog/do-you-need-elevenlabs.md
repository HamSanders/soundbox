---
title: "ElevenLabs is expensive, so I listened to 28 voice models"
description: I ran the same two scripts through 28 voice models. ElevenLabs costs about 80× the cheapest one and doesn't sound 80× better. The clips are here.
date: 2026-11-21
author: Anthony Saviano
tags: [voice, tts, research]
image: /blog/do-you-need-elevenlabs.jpg
---

I paid for ElevenLabs for a while, and the bill is a big part of why I started
building Mirli. It's good, but it's expensive, and I figured there had to be
cheaper ways to get a voice that sounds human. So I took two short scripts and
one voice and ran them through 28 voice models, some on my own GPU and some in
the cloud, in English and Spanish. The clips on this page are what came out.

This post is only about speech for narration, game lines and voiceover. It
doesn't cover music, sound effects, real-time conversation or training your own
voice. If you want to install Mirli, that's
[the install guide](./INSTALL.md).

The short version is that the most expensive model here lists at about 80 times
the price of the cheapest, and it doesn't sound 80 times better. ElevenLabs is
good. You can hear how much better for yourself below.

## How I tested

I wrote two scripts of about 290 characters, one in English (283) and one in
Spanish (280). They're conversational, with questions, a number and a time in
them: "Wait, you found it? After three whole years? … Meet me at the station at
half past seven, and bring the map."

For preset voices I used each vendor's own stock voice: Rachel for ElevenLabs,
Kore for Google, Wise_Woman for MiniMax and af_heart for Kokoro.

For cloning, every model got the same 7.9-second reference clip, and there's no
real person in it. I made the voice from a one-sentence description with
Qwen3-TTS VoiceDesign (Apache-2.0): "A warm, slightly husky woman in her
forties with a calm, low voice and a hint of amusement, speaking at a relaxed
pace, close to the microphone." MiniMax needed a longer clip, which I'll get to.

To check the words, I transcribed every output with Qwen3-ASR 0.6B and scored
it against the script. That tells you whether the words survived. It doesn't
tell you whether the voice sounds good or sounds like the reference. I didn't
have a speaker-verification model installed, so likeness is judged by ear.

The cloud models ran through fal.ai and are priced at fal's list prices. The
local ones ran on an RTX 5080 through audio.cpp v0.9.5 at q8_0, on the same
weights Mirli downloads, driven by a script and not the app.

The blog embeds video and not audio, so each clip is an MP3 behind one still
frame that shows the model, the attribution and the label.

A note on the count. A speech-to-speech mode and MiniMax's clone-preview step
are counted as part of their models and not as models of their own. Of the 28,
24 have clips here and four I tested but can't play you. I explain why further
down.

I nearly published only the open models, because it isn't clear what the paid
ones' terms allow when you go through a reseller. I decided against it. A price
comparison with the expensive side left out wouldn't tell you much. The paid
clips are here as research, rendered through fal, each one attributed and
labelled.

I also had to redo all the clones. The first run used the default voice that
ships with one of the open models, and nobody could say whose voice that was.
I threw those out and re-rendered every clone from the designed voice, which
meant paying MiniMax's $1.50 clone fee a second time.

The result that matters most is a dull one. Of the 52 playable clips I scored,
50 came back at 2% word error or under, and 44 came back word for word. All of
these models get the words right now. What's left to compare is how they sound
and what they cost.

## Preset voices: one script, five prices

| Model | List price per 1,000 characters | This clip | Arena Elo | Notes |
| --- | --- | --- | --- | --- |
| ElevenLabs Eleven v4 | $0.08 ([fal](https://fal.ai/models/elevenlabs/tts/eleven-v4)) | $0.0226 | 1340 | Joint first on the arena, so it's the one to beat |
| ElevenLabs Eleven v4 Turbo | $0.04 ([fal](https://fal.ai/models/elevenlabs/tts/eleven-v4-turbo)) | $0.0113 | 1340 | The same score as v4 at half the price |
| Google Gemini 3.8 Flash TTS | $0.045 ([fal](https://fal.ai/models/google/gemini-3.8-flash-tts)) | $0.0127 | 1282 | The one that surprised me |
| MiniMax Speech 2.8 HD | $0.10 ([fal](https://fal.ai/models/fal-ai/minimax/speech-2.8-hd)) | $0.0283 | 1173 | Costs more than ElevenLabs, and I still rate it |
| Kokoro 82M | $0.02 ([fal](https://fal.ai/models/fal-ai/kokoro/american-english)); $0.00099 ([DeepInfra](https://deepinfra.com/hexgrad/Kokoro-82M)); $0 on your own GPU | $0.0057 | 1060 | Open weights (Apache-2.0) and small enough to run locally |

Prices are the vendors' public list prices, read on 2026-11-20. ElevenLabs'
own API lists v4 at the same $0.08 and v4 Turbo at $0.04
([elevenlabs.io/pricing/api](https://elevenlabs.io/pricing/api), read
2026-11-20). "This clip" is what the 283-character English clip cost at fal's
list price. Elo is from the
[Artificial Analysis speech arena](https://artificialanalysis.ai/text-to-speech/leaderboard),
read 2026-11-20. It comes from blind pairwise votes and is recomputed several
times a day, so treat it as a snapshot.

The 80× figure is ElevenLabs v4 at $0.08 per 1,000 characters against Kokoro on
DeepInfra at $0.00099.

![ElevenLabs Eleven v4 reading the English script in its stock voice, Rachel](/media/voices/preset_elevenv4_en.mp4 "/media/posters/voices/preset_elevenv4_en.jpg")

*ElevenLabs Eleven v4, via fal.ai. AI-generated speech using a stock voice:
Rachel (ElevenLabs stock).* 18.2 s of audio, 8.0 s round trip, 0% word error.

This is good. ElevenLabs was good before I started, and nothing in this test
changed my mind about that.

![ElevenLabs Eleven v4 Turbo reading the English script in a stock voice](/media/voices/preset_elevenv4turbo_en.mp4 "/media/posters/voices/preset_elevenv4turbo_en.jpg")

*ElevenLabs Eleven v4 Turbo, via fal.ai. AI-generated speech using a stock
voice: preset.* 18.0 s of audio, 4.7 s round trip, 0% word error.

If you already pay ElevenLabs, this is the one to know about. On the arena v4
Turbo ties v4 at 1340, and it lists at half the price. Play the two back to
back and see if you can pick the expensive one.

![Google Gemini 3.8 Flash TTS reading the English script in its stock voice, Kore](/media/voices/preset_gemini38flash_en.mp4 "/media/posters/voices/preset_gemini38flash_en.jpg")

*Google Gemini 3.8 Flash TTS, via fal.ai. AI-generated speech using a stock
voice: Kore (Google stock).* 17.0 s of audio, 7.9 s round trip, 0% word error.

Google surprised me. It sits 58 Elo below ElevenLabs v4, and going by the
arena's own price column, Google's direct API is $16.49 per million characters
against ElevenLabs' $80. That's about a fifth.

![MiniMax Speech 2.8 HD reading the English script in its stock voice, Wise_Woman](/media/voices/preset_minimax28hd_en.mp4 "/media/posters/voices/preset_minimax28hd_en.jpg")

*MiniMax Speech 2.8 HD, via fal.ai. AI-generated speech using a stock voice:
Wise_Woman (MiniMax stock).* 21.2 s of audio, 5.7 s round trip, 0% word error.

MiniMax isn't the cheap option. It's here because I don't think ElevenLabs
outperforms Google, or even MiniMax. That may not show as clearly in these
tests as it does over extended use.

The leaderboards won't settle it either. MiniMax's older 02 HD leads the
released models on the
[Hugging Face TTS Arena V2](https://huggingface.co/spaces/TTS-AGI/TTS-Arena-V2)
(read 2026-11-20) and sits between 43rd and 51st on Artificial Analysis. When
two boards disagree that much about one model, I'd go with your own ears.

![Kokoro 82M reading the English script in its stock voice, af_heart](/media/voices/preset_kokoro_en.mp4 "/media/posters/voices/preset_kokoro_en.jpg")

*Kokoro 82M, via fal.ai (licence: Apache-2.0). AI-generated speech using a
stock voice: af_heart.* 17.0 s of audio, 1.3 s round trip, 1.9% word error
(one word).

Kokoro is the cheapest model here, and it isn't ElevenLabs. It's 280 Elo lower,
and on Artificial Analysis' pronunciation test it passes 55.5% against v4's
91.7%. Most of its failures are exact sequences like codes and numbers, so
spell those out as words before you send them to Kokoro.

## Cloning from one 8-second clip

This is the reference clip every clone below was given. It's the designed
voice, so it doesn't belong to a real person.

![The designed reference voice: a warm, low woman's voice reading one line in English, made from a text description](/media/voices/input_designed-voice-ref_7.9s.mp4 "/media/posters/voices/input_designed-voice-ref_7.9s.jpg")

*Qwen3-TTS 1.7B VoiceDesign via fal.ai (licence: Apache-2.0). AI-generated
speech. The voice was designed from a text prompt; no real person.* 7.9 s.

![MiniMax Speech 2.8 HD cloning the designed voice and reading the English script](/media/voices/clone_minimax28hd_en.mp4 "/media/posters/voices/clone_minimax28hd_en.jpg")

*MiniMax Speech 2.8 HD, via fal.ai. AI-generated speech. The voice is one we
designed from a text prompt; no real person was recorded or cloned.* 20.6 s of
audio, 8.1 s round trip, 0% word error.

MiniMax needs at least 10 seconds of reference, so it got the whole 20.1-second
render that the 7.9-second clip was cut from. It charges $1.50 per clone on
[fal](https://fal.ai/models/fal-ai/minimax/voice-clone) plus $0.10 per 1,000
characters, deletes a cloned voice after 7 days unused, and ranks 29th in
English on the
[Artificial Analysis cloned-voice board](https://artificialanalysis.ai/text-to-speech/leaderboard/controlled-voice)
(read 2026-11-20).

![Qwen3-TTS 1.7B cloning the designed voice and reading the English script](/media/voices/clone_qwen3tts17b_en.mp4 "/media/posters/voices/clone_qwen3tts17b_en.jpg")

*Qwen3-TTS 1.7B, via fal.ai (licence: Apache-2.0). AI-generated speech. The
voice is one we designed from a text prompt; no real person was recorded or
cloned.* 19.3 s of audio, 119 s round trip, 0% word error.

Qwen3-TTS has open weights, and its authors report the best English word error
of any open model on Seed-TTS-eval. That's their own number, not an independent
one. On fal it lists at $0.09 per 1,000 characters, which is more than
ElevenLabs v4 Turbo. fal also scales open-weight models to zero when nobody is
using them, so a first call waits for a cold GPU. Hosted open weights are
only cheap if the host keeps them warm and doesn't mark them up much.

![Fun-CosyVoice3 cloning the designed voice and reading the English script, rendered on a local GPU](/media/voices/clone_selfhost-cosyvoice3_en.mp4 "/media/posters/voices/clone_selfhost-cosyvoice3_en.jpg")

*Fun-CosyVoice3, self-hosted on our GPU (licence: Apache-2.0). AI-generated
speech. The voice is one we designed from a text prompt; no real person was
recorded or cloned.* 24.3 s of audio, rendered in 4.3 s after a 3.6 s load,
1.9% word error (one word), $0.

![VoxCPM2 cloning the designed voice and reading the Spanish script, rendered on a local GPU](/media/voices/clone_selfhost-voxcpm2_es.mp4 "/media/posters/voices/clone_selfhost-voxcpm2_es.jpg")

*VoxCPM2, self-hosted on our GPU (licence: Apache-2.0). AI-generated speech.
The voice is one we designed from a text prompt; no real person was recorded or
cloned.* 17.1 s of audio, rendered in 3.0 s after a 3.2 s load, 0% word error,
$0.

Those two ran on my RTX 5080, which is a fast card. On a CPU the same clip
takes minutes, and an 8 GB NVIDIA GPU is the realistic floor. They're free in
the sense that you only pay for electricity. You still wait.

The cheapest clone on any price list I read is Chatterbox Turbo on
[DeepInfra](https://deepinfra.com/ResembleAI/chatterbox-turbo), at $1.00 per
million characters ($0.001 per 1,000), read 2026-11-20. I wouldn't pick it on
price alone, though. Open Chatterbox is 47th of 52 on the cloned-voice board.

## Where ElevenLabs still wins

It's at the top of the preset arena. v4 and v4 Turbo are joint first on
Artificial Analysis at 1340, and nothing I ran outscores them there.

It's strong at cloning outside English. On the cloned-voice boards ElevenLabs
v4 is first or second in 8 of the 9 non-English languages, and first in
Spanish. It isn't in my cloning run because fal has no ElevenLabs clone
endpoint. In English cloning it's 6th and 7th, behind models from Alibaba,
HeyGen and Speechify.

And it does two-voice dialogue natively. This is Eleven v3's text-to-dialogue
with two of its stock voices, made in one request:

![ElevenLabs Eleven v3 text-to-dialogue: two stock voices, Aria and Roger, trading four lines about a noise behind the shed](/media/voices/dialogue_elevenv3_en.mp4 "/media/posters/voices/dialogue_elevenv3_en.jpg")

*ElevenLabs Eleven v3, via fal.ai. AI-generated speech using a stock voice:
ElevenLabs stock voices Aria and Roger.* 14.5 s of audio, 6.8 s round trip, 0%
word error, $0.0202 at $0.10 per 1,000 characters
([fal](https://fal.ai/models/fal-ai/elevenlabs/text-to-dialogue/eleven-v3)).

There isn't much else for dialogue. Gemini's two-speaker mode answered every
request I sent through fal on 2026-11-20 with a 422, including a two-line
"Hello, how are you today?". VibeVoice 1.5B worked, but it took about two and a
half minutes, and Microsoft intends it for research only. Mirli does dialogue
by reading a script one line per voice ([the studio](./STUDIO.md)). That works
with any model here, but it can't overlap two speakers or time their turns the
way a native dialogue model does.

## Where the open models fall down

![FireRedTTS3 cloning the designed voice and failing to read the Spanish script, rendered on a local GPU](/media/voices/clone_selfhost-fireredtts3_es.mp4 "/media/posters/voices/clone_selfhost-fireredtts3_es.jpg")

*FireRedTTS3 Base, self-hosted on our GPU (licence: Apache-2.0). AI-generated
speech. The voice is one we designed from a text prompt; no real person was
recorded or cloned.* 19.8 s of audio, 98% word error.

That's FireRedTTS3 reading the Spanish script as pseudo-English you can't
understand. It rejected `es`, `spanish` and `Español`, accepted
`language: "Spanish"`, and then ignored it. Word error was 100% on the first
run and 98% on the re-run, from a model whose authors report the best average
on a 24-language benchmark. My guess is that the problem is audio.cpp's port,
which is marked experimental, and not the model, but I haven't proven that.
Either way, don't use it for Spanish today. It took the flag without an error,
so the only way to notice is to listen.

The other gaps are smaller, but they're real:

- Qwen3 VoiceDesign in Spanish came back at 3.9% word error, the one other
  clip above 2%.
- Outside English, open models trail closed ones by roughly 100 to 200 Elo on
  every cloned-voice board.
- Licences vary. The open models played here are all Apache-2.0, but some of
  the best open voice models are non-commercial. Mirli shows each model's
  licence before you download it.
- None of them is verified in the app yet. In Mirli these are catalogue extras
  you switch on from the Models page, and none of the open models played here
  (CosyVoice3, VoxCPM2, Kokoro, Qwen3-TTS, FireRedTTS3) is marked verified end
  to end, even though the clips came from the same runtime and weights.

## The four I can't play you

I ran these too, but their terms don't let me publish the output. I'd rather
name them than leave them out.

- **Inworld TTS-1.5 Max** read both scripts word for word using two preset
  voices, one per language. It lists at $0.01 per 1,000 characters on fal, and
  it's 5th on the Hugging Face TTS Arena V2. Inworld's
  [terms](https://inworld.ai/terms) (§3, read 2026-11-20) license output
  "solely for your internal business purposes", and a public post isn't that.
- **HeyGen Voice and HeyGen Voice Turbo** both cloned the designed voice in
  English and Spanish, and every transcript matched except for one word in one
  Spanish demo line. They're 2nd and 4th on the Artificial Analysis
  cloned-voice board, and Turbo lists at $0.004 per 1,000 characters on fal,
  the cheapest paid clone I ran. If you're picking a cloner, you should know
  they rank that high. HeyGen's
  [Voice Terms](https://www.heygen.com/voice-terms) (§4, read 2026-11-20) say:
  "These Voice Terms do not authorize public listing, resale or unrestricted
  reuse of a custom voice."
- **RVC**, a voice changer, converted the 20.1-second designed render on my GPU
  in 1.5 s, at 1.9% word error. The
  [weights repo](https://huggingface.co/lj1995/VoiceConversionWebUI) says
  research use only, and the target voice is a bundled checkpoint of unknown
  origin.

## What I'd use with my own money

I don't think anything about ElevenLabs makes it worth the money, and certainly
not at 10 or 20 times the price of the others. Here's what I'd use, starting
with what runs locally.

- For preset voices on your own GPU, Kokoro. It's Apache-2.0, it costs you
  electricity, and its weak spot with numbers and codes has a known workaround.
- For cloning on your own GPU, CosyVoice3 or VoxCPM2. Both are Apache-2.0, both
  cloned the voice in seconds on a fast card, and VoxCPM2's Spanish came back
  word for word.
- For a voice of your own without a voice actor, design one and then clone it.
  Describe it once to Qwen3-TTS VoiceDesign, keep the clip, and clone from that
  clip for every line after. That's how the voice in this post was made.
- For paid presets, Gemini 3.8 Flash before ElevenLabs. It's the closest of the
  rest to ElevenLabs on the arena, at about a fifth of the price direct or a
  little over half through fal.
- If you do need ElevenLabs, use v4 Turbo and not v4. It has the same arena
  score at half the price. Spend the money where ElevenLabs leads, which is
  native dialogue and cloning outside English.

If you don't have a GPU, a hosted option for Mirli is coming.

The 80× buys you about 280 arena points and a model that passes 91.7% of a
pronunciation test where the cheap one passes 55.5%. Whether that's worth it
depends on what you hear, so go back up and play the clips.
