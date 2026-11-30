# Templates and responses

A [custom endpoint](./ENDPOINTS.md)'s body template says what Mirli sends,
and its response settings say where the audio is in what comes back. This
page covers both.

## Templates

The template is JSON with placeholders. Where a placeholder sits decides what
it becomes:

```json
{
  "model": "ace-step-turbo",
  "bpm": {{bpm}},
  "keyscale": "{{key}}",
  "caption": "lofi, {{prompt}}",
  "duration_seconds": {{duration}}
}
```

| Placement | Example | Becomes |
|---|---|---|
| Bare | `{{bpm}}` | The JSON value: a number, `true` or `false`, or `null`. |
| The whole string | `"{{key}}"` | Also the value, so a template can stay valid JSON in an editor. |
| Inside a longer string | `"lofi, {{prompt}}"` | Inserted as text. |

A field whose value comes out `null` is left out of the request. When a
prompt names no key, `keyscale` is not sent, rather than sent as `null`.

Values are JSON-encoded when they are inserted, so a quote or brace in a
prompt cannot break the request.

### Variables

| Variable | Value |
|---|---|
| `prompt` | The description from the composer. |
| `negative_prompt` | What to avoid, if the composer has one. |
| `lyrics` | Lyrics for a vocal track, or null. |
| `instrumental` | `true` when there are no lyrics. |
| `duration`, `duration_ms` | The requested length in seconds or milliseconds. |
| `bpm` | A tempo written in the prompt ("90 BPM"), or null. |
| `key` | A key written in the prompt ("A minor", "Ebm", "F# maj"), normalised to "Eb minor" form, or null. The note letter must be upper case. |
| `seed`, `steps`, `cfg` | Sampler settings, when set. |
| `text` | The line to speak (speech). |
| `voice` | The chosen voice, or the first in the endpoint's list (speech). |
| `voice_ref_b64` | A cloned voice's reference clip as base64 WAV (speech), or null. |
| `language` | A language code, if one was chosen (speech). |

An unknown variable is rejected when you save, with the list of valid names.

Only `{{voice}}` and `{{language}}` may go in the URL. A prompt or a voice
clip in a URL would end up in every proxy's access log, so those stay in the
body.

The composer shows only the controls the template uses. If the template has
no `{{seed}}`, there is no seed control for that endpoint. If it uses
`{{lyrics}}`, the lyrics box appears.

## What comes back

Mirli expects the response body to be the audio:

| Format | How it is read |
|---|---|
| WAV | Decoded directly, detected by its header, whatever the `Content-Type` says. |
| `audio/pcm` or `audio/L16` | 16-bit mono at the endpoint's `pcm_sample_rate`, since raw PCM has no header. 24 kHz by default; set it through the API, as the form has no field for it. |
| Anything else (MP3, FLAC, Opus, AAC) | Decoded with ffmpeg, if it is on your `PATH`. If it isn't, the error says so: install ffmpeg, or ask for WAV in the template if the server offers it. |

### Audio wrapped in JSON

If a server wraps the audio in JSON, set **Response path** to where it is,
such as `data.0.b64_json` or `audio`. What is there can be:

- **base64 audio.** A `data:audio/...;base64,` prefix is stripped.
- **A link to the audio file**, as fal and Replicate answer. Mirli downloads
  it and decodes it as above. The download carries no key, because the link
  is usually on a CDN rather than the host the key is for.
- **An object with a `url`**, such as fal's answer, read as a link:

```json
{
  "url": "https://…/audio.wav",
  "content_type": "audio/wav"
}
```

### Timeouts

Requests time out after 10 minutes. A long music render on a busy GPU can
take several minutes, and an early timeout would throw away a track the
server already made. Cancelling the job aborts the request.
