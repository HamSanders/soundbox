#!/usr/bin/env -S npx tsx
// Snapshots the sound library's index from R2 into
// app/src/content/sfx/library-index.json. The site prerenders one page per
// subcategory in that file and takes its headings and counts from it; the item
// lists themselves load from R2 in the browser.
//
//   npx tsx scripts/sync-sfx-library.ts           write the snapshot
//   npx tsx scripts/sync-sfx-library.ts --check   fail if it is out of date
//
// SFX_LIBRARY_BASE overrides the bucket URL.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.env.SFX_LIBRARY_BASE ?? "https://pub-c25f2feeedf3486ab1ae45c401af47fe.r2.dev").replace(/\/+$/, "");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "app/src/content/sfx/library-index.json");

interface Sub {
  name: string;
  slug: string;
  count: number;
  list: string;
}
interface Category {
  category: string;
  count: number;
  subcategories: Sub[];
}
interface Index {
  updated: string | null;
  count: number;
  base: string;
  categories: Category[];
}

function fail(message: string): never {
  console.error(`sync-sfx-library: ${message}`);
  process.exit(1);
}

const res = await fetch(`${BASE}/sfx/index.json`);
if (!res.ok) fail(`${BASE}/sfx/index.json answered ${res.status}`);
const raw = (await res.json()) as Partial<Index>;
if (!Array.isArray(raw.categories)) fail("index.json has no categories array");

// Only the fields the site reads, in a fixed order, so a re-sync with no new
// sounds is no diff beyond `updated` and the counts.
const index: Index = {
  updated: raw.updated ?? null,
  count: raw.count ?? 0,
  base: raw.base || BASE,
  categories: raw.categories.map((c) => {
    if (!c.category || !Array.isArray(c.subcategories)) fail(`bad category entry: ${JSON.stringify(c).slice(0, 120)}`);
    return {
      category: c.category,
      count: c.count,
      subcategories: c.subcategories.map((s) => {
        if (!s.slug || !s.list) fail(`bad subcategory in ${c.category}: ${JSON.stringify(s).slice(0, 120)}`);
        return { name: s.name, slug: s.slug, count: s.count, list: s.list };
      }),
    };
  }),
};

const want = `${JSON.stringify(index, null, 2)}\n`;
let have = "";
try {
  have = readFileSync(out, "utf8");
} catch {}

if (process.argv.includes("--check")) {
  if (have !== want) fail(`${out} is out of date: run npx tsx scripts/sync-sfx-library.ts`);
  process.exit(0);
}
writeFileSync(out, want);
const subs = index.categories.reduce((n, c) => n + c.subcategories.length, 0);
console.log(`wrote ${out}: ${index.count} sounds, ${index.categories.length} categories, ${subs} subcategories`);
