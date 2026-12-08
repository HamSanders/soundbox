/**
 * Paths built from something a request named: an id that becomes a folder,
 * a file the user picked to import. Everything here throws `ModelError`, so a
 * refused path reaches the client as a 400 with the reason, not a 500.
 */

import { statSync } from "node:fs";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";

import { ModelError } from "./errors.js";
import { isUncPath } from "./pathGuards.js";

/**
 * One folder or file name: letters, digits, `.`, `_` and `-`, starting with
 * a letter or digit. That leaves out `/` and `\`, `..`, drive letters (`C:`),
 * NUL and percent-encoded forms (`%2e%2e%2f`) before any of them is joined.
 */
const SAFE_SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

/** Whether `name` can be used as a single path segment. */
export function isSafeSegment(name: string): boolean {
  return SAFE_SEGMENT.test(name) && !name.includes("..");
}

/**
 * `root/name`, refused unless `name` is one plain segment and the resolved
 * result sits strictly inside `root`.
 */
export function resolveInside(root: string, name: string, what = "name"): string {
  if (!isSafeSegment(name)) throw new ModelError(`'${name}' is not a valid ${what}.`);
  const base = resolve(root);
  const full = resolve(base, name);
  const rel = relative(base, full);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel) || !full.startsWith(base + sep)) {
    throw new ModelError(`'${name}' is not a valid ${what}.`);
  }
  return full;
}

/**
 * A file on this machine the user chose to import: an absolute local path
 * (no network share, no NUL) to a regular file with one of `exts`. Returns
 * the resolved path. Reading a file the user named is the point of an
 * import, so this cannot confine it to a folder; it pins down what kind of
 * file it may be.
 */
export function importSourceFile(path: string, exts: readonly string[], what: string): string {
  if (!path || path.includes("\0")) throw new ModelError(`The ${what} path is not valid.`);
  if (isUncPath(path)) throw new ModelError("Network paths aren't supported. Copy the file to this computer first.");
  const full = resolve(path);
  if (!exts.includes(extname(full).toLowerCase())) throw new ModelError(`The ${what} has to be ${exts.join(" or ")}.`);
  let isFile = false;
  try {
    isFile = statSync(full).isFile();
  } catch {
    isFile = false;
  }
  if (!isFile) throw new ModelError(`'${path}' is not a file this server can read.`);
  return full;
}
