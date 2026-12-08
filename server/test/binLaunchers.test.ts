/**
 * The `mirli` and `mirli-mcp` bins (and their old names, `soundbox` and
 * `soundbox-mcp`) have to exist before a build.
 *
 * npm links a bin only when its target is on disk at install time. Pointed at
 * `dist/`, which a fresh clone does not have, the first `npm install` linked
 * nothing and `npx soundbox` was missing even after `npm run build`. So each
 * bin is a tracked launcher that loads the built file, and these run the
 * launchers against a stand-in `dist/` to check they do.
 */

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const server = join(dirname(fileURLToPath(import.meta.url)), "..");
const bins = (
  JSON.parse(readFileSync(join(server, "package.json"), "utf-8")) as { bin: Record<string, string> }
).bin;

describe("server package bins", () => {
  it.each(Object.entries(bins))("%s points at a file that is there before a build", (_name, target) => {
    // `dist/` is build output and git-ignored; a bin inside it is the bug.
    expect(target).not.toMatch(/^(\.\/)?dist\//);
    expect(existsSync(join(server, target))).toBe(true);
  });
});

describe("bin launchers", () => {
  let dir: string;

  beforeEach(() => {
    // A copy of the package's shape: bin/ next to where dist/ would be.
    dir = mkdtempSync(join(tmpdir(), "mirli-bin-"));
    writeFileSync(join(dir, "package.json"), JSON.stringify({ type: "module" }));
    cpSync(join(server, "bin"), join(dir, "bin"), { recursive: true });
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const run = (launcher: string, args: string[] = []) =>
    spawnSync(process.execPath, [join(dir, "bin", launcher), ...args], { encoding: "utf-8" });

  const built = (rel: string, source: string) => {
    mkdirSync(dirname(join(dir, "dist", rel)), { recursive: true });
    writeFileSync(join(dir, "dist", rel), source);
  };

  it.each(["mirli.js", "mirli-mcp.js", "soundbox.js", "soundbox-mcp.js"])("%s says to build when dist is missing", (launcher) => {
    const r = run(launcher);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("npm run build");
    // Nothing on stdout: for the MCP bridge that stream is the protocol.
    expect(r.stdout).toBe("");
  });

  it("soundbox runs the built CLI with the caller's arguments", () => {
    built("cli.js", "console.log(JSON.stringify(process.argv.slice(2)));");
    const r = run("soundbox.js", ["model", "list", "--json"]);
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual(["model", "list", "--json"]);
  });

  it("soundbox passes the CLI's exit code on", () => {
    built("cli.js", "process.exit(3);");
    expect(run("soundbox.js").status).toBe(3);
  });

  it("soundbox-mcp starts the bridge, which does not start itself when imported", () => {
    built("mcp/stdio.js", "export async function main() { console.log('bridge started'); }");
    const r = run("soundbox-mcp.js");
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe("bridge started");
  });
  it.each(["mirli.js", "soundbox.js"])("%s runs the built CLI with the caller's arguments", (launcher) => {
    built("cli.js", "console.log(JSON.stringify(process.argv.slice(2)));");
    const r = run(launcher, ["model", "list", "--json"]);
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual(["model", "list", "--json"]);
  });

  it.each(["mirli-mcp.js", "soundbox-mcp.js"])("%s starts the bridge", (launcher) => {
    built("mcp/stdio.js", "export async function main() { console.log('bridge started'); }");
    const r = run(launcher);
    expect(r.status).toBe(0);
    expect(r.stdout.trim()).toBe("bridge started");
  });
});

describe("old command names", () => {
  it("installs mirli as the primary command and keeps soundbox as an alias", () => {
    expect(bins.mirli).toBe("./bin/mirli.js");
    expect(bins["mirli-mcp"]).toBe("./bin/mirli-mcp.js");
    expect(bins.soundbox).toBe("./bin/soundbox.js");
    expect(bins["soundbox-mcp"]).toBe("./bin/soundbox-mcp.js");
  });
});
