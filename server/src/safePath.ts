/**
 * Paths built from something a request named: an id that becomes a folder,
 * a file the user picked to import. Everything here throws `ModelError`, so a
 * refused path reaches the client as a 400 with the reason, not a 500.
 */

import { statSync } from "node:fs";
import { extname, isAbsolute, posix, relative, resolve, sep, win32 } from "node:path";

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

/** Whether any segment of `raw` is `..`, also once percent-decoded. */
function hasDotDotSegment(raw: string): boolean {
  return raw.split(/[\\/]+/).some((seg) => {
    if (seg === "..") return true;
    try {
      return decodeURIComponent(seg).split(/[\\/]+/).includes("..");
    } catch {
      return false;
    }
  });
}

/**
 * A full local path the user typed or picked: absolute, not a network share
 * (see `isUncPath`), no `..` segment (plain or percent-encoded) and no NUL.
 * Returns it resolved. Nothing touches the filesystem before these checks.
 */
export function checkLocalPath(input: string, platform: NodeJS.Platform = process.platform): string {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) throw new ModelError("The path is empty.");
  if (raw.includes("\0")) throw new ModelError("The path contains a NUL byte.");
  if (isUncPath(raw, platform)) throw new ModelError("Network paths aren't supported. Copy the file to this computer first.");
  if (hasDotDotSegment(raw)) throw new ModelError(`'${raw}' contains '..'. Give the full path instead.`);
  const absolute = platform === "win32" ? win32.isAbsolute(raw) : posix.isAbsolute(raw);
  if (!absolute) throw new ModelError(`'${raw}' is not a full path.`);
  return resolve(raw);
}

/** What one import slot accepts: its file types and largest size. */
export interface ImportKind {
  what: string;
  exts: readonly string[];
  maxBytes: number;
}

/**
 * A file on this machine the user chose to import: a `checkLocalPath` path
 * to a regular file (not a folder or device) of one of `kind.exts`, no
 * bigger than `kind.maxBytes`. Returns the resolved path. Reading a file the
 * user named is the point of an import, so this cannot confine it to one
 * folder; it pins down what the file may be.
 */
export function importSourceFile(path: string, kind: ImportKind): string {
  const full = checkLocalPath(path);
  if (!kind.exts.includes(extname(full).toLowerCase())) {
    throw new ModelError(`The ${kind.what} has to be ${kind.exts.join(" or ")}.`);
  }
  let size: number | null = null;
  try {
    const st = statSync(full);
    if (st.isFile()) size = st.size;
  } catch {
    size = null;
  }
  if (size === null) throw new ModelError(`'${path}' is not a file this server can read.`);
  if (size > kind.maxBytes) {
    throw new ModelError(`The ${kind.what} is larger than ${Math.round(kind.maxBytes / 1024 / 1024)} MB.`);
  }
  return full;
}

/* ---------------------------------------------- user-picked folders and takes */

/**
 * One file or folder name as a directory listing gives it: no separator, no
 * NUL, not empty, `.` or `..`. Looser than `isSafeSegment` (spaces, brackets
 * and accents are fine), since this is for names already on disk, not ids.
 */
export function isPlainName(name: unknown): name is string {
  return typeof name === "string" && name !== "" && name !== "." && name !== ".." && !/[\\/\0]/.test(name);
}

/**
 * `dir/name` for a `name` read from a listing of `dir`, refused unless it is
 * a plain name and the result sits strictly inside `dir`.
 */
export function resolveEntry(dir: string, name: string): string {
  if (!isPlainName(name)) throw new ModelError(`'${name}' is not a valid file name.`);
  const base = resolve(dir);
  const full = resolve(base, name);
  const rel = relative(base, full);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) {
    throw new ModelError(`'${name}' is not a valid file name.`);
  }
  return full;
}

/**
 * A folder the user picked: a `checkLocalPath` path that is a directory. With
 * `mayNotExist`, a path that does not exist yet passes too (a folder about to
 * be created), but an existing file never does.
 */
export function checkLocalDir(path: string, opts: { mayNotExist?: boolean; what?: string } = {}): string {
  const full = checkLocalPath(path);
  const what = opts.what ?? "folder";
  let isDir: boolean | null;
  try {
    isDir = statSync(full).isDirectory();
  } catch {
    isDir = null;
  }
  if (isDir === false || (isDir === null && !opts.mayNotExist)) {
    throw new ModelError(`'${path}' is not a ${what} this server can read.`);
  }
  return full;
}

const MB = 1024 * 1024;

/** What each file of an imported trained voice may be. RVC models and
 *  Applio indexes run to hundreds of MB. */
export const TRAINED_VOICE_IMPORT = {
  model: { what: "model", exts: [".pth"], maxBytes: 2048 * MB },
  index: { what: "index", exts: [".index"], maxBytes: 4096 * MB },
  portrait: { what: "portrait", exts: [".jpg", ".jpeg", ".png", ".webp"], maxBytes: 25 * MB },
  demo: { what: "demo", exts: [".mp3", ".wav", ".ogg", ".m4a"], maxBytes: 250 * MB },
} as const satisfies Record<string, ImportKind>;

/** One training take from a folder: a WAV, read whole, so capped like an
 *  upload (`MAX_TRAINING_UPLOAD_BYTES` in routes/training.ts). */
export const TRAINING_TAKE: ImportKind = { what: "take", exts: [".wav"], maxBytes: 1024 * MB };
