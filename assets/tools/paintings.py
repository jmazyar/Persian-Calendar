"""paintings.py — makes the paintings of web/img/months from the pictures as they were painted.

    python3 assets/tools/paintings.py FOLDER        (needs Pillow and NumPy)

FOLDER holds 1.png to 12.png and s1.png to s4.png (the seasons), each with a painted frame and a transparent outside.
Those that are not there keep the picture they have.
Every frame of a month comes to the same place and width, so that nothing jumps when a page is turned.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / "web/img/months"
SEASONS = ["spring", "summer", "autumn", "winter"]
MONTH = (1200, 816)  # the size of a month; its frame: left, bottom, width, height
LEFT, BOTTOM, WIDTH, HEIGHT = 96, 746, 1008, 650
SEASON = (1800, 600)


def frame(alpha):
    """The painted frame: the first and last columns and rows that are filled for most of their length."""
    solid = alpha > 200
    x = np.where(solid.mean(0) > 0.62)[0]
    y = np.where(solid.mean(1) > 0.72)[0]
    return x[0], y[0], x[-1] + 1, y[-1] + 1


def place(picture, size, sx, sy, x, y):
    """The picture, scaled, with its upper left corner at x, y."""
    # Pillow works without colour from the transparent outside only when alpha is multiplied in ("RGBa").
    scaled = picture.convert("RGBa").resize((round(picture.width * sx), round(picture.height * sy)), Image.LANCZOS).convert("RGBA")
    out = Image.new("RGBA", size)
    out.paste(scaled, (round(x), round(y)))
    return out


def make(name):
    picture = Image.open(Path(sys.argv[1]) / f"{name}.png").convert("RGBA")
    pixels = np.array(picture)
    alpha = pixels[..., 3].astype(float)
    pixels[..., 3] = np.clip((alpha - 16) * 255 / (250 - 16), 0, 255)  # no faint veil outside, nothing see-through inside
    picture = Image.fromarray(pixels)
    x0, y0, x1, y1 = frame(pixels[..., 3])
    if name.startswith("s"):
        s = 1690 / (x1 - x0)
        filled = np.where((pixels[..., 3] > 40).any(1))[0]
        out = place(picture, SEASON, s, s, (SEASON[0] - 1690) / 2 - s * x0, SEASON[1] - 2 - s * filled[-1])
        files = {SEASONS[int(name[1]) - 1]: out}
    else:
        sx = WIDTH / (x1 - x0)
        sy = sx * np.clip(HEIGHT / (sx * (y1 - y0)), 0.96, 1.04)  # nearly the same height, without a visible change of shape
        out = place(picture, MONTH, sx, sy, LEFT - sx * x0, BOTTOM - sy * y1)
        files = {name: out, f"{name}-small": out.convert("RGBa").resize((480, 326), Image.LANCZOS).convert("RGBA")}
    for file, image in files.items():
        image.save(OUT / f"{file}.avif", quality=58 if file.endswith("small") else 62, speed=3)
    return " ".join(f"{file} {(OUT / f'{file}.avif').stat().st_size // 1024} KB" for file in files)


if __name__ == "__main__":
    with ProcessPoolExecutor(4) as pool:
        names = [*map(str, range(1, 13)), "s1", "s2", "s3", "s4"]
        print(*pool.map(make, [n for n in names if (Path(sys.argv[1]) / f"{n}.png").exists()]), sep="\n")
