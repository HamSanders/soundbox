/**
 * Every MCP tool carries a title and an annotation that says whether it only
 * reads or may change data. Clients use the hints to decide when to ask before
 * a call, and Anthropic's plugin and connector directory rejects tools that
 * lack them. Checked on the live tool list, so a new tool registered without
 * an entry in TOOL_ANNOTATIONS fails here.
 */

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { Config } from "../src/config.js";
import { buildMcp, MCP_TOOLS, TOOL_ANNOTATIONS } from "../src/mcp/server.js";
import type { MirliService } from "../src/service.js";

let app: FastifyInstance;
let client: Client;
let dataDir: string;

beforeAll(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "soundbox-mcp-annotations-"));
  app = buildApp(new Config(dataDir), { serveUi: false });
  await app.ready();
  const svc = (app as unknown as { soundbox: MirliService }).soundbox;
  const server = buildMcp(() => svc);
  client = new Client({ name: "test", version: "0" });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
});

afterAll(async () => {
  await client?.close();
  await app?.close();
  await rm(dataDir, { recursive: true, force: true });
});

describe("tool annotations", () => {
  it("has an entry for every tool in the table and nothing else", () => {
    expect(Object.keys(TOOL_ANNOTATIONS).sort()).toEqual(MCP_TOOLS.map((t) => t.name).sort());
  });

  it("gives every listed tool a title and a read-only or destructive hint", async () => {
    const { tools } = await client.listTools();
    expect(tools.length).toBe(MCP_TOOLS.length);
    for (const tool of tools) {
      expect(tool.title, tool.name).toBeTruthy();
      const a = tool.annotations;
      expect(a, tool.name).toBeDefined();
      // Read-only, or explicitly says whether it destroys anything.
      expect(a?.readOnlyHint === true || typeof a?.destructiveHint === "boolean", tool.name).toBe(true);
    }
  });

  it("marks the tools that delete as destructive and the lookups as read-only", async () => {
    const { tools } = await client.listTools();
    const hints = Object.fromEntries(tools.map((t) => [t.name, t.annotations]));
    for (const name of [
      "soundbox.delete_sound",
      "soundbox.delete_line",
      "soundbox.remove_track",
      "soundbox.remove_device",
      "soundbox.studio_apply",
    ]) {
      expect(hints[name]?.destructiveHint, name).toBe(true);
    }
    for (const name of ["soundbox.list_sounds", "soundbox.get_story", "soundbox.search_docs"]) {
      expect(hints[name]?.readOnlyHint, name).toBe(true);
    }
    expect(hints["soundbox.generate"]).toEqual({ readOnlyHint: false, destructiveHint: false });
  });
});
