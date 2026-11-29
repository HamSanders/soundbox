/**
 * Live calls with characters, voice and video: the Call API, served by the
 * Mirli server. The app's Calls page and integrations (the Discord bot) both
 * use it; the contract is documented in live/README.md. The cloud gateway
 * serves the same contract, and with the cloud back end picked this server
 * forwards each call to it (calls/cloud.ts).
 *
 *   POST   /api/calls                     { mode?, character? } -> CallGrant
 *   POST   /api/calls/:id/heartbeat       -> { expires, token }
 *   POST   /api/calls/:id/character       { character } -> { character, name, persona, voice_id }
 *   DELETE /api/calls/:id                 -> ledger row
 *   GET    /api/calls/status | voices | history, GET|POST /api/calls/face-models
 *   GET|PUT /api/calls/backend, POST /api/calls/warm, POST /api/calls/:id/voice
 *
 *   GET|POST /api/characters, GET|PATCH|DELETE /api/characters/:id,
 *   GET /api/characters/:id/portrait, GET /api/characters/:id/pack/<file>,
 *   POST /api/characters/:id/pack { provider: "local" | "cloud", comfy_url? },
 *   POST /api/characters/:id/pack/import { dir }
 *
 * `character` may be an id or a name. Errors are `{ error: { code, message } }`,
 * as in the contract.
 */

import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";

import type { FastifyInstance, FastifyReply } from "fastify";

import { BUILTIN_DIR, BUILTIN_VOICES, CharacterNotFound, CharacterStore, MIRLI_PERSONA, callPersona, type Character, type Portrait } from "../calls/characters.js";
import { CloudPackRenderer, PackError, PackRenderer, packSettingsFromEnv } from "../calls/packs.js";
import { BackendStore, CloudCalls, CloudError, type CloudGrant } from "../calls/cloud.js";
import { CallBusyError, CallNotFoundError, CallRegistry, type CallMode } from "../calls/registry.js";
import { callSecret, signCallToken } from "../calls/token.js";
import { CallWorkers, WorkerError, workerConfigFromEnv, type PortraitSource } from "../calls/workers.js";
import type { MirliService } from "../service.js";

const TOKEN_TTL_S = 120;
const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".mp4": "video/mp4", ".json": "application/json", ".webm": "video/webm" };

export interface CallsDeps {
  store?: CharacterStore;
  workers?: CallWorkers;
  registry?: CallRegistry;
  packs?: PackRenderer;
  backend?: BackendStore;
  cloudCalls?: CloudCalls;
  heartbeatS?: number;
  secret?: string;
}

const fail = (reply: FastifyReply, status: number, code: string, message: string) => reply.code(status).send({ error: { code, message } });

/** `data:image/png;base64,...` -> bytes. */
function decodeImage(dataUrl: unknown): Portrait | null {
  if (typeof dataUrl !== "string") return null;
  const m = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
  if (!m) return null;
  return { bytes: Buffer.from(m[2]!, "base64"), ext: m[1] === "png" ? "png" : "jpg" };
}

export function registerCalls(app: FastifyInstance, svc: MirliService, deps: CallsDeps = {}): void {
  const secret = deps.secret ?? callSecret();
  const store = deps.store ?? new CharacterStore(svc.config.paths.root);
  const workers = deps.workers ?? new CallWorkers(workerConfigFromEnv(secret));
  const hb = deps.heartbeatS ?? Number(process.env.MIRLI_CALL_HEARTBEAT_S || 10);
  const registry = deps.registry ?? new CallRegistry({ heartbeatTimeoutS: hb * 3 });
  const packs = deps.packs ?? new PackRenderer(store, packSettingsFromEnv());
  // The built-ins' animated packs ship in the image (MIRLI_SANTA_PACK, MIRLI_ROSA_PACK): import each once,
  // so every new workspace gets the full clip flow, not just the portrait.
  void (async () => {
    for (const [id, dir] of [["santa", process.env.MIRLI_SANTA_PACK], ["rosa", process.env.MIRLI_ROSA_PACK]] as const) {
      if (!dir) continue;
      try {
        const c = await store.get(id);
        if (c.pack.status !== "ready" && existsSync(join(dir, "manifest.json"))) await packs.importFolder(id, dir);
      } catch (e) { console.error(`${id} pack import`, e); }
    }
  })();
  const cloud = new CloudPackRenderer();
  const ws = (u: string) => u.replace(/^http/, "ws");
  // Local GPU or Mirli Cloud: the app's client and these routes are the same either way.
  // Signed in to Mirli Cloud in Settings? Calls use that sign-in too, so nobody pastes a second token.
  const backend = deps.backend ?? new BackendStore(svc.config.paths.root, process.env, () => svc.config.settings.cloud_token ?? null);
  const cloudCalls = deps.cloudCalls ?? new CloudCalls(() => backend.get());
  const onCloud = new Map<string, CloudGrant>(); // calls running on Mirli Cloud, by id

  const endAnywhere = async (id: string) => {
    if (onCloud.has(id)) {
      onCloud.delete(id);
      await cloudCalls.end(id).catch(() => {});
    } else await workers.end(id);
  };
  const reaper = setInterval(() => { for (const row of registry.reap()) void endAnywhere(row.call); }, 5000);
  reaper.unref();
  app.addHook("onClose", async () => { clearInterval(reaper); packs.stopAll(); });

  /** A video call animates a face, and a character made without a portrait has none. */
  class NoPortrait extends Error {
    constructor(name: string) { super(`${name} has no portrait yet. Add one, or make it a voice call.`); }
  }

  /** What the face worker should animate: a pack's talk-still crop, else the portrait. */
  async function portraitFor(c: Character): Promise<PortraitSource> {
    const m = c.pack.status === "ready" ? await store.packManifest(c.id) : null;
    const talk = m?.poses[m.talkPose ?? "talk"];
    if (talk?.still && talk.faceBox) {
      const still = store.packFile(c.id, talk.still);
      if (existsSync(still)) return { path: still, name: c.id, crop: talk.faceBox };
    }
    const path = store.portraitPath(c.id);
    if (!path) throw new NoPortrait(c.name);
    return { path, name: c.id };
  }

  /** A character with no voice picked uses a saved voice of the same name, if there is one (a "Santa" clone). */
  async function voiceFor(c: Character | null): Promise<string | null> {
    if (!c) return null;
    if (c.voice_id) return c.voice_id;
    try {
      return (await workers.voices()).find((v) => v.name.toLowerCase() === c.name.toLowerCase())?.id ?? null;
    } catch {
      return null;
    }
  }

  const handle = (fn: (req: any, reply: FastifyReply) => Promise<unknown>) => async (req: any, reply: FastifyReply) => {
    try {
      return await fn(req, reply);
    } catch (e) {
      if (e instanceof CallBusyError) return fail(reply, 409, "busy", e.message);
      if (e instanceof CallNotFoundError || e instanceof CharacterNotFound) return fail(reply, 404, "not_found", e.message);
      if (e instanceof WorkerError) return fail(reply, e.status, "worker", e.message);
      if (e instanceof NoPortrait) return fail(reply, 400, "no_portrait", e.message);
      if (e instanceof PackError) return fail(reply, e.status, "pack", e.message);
      if (e instanceof CloudError) return fail(reply, e.status, e.code, e.message);
      throw e;
    }
  };

  // ---- Calls ----------------------------------------------------------------
  app.get("/api/calls/status", handle(async () => {
    const b = backend.get();
    if (b.mode === "cloud") {
      // The cloud has the workers; what matters here is reaching the gateway, signed in.
      let up = false;
      try { up = (await fetch(`${b.url}/v1/health`, { signal: AbortSignal.timeout(3000) })).ok; } catch { /* down */ }
      return { mode: "cloud", url: b.url, signed_in: !!b.token, voice: up && !!b.token, face: up && b.token ? { url: b.url, engine: "musetalk", ready: true } : null, active_calls: registry.active().length };
    }
    return { mode: "local", ...(await workers.status()), active_calls: registry.active().length };
  }));
  app.get("/api/calls/backend", async () => backend.view());
  app.put("/api/calls/backend", async (req: any, reply) => {
    const b = req.body ?? {};
    if (b.mode !== undefined && b.mode !== "local" && b.mode !== "cloud") return fail(reply, 400, "bad_request", "mode is local or cloud");
    if (b.url !== undefined && !/^https?:\/\/[^\s]+$/.test(String(b.url))) return fail(reply, 400, "bad_request", "url must be http(s)");
    backend.set({
      ...(b.mode ? { mode: b.mode } : {}),
      ...(b.url ? { url: String(b.url).replace(/\/$/, "") } : {}),
      ...(typeof b.token === "string" ? { token: b.token.trim() || null } : {}),
    });
    return backend.view();
  });
  /** Your saved clone voices, then the shipped ones, with the clip each clones from (a cloud worker gets the clip when you pick one). */
  function libraryVoices() {
    return [
      ...svc.listVoices()
        .filter((v) => v.kind === "clone" && v.reference_file)
        .map((v) => ({ id: v.id, name: v.name, path: join(svc.config.paths.sounds, basename(v.reference_file!)) })),
      ...BUILTIN_VOICES.map((v) => ({ id: v.id, name: v.name, path: join(BUILTIN_DIR, v.file) })),
    ].filter((v) => existsSync(v.path));
  }
  // On Mirli Cloud the worker has only Santa baked in; your own voices come from this Mirli's library.
  app.get("/api/calls/voices", handle(async () => ({
    voices: backend.get().mode === "cloud"
      ? [...libraryVoices().map(({ id, name }) => ({ id, name })), { id: "santa", name: "Santa" }]
      : await workers.voices(),
  })));
  // Before a call switches voice: on Mirli Cloud, send that voice's clip to the call's worker first.
  app.post("/api/calls/:id/voice", handle(async (req) => {
    const voiceId = String(req.body?.voice_id ?? "");
    const call = registry.get(req.params.id);
    const g = onCloud.get(call.id);
    const v = g ? libraryVoices().find((x) => x.id === voiceId) : undefined;
    if (g && v) await cloudCalls.sendVoice(g, { id: v.id, name: v.name, path: v.path });
    return { voice_id: voiceId };
  }));
  app.get("/api/calls/history", async () => ({ unlimited: true, used_seconds: registry.secondsUsed(), recent_calls: registry.ledger().slice(-20).reverse() }));
  app.get("/api/calls/face-models", handle(async () => workers.faceModels()));
  app.post("/api/calls/face-models", handle(async (req, reply) => reply.code(202).send(await workers.switchFaceModel(String(req.body?.name ?? "")))));

  // A call screen opened: on Mirli Cloud, boot the line now. Locally the workers are already up.
  app.post("/api/calls/warm", handle(async (req) => {
    const mode: CallMode = req.body?.mode === "voice" ? "voice" : "video";
    if (backend.get().mode !== "cloud") return { mode, line: "local" };
    return await cloudCalls.warm(mode);
  }));

  app.post("/api/calls", handle(async (req, reply) => {
    // Video only when asked for: the app always says which, and an integration that sends no mode (the Discord bot) wants voice.
    const mode: CallMode = req.body?.mode === "video" ? "video" : "voice";
    const wanted: string | null = typeof req.body?.character === "string" && req.body.character.trim() ? req.body.character : null;
    const c = wanted ? await store.find(wanted) : null;
    if (mode === "video" && !c) return fail(reply, 400, "bad_request", "A video call needs a character.");
    const onCloudBackend = backend.get().mode === "cloud";
    // A local call runs on the workers on this machine; a server that may not run models here has none.
    if (!onCloudBackend && !svc.capabilities.local_models) return reply.code(403).send({ detail: "This server doesn't allow that." });
    const persona = callPersona(c?.persona ?? MIRLI_PERSONA);
    const name = c?.name ?? "Mirli";
    // One person, one call: pressing Call again ends whatever call is still open here (a dropped page,
    // a phone that went to sleep) instead of refusing with "already running".
    for (const old of registry.active()) {
      try { registry.end(old.id, "replaced"); } catch { /* already gone */ }
      await endAnywhere(old.id).catch(() => {});
    }
    if (onCloudBackend) {
      registry.assertFree();
      // Built-in Santa speaks with the Santa voice baked into the cloud call workers (voice id "santa").
      const grant = await cloudCalls.start(mode, c?.id ?? null, persona, c?.voice_id ?? (c?.id === "santa" ? "santa" : null));
      const call = registry.create(mode, c?.id ?? null, grant.call_id);
      onCloud.set(call.id, grant);
      try {
        if (mode === "video" && c) await cloudCalls.showPortrait(grant, await portraitFor(c));
      } catch (e) {
        registry.end(call.id, "failed");
        await endAnywhere(call.id);
        throw e;
      }
      return reply.code(201).send({ ...grant, character: call.character, name });
    }
    let faceUrl: string | null = null;
    if (mode === "video") {
      faceUrl = await workers.face();
      if (!faceUrl) return fail(reply, 503, "no_face", "The face server isn't running. Try a voice call.");
    }
    const call = registry.create(mode, c?.id ?? null);
    try {
      if (mode === "video" && c) await workers.showPortrait(await portraitFor(c));
    } catch (e) {
      registry.end(call.id, "failed");
      throw e;
    }
    const token = signCallToken({ call: call.id, aud: mode === "video" ? ["voice", "face"] : ["voice"], mode }, secret, TOKEN_TTL_S);
    return reply.code(201).send({
      call_id: call.id, mode, character: call.character, name,
      ws_url: `${ws(workers.voiceUrl)}/ws`,
      face_ws_url: faceUrl ? `${ws(faceUrl)}/ws` : null,
      token, expires: registry.expiresAt(call), heartbeat_s: hb,
      persona,
      voice_id: await voiceFor(c),
    });
  }));

  app.post("/api/calls/:id/heartbeat", handle(async (req) => {
    const expires = registry.heartbeat(req.params.id);
    const call = registry.get(req.params.id);
    const g = onCloud.get(call.id);
    if (g) {
      const beat = await cloudCalls.heartbeat(call.id);
      g.token = beat.token;
      return { call_id: call.id, expires: beat.expires, token: beat.token, minutes_left_s: beat.minutes_left_s ?? null };
    }
    const token = signCallToken({ call: call.id, aud: call.mode === "video" ? ["voice", "face"] : ["voice"], mode: call.mode }, secret, TOKEN_TTL_S);
    return { call_id: call.id, expires, token };
  }));

  // Switch character mid-call. On a video call the new face goes up first; the client then sends the persona
  // and voice on its socket (the worker starts a fresh conversation).
  app.post("/api/calls/:id/character", handle(async (req) => {
    const call = registry.get(req.params.id);
    const c = await store.find(String(req.body?.character ?? ""));
    const g = onCloud.get(call.id);
    if (call.mode === "video") {
      if (g) await cloudCalls.showPortrait(g, await portraitFor(c));
      else await workers.showPortrait(await portraitFor(c));
    }
    registry.setCharacter(call.id, c.id);
    return { character: c.id, name: c.name, persona: callPersona(c.persona), voice_id: g ? c.voice_id : await voiceFor(c) };
  }));

  app.delete("/api/calls/:id", handle(async (req) => {
    const row = registry.end(req.params.id);
    await endAnywhere(row.call);
    return row;
  }));

  // ---- Characters -------------------------------------------------------------
  app.get("/api/characters", handle(async () => ({ characters: (await store.list()).map((c) => store.view(c)) })));
  app.get("/api/characters/:id", handle(async (req) => store.view(await store.get(req.params.id))));

  /** An uploaded portrait, or one drawn by Mirli's image engine (Settings > Artwork) from `prompt`; null when neither was given. */
  async function portraitFrom(body: any, reply: FastifyReply): Promise<Portrait | null | "failed"> {
    const up = decodeImage(body?.image);
    if (up) return up;
    if (typeof body?.prompt !== "string" || !body.prompt.trim()) return null;
    try {
      const art = await svc.image.generate({ prompt: body.prompt.trim(), kind: "avatar" });
      return { bytes: await readFile(join(svc.config.paths.artwork, art.filename)), ext: "png" };
    } catch (e) {
      fail(reply, 503, "image", `Couldn't draw the portrait: ${e instanceof Error ? e.message : e}. Upload a picture instead, or set up Artwork in Settings.`);
      return "failed";
    }
  }

  // A portrait is optional: a character without one can be called by voice, and a video call asks for one.
  app.post("/api/characters", handle(async (req, reply) => {
    const name = String(req.body?.name ?? "").trim();
    if (!name) return fail(reply, 400, "bad_request", "Give the character a name.");
    const portrait = await portraitFrom(req.body, reply);
    if (portrait === "failed") return reply;
    const c = await store.create({ name, persona: req.body?.persona, voice_id: req.body?.voice_id ?? null, portrait });
    return reply.code(201).send(store.view(c));
  }));

  app.patch("/api/characters/:id", handle(async (req, reply) => {
    const b = req.body ?? {};
    const c = await store.update(req.params.id, {
      name: typeof b.name === "string" && b.name.trim() ? b.name.trim() : undefined,
      persona: typeof b.persona === "string" ? b.persona : undefined,
      voice_id: b.voice_id === null || typeof b.voice_id === "string" ? b.voice_id : undefined,
    });
    const portrait = await portraitFrom(b, reply);
    if (portrait === "failed") return reply;
    if (portrait) await store.setPortrait(c.id, portrait);
    return store.view(c);
  }));

  app.delete("/api/characters/:id", handle(async (req, reply) => {
    try {
      await store.remove(req.params.id);
    } catch (e) {
      if (e instanceof CharacterNotFound) throw e;
      return fail(reply, 409, "builtin", e instanceof Error ? e.message : String(e));
    }
    return reply.code(204).send();
  }));

  const sendFile = (reply: FastifyReply, path: string) => {
    if (!existsSync(path)) return fail(reply, 404, "not_found", "No such file.");
    return reply.type(MIME[extname(path).toLowerCase()] ?? "application/octet-stream").header("Cache-Control", "no-cache").send(createReadStream(path));
  };
  app.get("/api/characters/:id/portrait", handle(async (req, reply) => {
    const p = store.portraitPath(req.params.id);
    if (!p) return fail(reply, 404, "not_found", "This character has no portrait.");
    return sendFile(reply, p);
  }));
  app.get("/api/characters/:id/pack/*", handle(async (req, reply) => sendFile(reply, store.packFile(req.params.id, req.params["*"]))));

  app.post("/api/characters/:id/pack", handle(async (req, reply) => {
    const provider = req.body?.provider === "cloud" ? "cloud" : "local";
    if (provider === "cloud") await cloud.render(await store.get(req.params.id));
    const c = await packs.renderLocal(req.params.id, typeof req.body?.comfy_url === "string" && req.body.comfy_url ? req.body.comfy_url.replace(/\/$/, "") : undefined);
    return reply.code(202).send(store.view(c));
  }));

  app.post("/api/characters/:id/pack/import", handle(async (req, reply) => {
    const dir = String(req.body?.dir ?? "");
    if (!dir) return fail(reply, 400, "bad_request", "Give the folder that holds the pack's manifest.json.");
    return store.view(await packs.importFolder(req.params.id, dir));
  }));
}
