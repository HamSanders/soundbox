/**
 * Rules for the programs the server starts.
 *
 * Every child process the server runs goes through `spawn` with the program as
 * its own argument and the rest as an argv array, never through a shell, so a
 * request value (a lyric, a track name, a seed) can only ever be one literal
 * argument. What a request must never decide is *which program* runs, and that
 * is what these checks guard.
 */

import { basename, extname } from "node:path";

/** Windows runs `.bat` and `.cmd` files through cmd.exe, and cmd.exe re-parses
 *  the whole command line (`&`, `|`, `%VAR%`, `^`), so argv quoting stops
 *  protecting the arguments. Node refuses to spawn them without `shell: true`
 *  (CVE-2024-27980); this says why in words instead of a bare EINVAL, and the
 *  server never turns the shell on to get round it. */
const SHELL_SCRIPT_EXTS = new Set([".bat", ".cmd"]);

/**
 * Check that `file` is something the server may start directly, without a
 * shell. Returns it unchanged; throws a plain Error when it is not.
 */
export function checkExecutable(file: string, platform: NodeJS.Platform = process.platform): string {
  if (typeof file !== "string" || file.trim() === "") {
    throw new Error("No program to run.");
  }
  if (file.includes("\0")) {
    throw new Error("The program path contains a NUL character.");
  }
  if (platform === "win32" && SHELL_SCRIPT_EXTS.has(extname(file).toLowerCase())) {
    throw new Error(
      `${basename(file)} is a batch script, which Windows can only run through cmd.exe. ` +
        "Point the setting at the .exe itself.",
    );
  }
  return file;
}

/** Check an argv array: strings only, no NUL bytes (which would cut an
 *  argument short at the OS boundary). Returns a copy. */
export function checkArgs(args: readonly unknown[]): string[] {
  return args.map((arg, i) => {
    if (typeof arg !== "string") throw new Error(`Argument ${i} is not a string.`);
    if (arg.includes("\0")) throw new Error(`Argument ${i} contains a NUL character.`);
    return arg;
  });
}
