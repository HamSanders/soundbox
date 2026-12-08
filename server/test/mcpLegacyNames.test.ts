/**
 * Tools are named `mirli.*` since the rename. The `soundbox.*` names still
 * answer, so agent configs, permission lists and skills written before it keep
 * working, but only the new names are listed. The alias reaches into the MCP
 * SDK's tool table (see mcp/names.ts), so this is the test that fails if an
 * SDK upgrade changes that.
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
import { canonicalToolName } from "../src/mcp/names.js";
import { buildMcp, MCP_TOOLS } from "../src/mcp/server.js";
import { build as buildStdio } from "../src/mcp/stdio.js";
import type { MirliService } from "../src/service.js";

let app: FastifyInstance;
let client: Client;
let dataDir: string;

beforeAll(async () => {
  dataDir = await mkdtemp(join(tmpdir(), "mirli-mcp-legacy-"));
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

describe("MCP tool names", () => {
  it("lists every tool once, under mirli.*", async () => {
    const { tools } = await client.listTools();
    expect(tools.length).toBe(MCP_TOOLS.length);
    for (const tool of tools) expect(tool.name).toMatch(/^mirli\.[a-z_]+$/);
  });

  it("answers a call by the new name and by the old soundbox.* name alike", async () => {
    const now = await client.callTool({ name: "mirli.list_sounds", arguments: {} });
    const old = await client.callTool({ name: "soundbox.list_sounds", arguments: {} });
    expect(now.isError).toBeFalsy();
    expect(old.isError).toBeFalsy();
    expect(old.content).toEqual(now.content);
  });

  it("still refuses a name that was never a tool", async () => {
    const refused = await client
      .callTool({ name: "soundbox.no_such_tool", arguments: {} })
      .then((res) => res.isError === true, () => true);
    expect(refused).toBe(true);
  });

  it("aliases the stdio bridge's tools too", async () => {
    const bridge = buildStdio();
    const tools = (bridge as unknown as { _registeredTools: Record<string, unknown> })._registeredTools;
    expect(Object.keys(tools).every((n) => n.startsWith("mirli."))).toBe(true);
    expect(tools["soundbox.generate"]).toBe(tools["mirli.generate"]);
  });

  it("maps old names to new ones and leaves the rest alone", () => {
    expect(canonicalToolName("soundbox.generate")).toBe("mirli.generate");
    expect(canonicalToolName("mirli.generate")).toBe("mirli.generate");
    expect(canonicalToolName("generate")).toBe("generate");
  });
});
