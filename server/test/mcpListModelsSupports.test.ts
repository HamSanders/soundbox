/**
 * soundbox.list_models tells an agent what each model can do.
 *
 * The server's instructions and the soundbox.generate schema both send agents
 * to `supports.lyrics` / `supports.extend` / `supports.cover` in list_models
 * before they pass `lyrics` or an `edit`. The summary left `supports` out, so
 * the check they were told to make had nothing to read. Driven through a real
 * MCP client, on the HTTP-transport server and the stdio bridge alike.
 */

import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { Config } from "../src/config.js";
import { buildMcp } from "../src/mcp/server.js";
import { build as buildStdio } from "../src/mcp/stdio.js";
import { DEFAULT_SUPPORTS } from "../src/schemas.js";
import { MirliService } from "../src/service.js";

/** What an agent has to be able to read before calling soundbox.generate. */
const KEYS = ["negative_prompt", "seed", "lyrics", "extend", "cover", "repaint"] as const;

async function connect(server: McpServer): Promise<Client> {
  const client = new Client({ name: "test", version: "0" });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  return client;
}

async function listModels(client: Client): Promise<any[]> {
  const res = (await client.callTool({ name: "soundbox.list_models", arguments: {} })) as {
    content: { type: string; text: string }[];
    isError?: boolean;
  };
  const text = res.content.map((c) => c.text).join("");
  if (res.isError) throw new Error(text);
  return JSON.parse(text);
}

describe("soundbox.list_models over MCP", () => {
  let svc: MirliService;
  let dataDir: string;
  let client: Client;

  beforeAll(async () => {
    dataDir = await mkdtemp(join(tmpdir(), "mirli-mcp-supports-"));
    svc = new MirliService(new Config(dataDir));
    client = await connect(buildMcp(() => svc));
  });

  afterAll(async () => {
    await client.close();
    await svc.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  it("reports each model's capabilities as the catalog declares them", async () => {
    const full = new Map((await svc.listModels()).map((m) => [m.id, m]));
    const listed = await listModels(client);
    expect(listed.length).toBe(full.size);
    for (const model of listed) {
      const declared = full.get(model.id)!.supports;
      expect(Object.keys(model.supports).sort()).toEqual([...KEYS].sort());
      for (const key of KEYS) expect(model.supports[key]).toBe(declared[key]);
    }
  });

  it("answers the checks the instructions tell an agent to make", async () => {
    const byId = Object.fromEntries((await listModels(client)).map((m) => [m.id, m]));

    // "ACE-Step yes, MiniMax Music 3 no", in the instructions' own words.
    expect(byId["audiocpp-ace-step"].supports).toMatchObject({
      lyrics: true,
      extend: true,
      cover: true,
      repaint: true,
    });
    expect(byId["audiocpp-minimax-music3"].supports).toMatchObject({
      lyrics: true,
      extend: false,
      cover: false,
    });
    // A sound-effects model takes none of them.
    expect(byId["audiocpp-stable-audio-3-sfx"].supports).toMatchObject({
      lyrics: false,
      extend: false,
      cover: false,
      repaint: false,
    });
  });
});

describe("soundbox.list_models over the stdio bridge", () => {
  let client: Client;

  beforeAll(async () => {
    // The bridge only talks HTTP to a running server; script that server.
    const model = (id: string, supports: Record<string, boolean>) => ({
      id,
      name: id,
      vendor: "test",
      status: "installed",
      license: { name: "MIT", commercial: "yes", url: "" },
      max_duration_s: 30,
      sample_rate: 44100,
      supports: { ...DEFAULT_SUPPORTS, ...supports },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: URL | string) => {
        const url = new URL(String(input));
        const body =
          url.pathname === "/api/models"
            ? [
                model("songs", { lyrics: true, extend: true, cover: true, repaint: true }),
                model("effects", { negative_prompt: true }),
              ]
            : {}; // call reporting: best-effort, content irrelevant
        return new Response(JSON.stringify(body), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }),
    );
    client = await connect(buildStdio());
  });

  afterAll(async () => {
    await client.close();
    vi.unstubAllGlobals();
  });

  it("passes the same capabilities through", async () => {
    const byId = Object.fromEntries((await listModels(client)).map((m) => [m.id, m]));
    expect(byId.songs.supports).toEqual({
      negative_prompt: false,
      seed: true,
      lyrics: true,
      extend: true,
      cover: true,
      repaint: true,
    });
    expect(byId.effects.supports).toEqual({
      negative_prompt: true,
      seed: true,
      lyrics: false,
      extend: false,
      cover: false,
      repaint: false,
    });
  });
});
