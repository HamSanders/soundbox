#!/usr/bin/env node
/**
 * Compares Mirli's audio.cpp catalogue with upstream's model contracts.
 *
 * audio.cpp (0xShug0/audio.cpp) describes every model family in
 * `model_specs/<family>.json`: its packages (ids, target folders, files) and the
 * request options it accepts, which it validates requests against. Mirli's
 * catalogue (`server/src/models/audiocpp_models_catalog.json`) restates part of
 * that. This script reads the specs at a release tag of a local audio.cpp
 * checkout and reports where the two disagree:
 *
 *   errors     A catalogue entry the release can't run as written: its family or
 *              package is gone, its install folder moved, or its
 *              min_audiocpp_version is wrong.
 *   warnings   Worth a look, not proof of breakage: an option name the spec
 *              doesn't advertise (upstream renames options and keeps the old
 *              spelling as an alias; see docs/archive/model_option_normalization.md
 *              upstream), weights globs that match none of the package's files
 *              (Mirli downloads by its own globs), a family not "supported".
 *   upstream   What changed upstream since the last check (the state file):
 *              new releases, specs that changed for families Mirli ships, and
 *              families Mirli has no entry for yet.
 *
 * Usage:
 *   node scripts/audiocpp-upstream.mjs --repo ../audio.cpp [--ref v0.9.7]
 *        [--json] [--fix-min-versions] [--write-state]
 *
 *   --repo              An audio.cpp git checkout. Only read: fetch it first
 *                       (git fetch origin --tags). Never modified.
 *   --ref               The release to check against. Default: the newest tag.
 *   --json              Print the report as JSON instead of Markdown.
 *   --fix-min-versions  Rewrite each entry's min_audiocpp_version to the first
 *                       release whose spec lists its package.
 *   --write-state       Record --ref and upstream main's commit as checked.
 *
 * Exit code: 0 when there are no errors, 1 when there are, 2 on bad usage.
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = join(ROOT, "server/src/models/audiocpp_models_catalog.json");
const PARAMS = join(ROOT, "server/src/models/audiocpp_model_params.json");
const STATE = join(ROOT, "server/src/models/audiocpp_upstream.json");
/** Entries every runtime Mirli has installed can run carry no minimum. */
const OLDEST_INSTALLED = "0.6.1";

/* ------------------------------------------------------------------ args */

function parseArgs(argv) {
  const args = { repo: null, ref: null, json: false, fixMin: false, writeState: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--repo") args.repo = argv[++i];
    else if (a === "--ref") args.ref = argv[++i];
    else if (a === "--json") args.json = true;
    else if (a === "--fix-min-versions") args.fixMin = true;
    else if (a === "--write-state") args.writeState = true;
    else {
      process.stderr.write(`unknown argument: ${a}\n`);
      process.exit(2);
    }
  }
  if (!args.repo) {
    process.stderr.write("--repo <audio.cpp checkout> is required\n");
    process.exit(2);
  }
  return args;
}

/* -------------------------------------------------------------- versions */

export function parseVersion(text) {
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(text ?? "");
  return m ? [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)] : null;
}
export function compareVersions(a, b) {
  const x = typeof a === "string" ? parseVersion(a) : a;
  const y = typeof b === "string" ? parseVersion(b) : b;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}
const fmt = (v) => v.join(".");

/** Release tags only: `release-0.6.1` and `v0.9.7`, not hotfix or test tags. */
export function releaseTags(all) {
  return all
    .filter((t) => /^(v\d+\.\d+\.\d+|release-\d+\.\d+(\.\d+)?)$/.test(t))
    .sort((a, b) => compareVersions(a, b));
}

/* ------------------------------------------------------------------- git */

function git(repo, args, input) {
  return execFileSync("git", ["-C", repo, ...args], {
    encoding: "utf-8",
    input,
    maxBuffer: 256 * 1024 * 1024,
    stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"],
  });
}

/** `{ family: blobSha }` for model_specs/ at `ref`. */
function specBlobs(repo, ref) {
  let out;
  try {
    out = git(repo, ["ls-tree", ref, "model_specs/"]);
  } catch {
    return {};
  }
  const blobs = {};
  for (const line of out.split("\n")) {
    const m = /^\d+ blob ([0-9a-f]+)\tmodel_specs\/(.+)\.json$/.exec(line.trim());
    if (m) blobs[m[2]] = m[1];
  }
  return blobs;
}

/** Read many blobs in one `git cat-file --batch`. */
function readBlobs(repo, shas) {
  const unique = [...new Set(shas)];
  if (unique.length === 0) return {};
  const raw = execFileSync("git", ["-C", repo, "cat-file", "--batch"], {
    input: unique.join("\n") + "\n",
    maxBuffer: 512 * 1024 * 1024,
  });
  const result = {};
  let pos = 0;
  for (const sha of unique) {
    const nl = raw.indexOf(10, pos);
    const header = raw.subarray(pos, nl).toString("utf-8").split(" ");
    const size = Number(header[2]);
    result[sha] = raw.subarray(nl + 1, nl + 1 + size).toString("utf-8");
    pos = nl + 1 + size + 1;
  }
  return result;
}

/* ------------------------------------------------------------- catalogue */

function catalogEntries(catalog) {
  return [...(catalog.models ?? []), ...(catalog.catalog_extra ?? [])];
}

function globToRegex(glob) {
  const esc = glob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, ".");
  return new RegExp(`^${esc}$`);
}

/** Every option name a spec accepts, in any scope. */
function specOptionNames(spec) {
  const names = new Set();
  for (const scope of Object.values(spec.options ?? {})) {
    if (!Array.isArray(scope)) continue;
    for (const o of scope) if (o && typeof o.name === "string") names.add(o.name);
  }
  return names;
}

/** The option names one catalogue entry sends: fixed request_options, the
 *  family's advanced params, and the option names it maps controls onto. */
function sentOptions(entry, params) {
  const sent = new Map();
  for (const k of Object.keys(entry.request_options ?? {})) sent.set(k, "request_options");
  for (const p of params[entry.family] ?? []) if (p?.name) sent.set(p.name, "audiocpp_model_params.json");
  const vc = entry.vc_controls ?? {};
  for (const key of ["voice_option", "voice_model_option", "voice_index_option", "semitones_option"]) {
    if (typeof vc[key] === "string") sent.set(vc[key], `vc_controls.${key}`);
  }
  if (typeof vc.strength?.option === "string") sent.set(vc.strength.option, "vc_controls.strength.option");
  if (typeof entry.duration_option === "string") sent.set(entry.duration_option, "duration_option");
  return sent;
}

/* ---------------------------------------------------------------- checks */

export function check({ catalog, params, specsAtRef, firstTagWithPackage, refTag }) {
  const errors = [];
  const warnings = [];
  const minFixes = {};
  for (const e of catalogEntries(catalog)) {
    if (!e.audiocpp_package_id) continue; // bring-your-own: no upstream package
    const spec = specsAtRef[e.family];
    if (!spec) {
      errors.push({ id: e.id, kind: "family_missing", detail: `${refTag} has no model_specs/${e.family}.json` });
      continue;
    }
    if (spec.status && spec.status !== "supported") {
      warnings.push({ id: e.id, kind: "family_status", detail: `${e.family} is "${spec.status}" in ${refTag}` });
    }
    const pkg = (spec.packages ?? []).find((p) => p.id === e.audiocpp_package_id);
    if (!pkg) {
      errors.push({
        id: e.id,
        kind: "package_missing",
        detail: `${e.family} in ${refTag} lists no package ${e.audiocpp_package_id} (has: ${(spec.packages ?? []).map((p) => p.id).join(", ")})`,
      });
    } else {
      if (e.audiocpp_target_dir && pkg.target_directory && e.audiocpp_target_dir !== pkg.target_directory) {
        errors.push({
          id: e.id,
          kind: "target_dir",
          detail: `audiocpp_target_dir is ${e.audiocpp_target_dir}, upstream installs into ${pkg.target_directory}`,
        });
      }
      const files = pkg.files ?? [];
      const globs = [e.weights_glob, e.weights_required].flat().filter((g) => typeof g === "string");
      for (const g of globs) {
        // The catalogue's globs are relative to the repo; upstream's file
        // list is too, prefix included.
        if (files.length && !files.some((f) => globToRegex(g).test(f))) {
          warnings.push({ id: e.id, kind: "files", detail: `${g} matches none of ${pkg.id}'s files: ${files.join(", ")}` });
        }
      }
    }
    const accepted = specOptionNames(spec);
    if (accepted.size > 0) {
      for (const [name, from] of sentOptions(e, params)) {
        if (!accepted.has(name)) {
          warnings.push({
            id: e.id,
            kind: "option",
            detail: `sends ${name} (${from}), which ${e.family} in ${refTag} doesn't advertise: renamed (old name kept as an alias) or removed`,
          });
        }
      }
    }
    const first = firstTagWithPackage[e.id];
    if (first) {
      const want = compareVersions(first, OLDEST_INSTALLED) > 0 ? fmt(parseVersion(first)) : null;
      const have = e.min_audiocpp_version ?? null;
      if (want !== have) {
        minFixes[e.id] = want;
        errors.push({
          id: e.id,
          kind: "min_version",
          detail: `min_audiocpp_version is ${have ?? "unset"}; ${e.audiocpp_package_id} first appears in ${first}, so it should be ${want ?? "unset"}`,
        });
      }
    }
  }
  return { errors, warnings, minFixes };
}

/** Rewrite min_audiocpp_version lines in place, keeping the file's layout. */
function applyMinFixes(text, minFixes) {
  const lines = text.split("\n");
  const out = [];
  let id = null;
  for (const line of lines) {
    const idm = /^\s*"id":\s*"([^"]+)"/.exec(line);
    if (idm) id = idm[1];
    if (id in minFixes && /^\s*"min_audiocpp_version":/.test(line)) continue;
    out.push(line);
    const pkg = /^(\s*)"audiocpp_package_id":/.exec(line);
    if (pkg && id in minFixes && minFixes[id] !== null) {
      out.push(`${pkg[1]}"min_audiocpp_version": "${minFixes[id]}",`);
    }
  }
  return out.join("\n");
}

/* ------------------------------------------------------------------ main */

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = resolve(args.repo);
  const catalogText = readFileSync(CATALOG, "utf-8");
  const catalog = JSON.parse(catalogText);
  const params = JSON.parse(readFileSync(PARAMS, "utf-8"));
  let state = {};
  try {
    state = JSON.parse(readFileSync(STATE, "utf-8"));
  } catch {
    state = {};
  }

  const tags = releaseTags(git(repo, ["tag", "--list"]).split("\n").map((t) => t.trim()).filter(Boolean));
  if (tags.length === 0) throw new Error(`no release tags in ${repo}; run git fetch origin --tags there`);
  const refTag = args.ref ?? tags[tags.length - 1];
  const refDate = git(repo, ["log", "-1", "--format=%cs", refTag]).trim();
  let mainRef = "origin/main";
  let mainSha = null;
  try {
    mainSha = git(repo, ["rev-parse", mainRef]).trim();
  } catch {
    mainRef = null;
  }

  // Specs at every release tag up to the one checked, read once.
  const upTo = tags.filter((t) => compareVersions(t, refTag) <= 0);
  const blobsByTag = Object.fromEntries(upTo.map((t) => [t, specBlobs(repo, t)]));
  const families = new Set(catalogEntries(catalog).map((e) => e.family));
  const wanted = [];
  for (const t of upTo) for (const [f, sha] of Object.entries(blobsByTag[t])) if (families.has(f) || t === refTag) wanted.push(sha);
  const blobs = readBlobs(repo, wanted);
  const parse = (sha) => {
    try {
      return JSON.parse(blobs[sha]);
    } catch {
      return null;
    }
  };

  const specsAtRef = {};
  for (const [f, sha] of Object.entries(blobsByTag[refTag] ?? {})) specsAtRef[f] = parse(sha);

  const firstTagWithPackage = {};
  for (const e of catalogEntries(catalog)) {
    if (!e.audiocpp_package_id) continue;
    for (const t of upTo) {
      const sha = blobsByTag[t][e.family];
      if (sha && blobs[sha]?.includes(`"${e.audiocpp_package_id}"`)) {
        firstTagWithPackage[e.id] = t;
        break;
      }
    }
  }

  const { errors, warnings, minFixes } = check({ catalog, params, specsAtRef, firstTagWithPackage, refTag });

  // What moved upstream since the last recorded check.
  const since = state.tag && tags.includes(state.tag) ? state.tag : null;
  const newReleases = since ? tags.filter((t) => compareVersions(t, since) > 0 && compareVersions(t, refTag) <= 0) : [refTag];
  const changedSpecs = [];
  if (since) {
    const before = specBlobs(repo, since);
    for (const f of [...families].sort()) {
      if ((blobsByTag[refTag] ?? {})[f] !== before[f]) changedSpecs.push(f);
    }
  }
  const onMain = [];
  if (mainRef) {
    const mainBlobs = specBlobs(repo, mainRef);
    for (const f of [...families].sort()) {
      if (mainBlobs[f] && mainBlobs[f] !== (blobsByTag[refTag] ?? {})[f]) onMain.push(f);
    }
  }
  const uncatalogued = Object.keys(specsAtRef)
    .filter((f) => !families.has(f) && specsAtRef[f]?.status === "supported")
    .sort()
    .map((f) => ({
      family: f,
      category: specsAtRef[f]?.category ?? null,
      tasks: specsAtRef[f]?.tasks ?? [],
      new_since_last_check: since ? !(f in specBlobs(repo, since)) : null,
    }));

  const report = {
    ref: refTag,
    ref_date: refDate,
    upstream_main: mainSha,
    last_checked: state.tag ?? null,
    new_releases: newReleases,
    errors,
    warnings,
    changed_specs_since_last_check: changedSpecs,
    changed_on_main_since_ref: onMain,
    uncatalogued_families: uncatalogued,
  };

  if (args.fixMin && Object.keys(minFixes).length) {
    writeFileSync(CATALOG, applyMinFixes(catalogText, minFixes));
    report.fixed_min_versions = minFixes;
  }
  if (args.writeState) {
    writeFileSync(STATE, JSON.stringify({ tag: refTag, tag_date: refDate, main: mainSha }, null, 2) + "\n");
  }

  if (args.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  } else {
    process.stdout.write(markdown(report));
  }
  const unfixed = errors.filter((e) => !(args.fixMin && e.kind === "min_version"));
  process.exit(unfixed.length ? 1 : 0);
}

function markdown(r) {
  const out = [];
  out.push(`# audio.cpp upstream check: ${r.ref} (${r.ref_date})`, "");
  out.push(`Last checked: ${r.last_checked ?? "never"}. New releases: ${r.new_releases.join(", ") || "none"}.`, "");
  out.push(`## Catalogue errors (${r.errors.length})`, "");
  if (r.errors.length === 0) out.push("None.");
  for (const e of r.errors) out.push(`- \`${e.id}\` ${e.kind}: ${e.detail}`);
  out.push("");
  if (r.warnings.length) {
    out.push(`## Warnings (${r.warnings.length})`, "");
    for (const w of r.warnings) out.push(`- \`${w.id}\` ${w.kind}: ${w.detail}`);
    out.push("");
  }
  if (r.fixed_min_versions) {
    out.push("## Fixed min_audiocpp_version", "");
    for (const [id, v] of Object.entries(r.fixed_min_versions)) out.push(`- \`${id}\` → ${v ?? "unset"}`);
    out.push("");
  }
  out.push("## Specs changed since the last check", "");
  out.push(r.changed_specs_since_last_check.length ? r.changed_specs_since_last_check.map((f) => `\`${f}\``).join(", ") : "None.", "");
  out.push(`## Changed on main since ${r.ref} (not released yet)`, "");
  out.push(r.changed_on_main_since_ref.length ? r.changed_on_main_since_ref.map((f) => `\`${f}\``).join(", ") : "None.", "");
  out.push(`## Supported families with no catalogue entry (${r.uncatalogued_families.length})`, "");
  for (const f of r.uncatalogued_families) {
    out.push(`- \`${f.family}\` (${f.category ?? "?"}: ${f.tasks.join(", ")})${f.new_since_last_check ? " **new**" : ""}`);
  }
  out.push("");
  return out.join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
