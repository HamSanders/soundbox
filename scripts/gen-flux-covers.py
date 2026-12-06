"""Render cover images from a prompt list with FLUX.1 schnell on a local sd.cpp server.

Reads a TSV of `<file name>\t<prompt>` lines (# lines are comments), skips names
already in the output folder, and writes 1024x1024 PNGs there. Then run
`python scripts/compress-sfx-covers.py` to make the served WebPs.

Start the server first (FLUX.1 schnell is Apache-2.0):

    sd-server --diffusion-model flux1-schnell-Q8_0.gguf --vae ae.safetensors \
        --clip_l clip_l.safetensors --t5xxl t5xxl_fp8_e4m3fn.safetensors \
        --cfg-scale 1.0 --steps 4 --listen-port 7998

    python scripts/gen-flux-covers.py scripts/gen-sfx-library-covers.tsv [names...]
"""

import base64
import json
import sys
import urllib.request
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "public" / "sfx" / "covers"
URL = "http://127.0.0.1:7998/sdapi/v1/txt2img"


def main() -> None:
    tsv = Path(sys.argv[1])
    only = set(sys.argv[2:])
    rows = [line.split("\t", 1) for line in tsv.read_text(encoding="utf-8").splitlines() if line and not line.startswith("#")]
    for name, prompt in rows:
        dst = OUT / name
        stem = dst.with_suffix("")
        if only and name not in only and stem.name not in only:
            continue
        if not only and (dst.exists() or stem.with_suffix(".webp").exists()):
            continue
        body = {
            "prompt": prompt,
            "width": 1024,
            "height": 1024,
            "steps": 4,
            "cfg_scale": 1.0,
            "sampler_name": "euler",
            "seed": zlib.crc32(name.encode()) & 0x7FFFFFFF,
        }
        req = urllib.request.Request(URL, json.dumps(body).encode(), {"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=600) as r:
            img = json.loads(r.read())["images"][0]
        dst.write_bytes(base64.b64decode(img))
        print("wrote", dst.name, flush=True)


if __name__ == "__main__":
    main()
