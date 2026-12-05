/**
 * The request options a cloned voice needs for its reference clip's words.
 *
 * Several audio.cpp cloning families condition on the transcript of the
 * reference clip by default, and fail or go silent without it:
 *
 * - CosyVoice3's default `zero_shot` template feeds the transcript and the
 *   clip's speech tokens to the LM as a prompt. With an empty transcript the
 *   LM can stop at once, and the flow stage then throws "CosyVoice3 flow
 *   requires generated speech tokens" (issue #267). Its `cross_lingual`
 *   template takes no transcript and clones from the speaker embedding and
 *   prompt mel.
 * - Qwen3 TTS Base defaults to ICL prompting, which throws "Qwen3 voice
 *   clone ICL mode requires reference text". `x_vector_only_mode` clones
 *   from the speaker embedding alone.
 *
 * So: when every clip has a transcript, send them, joined in clip order (the
 * same order the clips are joined into the reference file). When any clip
 * lacks one, a partial transcript would misdescribe the audio, so fall back
 * to the family's transcript-free mode. Options the caller set win.
 *
 * Fish Audio is not here: it has no transcript-free mode, so the caller
 * refuses an untranscribed voice instead. Families whose contract declares
 * no `reference_text` (VoxCPM2, for one) get nothing, since audio.cpp
 * validates request options against the contract.
 */
export function cloneTranscriptOptions(
  family: string,
  samples: readonly { reference_text?: string | null }[],
  existing: Readonly<Record<string, string>> = {},
): Record<string, string> {
  const fallback = TRANSCRIPT_FREE_MODE[family];
  if (!fallback) return {};
  const texts = samples.map((s) => s.reference_text?.trim() ?? "");
  const complete = texts.length > 0 && texts.every((t) => t.length > 0);
  const out: Record<string, string> = {};
  if (complete) {
    if (existing.reference_text === undefined) out.reference_text = texts.join(" ");
  } else if (existing.reference_text === undefined) {
    for (const [key, value] of Object.entries(fallback)) {
      if (existing[key] === undefined) out[key] = value;
    }
  }
  return out;
}

/** Per family: the options that let it clone from audio alone. */
const TRANSCRIPT_FREE_MODE: Record<string, Record<string, string>> = {
  cosyvoice3: { template_name: "cross_lingual" },
  qwen3_tts: { x_vector_only_mode: "true" },
};
