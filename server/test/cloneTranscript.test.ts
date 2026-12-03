import { describe, expect, it } from "vitest";

import { cloneTranscriptOptions } from "../src/models/cloneTranscript.js";

describe("cloneTranscriptOptions", () => {
  it("sends the joined transcripts when every clip has one", () => {
    const samples = [{ reference_text: " Hello there. " }, { reference_text: "General Kenobi." }];
    expect(cloneTranscriptOptions("cosyvoice3", samples)).toEqual({
      reference_text: "Hello there. General Kenobi.",
    });
    expect(cloneTranscriptOptions("qwen3_tts", samples)).toEqual({
      reference_text: "Hello there. General Kenobi.",
    });
  });

  // Issue #267: CosyVoice3's default zero_shot template with an empty
  // transcript made audio.cpp throw "flow requires generated speech tokens".
  it("switches CosyVoice3 to cross_lingual when a clip has no transcript", () => {
    expect(cloneTranscriptOptions("cosyvoice3", [{ reference_text: null }])).toEqual({
      template_name: "cross_lingual",
    });
    expect(cloneTranscriptOptions("cosyvoice3", [])).toEqual({ template_name: "cross_lingual" });
  });

  it("never sends a partial transcript", () => {
    const samples = [{ reference_text: "Only the first." }, { reference_text: "  " }];
    expect(cloneTranscriptOptions("cosyvoice3", samples)).toEqual({ template_name: "cross_lingual" });
  });

  it("switches Qwen3 TTS to speaker-embedding cloning without a transcript", () => {
    expect(cloneTranscriptOptions("qwen3_tts", [{}])).toEqual({ x_vector_only_mode: "true" });
  });

  it("leaves options the caller set alone", () => {
    expect(cloneTranscriptOptions("cosyvoice3", [{}], { template_name: "instruct" })).toEqual({});
    expect(cloneTranscriptOptions("qwen3_tts", [{}], { reference_text: "typed by hand" })).toEqual({});
    expect(
      cloneTranscriptOptions("qwen3_tts", [{ reference_text: "x" }], { reference_text: "y" }),
    ).toEqual({});
  });

  it("sends nothing to families whose contract has no reference_text", () => {
    expect(cloneTranscriptOptions("voxcpm2", [{ reference_text: "Hi." }])).toEqual({});
    expect(cloneTranscriptOptions("confucius4_tts", [{}])).toEqual({});
  });
});
