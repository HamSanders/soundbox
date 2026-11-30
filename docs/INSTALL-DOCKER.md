# Docker

The Docker image runs the server and the web UI in one container, without the
desktop app. It suits a home server or a NAS. The audio.cpp runtime is
already in the image, so there is no engine to install.

> [!WARNING]
> The server has no login unless you set a token. The examples here publish
> the port on `127.0.0.1` only. Before you publish `0.0.0.0:17494` on a
> network you don't control, set `MIRLI_API_TOKEN` and serve it over HTTPS,
> or put it behind a proxy that authenticates, or reach it only over
> Tailscale or WireGuard. See [Remote access](./INSTALL-REMOTE.md).

## Start it

From a checkout, or with just `docker-compose.yml`:

```bash
docker compose up -d
```

Open <http://localhost:17494>, then download a model from the Models page, or:

```bash
docker compose exec soundbox soundbox pull audiocpp-stable-audio-3-sfx
```

`docker compose up` pulls the prebuilt image,
`ghcr.io/hamsanders/soundbox:latest`. Each release is also tagged by version
(`:v0.4.0`), so change the `image:` line to pin one.

Prebuilt images are amd64 only for now. On arm64, or to run your own
changes, build from the checkout with the build override:

```bash
docker compose -f docker-compose.yml -f docker-compose.build.yml up -d --build
```

Without Compose:

```bash
docker run -d --name soundbox -p 127.0.0.1:17494:17494 -v soundbox-data:/data -v soundbox-models:/data/models ghcr.io/hamsanders/soundbox:latest
```

To build the image yourself, run `docker build -t soundbox .` and use
`soundbox` in place of the image name.

## Volumes

| Path in the container | What it holds |
|---|---|
| `/data` | The whole data folder, the same as `~/.mirli` (see [Configuration](./INSTALL-CONFIG.md#the-data-folder)). |
| `/data/models` | The weights, mounted separately so tens of gigabytes can live on another disk. |

The container runs as uid 1000. Named volumes just work. With host folders,
create them first and `chown 1000:1000` them: a folder Docker creates for you
is owned by root, and the server cannot write to it.

## NVIDIA GPUs

The default image is CPU-only and runs anywhere (amd64, and arm64 when built
from source). For CUDA:

1. Install the
   [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html)
   on the host.
2. Check that the container can see your GPU:

   ```bash
   docker run --rm --gpus all ubuntu nvidia-smi
   ```

3. Start Mirli with the CUDA override, which pulls
   `ghcr.io/hamsanders/soundbox:cuda` (per release, `:v0.4.0-cuda`):

   ```bash
   docker compose -f docker-compose.yml -f docker-compose.cuda.yml up -d
   ```

To build the CUDA image locally, add both build overrides:

```bash
docker compose -f docker-compose.yml -f docker-compose.cuda.yml -f docker-compose.build.yml -f docker-compose.build-cuda.yml up -d --build
```

By hand:

```bash
docker run -d --gpus all -p 127.0.0.1:17494:17494 -v soundbox-data:/data -v soundbox-models:/data/models ghcr.io/hamsanders/soundbox:cuda
```

Or build it by hand:

```bash
docker build -t soundbox:cuda --build-arg AUDIOCPP_TAG=full-cuda12 --build-arg AUDIOCPP_BACKEND=cuda .
docker run -d --gpus all -p 127.0.0.1:17494:17494 -v soundbox-data:/data -v soundbox-models:/data/models soundbox:cuda
```

| `AUDIOCPP_TAG` | For |
|---|---|
| `full-cuda12` | NVIDIA, built on CUDA 12.9. Needs a driver that supports it (575 or newer on GeForce cards). |
| `full-cuda13` | NVIDIA, for newer drivers. |
| `full-vulkan` | AMD and Intel GPUs, with `AUDIOCPP_BACKEND=vulkan`. Run with `--device /dev/dri` and the host's `render` and `video` groups added. |

The CUDA image takes about 10 GB of disk, most of it the CUDA runtime. The
CPU image is about 3.5 GB.

## Without local models

`Dockerfile.slim` builds the server and web UI without audio.cpp, for a
machine that generates only through [custom endpoints](./ENDPOINTS.md) or
other remote models. It needs no GPU and is a fraction of the size. The image
sets `MIRLI_DISABLE=local_models`, so the Models page doesn't offer models it
can't run.

```bash
docker build -f Dockerfile.slim -t mirli-slim .
docker run -d -p 127.0.0.1:17494:17494 -v mirli-data:/data mirli-slim
```

## Binding

Inside the container the server listens on `0.0.0.0` (the image's default
`--host`), because a published port cannot reach loopback inside a
container. Unless `MIRLI_API_TOKEN` is set, it logs a warning about binding
beyond loopback on every start. That is expected in a container, and it is
why the examples publish the port on `127.0.0.1` only.

## Allowed hosts and the MCP endpoint

`/mcp` checks the `Host` header (and `Origin`, when a browser sends one)
against loopback and answers **403** to anything else, so a web page cannot
reach your server through DNS rebinding. `http://localhost:17494/mcp` from
the Docker host passes as is. If you reach it by any other name, such as a
LAN IP or a proxy hostname, list that name:

```bash
docker run -d -p 127.0.0.1:17494:17494 -e MIRLI_ALLOWED_HOSTS=soundbox.example.lan,192.168.1.20:17494 -v soundbox-data:/data ghcr.io/hamsanders/soundbox:latest
```

A bare `host` matches that name on any port; `host:port` matches only that
port. A reverse proxy that rewrites `Host` to `127.0.0.1` also passes, but
forwarding the original host and listing it is clearer.

Binding `0.0.0.0` turns off the `Host` check for the web UI and `/api/*`, so
in the container only `/mcp` needs the list. Outside Docker every request is
checked; see
[Reverse proxy or another machine](./INSTALL-REMOTE.md#reverse-proxy-or-another-machine).

## How the image is built

It starts from
[audio.cpp's own published images](https://github.com/0xShug0/audio.cpp/blob/main/docs/docker.md)
(`ghcr.io/0xshug0/audio.cpp:full-<backend>`), which carry `audiocpp_cli`, its
backend libraries and ffmpeg, and adds Node and Mirli on top.

- The image points Mirli at that binary through `SOUNDBOX_AUDIOCPP_BIN`, the
  older spelling of `MIRLI_AUDIOCPP_BIN`, so `soundbox model install
  audiocpp` is never needed.
- The backend comes from the build arg and is not detected, so a CPU image
  given `--gpus` doesn't ask its binary for a CUDA backend it lacks.
- Upstream's tags move daily. For a reproducible build, pass a dated one:
  `--build-arg AUDIOCPP_TAG=full-cuda12-<date>-<sha>`.
- The prompt assistant's managed `llama-server` is not in the image. Point
  the assistant at an external OpenAI-compatible endpoint.
