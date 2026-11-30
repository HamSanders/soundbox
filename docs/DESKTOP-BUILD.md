# Build the desktop app

The desktop shell lives in `src-tauri/`. It is a thin Rust wrapper: it starts
the same server you run from source and points a webview at it. There is no
second copy of the UI and no separate API.

## How it works

```text
+------------------------------------------------------------+
| Tauri (Rust)                                               |
|   1. spawns  <node> <app>/server/dist/cli.js --port 17494  |
|   2. waits for /api/health                                 |
|   3. webview  -->  http://127.0.0.1:17494                  |
+------------------------------------------------------------+
```

`<node>` and `<app>` depend on where the shell runs:

| | Installed app | A checkout (`npm run desktop`) |
|---|---|---|
| Server | `$RESOURCE/app/server`, staged into the installer | `server/` in the checkout |
| Node | The one installed beside the app's executable | `SOUNDBOX_NODE`, else `node` on `PATH` |

The installed copy is laid out like the repo: `server/{dist,web,skills}`, its
production `node_modules`, and `README.md` plus `docs/` for the in-app
assistant, so the server finds everything relative to itself the same way in
both. The installed app runs on its own Node unless `SOUNDBOX_NODE` says
otherwise, because its native module (`better-sqlite3`) was built for that
Node's ABI.

The server serves the UI from `server/web/`. `scripts/build.mjs` builds the
app and copies `app/dist` there, and the `desktop` and `desktop:build`
scripts both run it first. If the shell is started some other way without
that build, the window shows a JSON stub saying the UI is not bundled.

`src-tauri/splash/` is the only markup the shell owns: a standalone loading
screen shown while the server starts. `tauri.conf.json` also names it as
`frontendDist`, so the shell compiles without a prior web build.

## Prerequisites

Node 22.12 or newer (the same as for the web app), Rust (stable, installed
with [rustup](https://rustup.rs)), and the platform toolchain from the
[Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/):

| System | Toolchain |
|---|---|
| Windows | Microsoft C++ Build Tools, and WebView2 (preinstalled on Windows 11) |
| macOS | Xcode Command Line Tools |
| Linux | `webkit2gtk` 4.1 and the other system packages on Tauri's page |

## Run it from a checkout

```bash
npm run desktop
```

This builds the frontend and the server, then compiles and launches the
shell. The first compile pulls the whole Tauri dependency tree and takes
several minutes; later ones take seconds.

## Build an installer

```bash
npm run desktop:build
```

This runs `tauri build` with `src-tauri/tauri.bundle.conf.json` merged in,
which adds three steps the plain config does not have:

1. Run `scripts/desktop-stage.mjs` first. It builds the app and server,
   copies them into `build/desktop/`, and installs the server's production
   dependencies there at the versions in the root lockfile, fetching
   `better-sqlite3`'s prebuilt module for the bundled Node and the target's
   architecture. It then downloads a pinned Node (checked against
   nodejs.org's published SHA-256) into `src-tauri/binaries/`.
2. Ship that Node as an `externalBin`, beside the app's executable.
3. Ship `build/desktop/` as the `app` resource folder.

These live in a separate file so that `cargo check`, `npm run desktop` and CI
don't need anything staged.

The output is in `src-tauri/target/release/bundle/`, or
`target/<triple>/release/bundle/` with `--target`. Cross-building works only
where Rust and the bundler support it; the release workflow builds each OS on
its own runner.

**Releases** come from `.github/workflows/release.yml`. Pushing a `v*` tag
builds Windows (x64), macOS (Apple silicon and Intel) and Linux (x64)
installers and attaches them, with `SHA256SUMS.txt`, to a draft GitHub
Release for a maintainer to publish. Running the workflow by hand builds the
same installers as artifacts without touching Releases. See
[RELEASING.md](./RELEASING.md).

## What the shell does

- **Starts or adopts a server.** If a server is already running on its port
  (17494 by default) it adopts that one instead of starting a second, so it
  coexists with `npm run dev`.
- **Stops the server it started** when the window closes. On Windows this
  also covers a crash or force-kill, through a job object: a graceful
  shutdown handler cannot run when the process is killed, and an orphaned
  server would keep holding the GPU and the port.
- **Finds its server** in this order: `SOUNDBOX_PROJECT_ROOT`, then the copy
  installed with the app, then a checkout found by walking up from the
  executable (then the working directory) to `server/package.json`. In a
  checkout with no build yet, it runs `server/src/cli.ts` with the
  workspace's `tsx`.
- **Bundles no model weights.** They are gigabytes, and several models have
  non-commercial licences (see the licence table in the README). Weights
  download from the Models page, as in the web app.

## Logs

The shell writes its own lifecycle lines, including any error the splash
screen shows, to `soundbox-desktop.log` in the system temp folder (a release
build on Windows has no console). Everything after the server starts is in
the server's own log in the data folder; see
[Troubleshooting](./INSTALL-TROUBLESHOOTING.md#logs).

## Environment

| Variable | Purpose |
|---|---|
| `SOUNDBOX_NODE` | The Node to run the server with. Overrides both the bundled Node and the `PATH` lookup. |
| `SOUNDBOX_PROJECT_ROOT` | Run a checkout instead of the installed server, or point at one the shell can't find by walking up. |
| `MIRLI_DESKTOP_PORT` | The port the shell starts, or adopts, its server on. Default 17494. Also read as `SOUNDBOX_DESKTOP_PORT`. |
| `MIRLI_DATA_DIR` | Passed to the server: library, weights, logs. |

Every other server variable in
[Configuration](./INSTALL-CONFIG.md#environment-variables) is passed through
the same way.

## Signing

The release workflow signs whatever it has secrets for, and nothing else.

### macOS

With an Apple Developer account ($99 a year), add these repository secrets
and the next tagged build is signed with your Developer ID and notarized:

| Secret | Value |
|---|---|
| `APPLE_CERTIFICATE` | The base64 of your exported `.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | Its password |
| `APPLE_SIGNING_IDENTITY` | The signing identity |
| `APPLE_ID` | Your Apple ID |
| `APPLE_PASSWORD` | An app-specific password |
| `APPLE_TEAM_ID` | Your team ID |

A Developer ID build adds `src-tauri/tauri.signed.conf.json`, which turns on
the hardened runtime that notarization requires. Under it, Node's JIT and its
loading of `better-sqlite3` need the entitlements in
`src-tauri/Entitlements.plist` (`allow-jit`,
`allow-unsigned-executable-memory`, `disable-library-validation`), which
every build embeds. Check that the first signed build starts its server
before publishing it.

The ad-hoc build keeps the hardened runtime off. With it on, an ad-hoc
signature stops the bundled Node at its first JIT allocation (a `trace trap`,
and the app reports that the server did not start in time). To check a
build:

```bash
codesign -dv Soundbox.app/Contents/MacOS/node
```

An ad-hoc build shows `flags=0x2(adhoc)`, without `runtime`.

### Windows

An unsigned installer works, behind the SmartScreen prompt. A code-signing
certificate removes the prompt (Azure Trusted Signing is the cheapest current
option). Configure it in Tauri's `bundle.windows.signCommand`.
