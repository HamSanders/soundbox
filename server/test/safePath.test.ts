/**
 * Path injection: ids and file names from a request must not reach outside
 * the folder they are meant for (CodeQL js/path-injection in service.ts).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import { ModelError } from "../src/errors.js";
import { checkLocalPath, importSourceFile, isSafeSegment, resolveInside } from "../src/safePath.js";
import type { ImportKind } from "../src/safePath.js";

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
