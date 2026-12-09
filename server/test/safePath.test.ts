/**
 * Path injection: ids, file names and paths from a request must not reach
 * outside the folder they are meant for, and a path the user picks on their
 * own machine must be the kind of thing its slot takes (CodeQL
 * js/path-injection in service.ts, routes/training.ts, skills.ts, config.ts).
 *
 * Traversal arrives as `../`, `..\`, an absolute path, a percent-encoded
 * `..`, or a NUL byte; each is refused before it reaches the filesystem. The
 * ordinary full paths these features exist for still work.
 */

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config, checkSoundsDir } from "../src/config.js";
import { ModelError } from "../src/errors.js";
import {
  checkLocalDir,
  checkLocalPath,
  importSourceFile,
  isPlainName,
  isSafeSegment,
  resolveEntry,
  resolveInside,
} from "../src/safePath.js";
import type { ImportKind } from "../src/safePath.js";
import * as skills from "../src/skills.js";

const PTH: ImportKind = { what: "model", exts: [".pth"], maxBytes: 1024 };

const TRAVERSALS = [
  "..",
  ".",
  "",
  "../x",
  "../../etc/passwd",
  "..\\..\\windows\\win.ini",
  "a/../../b",
  "a\\..\\..\\b",
  "/etc/passwd",
  "C:\\Windows",
  "C:",
  "\\\\host\\share",
  "//host/share",
  "%2e%2e%2f",
  "..%2f..%2f",
  "%2e%2e%5c",
  "..%c0%af",
  "a\0b",
  "sub/dir",
  ".hidden",
  "x..",
];

describe("resolveInside", () => {
  const root = resolve(tmpdir(), "mirli-safe-root");

  it("joins a plain name under the root", () => {
    expect(resolveInside(root, "0b9c3e8a-1234-4abc-8def-0123456789ab")).toBe(join(root, "0b9c3e8a-1234-4abc-8def-0123456789ab"));
    expect(resolveInside(root, "portrait.png")).toBe(join(root, "portrait.png"));
    expect(resolveInside(root, "my-profile-2")).toBe(join(root, "my-profile-2"));
  });

  it.each(TRAVERSALS)("refuses %j", (name) => {
    expect(isSafeSegment(name)).toBe(false);
    expect(() => resolveInside(root, name, "voice id")).toThrow(ModelError);
  });
});

describe("importSourceFile", () => {
  let dir: string;
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), "mirli-safe-import-"));
    writeFileSync(join(dir, "voice.pth"), "x");
    writeFileSync(join(dir, "notes.txt"), "x");
    mkdirSync(join(dir, "folder.pth"));
  });
  afterAll(() => rm(dir, { recursive: true, force: true }));

  it("accepts a local file with an allowed extension", () => {
    expect(importSourceFile(join(dir, "voice.pth"), PTH)).toBe(join(dir, "voice.pth"));
  });

  it("refuses the wrong kind of file, folders, missing files and NUL", () => {
    expect(() => importSourceFile(join(dir, "notes.txt"), PTH)).toThrow(/has to be .pth/);
    expect(() => importSourceFile(join(dir, "folder.pth"), PTH)).toThrow(/not a file/);
    expect(() => importSourceFile(join(dir, "missing.pth"), PTH)).toThrow(/not a file/);
    expect(() => importSourceFile(`${join(dir, "voice.pth")}\0.pth`, PTH)).toThrow(ModelError);
    expect(() => importSourceFile("", PTH)).toThrow(ModelError);
  });

  it("refuses a file over the size cap", () => {
    writeFileSync(join(dir, "big.pth"), Buffer.alloc(2048));
    expect(() => importSourceFile(join(dir, "big.pth"), PTH)).toThrow(/larger than/);
  });

  it("refuses relative paths and '..' segments, plain or encoded, before touching the disk", () => {
    expect(() => importSourceFile("voice.pth", PTH)).toThrow(/not a full path/);
    expect(() => importSourceFile(`${dir}/../x/voice.pth`, PTH)).toThrow(/contains '..'/);
    expect(() => importSourceFile(`${dir}/%2e%2e/voice.pth`, PTH)).toThrow(/contains '..'/);
    expect(() => importSourceFile(`${dir}\\..\\voice.pth`, PTH)).toThrow(/contains '\.\.'/);
  });

  it("checkLocalPath refuses UNC paths on Windows and relative or traversing paths anywhere", () => {
    expect(() => checkLocalPath("\\\\host\\share\\v.pth", "win32")).toThrow(/Network paths/);
    expect(() => checkLocalPath("//host/share/v.pth", "win32")).toThrow(/Network paths/);
    expect(() => checkLocalPath("C:\\models\\..\\..\\x.pth", "win32")).toThrow(/contains/);
    expect(() => checkLocalPath("models/v.pth", "linux")).toThrow(/not a full path/);
    expect(() => checkLocalPath("/home/u/%2E%2E/v.pth", "linux")).toThrow(/contains/);
    expect(checkLocalPath(resolve(dir, "voice.pth"))).toBe(resolve(dir, "voice.pth"));
  });

  it.runIf(process.platform === "win32")("refuses network shares on Windows", () => {
    expect(() => importSourceFile("\\\\host\\share\\voice.pth", PTH)).toThrow(/Network paths/);
  });
});

describe("routes refuse traversal in ids", () => {
  let app: FastifyInstance;
  let dataDir: string;

  beforeAll(async () => {
    dataDir = await mkdtemp(join(tmpdir(), "mirli-safe-routes-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
  });
  afterAll(async () => {
    await app.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  it.each(["..%2F..%2Fsecret", "..%5C..%5Csecret", "%2e%2e", "..", "C%3A%5CWindows"])(
    "has no trained-voice asset for %s",
    async (id) => {
      const resp = await app.inject({ url: `/api/voices/${id}/portrait` });
      expect(resp.statusCode).toBe(404);
    },
  );

  it("refuses a voice id that is not a voice id in the service", () => {
    expect(app.soundbox.trainedVoiceAsset("../../etc", "portrait")).toBeNull();
    expect(app.soundbox.singVoice("../../etc")).toBeNull();
  });

  it("keeps a profile made from a hostile name inside the profiles folder", async () => {
    for (const name of ["../../escape", "..\\..\\escape", "/etc/passwd", "%2e%2e%2f"]) {
      const resp = await app.inject({ method: "POST", url: "/api/profiles", payload: { name } });
      expect(resp.statusCode).toBe(201);
      const info = resp.json() as { id: string; data_dir: string };
      expect(isSafeSegment(info.id)).toBe(true);
      expect(resolve(info.data_dir).startsWith(resolve(dataDir) + (process.platform === "win32" ? "\\" : "/"))).toBe(true);
    }
  });
});

const PATH_TRAVERSALS = [
  "../etc/passwd",
  "..\\windows\\win.ini",
  "foo/../../bar",
  "foo\\..\\..\\bar",
  "%2e%2e/secret",
  "%2E%2E%2Fsecret",
  "..%2fsecret",
  "..%5csecret",
];

/** A mono 16-bit sine WAV, small. */
function sineWav(seconds = 2, rate = 4_000): Buffer {
  const n = Math.round(seconds * rate);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 220 * i) / rate) * 8000), 44 + i * 2);
  return buf;
}

describe("isPlainName and resolveEntry", () => {
  const root = resolve(tmpdir(), "mirli-listing");

  it("take real file names, spaces and all", () => {
    expect(isPlainName("Take 1 (final).wav")).toBe(true);
    expect(isPlainName("añadido.index")).toBe(true);
    expect(resolveEntry(root, "Take 1.wav")).toBe(join(root, "Take 1.wav"));
  });

  it("refuse separators, NUL, . and ..", () => {
    for (const bad of ["", ".", "..", "a/b", "a\\b", "../x", "..\\x", "a\0b"]) {
      expect(isPlainName(bad)).toBe(false);
      expect(() => resolveEntry(root, bad)).toThrow(ModelError);
    }
  });
});

describe("checkLocalDir", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "mirli-localdir-"));
    writeFileSync(join(dir, "file.txt"), "x");
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it("takes an existing folder, normalised", () => {
    expect(checkLocalDir(`  ${join(dir, ".")}  `)).toBe(dir);
  });

  it("refuses a file, and a missing folder unless it may not exist yet", () => {
    expect(() => checkLocalDir(join(dir, "file.txt"))).toThrow(/not a folder/);
    expect(() => checkLocalDir(join(dir, "file.txt"), { mayNotExist: true })).toThrow(/not a folder/);
    expect(() => checkLocalDir(join(dir, "new"))).toThrow(/not a folder/);
    expect(checkLocalDir(join(dir, "new"), { mayNotExist: true })).toBe(join(dir, "new"));
  });

  it("refuses traversal, relative and encoded paths, even inside a full path", () => {
    for (const bad of [...PATH_TRAVERSALS, "relative"]) {
      expect(() => checkLocalDir(bad, { mayNotExist: true })).toThrow(ModelError);
      if (bad !== "relative") expect(() => checkLocalDir(`${dir}/${bad}`, { mayNotExist: true })).toThrow(ModelError);
    }
  });
});

describe("checkSoundsDir", () => {
  it("refuses traversal and files, as a ModelError (a 400 at the API)", () => {
    expect(() => checkSoundsDir("../elsewhere")).toThrow(ModelError);
    expect(checkSoundsDir(resolve(tmpdir(), "mirli-s-new"))).toBe(resolve(tmpdir(), "mirli-s-new"));
  });
});

describe("skills install target", () => {
  let home: string;

  beforeEach(async () => {
    home = await mkdtemp(join(tmpdir(), "mirli-skills-home-"));
  });

  afterEach(() => rm(home, { recursive: true, force: true }));

  it("takes a full path or one under ~", () => {
    expect(skills.resolveTarget("dir", join(home, "s"), home)).toBe(join(home, "s"));
    expect(skills.resolveTarget("dir", "~/agent-skills", home)).toBe(join(home, "agent-skills"));
  });

  it("refuses traversal, relative and encoded paths, and a file", () => {
    writeFileSync(join(home, "a-file"), "x");
    for (const bad of [...PATH_TRAVERSALS, "~/../outside", "relative/dir", `${home}/../x`, join(home, "a-file")]) {
      expect(() => skills.resolveTarget("dir", bad, home), bad).toThrow(ModelError);
    }
  });

  it("installs into a checked folder", () => {
    const dest = join(home, "skills-out");
    const result = skills.install("dir", dest, null, home);
    expect(result.dest).toBe(dest);
    for (const name of result.installed) expect(existsSync(join(dest, name, "SKILL.md"))).toBe(true);
  });
});

describe("user-picked paths in routes", () => {
  let app: FastifyInstance;
  let dataDir: string;
  let savedSing: string | undefined;

  beforeEach(async () => {
    // The trainer routes are only registered while singing is switched on.
    savedSing = process.env.MIRLI_SING;
    process.env.MIRLI_SING = "1";
    dataDir = await mkdtemp(join(tmpdir(), "mirli-safepath-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
  });

  afterEach(async () => {
    if (savedSing === undefined) delete process.env.MIRLI_SING;
    else process.env.MIRLI_SING = savedSing;
    await app.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  async function trainedVoice(): Promise<string> {
    const res = await app.inject({
      method: "POST",
      url: "/api/voices/trained",
      payload: { name: "Mine", consent: true },
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  it("refuses a sounds folder with .. , a relative path or a file, and keeps the old one", async () => {
    const before = app.soundbox.config.paths.sounds;
    writeFileSync(join(dataDir, "a-file"), "x");
    for (const bad of ["../outside", `${dataDir}/../outside`, `${dataDir}\\..\\outside`, "%2e%2e/x", "relative", join(dataDir, "a-file")]) {
      const res = await app.inject({ method: "PATCH", url: "/api/settings", payload: { sounds_dir: bad } });
      expect(res.statusCode, bad).toBe(400);
    }
    expect(app.soundbox.config.paths.sounds).toBe(before);
    expect(existsSync(resolve(dataDir, "..", "outside"))).toBe(false);
  });

  it("stores a good sounds folder normalised", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/api/settings",
      payload: { sounds_dir: `  ${join(dataDir, ".", "elsewhere")}  ` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().sounds_dir).toBe(join(dataDir, "elsewhere"));
  });

  it("serves a trained voice's own portrait, and nothing of the wrong type", async () => {
    const id = await trainedVoice();
    const dir = join(app.soundbox.config.paths.voiceModels, id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "portrait.png"), "png-bytes");
    const ok = await app.inject({ method: "GET", url: `/api/voices/${id}/portrait` });
    expect(ok.statusCode).toBe(200);
    expect(ok.body).toBe("png-bytes");
    writeFileSync(join(dir, "demo.txt"), "not audio");
    expect((await app.inject({ method: "GET", url: `/api/voices/${id}/demo` })).statusCode).toBe(404);
  });

  it("refuses traversal, wrong types and folders in import-model", async () => {
    const id = await trainedVoice();
    writeFileSync(join(dataDir, "model.pth"), "pth");
    writeFileSync(join(dataDir, "notes.txt"), "txt");
    mkdirSync(join(dataDir, "dir.pth"));
    const bodies = [
      { model_path: "../model.pth" },
      { model_path: `${dataDir}/../model.pth` },
      { model_path: `${dataDir}\\..\\model.pth` },
      { model_path: "%2e%2e/model.pth" },
      { model_path: "model.pth" },
      { model_path: join(dataDir, "notes.txt") },
      { model_path: join(dataDir, "dir.pth") },
      { model_path: join(dataDir, "missing.pth") },
      { model_path: join(dataDir, "model.pth"), portrait_path: "../p.png" },
      { model_path: join(dataDir, "model.pth"), portrait_path: join(dataDir, "notes.txt") },
      { model_path: join(dataDir, "model.pth"), index_path: join(dataDir, "model.pth") },
      { folder_path: "../models" },
      { folder_path: `${dataDir}/%2e%2e` },
      { folder_path: join(dataDir, "model.pth") },
    ];
    for (const payload of bodies) {
      const res = await app.inject({ method: "POST", url: `/api/voices/${id}/import-model`, payload });
      expect(res.statusCode, JSON.stringify(payload)).toBe(422);
    }
  });

  it("picks a regular .pth file out of a model folder, not a folder named like one", async () => {
    const id = await trainedVoice();
    const folder = join(dataDir, "applio out");
    mkdirSync(join(folder, "huge.pth"), { recursive: true });
    const res = await app.inject({ method: "POST", url: `/api/voices/${id}/import-model`, payload: { folder_path: folder } });
    expect(res.statusCode).toBe(422);
    expect(res.json().detail ?? res.body).toMatch(/no voice model/i);
  });

  it("refuses traversal, relative paths and files as the folder of takes", async () => {
    const id = await trainedVoice();
    writeFileSync(join(dataDir, "take.wav"), sineWav());
    for (const path of ["../takes", `${dataDir}/../takes`, `${dataDir}\\..\\takes`, "%2e%2e%2ftakes", "takes", join(dataDir, "take.wav")]) {
      const res = await app.inject({
        method: "POST",
        url: `/api/voices/${id}/training-clips/folder`,
        payload: { path },
      });
      expect(res.statusCode, path).toBe(422);
    }
  });

  it("adds the regular .wav takes in a folder and skips a folder named like one", async () => {
    const id = await trainedVoice();
    const takes = join(dataDir, "my takes");
    mkdirSync(join(takes, "sub.wav"), { recursive: true });
    writeFileSync(join(takes, "Take 1.wav"), sineWav());
    const res = await app.inject({
      method: "POST",
      url: `/api/voices/${id}/training-clips/folder`,
      payload: { path: takes },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { added: string[]; skipped: { file: string }[] };
    expect(body.added).toEqual(["Take 1.wav"]);
    expect(body.skipped.map((s) => s.file)).toEqual(["sub.wav"]);
  });

  it("refuses a relative, traversing or file skills install path", async () => {
    writeFileSync(join(dataDir, "a-file"), "x");
    for (const path of ["../skills", "relative", "%2e%2e/skills", join(dataDir, "a-file")]) {
      const res = await app.inject({
        method: "POST",
        url: "/api/mcp/skills/install",
        payload: { target: "dir", path },
      });
      expect(res.statusCode, path).toBe(400);
    }
  });
});
