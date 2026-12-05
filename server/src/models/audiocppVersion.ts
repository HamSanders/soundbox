/**
 * audio.cpp version numbers: parsing, comparing, and whether a runtime is new
 * enough for a model.
 *
 * Upstream tags have used two shapes: `release-0.6.1` up to 0.6.x, then
 * `v0.7.0` onwards, plus the odd suffixed tag (`v0.8.2-audio8-perf-hotfix`).
 * A managed install's directory is named after the tag it came from, and the
 * binary itself prints `audio.cpp 0.9.7` for `--version`, so all three spellings
 * reach this module.
 */

export type Version = readonly [number, number, number];

/** `audiocpp_cli --version` first shipped in this release (upstream #469).
 *  A binary that rejects the flag is older than it. */
export const VERSION_FLAG_SINCE = "0.7.3";

/** The first `major.minor[.patch]` in `text`, or null when there is none
 *  (`dev`, an empty string, a directory named after something else). */
export function parseVersion(text: string | null | undefined): Version | null {
  if (!text) return null;
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(text);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)];
}

/** `0.9.7`: the spelling the API and the catalog use. */
export function formatVersion(v: Version): string {
  return `${v[0]}.${v[1]}.${v[2]}`;
}

/** `normalizeVersion("release-0.6.1") === "0.6.1"`; null when unparseable. */
export function normalizeVersion(text: string | null | undefined): string | null {
  const v = parseVersion(text);
  return v ? formatVersion(v) : null;
}

/** Negative when a < b, 0 when equal, positive when a > b. Throws on a
 *  string that holds no version: callers compare values they have parsed. */
export function compareVersions(a: string | Version, b: string | Version): number {
  const x = typeof a === "string" ? parseVersion(a) : a;
  const y = typeof b === "string" ? parseVersion(b) : b;
  if (!x || !y) throw new Error(`not a version: ${String(x ? b : a)}`);
  for (let i = 0; i < 3; i++) {
    if (x[i]! !== y[i]!) return x[i]! - y[i]!;
  }
  return 0;
}

/**
 * What is known about a runtime's version.
 *
 * `version` when the binary said (or a managed install's tag says).
 * `older_than` when all we know is a ceiling: the binary ran but did not
 * understand `--version`, so it predates {@link VERSION_FLAG_SINCE}. Both null
 * when nothing is known: the binary would not run, or printed something else.
 */
export interface RuntimeVersion {
  version: string | null;
  older_than: string | null;
}

export const UNKNOWN_VERSION: RuntimeVersion = { version: null, older_than: null };

/**
 * Whether a runtime meets a model's minimum: true, false, or null when its
 * version is unknown. Unknown never blocks a model: the request goes through
 * and audio.cpp has the last word, as before minimums existed.
 */
export function meetsMinimum(runtime: RuntimeVersion, min: string | null | undefined): boolean | null {
  if (!min || !parseVersion(min)) return true;
  if (runtime.version && parseVersion(runtime.version)) return compareVersions(runtime.version, min) >= 0;
  // Older than X, and X is no newer than the minimum: certainly too old.
  if (runtime.older_than && compareVersions(runtime.older_than, min) <= 0) return false;
  return null;
}

/** How a runtime's version reads in a sentence: `0.9.6`, `older than 0.7.3`,
 *  or null when unknown. */
export function describeVersion(runtime: RuntimeVersion): string | null {
  if (runtime.version) return runtime.version;
  if (runtime.older_than) return `older than ${runtime.older_than}`;
  return null;
}

/**
 * The version in `audiocpp_cli --version` output. Release builds print
 * `audio.cpp 0.9.7` on the first line; a local build that never set
 * AUDIOCPP_VERSION prints `audio.cpp dev`, which carries no number and gives
 * null.
 */
export function parseVersionOutput(output: string): string | null {
  const m = /^audio\.cpp\s+(\S+)/m.exec(output);
  return m ? normalizeVersion(m[1]) : null;
}

/** What a pre-0.7.3 `audiocpp_cli` says when given `--version` alone. */
export function predatesVersionFlag(output: string): boolean {
  return /missing required --model/i.test(output);
}
