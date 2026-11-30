# Remote access

By default Mirli listens on loopback only and has no login of any kind.
Anyone who can reach the port can generate audio, read and delete your
library, change settings and drive every MCP tool. This page covers opening
it up safely: to a rented GPU, a box on your LAN, a reverse proxy, or people
who don't own the machine.

Anything you open up needs authentication: an [access token](#access-token),
a proxy that has its own, or both.

## Access token

```bash title="macOS / Linux"
export MIRLI_API_TOKEN="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
soundbox --host 0.0.0.0
```

```powershell title="Windows"
$env:MIRLI_API_TOKEN = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npx soundbox --host 0.0.0.0
```

For Docker, pass `-e MIRLI_API_TOKEN=...`. The token must be at least 16
characters; a shorter one stops the server at startup. The banner shows
`Access token -> required` when one is in force.

With a token set, every request to `/api/*`, `/v1/*`, `/mcp`, `/files/*` and
`/artwork/*` needs it, or the server answers **401**.

| Client | How it sends the token |
|---|---|
| The web UI | A sign-in screen. Paste the token once and the browser stays signed in for 30 days with an HttpOnly cookie. The cookie holds a value derived from the token, not the token itself, and changing the token signs every browser out. |
| Scripts, MCP clients, other Mirli servers | `Authorization: Bearer <token>` |
| The stdio MCP bridge, `soundbox ps`, `soundbox enhance` | Sent when `MIRLI_API_TOKEN` is set in their own environment. |

For Claude Code:

```bash
claude mcp add --transport http soundbox https://gpu-box.example/mcp --header "Authorization: Bearer $MIRLI_API_TOKEN"
```

Three things stay open without a token: `GET /api/health` (the Docker health
check and the desktop app's startup probe call it, and it says nothing about
your library), the sign-in routes, and the web UI's static files.

Wrong tokens are rate limited. After 30 from one address in ten minutes, by
bearer header, cookie or the sign-in form, that address gets **429** until
the ten minutes are up, even with the right token. Requests with no token, or
with the right one, don't count.

> [!WARNING]
> Behind a reverse proxy every client shares the proxy's address, so one
> guesser can lock everyone out for the ten minutes.

Use HTTPS. Over plain `http://` the token and the cookie cross the network
unencrypted. A reverse proxy with a certificate, a tunnel such as Tailscale,
or a GPU host's own HTTPS proxy all work. Behind a proxy that terminates
HTTPS, the cookie is marked `Secure` when the proxy sends
`X-Forwarded-Proto: https`.

The token does not replace the `Host` check below. Behind a proxy or on a
specific `--host`, still list the name you reach the server by in
`MIRLI_ALLOWED_HOSTS`.

## Reverse proxy or another machine

The server answers **403 Forbidden host** to a request whose `Host` header is
not `localhost`, `127.0.0.1` or `::1`. That is the defence against DNS
rebinding.

### The built app behind Caddy or nginx

Keep the server on `127.0.0.1` and list the name the proxy forwards as
`Host`:

```bash
MIRLI_ALLOWED_HOSTS=soundbox.example.lan soundbox
```

That one list feeds every check:

- the `Host` allowlist for the UI and `/api/*`
- the MCP endpoint's `Host` check
- the trusted browser origins (CORS and the MCP `Origin` check)

A bare `host` matches that name on any port. `host:port` matches only that
port, so write `soundbox.example.lan:8443` to accept nothing else. Binding a
specific address with `--host 192.168.1.20` also accepts that address as
`Host` for the UI and `/api/*`, but `/mcp` still wants it listed.

### Dev mode

Under `npm run dev`, Vite serves the UI on localhost:5174 and proxies `/api`,
`/mcp`, `/files` and `/artwork` to the server, which stays on `127.0.0.1`.
Two variables open it up:

| Variable | What it does |
|---|---|
| `SOUNDBOX_DEV_HOST` | The address Vite listens on: `0.0.0.0` for every interface, or one LAN IP. Unset, Vite stays on localhost. `scripts/dev.mjs` warns when it is set to anything else. |
| `SOUNDBOX_ALLOWED_HOSTS` | Also handed to Vite's `server.allowedHosts` (ports dropped), so Vite stops answering "Blocked request" for those names, and the server trusts them as origins. |

```bash
SOUNDBOX_DEV_HOST=0.0.0.0 SOUNDBOX_ALLOWED_HOSTS=soundbox.example.lan npm run dev
```

Behind a proxy on the same machine, `SOUNDBOX_ALLOWED_HOSTS` alone is enough;
point the proxy at `127.0.0.1:5174`. Vite accepts IP addresses as `Host` on
its own, so a LAN IP only needs `SOUNDBOX_DEV_HOST`.

For the container, where the server binds `0.0.0.0`, see
[Docker](./INSTALL-DOCKER.md#allowed-hosts-and-the-mcp-endpoint).

## Running Mirli for someone else

When the people using Mirli don't own the machine it runs on (a shared
server, a NAS, a container behind a proxy that signs them in), set
`MIRLI_SANDBOXED=1` as well as `MIRLI_API_TOKEN`. The UI then offers nothing
that touches the host, and the server answers **403** if asked anyway:

- folder browsing, folder settings, "Show in folder", and making or removing
  profiles
- model, engine and sample downloads, and models run on this machine
- custom endpoints, so the server never fetches a URL a page hands it
- the update check, the GPU readout, the server log, the connection details
  for agents, and installing agent skills
- first-run setup

Settings that name a path, a device, an engine or a URL are locked.
Generation still works through whatever model sources the server has.

### Turning off single capabilities

To turn off only some of these, list them in `MIRLI_DISABLE` instead:

```bash
MIRLI_DISABLE=reveal,updates soundbox
```

The names are the flags `GET /api/capabilities` reports:

| Name | Name | Name |
|---|---|---|
| `filesystem` | `reveal` | `downloads` |
| `local_models` | `custom_endpoints` | `updates` |
| `gpu_status` | `agent_connect` | `skills_install` |
| `logs` | `setup_wizard` | |

Turning off `custom_endpoints` also locks the prompt assistant's and
artwork's external URLs and the OpenTelemetry endpoint.
