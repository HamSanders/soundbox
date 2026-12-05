/**
 * Joining the Mirli Cloud waitlist from the app: the server posts the
 * waitlist's own form and reads where it redirects.
 */

import { createServer, type Server } from "node:http";
import { mkdtemp } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildApp } from "../src/app.js";
import { joinCloudWaitlist, WaitlistUnreachable } from "../src/cloudWaitlist.js";
import { Config } from "../src/config.js";

const URL_ = "https://cloud.example.test/waitlist";

function redirectTo(location: string) {
  return vi.fn(async () => new Response(null, { status: 303, headers: { location } }));
}

describe("joinCloudWaitlist", () => {
  it("posts the email as the form would, from the form's own origin", async () => {
    const fetchFn = redirectTo("/?s=joined");
    await expect(joinCloudWaitlist("me@example.com", { url: URL_, fetch: fetchFn as unknown as typeof fetch })).resolves.toBe(
      "joined",
    );
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(URL_);
    expect(init.method).toBe("POST");
    expect(init.redirect).toBe("manual");
    expect((init.headers as Record<string, string>).origin).toBe("https://cloud.example.test");
    const body = new URLSearchParams(String(init.body));
    expect(body.get("email")).toBe("me@example.com");
    // The honeypot goes empty, so the waitlist treats this as a person.
    expect(body.get("website")).toBe("");
  });

  it("passes on invalid and busy", async () => {
    for (const s of ["invalid", "busy"] as const) {
      const fetchFn = redirectTo(`https://cloud.example.test/?s=${s}`);
      await expect(joinCloudWaitlist("x", { url: URL_, fetch: fetchFn as unknown as typeof fetch })).resolves.toBe(s);
    }
  });

  it("says it could not reach the waitlist when offline or answered oddly", async () => {
    const offline = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(
      joinCloudWaitlist("me@example.com", { url: URL_, fetch: offline as unknown as typeof fetch }),
    ).rejects.toBeInstanceOf(WaitlistUnreachable);
    const forbidden = vi.fn(async () => new Response("Forbidden", { status: 403 }));
    await expect(
      joinCloudWaitlist("me@example.com", { url: URL_, fetch: forbidden as unknown as typeof fetch }),
    ).rejects.toBeInstanceOf(WaitlistUnreachable);
  });
});

describe("POST /api/cloud/waitlist", () => {
  let app: FastifyInstance;
  let waitlist: Server;
  let answer = "joined";
  let posted: { origin?: string; body: string }[] = [];

  beforeEach(async () => {
    posted = [];
    waitlist = createServer((req, res) => {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => {
        posted.push({ origin: req.headers.origin, body });
        res.writeHead(303, { location: `/?s=${answer}` }).end();
      });
    });
    await new Promise<void>((r) => waitlist.listen(0, "127.0.0.1", r));
    const { port } = waitlist.address() as AddressInfo;
    process.env.MIRLI_CLOUD_WAITLIST_URL = `http://127.0.0.1:${port}/waitlist`;
    app = buildApp(new Config(await mkdtemp(join(tmpdir(), "soundbox-cloud-"))), { serveUi: false });
    await app.ready();
  });
  afterEach(async () => {
    delete process.env.MIRLI_CLOUD_WAITLIST_URL;
    await app.close();
    await new Promise((r) => waitlist.close(r));
  });

  it("joins and reports it", async () => {
    answer = "joined";
    const res = await app.inject({ method: "POST", url: "/api/cloud/waitlist", payload: { email: " me@example.com " } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "joined" });
    expect(posted).toHaveLength(1);
    expect(new URLSearchParams(posted[0].body).get("email")).toBe("me@example.com");
    expect(posted[0].origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
  });

  it("turns the waitlist's answers into errors the dialog can show", async () => {
    answer = "invalid";
    const bad = await app.inject({ method: "POST", url: "/api/cloud/waitlist", payload: { email: "nope@x" } });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().detail).toMatch(/email address/);
    answer = "busy";
    const busy = await app.inject({ method: "POST", url: "/api/cloud/waitlist", payload: { email: "me@example.com" } });
    expect(busy.statusCode).toBe(429);
  });

  it("refuses a missing email without asking the waitlist", async () => {
    const res = await app.inject({ method: "POST", url: "/api/cloud/waitlist", payload: {} });
    expect(res.statusCode).toBe(422);
    expect(posted).toHaveLength(0);
  });
});
