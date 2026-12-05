import { describe, expect, it } from "vitest";

import { catalog } from "../src/models/audiocpp.js";
import {
  compareVersions,
  describeVersion,
  meetsMinimum,
  normalizeVersion,
  parseVersion,
  parseVersionOutput,
  predatesVersionFlag,
} from "../src/models/audiocppVersion.js";

describe("audio.cpp version numbers", () => {
  it("reads every tag shape upstream has used", () => {
    expect(normalizeVersion("release-0.6.1")).toBe("0.6.1");
    expect(normalizeVersion("v0.9.7")).toBe("0.9.7");
    expect(normalizeVersion("v0.8.2-audio8-perf-hotfix")).toBe("0.8.2");
    expect(normalizeVersion("release-0.5")).toBe("0.5.0");
    expect(normalizeVersion("dev")).toBeNull();
    expect(parseVersion(null)).toBeNull();
  });

  it("compares numerically, not as text", () => {
    expect(compareVersions("0.10.0", "0.9.7")).toBeGreaterThan(0);
    expect(compareVersions("release-0.6.1", "v0.7.2")).toBeLessThan(0);
    expect(compareVersions("v0.9.7", "0.9.7")).toBe(0);
  });

  it("reads --version output, and recognises a binary too old to have it", () => {
    const out = "audio.cpp 0.9.6\ngit: 04a37f2e 2026-11-21\nbuild: Release, msvc\nbackends: cpu,cuda\n";
    expect(parseVersionOutput(out)).toBe("0.9.6");
    expect(parseVersionOutput("audio.cpp dev\n")).toBeNull();
    // What release-0.6.1 prints for --version (measured on Windows).
    expect(predatesVersionFlag("audiocpp_cli failed: missing required --model argument")).toBe(true);
    expect(predatesVersionFlag(out)).toBe(false);
  });

  it("decides whether a runtime meets a minimum", () => {
    expect(meetsMinimum({ version: "0.9.7", older_than: null }, "0.7.2")).toBe(true);
    expect(meetsMinimum({ version: "0.6.1", older_than: null }, "0.7.2")).toBe(false);
    // Older than 0.7.3 is certainly too old for 0.7.4, and might be fine for 0.7.2.
    expect(meetsMinimum({ version: null, older_than: "0.7.3" }, "0.7.4")).toBe(false);
    expect(meetsMinimum({ version: null, older_than: "0.7.3" }, "0.7.3")).toBe(false);
    expect(meetsMinimum({ version: null, older_than: "0.7.3" }, "0.7.2")).toBeNull();
    expect(meetsMinimum({ version: null, older_than: null }, "0.9.0")).toBeNull();
    expect(meetsMinimum({ version: "0.6.1", older_than: null }, null)).toBe(true);
    expect(describeVersion({ version: null, older_than: "0.7.3" })).toBe("older than 0.7.3");
  });
});

describe("catalog minimum versions", () => {
  const byId = new Map(catalog().map((s) => [s.id, s]));

  it("parses every entry's min_audiocpp_version", () => {
    for (const spec of catalog()) {
      if (spec.min_audiocpp_version === null) continue;
      expect(parseVersion(spec.min_audiocpp_version), spec.id).not.toBeNull();
    }
  });

  // Each is the first upstream tag whose model_specs/<family>.json lists the
  // entry's package id (checked against the audio.cpp tags, 2026-12-03).
  it.each([
    ["audiocpp-cosyvoice3", "0.7.2"],
    ["audiocpp-chatterbox-turbo", "0.7.2"],
    ["audiocpp-kokoro", "0.7.4"],
    ["audiocpp-ace-step-xl-turbo", "0.7.3"],
    ["audiocpp-kugelaudio", "0.9.1"],
  ])("%s needs %s", (id, min) => {
    expect(byId.get(id)?.min_audiocpp_version).toBe(min);
  });

  it("leaves entries every installed runtime can run without one", () => {
    expect(byId.get("audiocpp-stable-audio-3-sfx")?.min_audiocpp_version).toBeNull();
  });
});
