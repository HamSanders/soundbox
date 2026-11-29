/**
 * Live calls: the call registry, call tokens, the character store (Santa and
 * Rosa built in) and the /api/calls + /api/characters routes, against stand-in
 * workers and a stand-in Mirli Cloud gateway.
 */

import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../src/app.js";
import { CharacterStore, SANTA_PERSONA, SPOKEN, callPersona } from "../src/calls/characters.js";
import { BackendStore, callVoiceClip, CALL_VOICE_MAX_S } from "../src/calls/cloud.js";
import * as dsp from "../src/audio/dsp.js";
import { packSpec } from "../src/calls/packs.js";
import { CallBusyError, CallRegistry } from "../src/calls/registry.js";
import { signCallToken, verifyCallToken } from "../src/calls/token.js";
import { Config } from "../src/config.js";

const SECRET = "calls-test-secret";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC", "base64");

describe("call registry", () => {
  it("one call at a time; a lapsed call frees the slot and is counted to its last beat plus grace", () => {
    const clock = { t: 1000 };
    const reg = new CallRegistry({ heartbeatTimeoutS: 30, now: () => clock.t });
    const a = reg.create("video", "santa");
    expect(() => reg.create("voice", null)).toThrow(CallBusyError);
    clock.t += 20;
    reg.heartbeat(a.id);
    clock.t += 100;
    expect(reg.create("voice", null).id).toMatch(/^c_/);
    expect(reg.ledger()[0]).toMatchObject({ call: a.id, reason: "lapsed", seconds: 50 });
  });
});

describe("call tokens", () => {
  it("verify, expire, and refuse a wrong audience or secret", () => {
    const t = signCallToken({ call: "c_1", aud: ["face"] }, SECRET, 10, 1000);
    expect(verifyCallToken(t, SECRET, "face", 1005).call).toBe("c_1");
    expect(() => verifyCallToken(t, SECRET, "voice", 1005)).toThrow(/audience/);
    expect(() => verifyCallToken(t, "other", "face", 1005)).toThrow(/signature/);
    expect(() => verifyCallToken(t, SECRET, "face", 1020)).toThrow(/expired/);
  });

  it("match the voice worker's implementation (live/voice/lib/call-token.mjs)", async () => {
    // @ts-expect-error plain JS module of the worker
    const worker = await import("../../live/voice/lib/call-token.mjs");
    const t = signCallToken({ call: "c_js", aud: ["voice"] }, SECRET, 60);
    expect(worker.verify(t, SECRET, { aud: "voice" }).call).toBe("c_js");
  });

  it("match the face worker's Python implementation", () => {
    const faceDir = resolve(__dirname, "..", "..", "spikes", "realtime-face");
    const t = signCallToken({ call: "c_py", aud: ["face"] }, SECRET, 60);
    const out = execFileSync(process.env.PYTHON || "python", ["-c",
      `import sys; sys.path.insert(0, ${JSON.stringify(faceDir)}); import call_token as c; print(c.verify(${JSON.stringify(t)}, ${JSON.stringify(SECRET)}, aud="face")["call"])`,
    ], { encoding: "utf8" }).trim();
    expect(out).toBe("c_py");
  });
});

describe("character store", () => {
  it("has Santa built in, with his persona and portrait, and can't delete him", async () => {
    const dir = await mkdtemp(join(tmpdir(), "mirli-chars-"));
    const store = new CharacterStore(dir);
    const list = await store.list();
    expect(list[0]).toMatchObject({ id: "santa", name: "Santa", builtin: true });
    expect(list[0]!.persona).toBe(SANTA_PERSONA);
    expect(store.portraitPath("santa")).toMatch(/portrait\.jpg$/);
    await expect(store.remove("santa")).rejects.toThrow(/Built-in/);
    await rm(dir, { recursive: true, force: true });
  });

  it("finds a pack copied into the folder, and refuses paths that escape it", async () => {
    const dir = await mkdtemp(join(tmpdir(), "mirli-chars-"));
    const store = new CharacterStore(dir);
    const c = await store.create({ name: "Rosa", portrait: { bytes: PNG, ext: "png" } });
    expect(c.id).toMatch(/^rosa-[0-9a-f]{6}$/);
    expect(c.persona).toMatch(/You are Rosa/);
    await mkdir(join(store.folder(c.id), "pack"), { recursive: true });
    await writeFile(join(store.folder(c.id), "pack", "manifest.json"), JSON.stringify({ poses: {}, clips: [] }));
    expect((await store.get(c.id)).pack.status).toBe("ready");
    expect(() => store.packFile(c.id, "../character.json")).toThrow();
    expect(() => store.folder("../x")).toThrow();
    await rm(dir, { recursive: true, force: true });
  });

  it("creates a character without a portrait, finds it by name, and refuses bad ids", async () => {
    const dir = await mkdtemp(join(tmpdir(), "mirli-chars-"));
    const store = new CharacterStore(dir);
    const c = await store.create({ name: "Dale" });
    expect(c.id).toMatch(/^dale-[0-9a-f]{6}$/);
    expect(c.persona).toMatch(/You are Dale/);
    expect(store.view(c).portrait_url).toBeNull();
    expect((await store.find("DALE")).id).toBe(c.id);
    expect((await store.find(c.id)).name).toBe("Dale");
    expect(() => store.folder("../x")).toThrow();
    await rm(dir, { recursive: true, force: true });
  });

  it("adds the spoken rule to a persona once", () => {
    expect(callPersona("You are X.")).toBe(`You are X.\n\n${SPOKEN}`);
    expect(callPersona(callPersona("You are X."))).toBe(`You are X.\n\n${SPOKEN}`);
  });

  it("builds an avatar-creator spec from a character", async () => {
    const spec = packSpec({ id: "rosa-1", name: "Rosa", persona: "p", voice_id: null, builtin: false, created_at: "", pack: { status: "none", provider: null, clips: 0, error: null, progress: null } }, "portrait.png");
    expect(spec.portrait.image).toBe("portrait.png");
    expect(spec.poses.talk.edit).toBeNull();
    expect(spec.clips.every((c) => spec.poses[c.from as keyof typeof spec.poses] && spec.poses[c.to as keyof typeof spec.poses])).toBe(true);
    expect(spec.clips.some((c) => c.kind === "reaction" && (c as { tags?: string[] }).tags?.includes("thinking"))).toBe(true);
  });
});

/** Stand-in voice and face workers: just the HTTP endpoints the server calls. */
function fakeWorkers() {
  const seen: { path: string; method: string; auth?: string; crop?: string }[] = [];
  const srv = http.createServer((req, res) => {
    seen.push({ path: req.url!, method: req.method!, auth: req.headers.authorization, crop: req.headers["x-crop"] as string | undefined });
    req.resume();
    const json = (b: unknown) => res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(b));
    if (req.url === "/voices") return json([{ id: "v1", name: "Voice one" }, { id: "v-santa", name: "Santa" }]);
    if (req.url === "/readyz") return json({ ready: true });
    if (req.url === "/stats") return json({ engine: "fake", ready: true });
    if (req.url === "/faces" && req.method === "POST") return json({ id: "santa-abc" });
    if (req.url === "/face") return json({ current: "santa-abc" });
    if (req.url === "/engine") return json({ current: "musetalk", switching: null, available: [{ id: "musetalk", name: "MuseTalk 1.5", installed: true }, { id: "lite", name: "x", installed: true }] });
    if (req.url?.startsWith("/internal/calls/")) return json({ ended: true });
    res.writeHead(404).end();
  });
  return { srv, seen };
}

describe("/api/calls and /api/characters", () => {
  let app: FastifyInstance;
  let dataDir: string;
  const w = fakeWorkers();
  const h = { "x-soundbox": "1" };

  beforeAll(async () => {
    await new Promise<void>((r) => w.srv.listen(0, "127.0.0.1", r));
    const url = `http://127.0.0.1:${(w.srv.address() as AddressInfo).port}`;
    Object.assign(process.env, { MIRLI_CALLS: "1", MIRLI_CALL_SECRET: SECRET, MIRLI_CALL_VOICE_URL: url, MIRLI_CALL_FACE_URL: url });
    dataDir = await mkdtemp(join(tmpdir(), "mirli-calls-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
  });
  afterAll(async () => {
    await app.close();
    w.srv.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  it("reports the workers and the voice worker's voices", async () => {
    expect((await app.inject({ method: "GET", url: "/api/calls/status" })).json()).toMatchObject({ mode: "local", voice: true, active_calls: 0 });
    expect((await app.inject({ method: "GET", url: "/api/calls/voices" })).json().voices).toHaveLength(2);
  });

  it("lists Santa and serves his portrait", async () => {
    const r = await app.inject({ method: "GET", url: "/api/characters" });
    const santa = r.json().characters[0];
    expect(santa).toMatchObject({ id: "santa", portrait_url: "/api/characters/santa/portrait", pack_url: null });
    const img = await app.inject({ method: "GET", url: santa.portrait_url });
    expect(img.headers["content-type"]).toBe("image/jpeg");
  });

  it("a video call with Santa: puts his portrait on the face, hands out signed socket URLs, and ends on both workers", async () => {
    const r = await app.inject({ method: "POST", url: "/api/calls", payload: { mode: "video", character: "santa" } });
    expect(r.statusCode).toBe(201);
    const g = r.json();
    expect(g.ws_url).toMatch(/^ws:\/\/127\.0\.0\.1:\d+\/ws$/);
    expect(g.face_ws_url).toMatch(/\/ws$/);
    expect(g).toMatchObject({ mode: "video", character: "santa", name: "Santa" });
    expect(g.persona).toBe(callPersona(SANTA_PERSONA));
    expect(g.voice_id).toBe("v-santa"); // a character with no voice picks up a voice of the same name
    expect(verifyCallToken(g.token, SECRET, "face").call).toBe(g.call_id);
    expect(w.seen.some((s) => s.path === "/faces" && s.method === "POST" && s.auth?.startsWith("Bearer "))).toBe(true);

    const beat = await app.inject({ method: "POST", url: `/api/calls/${g.call_id}/heartbeat`, headers: { "x-soundbox": "1" } });
    expect(beat.json(), beat.body).toHaveProperty("token");
    const end = await app.inject({ method: "DELETE", url: `/api/calls/${g.call_id}`, headers: { "x-soundbox": "1" } });
    expect(end.json()).toMatchObject({ call: g.call_id, character: "santa", reason: "hangup" });
    expect(w.seen.filter((s) => s.path === `/internal/calls/${g.call_id}/end`)).toHaveLength(2);
    expect((await app.inject({ method: "DELETE", url: `/api/calls/${g.call_id}`, headers: { "x-soundbox": "1" } })).statusCode).toBe(404);
  });

  it("calling again ends a call that was left open (a dropped page) instead of refusing", async () => {
    const first = (await app.inject({ method: "POST", url: "/api/calls", payload: { mode: "voice" } })).json();
    const second = await app.inject({ method: "POST", url: "/api/calls", payload: { mode: "voice" } });
    expect(second.statusCode).toBe(201);
    expect(w.seen.some((s) => s.path === `/internal/calls/${first.call_id}/end`)).toBe(true);
    const oldBeat = await app.inject({ method: "POST", url: `/api/calls/${first.call_id}/heartbeat`, headers: { "x-soundbox": "1" } });
    expect(oldBeat.statusCode).toBe(404);
    await app.inject({ method: "DELETE", url: `/api/calls/${second.json().call_id}`, headers: { "x-soundbox": "1" } });
  });

  it("a call with no mode is a voice call (what an integration sends), by character name; with no character it is Mirli", async () => {
    const r = await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { character: "Santa" } });
    expect(r.statusCode, r.body).toBe(201);
    const g = r.json();
    expect(g).toMatchObject({ mode: "voice", character: "santa", name: "Santa", voice_id: "v-santa", face_ws_url: null });
    expect(g.persona).toBe(callPersona(SANTA_PERSONA));
    expect(verifyCallToken(g.token, SECRET, "voice").call).toBe(g.call_id);
    const end = await app.inject({ method: "DELETE", url: `/api/calls/${g.call_id}`, headers: h });
    expect(end.json()).toMatchObject({ call: g.call_id, character: "santa", reason: "hangup" });
    expect(w.seen.find((s) => s.path === `/internal/calls/${g.call_id}/end`)?.auth).toMatch(/^Bearer /);

    const m = (await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: {} })).json();
    expect(m).toMatchObject({ mode: "voice", character: null, name: "Mirli", voice_id: null });
    expect(m.persona).toMatch(/You are Mirli/);
    await app.inject({ method: "DELETE", url: `/api/calls/${m.call_id}`, headers: h });
  });

  it("creates a character with no portrait, edits it and switches to it mid-call; a video call asks for a portrait; deletes it after", async () => {
    const created = await app.inject({ method: "POST", url: "/api/characters", headers: h, payload: { name: "Dale", persona: "You are Dale.", voice_id: "v1" } });
    expect(created.statusCode).toBe(201);
    const dale = created.json();
    expect(dale.portrait_url).toBeNull();
    const noFace = await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { mode: "video", character: dale.id } });
    expect(noFace.statusCode).toBe(400);
    expect(noFace.json().error.code).toBe("no_portrait");
    expect((await app.inject({ method: "GET", url: "/api/calls/status" })).json().active_calls).toBe(0);

    const withPic = await app.inject({ method: "PATCH", url: `/api/characters/${dale.id}`, headers: h, payload: { image: `data:image/png;base64,${PNG.toString("base64")}` } });
    expect(withPic.json().portrait_url).toBe(`/api/characters/${dale.id}/portrait`);

    const g = (await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: {} })).json();
    const sw = await app.inject({ method: "POST", url: `/api/calls/${g.call_id}/character`, headers: h, payload: { character: "dale" } });
    expect(sw.json()).toMatchObject({ character: dale.id, name: "Dale", voice_id: "v1", persona: callPersona("You are Dale.") });
    expect((await app.inject({ method: "DELETE", url: `/api/calls/${g.call_id}`, headers: h })).json().character).toBe(dale.id);

    expect((await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { character: "nobody" } })).statusCode).toBe(404);
    expect((await app.inject({ method: "DELETE", url: `/api/characters/${dale.id}`, headers: h })).statusCode).toBe(204);
    expect((await app.inject({ method: "DELETE", url: "/api/characters/santa", headers: h })).statusCode).toBe(409);
  });

  it("creates a character from an upload, calls it by voice with its persona, and uses a pack's talk-still crop for video", async () => {
    const created = await app.inject({ method: "POST", url: "/api/characters", payload: {
      name: "Rosa", persona: "You are Rosa.", voice_id: "v1", image: `data:image/png;base64,${PNG.toString("base64")}`,
    } });
    expect(created.statusCode).toBe(201);
    const rosa = created.json();
    const v = (await app.inject({ method: "POST", url: "/api/calls", payload: { mode: "voice", character: rosa.id } })).json();
    expect(v).toMatchObject({ face_ws_url: null, persona: callPersona("You are Rosa."), voice_id: "v1" });
    await app.inject({ method: "DELETE", url: `/api/calls/${v.call_id}`, headers: { "x-soundbox": "1" } });

    const folder = join(dataDir, "characters", rosa.id, "pack");
    await mkdir(join(folder, "stills"), { recursive: true });
    await writeFile(join(folder, "stills", "talk.png"), PNG);
    await writeFile(join(folder, "manifest.json"), JSON.stringify({ talkPose: "talk", poses: { talk: { still: "stills/talk.png", faceBox: { x: 10, y: 20, size: 300 } } }, clips: [] }));
    const got = (await app.inject({ method: "GET", url: `/api/characters/${rosa.id}` })).json();
    expect(got.pack.status).toBe("ready");
    expect(got.pack_url).toBe(`/api/characters/${rosa.id}/pack/manifest.json`);
    const vid = (await app.inject({ method: "POST", url: "/api/calls", payload: { mode: "video", character: rosa.id } })).json();
    expect(w.seen.filter((s) => s.path === "/faces").pop()?.crop).toBe("10,20,300");
    await app.inject({ method: "DELETE", url: `/api/calls/${vid.call_id}`, headers: { "x-soundbox": "1" } });
    expect((await app.inject({ method: "GET", url: `/api/characters/${rosa.id}/pack/..%2Fcharacter.json` })).statusCode).toBe(404);
  });

  it("refuses cloud pack rendering without spending, and says when ComfyUI isn't there", async () => {
    const c = await app.inject({ method: "POST", url: "/api/characters/santa/pack", payload: { provider: "cloud" } });
    expect(c.statusCode).toBe(501);
    const l = await app.inject({ method: "POST", url: "/api/characters/santa/pack", payload: { provider: "local", comfy_url: "http://127.0.0.1:9" } });
    expect(l.statusCode).toBe(503);
    expect(l.json().error.message).toMatch(/ComfyUI/);
  });

  it("warming is a no-op on this computer", async () => {
    const r = await app.inject({ method: "POST", url: "/api/calls/warm", headers: { "x-soundbox": "1" }, payload: { mode: "voice" } });
    expect(r.json()).toEqual({ mode: "voice", line: "local" });
  });

  it("hides the face model alias", async () => {
    const m = (await app.inject({ method: "GET", url: "/api/calls/face-models" })).json();
    expect(m.available.map((x: { id: string }) => x.id)).toEqual(["musetalk"]);
  });
});

describe("calls on Mirli Cloud (stand-in gateway and pod)", () => {
  let app: FastifyInstance;
  let dataDir: string;
  const seen: { method: string; path: string; auth?: string; crop?: string; body?: any; voice?: string; bytes?: number }[] = [];
  const gw = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => (raw += d));
    req.on("end", () => {
      const body = req.headers["content-type"]?.includes("json") && raw ? JSON.parse(raw) : undefined;
      seen.push({ method: req.method!, path: req.url!, auth: req.headers.authorization, crop: req.headers["x-crop"] as string | undefined, body, voice: req.headers["x-voice-id"] as string | undefined, bytes: raw.length });
      const port = (gw.address() as AddressInfo).port;
      const json = (s: number, b: unknown) => res.writeHead(s, { "Content-Type": "application/json" }).end(JSON.stringify(b));
      if (req.headers.authorization !== "Bearer dev-token" && !req.url!.startsWith("/facesrv") && req.url !== "/voices" && req.url !== "/v1/health") return json(401, { error: { code: "unauthorized", message: "Sign in" } });
      if (req.url === "/v1/health") return json(200, { ok: true });
      if (req.url === "/v1/calls" && req.method === "POST") return json(201, {
        call_id: "c_cloud1", mode: body.mode, ws_url: `ws://127.0.0.1:${port}/ws`, face_ws_url: body.mode === "video" ? `ws://127.0.0.1:${port}/facesrv/ws` : null,
        token: "pod-call-token", expires: 0, heartbeat_s: 10, persona: body.persona, voice_id: body.voice_id,
      });
      if (req.url === "/v1/calls/warm" && req.method === "POST") return json(200, { mode: body.mode, line: "warming" });
      if (req.url === "/v1/calls/c_cloud1/heartbeat") return json(200, { expires: 1, token: "pod-call-token-2", minutes_left_s: 240 });
      if (req.url === "/v1/calls/c_cloud1" && req.method === "DELETE") return json(200, { minutes: 1, credits: 2 });
      if (req.url === "/voices" && req.method === "POST") return json(200, { id: req.headers["x-voice-id"], name: "x" });
      if (req.url === "/facesrv/faces") return json(200, { id: "santa-x" });
      if (req.url === "/facesrv/face") return json(200, { current: "santa-x" });
      json(404, {});
    });
  });
  const h = { "x-soundbox": "1" };

  beforeAll(async () => {
    await new Promise<void>((r) => gw.listen(0, "127.0.0.1", r));
    process.env.MIRLI_CALLS = "1";
    dataDir = await mkdtemp(join(tmpdir(), "mirli-calls-cloud-"));
    app = buildApp(new Config(dataDir), { serveUi: false });
    await app.ready();
  });
  afterAll(async () => {
    await app.close();
    gw.close();
    await rm(dataDir, { recursive: true, force: true });
  });

  it("switches the back end without ever showing the token", async () => {
    const url = `http://127.0.0.1:${(gw.address() as AddressInfo).port}`;
    const r = await app.inject({ method: "PUT", url: "/api/calls/backend", headers: h, payload: { mode: "cloud", url, token: "dev-token" } });
    expect(r.json()).toEqual({ mode: "cloud", url, signed_in: true });
    expect(JSON.stringify((await app.inject({ method: "GET", url: "/api/calls/backend" })).json())).not.toContain("dev-token");
    const s = (await app.inject({ method: "GET", url: "/api/calls/status" })).json();
    expect(s).toMatchObject({ mode: "cloud", voice: true, face: { engine: "musetalk" } });
  });

  it("opening a call screen warms the cloud line", async () => {
    const r = await app.inject({ method: "POST", url: "/api/calls/warm", headers: h, payload: { mode: "video" } });
    expect(r.json()).toEqual({ mode: "video", line: "warming" });
    expect(seen.find((x) => x.path === "/v1/calls/warm")).toMatchObject({ auth: "Bearer dev-token", body: { mode: "video" } });
  });

  it("a video call with Santa goes through the gateway, his portrait goes to the pod, and hang-up ends it there", async () => {
    const r = await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { mode: "video", character: "santa" } });
    expect(r.statusCode).toBe(201);
    expect(r.json()).toMatchObject({ call_id: "c_cloud1", character: "santa", name: "Santa", token: "pod-call-token", persona: callPersona(SANTA_PERSONA) });
    expect(seen.find((x) => x.path === "/v1/calls")).toMatchObject({ auth: "Bearer dev-token", body: { mode: "video", character: "santa" } });
    expect(seen.find((x) => x.path === "/facesrv/faces")?.auth).toBe("Bearer pod-call-token");
    expect(seen.some((x) => x.path === "/facesrv/face")).toBe(true);
    const beat = (await app.inject({ method: "POST", url: "/api/calls/c_cloud1/heartbeat", headers: h })).json();
    expect(beat).toMatchObject({ token: "pod-call-token-2", minutes_left_s: 240 });
    expect((await app.inject({ method: "DELETE", url: "/api/calls/c_cloud1", headers: h })).statusCode).toBe(200);
    expect(seen.some((x) => x.method === "DELETE" && x.path === "/v1/calls/c_cloud1")).toBe(true);
  });

  it("offers your saved voices (and the shipped ones), and picking one sends its clip to the call's worker", async () => {
    const SR = 24000;
    const v = (app as any).soundbox.createVoice({ name: "Nora", kind: "clone" },
      { audio: [Float32Array.from({ length: SR }, (_, i) => 0.3 * Math.sin(i / 10))], sampleRate: SR });
    const list = (await app.inject({ method: "GET", url: "/api/calls/voices" })).json().voices;
    expect(list).toEqual([{ id: v.id, name: "Nora" }, { id: "builtin-brit", name: "Brit" }, { id: "santa", name: "Santa" }]);
    expect((await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { mode: "voice" } })).statusCode).toBe(201);
    const r = await app.inject({ method: "POST", url: "/api/calls/c_cloud1/voice", headers: h, payload: { voice_id: v.id } });
    expect(r.json()).toEqual({ voice_id: v.id });
    const up = seen.find((x) => x.path === "/voices");
    expect(up).toMatchObject({ method: "POST", auth: "Bearer pod-call-token", voice: v.id });
    expect(up!.bytes).toBeGreaterThan(1000);
    // Santa is baked into the worker: nothing to send.
    const before = seen.length;
    await app.inject({ method: "POST", url: "/api/calls/c_cloud1/voice", headers: h, payload: { voice_id: "santa" } });
    expect(seen.slice(before).some((x) => x.path === "/voices")).toBe(false);
    // Rosa's shipped voice goes to the worker like any of yours.
    await app.inject({ method: "POST", url: "/api/calls/c_cloud1/voice", headers: h, payload: { voice_id: "builtin-brit" } });
    expect(seen.slice(before).find((x) => x.path === "/voices")).toMatchObject({ voice: "builtin-brit" });
    await app.inject({ method: "DELETE", url: "/api/calls/c_cloud1", headers: h });
  });

  it("says so when not signed in to Mirli Cloud", async () => {
    await app.inject({ method: "PUT", url: "/api/calls/backend", headers: h, payload: { token: "" } });
    const r = await app.inject({ method: "POST", url: "/api/calls", headers: h, payload: { mode: "voice" } });
    expect(r.statusCode).toBe(401);
    expect(r.json().error.message).toMatch(/Sign in to Mirli Cloud/);
    await app.inject({ method: "PUT", url: "/api/calls/backend", headers: h, payload: { mode: "local" } });
  });
});

describe("call back end default", () => {
  it("is this computer on a desktop, and Mirli Cloud in a hosted studio (with its injected URL and token)", async () => {
    const dir = await mkdtemp(join(tmpdir(), "mirli-backend-"));
    expect(new BackendStore(dir, {}).get().mode).toBe("local");
    const hosted = new BackendStore(dir, { MIRLI_HOSTED: "1", MIRLI_CLOUD_URL: "https://api.example/", MIRLI_CLOUD_TOKEN: "t" });
    expect(hosted.get()).toEqual({ mode: "cloud", url: "https://api.example", token: "t" });
    hosted.set({ mode: "local" });
    expect(hosted.get().mode).toBe("local"); // a choice sticks
    await rm(dir, { recursive: true, force: true });
  });
});

describe("a voice clip for a cloud call", () => {
  it("is mono and at most CALL_VOICE_MAX_S long (a 25 s clip overflows the worker's VoxCPM2)", async () => {
    const dir = await mkdtemp(join(tmpdir(), "mirli-callvoice-"));
    const sr = 48000, long = Float32Array.from({ length: sr * 20 }, (_, i) => 0.2 * Math.sin(i / 7));
    dsp.writeWav(join(dir, "v.wav"), [long, long], sr);
    const out = dsp.decodeWav(callVoiceClip(join(dir, "v.wav")));
    expect(out.audio.length).toBe(1);
    expect(out.audio[0]!.length / out.sampleRate).toBeCloseTo(CALL_VOICE_MAX_S, 2);
    await rm(dir, { recursive: true, force: true });
  });
});

describe("calls are off unless MIRLI_CALLS=1", () => {
  it("serves no Call API by default", async () => {
    const saved = process.env.MIRLI_CALLS;
    delete process.env.MIRLI_CALLS;
    const dir = await mkdtemp(join(tmpdir(), "mirli-nocalls-"));
    const app = buildApp(new Config(dir), { serveUi: false });
    try {
      await app.ready();
      expect((await app.inject({ method: "GET", url: "/api/calls/status" })).statusCode).toBe(404);
      expect((await app.inject({ method: "POST", url: "/api/calls", headers: { "x-soundbox": "1" }, payload: {} })).statusCode).toBe(404);
    } finally {
      await app.close();
      await rm(dir, { recursive: true, force: true });
      if (saved !== undefined) process.env.MIRLI_CALLS = saved;
    }
  });
});
