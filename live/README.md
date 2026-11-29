# Live calls (Calls)

Talk out loud with a character, in real time: you speak, it answers in one of
your Mirli voices, and you can interrupt it. On a video call the character also
has a talking face. Use it from the **Calls** page in Mirli, or bring a
character into a Discord voice channel (voice only).

Calls are pulled from releases until they are ready: the app shows them when it
is built with `VITE_CALLS=1`, and the server serves the Call API when it runs
with `MIRLI_CALLS=1`.

| Part | Where | What |
|---|---|---|
| App | `app/src/routes/calls/`, `app/src/calls/` | **Calls** in the sidebar: the hub (`/calls`), a voice call (`/calls/voice[/:id]`), a video call (`/calls/video/:id`), make or edit a character (`/calls/new`, `/calls/characters/:id`). Talks to the server only through `app/src/calls/live-client.ts`. |
| Server | `server/src/routes/calls.ts`, `server/src/calls/` | The Call API inside the Mirli server: characters (Santa and Rosa built in), call grants, tokens, heartbeats, avatar packs, and the Mirli Cloud back end. |
| Voice worker | `live/voice/` (17650) | The process that holds the conversation: VAD, speech-to-text, the LLM, streaming TTS. See [voice/README.md](voice/README.md). |
| Face worker | `spikes/realtime-face/` (17680 MuseTalk, else 17660) | The talking face of a video call. A separate process, still a spike. |
| Call pod | `spikes/realtime-pod/` | The image a Mirli Cloud call runs on (API only, same token, same routing). It is still built from `spikes/realtime-voice/`, the voice worker as it was before it moved to `live/voice/`. |
| Avatar creator | `avatar-creator/` | ComfyUI pipeline that renders a character's pose stills and clips (an avatar pack). |
| Discord | `integrations/discord/` | A bot that joins your voice channel as one of your characters. See [its README](../integrations/discord/README.md). |
| Shared | `live/api/token.mjs`, `live/e2e/` | The token format the spikes' tests sign with, and the end-to-end tests. |

## Running it

1. Start Mirli with calls on (`MIRLI_CALLS=1 VITE_CALLS=1 npm run dev`). The
   first start writes the call secret the workers check tokens with.
2. Start the voice worker: `cd live/voice`, then `npm install`, `npm run setup`
   once, and `npm start`. To answer with your own Claude instead of the local
   model: `LLM_PROVIDER=claude npm start` (see the worker's README).
3. For video calls, start the face worker too: `spikes/realtime-face/restart.sh`
   (or the MuseTalk command in its README).
4. Open **Calls** in Mirli. Pick a character, or **Talk to Mirli**. Use
   headphones: with speakers it can hear itself and interrupt itself.

The Mirli server finds the workers at `MIRLI_CALL_VOICE_URL` (default
`http://127.0.0.1:17650`) and `MIRLI_CALL_FACE_URL` (default `17680`, then
`17660`). It shares a secret with them in `~/.mirli-live/call-secret` (made on
first use; `MIRLI_CALL_SECRET` overrides). Workers started after the file exists
require tokens; `MIRLI_CALL_AUTH=off` on a worker runs it open, as the spike did.
One call runs at a time on a machine: starting another ends the one that was
open, whether it came from the app or from Discord.

## Local or Mirli Cloud

The **Calls** page has a switch: *This computer* or *Mirli Cloud*. The app's client and `/api/calls` are the same
either way. With Mirli Cloud picked, the Mirli server (`server/src/calls/cloud.ts`) forwards each call to the cloud
gateway's `/v1/calls` with the user's Mirli Cloud device token, then puts the character's portrait on the call pod
with the call's own token. Characters stay on this machine; the persona and voice go with each call. The choice is
stored in `<data dir>/calls-backend.json` (`MIRLI_CLOUD_URL`, `MIRLI_CLOUD_TOKEN` override it); the token is never
sent back to the app.

The cloud side: the gateway (private) hands out RunPod call pods from a warm pool, one call per pod, billed per
minute on the credit ledger. The pod image is `spikes/realtime-pod` (API only, same token, same routing).

A server that may not run models itself (`MIRLI_SANDBOXED=1`, or a hosted
studio with `MIRLI_HOSTED=1`) refuses a local call; a hosted studio defaults to
Mirli Cloud.

## Characters

A character is a name, a persona, a voice and, if you like, a portrait.

- **Persona:** the LLM's instructions: who they are, how they talk, what they
  ask about. Every reply is read aloud, so Mirli adds a rule asking for plain
  spoken sentences (no lists, emoji or brackets) to whatever you write.
- **Voice:** one of your saved Mirli voices. With none picked, a character uses
  a voice with the same name if you have one (a voice called "Santa" for
  Santa), else the worker's default. The worker clones every voice from its
  clip; to use a preset voice, **Make a call voice from a preset** in the
  editor reads a script in that preset and saves the take as a clone voice.
- **Portrait:** optional. Upload a picture or have Mirli's image engine draw one
  (Settings > Artwork). Characters without one show their initial.
- **Santa** is built in and can't be deleted.

They are stored per profile in `<data dir>/characters/<id>/` (`character.json`,
and `portrait.png|jpg` if there is one). The app and Discord see the same list.

**Rosa**, a barista, is built in next to Santa. She speaks with the "Brit"
voice that ships with the server (`server/src/calls/builtin/brit.wav`). A video
call needs a portrait: a character without one can be called by voice only.

### Avatar packs

A pack is pose stills plus short clips between them (`manifest.json`, `stills/`, `clips/`, the format `app/src/calls/pose-player.ts` plays). In a video call the clips play around the live face; on the talk pose the live face is pasted into the talk still's `faceBox`.

- **Render on this machine:** the character page's *Render pack* runs `avatar-creator/build_avatar.py` against a ComfyUI server (default `http://127.0.0.1:8188`, `MIRLI_COMFY_URL`; Python from `MIRLI_AVATAR_PYTHON`). The models are listed in `avatar-creator/README.md` (about 70 GB with an uploaded portrait).
- **Render in Mirli Cloud:** stubbed; the server refuses with 501 and spends nothing.
- **Import:** a folder that already has a `manifest.json`. Santa's clips are not in git (33 MB); paste the spike's `spikes/realtime-voice/public/santa-clips` folder into *Import a pack* on Santa's page, or `POST /api/characters/santa/pack/import { "dir": "<that folder>" }`.

## The Call API

Served by the Mirli server under `/api`; the cloud gateway serves the same
contract under `/v1`. JSON; errors are `{ "error": { "code", "message" } }`.
Mutating requests to the Mirli server carry `X-Soundbox: 1`. Where a
`character` is taken, an id or a name works.

| Method | Path | Returns |
|---|---|---|
| `POST` | `/calls` `{ mode?: "voice" \| "video", character? }` | `201 { call_id, mode, character, name, ws_url, face_ws_url, token, expires, heartbeat_s, persona, voice_id }`. No `mode` is a voice call. No character is Mirli; a video call needs a character with a portrait (`400 no_portrait` without one). A call that was left open is ended first. `503 no_face` for video without a face worker, `404` for an unknown character, `403` for a local call on a server that may not run models. On Mirli Cloud, `503 warming_up` or `no_capacity` means ask again shortly. |
| `POST` | `/calls/warm` `{ mode }` | `{ mode, line }`: a call screen opened, so on Mirli Cloud the line starts booting. `line` is `local` on this computer. |
| `POST` | `/calls/:id/heartbeat` | `{ expires, token }`, every `heartbeat_s`. No beat for 3 × `heartbeat_s` ends the call. The fresh token lets a dropped socket reconnect. |
| `POST` | `/calls/:id/character` `{ character }` | `{ character, name, persona, voice_id }`: switch character mid-call. On a video call the new face goes up; the client then sends the persona and voice on its socket. |
| `POST` | `/calls/:id/voice` `{ voice_id }` | Before a call uses a voice: on Mirli Cloud this sends that voice's clip to the call's worker. |
| `DELETE` | `/calls/:id` | The ledger row `{ call, mode, character, seconds, reason }`. The workers drop the call (`4001`). |
| `GET` | `/calls/status`, `/calls/voices`, `/calls/history`, `/calls/face-models` (+ `POST` to switch), `/calls/backend` (+ `PUT`) | Workers up, voices, minutes used and recent calls, the face model, where calls run. |
| `GET` `POST` | `/characters`; `GET` `PATCH` `DELETE` `/characters/:id`; `GET /characters/:id/portrait`, `/characters/:id/pack/<file>`; `POST /characters/:id/pack { provider, comfy_url? }`, `POST /characters/:id/pack/import { dir }` | Characters and packs. `POST`/`PATCH` take `name`, `persona`, `voice_id`, and a portrait as `image` (data URL) or `prompt` (drawn). |

### Sockets and tokens

- Voice: `new WebSocket(ws_url, ["mirli.v1", "bearer." + token])`. The client sends `{type:"persona", text: persona}` and, if there is one, `{type:"voice", id: voice_id}`, then the microphone (16 kHz s16le). JSON events (`hello`, `state`, `partial`, `final`, `reply_delta`, `flush`, `turn`, `error`) and the reply's PCM come back. The socket protocol is in the worker's README.
- Face: `new WebSocket(face_ws_url, ["mirli.v1", "bearer." + token])`. Audio + JPEG frames per chunk. In a video call the page plays the face's audio, not the voice socket's, so lips and sound share a clock.
- Close codes: `4000` replaced by a newer socket for the same call, `4001` call ended, `4409` the face is on another call.
- Token: `base64url(JSON payload) + "." + base64url(HMAC-SHA256(secret, payload part))`, payload `{ v: 1, call, aud, iat, exp }`, valid for two minutes. `server/src/calls/token.ts` signs it; `live/voice/lib/call-token.mjs`, `live/api/token.mjs` and `spikes/realtime-face/call_token.py` verify it, kept identical by cross-language tests.

## Per-call routing

The spike's face server sent every chunk to every socket and followed one shared tap: two tabs or two callers got doubled audio and each other's face. Now the voice worker keeps one conversation per call and a tap per call (`/tap?call=<id>`), and the face worker serves one active call: only its socket gets chunks, another call is refused with `4409`, and the face follows that call's tap only.

## Tests

```bash
cd server && npx vitest run test/calls.test.ts     # registry, tokens (Node <-> worker JS <-> Python), characters, routes, Mirli Cloud
cd live/voice && npm test                          # per-call routing, tokens, the Claude brain
cd integrations/discord && npm test                # audio conversion, the floor, the Call API client
cd live && npm install && npm test                 # token module
cd spikes/realtime-voice && node --test test/*.test.mjs
cd spikes/realtime-face && python -m unittest test_call_router
cd live && npm run test:e2e                        # Playwright, end to end
```

The end-to-end suite runs the real face server on its fake engine (`--engine fake`, no GPU), a fake voice worker that shares the real routing code (`spikes/realtime-voice/fake-server.mjs`), the real Mirli server on a scratch data dir and the app's Vite dev server, on spare ports (17750, 17760, 17795, 5180). It covers: Calls in the navigation, a video call with Santa, importing an avatar pack and the pose clips handing over to the live face, creating a character and calling it by voice and video, a voice call, and the routing (contract, tokens, busy, no cross-talk or doubled audio). `FACE_PYTHON` points at a Python with `aiohttp`, `opencv` and `scipy` (default: the face spike's venv); `ffmpeg` must be on the PATH.
