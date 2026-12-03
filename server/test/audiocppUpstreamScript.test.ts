/**
 * The checks in scripts/audiocpp-upstream.mjs, the script the scheduled
 * upstream watch runs, on hand-made specs: no audio.cpp checkout needed.
 */

import { describe, expect, it } from "vitest";

// @ts-expect-error -- a plain .mjs script with no type declarations
import { check, releaseTags } from "../../scripts/audiocpp-upstream.mjs";

const spec = (packages: object[], request: string[] = []) => ({
  family: "cosyvoice3",
  status: "supported",
  options: { request: request.map((name) => ({ name })) },
  packages,
});

const entry = {
  id: "audiocpp-cosyvoice3",
  family: "cosyvoice3",
  audiocpp_package_id: "cosyvoice3_q8_0",
  audiocpp_target_dir: "CosyVoice3-GGUF",
  weights_glob: "CosyVoice3-GGUF/*.gguf",
  min_audiocpp_version: "0.7.2",
  request_options: { template_name: "zero_shot" },
};

const pkg = { id: "cosyvoice3_q8_0", target_directory: "CosyVoice3-GGUF", files: ["CosyVoice3-GGUF/cosyvoice3-q8_0.gguf"] };

function run(overrides: { entry?: object; specs?: Record<string, unknown>; first?: string } = {}) {
  return check({
    catalog: { models: [{ ...entry, ...overrides.entry }] },
    params: {},
    specsAtRef: overrides.specs ?? { cosyvoice3: spec([pkg], ["template_name"]) },
    firstTagWithPackage: { "audiocpp-cosyvoice3": overrides.first ?? "v0.7.2" },
    refTag: "v0.9.7",
  });
}

describe("audiocpp-upstream check", () => {
  it("passes an entry that matches its spec", () => {
    const r = run();
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
  });

  it("errors when the package or family is gone", () => {
    expect(run({ specs: { cosyvoice3: spec([]) } }).errors[0].kind).toBe("package_missing");
    expect(run({ specs: {} }).errors[0].kind).toBe("family_missing");
  });

  it("errors on a moved install folder", () => {
    const moved = { ...pkg, target_directory: "CosyVoice3-v2-GGUF" };
    expect(run({ specs: { cosyvoice3: spec([moved], ["template_name"]) } }).errors[0].kind).toBe("target_dir");
  });

  it("works out the minimum version, and leaves it unset for 0.6.1 and older", () => {
    const wrong = run({ first: "v0.7.4" });
    expect(wrong.errors[0].kind).toBe("min_version");
    expect(wrong.minFixes).toEqual({ "audiocpp-cosyvoice3": "0.7.4" });
    expect(run({ entry: { min_audiocpp_version: undefined }, first: "release-0.6.1" }).errors).toEqual([]);
  });

  it("warns, not errors, on an option the spec doesn't advertise", () => {
    const r = run({ entry: { request_options: { instruction: "x" } } });
    expect(r.errors).toEqual([]);
    expect(r.warnings[0]).toMatchObject({ kind: "option" });
  });

  it("orders release tags by version and skips hotfix and test tags", () => {
    expect(
      releaseTags(["v0.10.0", "v0.9.7", "release-0.6.1", "v0.8.2-audio8-perf-hotfix", "v0.6.2-release-test", "last-docker-build"]),
    ).toEqual(["release-0.6.1", "v0.9.7", "v0.10.0"]);
  });
});
