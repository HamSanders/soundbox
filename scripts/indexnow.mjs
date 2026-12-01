#!/usr/bin/env node
/**
 * Tell IndexNow which pages of a built site changed since the last run.
 *
 * IndexNow is the push protocol Bing runs with Yandex, Seznam, Naver and Yep: a
 * submission to api.indexnow.org reaches all of them, and they recrawl those
 * URLs instead of waiting to find the change on their own. Google doesn't take
 * part; it reads the sitemap.
 *
 * The engines ask for changed URLs only, so the script keeps a fingerprint of
 * every page from the last run (the state file) and submits the ones whose
 * fingerprint moved, plus any page that has disappeared (so it gets dropped). With no
 * state file, which is the first run or after the CI cache expires, it submits
 * every page.
 *
 * A fingerprint covers what a search engine indexes: the HTML minus scripts,
 * styles and stylesheet links, with hashed asset names blanked. JSON-LD is
 * kept. A CSS-only deploy that renames /assets/app-XXXX.css therefore doesn't
 * resubmit all ~800 pages.
 *
 * Ownership is proven by the key file: the one `<32 hex>.txt` at the site root
 * whose content is its own name (site/public/, copied to dist/ by the build).
 * The key is public by design.
 *
 * The page list is the build's own sitemap.xml, so build with the real origin
 * (SITE_ORIGIN=https://mirli.app).
 *
 * Usage: node scripts/indexnow.mjs <dist dir> <origin> <state file> [--all] [--dry-run]
 *   e.g. node scripts/indexnow.mjs site/dist https://mirli.app .indexnow/state.json
 *
 * --all      submit every page whatever the state says
 * --dry-run  print what would be submitted; send nothing, write no state
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 10_000; // the protocol's per-request limit

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const [distArg, originArg, stateArg] = args.filter((a) => !a.startsWith("--"));
if (!distArg || !originArg || !stateArg) {
  console.error("usage: indexnow.mjs <dist dir> <origin> <state file> [--all] [--dry-run]");
  process.exit(2);
}
const dist = path.resolve(distArg);
const origin = originArg.replace(/\/+$/, "");
const statePath = path.resolve(stateArg);
const dryRun = flags.has("--dry-run");

function fail(message) {
  console.error(`[indexnow] ${message}`);
  process.exit(1);
}

const keyFile = readdirSync(dist).find(
  (name) =>
    /^[0-9a-f]{32}\.txt$/.test(name) &&
    readFileSync(path.join(dist, name), "utf8").trim() === name.slice(0, -4),
);
if (!keyFile) fail(`no IndexNow key file (<32 hex>.txt holding its own name) in ${dist}`);
const key = keyFile.slice(0, -4);

const sitemapPath = path.join(dist, "sitemap.xml");
if (!existsSync(sitemapPath)) fail(`${sitemapPath} is missing; build with SITE_ORIGIN set`);
const urls = [...readFileSync(sitemapPath, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"),
);
if (urls.length === 0) fail("sitemap.xml lists no pages");
const foreign = urls.filter((u) => !u.startsWith(`${origin}/`));
if (foreign.length) fail(`sitemap has URLs outside ${origin}, e.g. ${foreign[0]}`);

/**
 * `html` without its `<tag ...>...</tag>` blocks, except those whose opening
 * tag `keep` accepts. A plain scan rather than a regex replace: the result
 * only feeds a change hash and is never rendered or sent, but CodeQL reads a
 * regex that strips `<script>` as an HTML sanitizer and flags it.
 */
function dropBlocks(html, tag, keep = () => false) {
  const lower = html.toLowerCase();
  const open = `<${tag}`;
  const close = `</${tag}>`;
  let out = "";
  let i = 0;
  for (;;) {
    const start = lower.indexOf(open, i);
    if (start < 0) break;
    const next = lower[start + open.length];
    if (next !== undefined && !/[\s>/]/.test(next)) {
      // `<scripts`, `<styled`: another tag that only starts the same way.
      out += html.slice(i, start + 1);
      i = start + 1;
      continue;
    }
    const headEnd = lower.indexOf(">", start);
    const end = headEnd < 0 ? -1 : lower.indexOf(close, headEnd);
    if (end < 0) break;
    const blockEnd = end + close.length;
    out += keep(lower.slice(start, headEnd + 1)) ? html.slice(i, blockEnd) : html.slice(i, start);
    i = blockEnd;
  }
  return out + html.slice(i);
}

// Script and style blocks, stylesheet links and hashed asset names change on
// every build without the page changing, so they are left out of the hash.
// JSON-LD stays: it is page content.
function fingerprint(html) {
  const withoutCode = dropBlocks(
    dropBlocks(html, "script", (head) => head.includes("application/ld+json")),
    "style",
  );
  const text = withoutCode
    .replace(/<link\b[^>]*>/gi, "")
    .replace(/\/assets\/[^"'\s),]+/g, "/assets/")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ");
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

const current = {};
for (const url of urls) {
  const file = path.join(dist, decodeURIComponent(new URL(url).pathname), "index.html");
  if (!existsSync(file)) fail(`sitemap lists ${url} but ${file} doesn't exist`);
  current[url] = fingerprint(readFileSync(file, "utf8"));
}

const previous = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : null;
const all = flags.has("--all") || previous === null;
const changed = urls.filter((u) => all || previous[u] !== current[u]);
const removed = previous ? Object.keys(previous).filter((u) => !(u in current)) : [];
const submit = [...changed, ...removed];

console.log(
  `[indexnow] ${urls.length} pages; ${
    all ? `submitting all (${previous === null ? "no previous state" : "--all"})` : `${changed.length} changed`
  }, ${removed.length} removed`,
);
for (const u of submit.slice(0, 50)) console.log(`  ${u}`);
if (submit.length > 50) console.log(`  … and ${submit.length - 50} more`);

if (dryRun) {
  console.log("[indexnow] --dry-run: nothing sent, state not written");
  process.exit(0);
}

const { host } = new URL(origin);
for (let i = 0; i < submit.length; i += BATCH) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation: `${origin}/${keyFile}`,
      urlList: submit.slice(i, i + BATCH),
    }),
  });
  // 200 = accepted, 202 = accepted while the key is still being checked.
  if (res.status !== 200 && res.status !== 202) {
    fail(`IndexNow answered ${res.status} ${res.statusText}: ${(await res.text()).slice(0, 500)}`);
  }
  console.log(`[indexnow] batch ${i / BATCH + 1}: HTTP ${res.status}`);
}

// Only after every batch went through, so a failed run is retried next time.
mkdirSync(path.dirname(statePath), { recursive: true });
writeFileSync(statePath, `${JSON.stringify(current, null, 0)}\n`, "utf8");
console.log(`[indexnow] state written to ${statePath}`);
