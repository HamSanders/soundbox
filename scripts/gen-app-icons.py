"""
Build the desktop app icons in src-tauri/icons from the Mirli mark.

    npx tsx scripts/gen-brand-marks.ts      # writes the two icon SVGs
    python scripts/gen-app-icons.py         # needs Pillow and the repo's npm deps

`tauri icon` renders every size Tauri bundles from one image. The mark's beak
dot is noise under 48 px (the favicon leaves it off for the same reason), so
this runs it twice: once on mirli-icon.svg for everything, once on
mirli-icon-small.svg, whose PNGs replace those under 48 px. icon.ico is then
rebuilt from both sets so its 16, 24 and 32 px frames are the dotless ones.
icon.icns keeps the dotted set: macOS draws app icons at 128 px and up.
"""

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "src-tauri" / "icons"
SMALL_BELOW = 48


def tauri_icon(source: Path, out: Path) -> None:
    subprocess.run(
        ["npx", "tauri", "icon", str(source), "-o", str(out)],
        cwd=ROOT,
        check=True,
        shell=sys.platform == "win32",
    )
    # Tauri also writes mobile sets; this app ships desktop only.
    for mobile in ("android", "ios"):
        shutil.rmtree(out / mobile, ignore_errors=True)


def ico_frames(path: Path) -> dict[int, Image.Image]:
    ico = Image.open(path)
    frames = {}
    for size in ico.info["sizes"]:
        ico.size = size
        frames[size[0]] = ico.convert("RGBA").copy()
    return frames


def main() -> None:
    tauri_icon(ICONS / "mirli-icon.svg", ICONS)
    with tempfile.TemporaryDirectory() as tmp:
        small_dir = Path(tmp)
        tauri_icon(ICONS / "mirli-icon-small.svg", small_dir)

        for png in small_dir.glob("*.png"):
            if Image.open(png).width < SMALL_BELOW and (ICONS / png.name).exists():
                shutil.copyfile(png, ICONS / png.name)

        big = ico_frames(ICONS / "icon.ico")
        small = ico_frames(small_dir / "icon.ico")

    frames = [small[s] if s < SMALL_BELOW else big[s] for s in sorted(big)]
    largest = frames[-1]
    largest.save(
        ICONS / "icon.ico",
        format="ICO",
        sizes=[(f.width, f.height) for f in frames],
        append_images=frames[:-1],
    )
    print("icon.ico frames:", ", ".join(f"{f.width}" for f in frames))


if __name__ == "__main__":
    main()
