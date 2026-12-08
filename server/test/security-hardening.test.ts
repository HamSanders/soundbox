/**
 * Regression tests for the code-scanning fixes: URL import's pinned,
 * address-checked fetch (CodeQL js/request-forgery), find/replace pattern
 * building (js/regex-injection), the enhance prompt's variation count
 * (js/resource-exhaustion) and profile slugs (js/polynomial-redos).
 *
 * No network: the only server is a loopback fixture started here, and host
 * names resolve through an injected table.
 */

import type { LookupAddress } from "node:dns";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { guardedFetch, guardedLookup } from "../src/audiobook/import/net-guard.js";
import { fetchDocument } from "../src/audiobook/import/url.js";
import { assertSafeRegex, MAX_FIND_LENGTH, replacePattern } from "../src/audiobook/service.js";
import {
  buildDraftMessages,
  buildEnhanceMessages,
  clampVariations,
  enhanceResponseFormat,
  MAX_VARIATIONS,
  maxTokensFor,
} from "../src/llm/enhance.js";
import { slugify } from "../src/profiles.js";

let server: Server;
let port: number;
let hits = 0;
beforeAll(async () => {
  server = createServer((_req, res) => {
    hits++;
    res.writeHead(200, { "content-type": "text/html" });
    res.end("<p>loopback fixture</p>");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => new Promise<void>((r) => server.close(() => r())));

type Cb = (err: NodeJS.ErrnoException | null, a: LookupAddress[]) => void;

describe("guardedFetch (request forgery)", () => {
  it("refuses loopback and metadata literals without resolving or connecting", async () => {
    let resolved = 0;
    const resolver = (_h: string, _o: unknown, cb: Cb) => {
      resolved++;
      cb(null, [{ address: "93.184.216.34", family: 4 }]);
    };
    const f = guardedFetch(guardedLookup(resolver, {}));
    const before = hits;
    for (const u of [
      `http://127.0.0.1:${port}/`,
      "http://169.254.169.254/latest/meta-data/",
      `http://[::1]:${port}/`,
      `http://[::ffff:127.0.0.1]:${port}/`,
      "http://[::ffff:a9fe:a9fe]/",
    ]) {
      await expect(f(u), u).rejects.toThrow(/private or local/);
    }
    expect(resolved).toBe(0);
    expect(hits).toBe(before);
  });

  it("refuses non-http schemes before any socket opens", async () => {
    const f = guardedFetch(guardedLookup(() => {}, {}));
    await expect(f("file:///etc/passwd")).rejects.toThrow(/scheme/);
    await expect(f("ftp://example.com/")).rejects.toThrow(/scheme/);
  });

  it("pins the vetted address: a rebinding resolver is asked once, and its first answer is used", async () => {
    // First answer: the (opted-in) fixture. Every later answer: an address
    // that would hang. A guard that resolved again at connect time would
    // either ask twice or time out.
    let calls = 0;
    const resolver = (_h: string, _o: unknown, cb: Cb) => {
      calls++;
      cb(null, [{ address: calls === 1 ? "127.0.0.1" : "203.0.113.1", family: 4 }]);
    };
    const env = { MIRLI_IMPORT_PRIVATE_HOSTS: "nas.example" };
    const res = await guardedFetch(guardedLookup(resolver, env))(`http://nas.example:${port}/x`);
    expect(await res.text()).toContain("loopback fixture");
    expect(calls).toBe(1);
  });

  it("a name resolving to a blocked address is refused before connecting", async () => {
    const before = hits;
    for (const ip of ["127.0.0.1", "169.254.169.254", "::ffff:127.0.0.1", "fd00:ec2::254"]) {
      const resolver = (_h: string, _o: unknown, cb: Cb) => cb(null, [{ address: ip, family: ip.includes(":") ? 6 : 4 }]);
      await expect(guardedFetch(guardedLookup(resolver, {}))(`http://evil.example:${port}/`), ip).rejects.toThrow(
        /private or local/,
      );
    }
    expect(hits).toBe(before);
  });

  it("refuses a redirect hop to 127.0.0.1 or 169.254.169.254 on the real fetcher", async () => {
    for (const target of [`http://127.0.0.1:${port}/`, "http://169.254.169.254/latest/meta-data/"]) {
      const hop = createServer((_req, res) => {
        res.writeHead(302, { location: target });
        res.end();
      });
      await new Promise<void>((r) => hop.listen(0, "127.0.0.1", r));
      const hopPort = (hop.address() as AddressInfo).port;
      const resolver = (_h: string, _o: unknown, cb: Cb) => cb(null, [{ address: "127.0.0.1", family: 4 }]);
      // The first hop is allowed by name; the redirect target is not.
      const env = { MIRLI_IMPORT_PRIVATE_HOSTS: "start.example" };
      const before = hits;
      try {
        await expect(
          fetchDocument(`http://start.example:${hopPort}/`, { fetch: guardedFetch(guardedLookup(resolver, env)), env }),
        ).rejects.toMatchObject({ status: 403 });
        expect(hits).toBe(before);
      } finally {
        await new Promise<void>((r) => hop.close(() => r()));
      }
    }
  });
});

/** Assemble a pattern from pieces at run time, so the hostile shapes below
 *  exist only as test data, never as regex literals in the repository. */
const pat = (...parts: string[]) => parts.join("");

describe("replacePattern (regex injection)", () => {
  it("treats metacharacters in plain find text literally", () => {
    for (const find of ["a.b", "(x)+", "[abc]", "a|b", "^$", "\\d", "1+1=2?", pat("(a", "+)", "+$")]) {
      const re = replacePattern({ find, replace: "" });
      expect(re.test(find), find).toBe(true);
      re.lastIndex = 0;
    }
    expect(replacePattern({ find: "a|b", replace: "" }).test("a")).toBe(false);
  });

  it("only reads find as a regex when asked, and refuses catastrophic shapes", () => {
    expect(replacePattern({ find: "colou?r", replace: "", regex: true }).test("color")).toBe(true);
    expect(replacePattern({ find: "(\\d+)-(\\d+)", replace: "", regex: true }).test("1-2")).toBe(true);
    const bads = [
      pat("(a", "+)", "+$"),
      pat("(a", "*)", "*"),
      pat("(a|", "aa)", "+"),
      pat("(\\w+", "\\s?)", "*$"),
      pat("(a)", "\\1"),
      pat("(?<x>a)", "\\k<x>"),
      pat("((ab)", "*c)", "+"),
    ];
    for (const bad of bads) {
      expect(() => assertSafeRegex(bad), bad).toThrow();
      expect(() => replacePattern({ find: bad, replace: "", regex: true }), bad).toThrow();
    }
    // Character classes and escaped parens are not groups.
    expect(() => assertSafeRegex("[(+)]+\\(x+\\)+")).not.toThrow();
  });

  it("caps the find text", () => {
    expect(() => replacePattern({ find: "x".repeat(MAX_FIND_LENGTH + 1), replace: "" })).toThrow(/too long/);
    expect(() => replacePattern({ find: "x".repeat(201), replace: "", regex: true })).toThrow(/too long/);
  });
});

describe("enhance variation count (resource exhaustion)", () => {
  it("clamps huge, negative and non-finite counts", () => {
    expect(clampVariations(1e9)).toBe(MAX_VARIATIONS);
    expect(clampVariations(2 ** 32)).toBe(MAX_VARIATIONS);
    expect(clampVariations(-3)).toBe(1);
    expect(clampVariations(Number.NaN)).toBe(1);
    expect(clampVariations(3.7)).toBe(3);
  });

  it("never builds a prompt or schema sized by an unbounded n", () => {
    const input = { prompt: "door", n: 1e9 };
    const [system] = buildEnhanceMessages(input);
    expect(system!.content.length).toBeLessThan(10_000);
    expect(system!.content).toContain(`Produce ${MAX_VARIATIONS} distinct`);
    const brief = {
      genre: "",
      mood: "",
      tempo: "",
      instrumentation: [],
      vocals: "",
      structure: "",
      production: "",
    } as unknown as Parameters<typeof buildDraftMessages>[1];
    const [draft] = buildDraftMessages({ ...input, category: "music" }, brief);
    expect(draft!.content.length).toBeLessThan(20_000);
    const schema = JSON.stringify(enhanceResponseFormat(1e9));
    expect(schema).toContain(`"maxItems":${MAX_VARIATIONS}`);
    expect(maxTokensFor(1e9)).toBe(120 * MAX_VARIATIONS);
  });
});

describe("slugify (polynomial ReDoS)", () => {
  it("keeps the old output", () => {
    expect(slugify("Demo Library")).toBe("demo-library");
    expect(slugify("  STG!! ")).toBe("stg");
    expect(slugify("--a--b--")).toBe("a-b");
    expect(slugify("日本語")).toBe("profile");
    expect(slugify(`${"a".repeat(39)} b`)).toBe("a".repeat(39));
    expect(slugify("x".repeat(100))).toHaveLength(40);
  });

  it("finishes fast on a long run of dashes", () => {
    const start = performance.now();
    expect(slugify(`a${"-".repeat(200_000)}`)).toBe("a");
    expect(slugify(`${"-".repeat(200_000)}a`)).toBe("profile");
    expect(performance.now() - start).toBeLessThan(200);
  });
});
