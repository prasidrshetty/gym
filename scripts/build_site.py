"""Copy the static website files into dist/ for deployment."""

from pathlib import Path
from shutil import copy2


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"


def copy_file(relative_path: str) -> None:
    source = ROOT / relative_path
    destination = DIST / relative_path
    destination.parent.mkdir(parents=True, exist_ok=True)
    copy2(source, destination)


for filename in (
    "index.html",
    "styles.css",
    "config.js",
    "script.js",
    "wheel.js",
    "reveal.js",
    "transformations.js",
    "hours.js",
    "assets/favicon.svg",
    "assets/gym-hero.webp",
    "assets/gym-interior.webp",
    "assets/training-detail.webp",
    "assets/transformations/lean-start.webp",
    "assets/transformations/weight-start.webp",
    "assets/transformations/lean-to-strong.mp4",
    "assets/transformations/weight-to-strong.mp4",
):
    copy_file(filename)

for image in (ROOT / "assets" / "services").glob("*.webp"):
    copy_file(str(image.relative_to(ROOT)))

print(f"Deploy folder ready: {DIST}")
