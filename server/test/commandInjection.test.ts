/**
 * Command-line injection: what a request carries (lyrics, a track name, a
 * seed, a release tag from GitHub) reaches the binaries the server starts
 * only as single literal arguments, never through a shell, and never as the
 * program itself.
 *
 * The "binary" is this Node executable printing its own argv, so nothing
 * downloads and no GPU is needed.
 */

import { chmod, copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkArgs, checkExecutable } from "../src/childProcess.js";
import { Config, setConfig } from "../src/config.js";
import { ModelError } from "../src/errors.js";
import { programArgs, runChild } from "../src/models/audiocpp.js";
import {
  BINARY_NAME,
  InstallError,
  _resetVersionCaches,
  install,
  runCapture,
  versionDir,
} from "../src/models/audiocppBinary.js";
import { run } from "../src/sing.js";

/** Shell metacharacters for POSIX shells and cmd.exe alike. */
const HOSTILE = [
  "; rm -rf /",
  "& calc",
  "&& calc.exe",
  "| whoami",
  "`whoami`",
  "$(id)",
  "${HOME}",
  "%PATH%",
  "^& calc",
  '" & echo pwned & "',
  "'; touch /tmp/pwned; '",
  "line one\nline two",
  "> out.txt",
  "--model=../../etc/passwd",
];

/** Node, told to print the arguments after the script as one JSON line. */
const ECHO_ARGV = ["-e", "process.stdout.write(JSON.stringify(process.argv.slice(1)) + '\\n')"];

function lastJsonLine(out: string): unknown {
  const line = out.trim().split(/\r?\n/).filter((l) => l.startsWith("[")).pop();
  return JSON.parse(line ?? "null");
}

describe("checkExecutable", () => {
  it("refuses a Windows batch script, which only runs through cmd.exe", () => {
    for (const file of ["C:\\tools\\audiocpp.cmd", "run.BAT", "x.Cmd"]) {
      expect(() => checkExecutable(file, "win32")).toThrow(/batch script/);
    }
  });

  it("accepts an .exe on Windows and any name elsewhere", () => {
    expect(checkExecutable("C:\\tools\\audiocpp_cli.exe", "win32")).toBe("C:\\tools\\audiocpp_cli.exe");
    expect(checkExecutable("/opt/run.cmd", "linux")).toBe("/opt/run.cmd");
  });

  it("refuses an empty program or one with a NUL byte", () => {
    expect(() => checkExecutable("")).toThrow();
    expect(() => checkExecutable("  ")).toThrow();
    expect(() => checkExecutable("audiocpp_cli\0; calc")).toThrow(/NUL/);
  });
});

describe("checkArgs", () => {
  it("passes hostile text through unchanged", () => {
    expect(checkArgs(HOSTILE)).toEqual(HOSTILE);
  });

  it("refuses a NUL byte or a non-string", () => {
    expect(() => checkArgs(["ok", "cut\0short"])).toThrow(/NUL/);
    expect(() => checkArgs(["ok", 3 as unknown as string])).toThrow(/not a string/);
  });
});

describe("audio.cpp runChild", () => {
  it("hands every hostile value to the binary as one literal argument", async () => {
    const tail = await runChild(process.execPath, [...ECHO_ARGV, ...HOSTILE], undefined, 30);
    // The newline in one value splits it across output lines, so compare the
    // JSON line, which escapes it.
    expect(lastJsonLine(tail)).toEqual(HOSTILE);
  });

  it("refuses a batch-script program instead of running it through a shell", async () => {
    if (process.platform !== "win32") return;
    await expect(runChild("C:\\Windows\\Temp\\audiocpp.cmd", ["--version"], undefined, 5)).rejects.toBeInstanceOf(
      ModelError,
    );
  });

  it("refuses an argument with a NUL byte", async () => {
    await expect(runChild(process.execPath, ["-e", "0", "a\0b"], undefined, 5)).rejects.toThrow(/NUL/);
  });
});

describe("programArgs", () => {
  it("drops the binary from a built command line", () => {
    expect(programArgs("/bin/cli", ["/bin/cli", "--lyrics", "$(id)"])).toEqual(["--lyrics", "$(id)"]);
  });

  it("refuses a command line whose program is not the resolved binary", () => {
    expect(() => programArgs("/bin/cli", ["; rm -rf /", "--lyrics", "x"])).toThrow(ModelError);
    expect(() => programArgs("/bin/cli", [])).toThrow(ModelError);
  });
});

describe("sing run", () => {
  it("hands lyrics-derived text to the binary as literal arguments", async () => {
    const { code, out } = await run(process.execPath, [...ECHO_ARGV, ...HOSTILE], 30);
    expect(code).toBe(0);
    expect(lastJsonLine(out)).toEqual(HOSTILE);
  });

  it("refuses a batch-script program", async () => {
    if (process.platform !== "win32") return;
    await expect(run("C:\\Windows\\Temp\\sing.bat", [])).rejects.toBeInstanceOf(ModelError);
  });
});

describe("managed audio.cpp install paths", () => {
  let data: string;
  let root: string;

  beforeEach(async () => {
    data = await mkdtemp(join(tmpdir(), "mirli-cmdinj-"));
    root = join(data, "bin", "audiocpp");
    vi.stubEnv("MIRLI_DATA_DIR", data);
    setConfig(new Config(data));
    _resetVersionCaches();
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    await rm(data, { recursive: true, force: true });
  });

  it("keeps a version directory a plain name inside the install root", () => {
    expect(versionDir("v0.9.7")).toBe(join(root, "v0.9.7"));
    for (const bad of ["../evil", "..", ".", "a/b", "a\\b", "v1;calc", "v1 & calc", "$(id)", "`id`", ""]) {
      expect(() => versionDir(bad), bad).toThrow(InstallError);
    }
  });

  it("refuses a release whose tag from GitHub is not a plain name", async () => {
    for (const tag of ["v1;calc", "../../x", "v1 && rm -rf ~", "$(id)"]) {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response(JSON.stringify({ tag_name: tag, assets: [] }), { status: 200 })),
      );
      await expect(install("latest")).rejects.toBeInstanceOf(InstallError);
    }
  });

  it("runs only the named binary in its own directory, with literal arguments", async () => {
    const dir = join(root, "v0.9.7");
    await mkdir(dir, { recursive: true });
    await copyFile(process.execPath, join(dir, BINARY_NAME));
    await chmod(join(dir, BINARY_NAME), 0o755);
    const res = await runCapture(dir, BINARY_NAME, [...ECHO_ARGV, ...HOSTILE], 30_000);
    expect(res.code).toBe(0);
    expect(lastJsonLine(res.output)).toEqual(HOSTILE);
  });

  it("refuses a program name that is a path", async () => {
    for (const name of ["../node", "sub/cli", "..", "."]) {
      const res = await runCapture(root, name, ["--version"], 5_000);
      expect(res.code, name).toBe(-1);
    }
  });
});
