#!/usr/bin/env node
/**
 * What npm links as the `mirli-mcp` command (`soundbox-mcp` is the same file under its old name): the stdio MCP bridge.
 *
 * Tracked for the same reason as `mirli.js` next to it — the bridge itself
 * is `dist/mcp/stdio.js`, which a fresh clone does not have at install time.
 *
 * Everything this prints goes to stderr: stdout belongs to the MCP protocol.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const entry = new URL("../dist/mcp/stdio.js", import.meta.url);

if (!existsSync(fileURLToPath(entry))) {
  console.error(
    "mirli-mcp: the server has not been built yet.\n" +
      "Run `npm run build` at the repository root, then try again.",
  );
  process.exit(1);
}

// stdio.js only starts itself when it is the script node was given, which
// here is this file, so start it by hand.
const { main } = await import(entry.href);
await main();
