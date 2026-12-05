/**
 * A model newer than the runtime: it reports "needs an update" instead of
 * failing inside audio.cpp with "unsupported model family", its download
 * updates a managed runtime on the way, and the runtime status offers the
 * newest release. The binary module is mocked: nothing here touches GitHub.
 */

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as audiocppBinary from "../src/models/audiocppBinary.js";
import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import { AudioCppModel, catalogById } from "../src/models/audiocpp.js";
import { classify } from "../src/failure.js";
import type { RuntimeVersion } from "../src/models/audiocppVersion.js";

vi.mock("../src/models/audiocppBinary.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/models/audiocppBinary.js")>();
  return {
    ...actual,
    findBinary: vi.fn(),
    binaryOverride: vi.fn(),
    install: vi.fn(),
    isManagedPath: vi.fn(),
    runtimeVersion: vi.fn(),
    status: vi.fn(),
    latestReleaseTag: vi.fn(),
  };
});

const m = {
  findBinary: vi.mocked(audiocppBinary.findBinary),
  binaryOverride: vi.mocked(audiocppBinary.binaryOverride),
  install: vi.mocked(audiocppBinary.install),
  isManagedPath: vi.mocked(audiocppBinary.isManagedPath),
  runtimeVersion: vi.mocked(audiocppBinary.runtimeVersion),
  status: vi.mocked(audiocppBinary.status),
  latestReleaseTag: vi.mocked(audiocppBinary.latestReleaseTag),
};

const COSY = "audiocpp-cosyvoice3"; // min 0.7.2
const OLD_BIN = "/data/bin/audiocpp/release-0.6.1/audiocpp_cli";
const NEW_BIN = "/data/bin/audiocpp/v0.9.7/audiocpp_cli";
const CSRF = { "x-soundbox": "1" };

let dir: string;
let app: FastifyInstance | null = null;
let current: { bin: string; version: RuntimeVersion };

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "mirli-outdated-"));
  current = { bin: OLD_BIN, version: { version: "0.6.1", older_than: null } };
  m.findBinary.mockImplementation(async () => current.bin);
  m.binaryOverride.mockReturnValue(null);
  m.isManagedPath.mockReturnValue(true);
  m.runtimeVersion.mockImplementation(async () => current.version);
  m.latestReleaseTag.mockResolvedValue("v0.9.7");
  m.status.mockImplementation(async () => ({
    installed: true,
    version: current.bin === OLD_BIN ? "release-0.6.1" : "v0.9.7",
    path: current.bin,
    backend: "cpu",
    source: "managed",
    runtime_version: current.version.version,
    older_than: null,
    previous_version: null,
  }));
  m.install.mockImplementation(async () => {
    current = { bin: NEW_BIN, version: { version: "0.9.7", older_than: null } };
    return NEW_BIN;
  });
});

afterEach(async () => {
  await app?.close();
  app = null;
  vi.unstubAllEnvs();
  for (const fn of Object.values(m)) fn.mockReset();
  await rm(dir, { recursive: true, force: true });
});

function model(): AudioCppModel {
  return new AudioCppModel(catalogById().get(COSY)!, dir);
}

describe("a model newer than the runtime", () => {
  it("says it needs an update rather than that the runtime is missing", async () => {
    const cosy = model();
    vi.spyOn(cosy, "isDownloaded").mockResolvedValue(true);
    const info = await cosy.status();
    expect(info.status).toBe("needs_runtime");
    expect(info.runtime_outdated).toBe(true);
    expect(info.min_runtime_version).toBe("0.7.2");
    await expect(cosy.requireDeps()).rejects.toThrow(/needs audio\.cpp 0\.7\.2 or newer, and this machine has audio\.cpp 0\.6\.1/);
  });

  it("runs on a runtime that is new enough", async () => {
    current = { bin: NEW_BIN, version: { version: "0.9.7", older_than: null } };
    const cosy = model();
    vi.spyOn(cosy, "isDownloaded").mockResolvedValue(true);
    const info = await cosy.status();
    expect(info.status).toBe("installed");
    expect(info.runtime_outdated).toBeUndefined();
    await expect(cosy.requireDeps()).resolves.toBeUndefined();
  });

  it("gives an unknown version the benefit of the doubt", async () => {
    current = { bin: OLD_BIN, version: { version: null, older_than: null } };
    await expect(model().requireDeps()).resolves.toBeUndefined();
  });

  it("names MIRLI_AUDIOCPP_BIN when that is the old build", async () => {
    m.binaryOverride.mockReturnValue("D:/mine/audiocpp_cli.exe");
    m.isManagedPath.mockReturnValue(false);
    current = { bin: "D:/mine/audiocpp_cli.exe", version: { version: "0.6.1", older_than: null } };
    const cosy = model();
    vi.spyOn(cosy, "isDownloaded").mockResolvedValue(true);
    const info = await cosy.status();
    expect(info.auto_installable).toBe(false);
    expect(info.manual_install_reason).toMatch(/MIRLI_AUDIOCPP_BIN points at audio\.cpp 0\.6\.1/);
  });

  it("classifies both its own message and audio.cpp's as runtime_outdated", () => {
    expect(classify("CosyVoice3 needs audio.cpp 0.7.2 or newer, and this machine has audio.cpp 0.6.1.")).toBe(
      "runtime_outdated",
    );
    expect(classify("audiocpp_cli failed: unsupported model family hint: kokoro_tts")).toBe("runtime_outdated");
  });
});

describe("the service", () => {
  async function open(): Promise<FastifyInstance> {
    app = buildApp(new Config(dir), { serveUi: false });
    await app.ready();
    const res = await app.inject({
      method: "PATCH",
      url: "/api/settings",
      headers: CSRF,
      payload: { enabled_audiocpp_models: [COSY] },
    });
    expect(res.statusCode, res.body).toBe(200);
    return app;
  }

  it("updates a managed runtime before downloading a model that needs it", async () => {
    await open();
    const cosy = app!.soundbox.models.get(COSY);
    const weights = vi.spyOn(cosy, "download").mockResolvedValue();
    const res = await app!.inject({ method: "POST", url: `/api/models/${COSY}/download`, headers: CSRF });
    expect(res.statusCode, res.body).toBe(202);
    const id = res.json().job_id as string;
    await vi.waitFor(() => expect(["done", "error"]).toContain(app!.soundbox.jobs.get(id)?.status));
    expect(app!.soundbox.jobs.get(id)!.status, app!.soundbox.jobs.get(id)!.error ?? "").toBe("done");
    expect(m.install).toHaveBeenCalledTimes(1);
    expect(weights).toHaveBeenCalledTimes(1);
  });

  it("does not update a runtime of the user's own", async () => {
    m.isManagedPath.mockReturnValue(false);
    await open();
    vi.spyOn(app!.soundbox.models.get(COSY), "download").mockResolvedValue();
    const res = await app!.inject({ method: "POST", url: `/api/models/${COSY}/download`, headers: CSRF });
    const id = res.json().job_id as string;
    await vi.waitFor(() => expect(["done", "error"]).toContain(app!.soundbox.jobs.get(id)?.status));
    expect(m.install).not.toHaveBeenCalled();
  });

  it("offers the newest release and lists the models waiting for it", async () => {
    await open();
    vi.spyOn(app!.soundbox.models.get(COSY), "isDownloaded").mockResolvedValue(true);
    const runtime = (await app!.inject({ method: "GET", url: "/api/models/audiocpp/runtime" })).json();
    expect(runtime.latest_version).toBe("v0.9.7");
    expect(runtime.update_available).toBe(true);
    expect(runtime.outdated_models).toEqual([COSY]);
  });

  it("asks GitHub nothing when update checks are off", async () => {
    vi.stubEnv("MIRLI_UPDATE_CHECK", "0");
    await open();
    const runtime = (await app!.inject({ method: "GET", url: "/api/models/audiocpp/runtime" })).json();
    expect(m.latestReleaseTag).not.toHaveBeenCalled();
    expect(runtime.latest_version).toBeNull();
    expect(runtime.update_available).toBe(false);
  });
});
