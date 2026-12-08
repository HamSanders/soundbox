#!/usr/bin/env node
/**
 * What npm links as the `mirli` command (`soundbox` is the same file under its old name).
 *
 * The real entry point is `dist/cli.js`, which only exists after a build, and
 * npm links a bin only if its target is there when `npm install` runs. With
 * the bin pointing straight at `dist/`, a fresh clone's first install linked
 * nothing and `npx mirli` stayed missing until a second install after the
 * build. This file is tracked, so the link is made on the first install; the
 * build then only has to produce what it loads.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const entry = new URL("../dist/cli.js", import.meta.url);

if (!existsSync(fileURLToPath(entry))) {
  console.error(
    "mirli: the server has not been built yet.\n" +
      "Run `npm run build` at the repository root, then try again,\n" +
      "or run the source directly with `npx tsx server/src/cli.ts`.",
  );
  process.exit(1);
}

// cli.js runs itself on import and reads its arguments from process.argv.
await import(entry.href);
