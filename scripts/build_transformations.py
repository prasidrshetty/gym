"""Render the two illustrative looping transformation clips from matched stills.

Requires Pillow, NumPy, and PyAV. The website only needs the generated MP4 files.
"""

from pathlib import Path

import av
import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets" / "transformations"
WIDTH, HEIGHT = 540, 810
FPS = 24
DURATION = 7.2
FEATHER = 115


def load_photo(name: str) -> np.ndarray:
    with Image.open(ASSETS / f"{name}.webp") as photo:
        photo = photo.convert("RGB").resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
        return np.asarray(photo, dtype=np.float32)


def reveal_edge(seconds: float) -> float:
    if seconds < 0.8:
        return -FEATHER
    if seconds < 3.2:
        progress = (seconds - 0.8) / 2.4
        eased = progress * progress * (3 - 2 * progress)
        return -FEATHER + eased * (WIDTH + 2 * FEATHER)
    if seconds < 4.2:
        return WIDTH + FEATHER
    if seconds < 6.6:
        progress = (seconds - 4.2) / 2.4
        eased = progress * progress * (3 - 2 * progress)
        return WIDTH + FEATHER - eased * (WIDTH + 2 * FEATHER)
    return -FEATHER


def render(start: str, strong: str, output: str) -> None:
    before = load_photo(start)
    after = load_photo(strong)
    columns = np.arange(WIDTH, dtype=np.float32)[None, :, None]
    destination = ASSETS / output

    with av.open(str(destination), "w", options={"movflags": "+faststart"}) as container:
        stream = container.add_stream("libx264", rate=FPS)
        stream.width = WIDTH
        stream.height = HEIGHT
        stream.pix_fmt = "yuv420p"
        stream.options = {"crf": "24", "preset": "medium"}

        for index in range(round(DURATION * FPS)):
            edge = reveal_edge(index / FPS)
            mask = np.clip((edge - columns) / FEATHER + 0.5, 0, 1)
            frame = (before * (1 - mask) + after * mask).astype(np.uint8)

            # A narrow gold sweep makes the change read like an intentional reveal.
            line = round(edge)
            if 0 <= line < WIDTH:
                frame[:, max(0, line - 2) : min(WIDTH, line + 2)] = (217, 171, 112)

            video_frame = av.VideoFrame.from_ndarray(frame, format="rgb24")
            for packet in stream.encode(video_frame):
                container.mux(packet)

        for packet in stream.encode():
            container.mux(packet)

    print(f"{destination.name}: {destination.stat().st_size:,} bytes")


if __name__ == "__main__":
    render("lean-start", "lean-strong", "lean-to-strong.mp4")
    render("weight-start", "weight-strong", "weight-to-strong.mp4")
