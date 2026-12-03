#!/usr/bin/env python3
"""Generate the extension's PNG icons without external image libraries.

Draws a Windows-style dark rounded square with a white four-pane window mark,
rendered at 4x resolution and box-filtered down to each target size.
"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

SIZES = (16, 32, 48, 128)
SCALE = 4
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"


def rounded_rect(x: float, y: float, w: float, h: float, r: float) -> bool:
    """Test whether point (x, y) lies inside a rounded rectangle."""
    if not (0 <= x < w and 0 <= y < h):
        return False
    cx = min(max(x, r), w - r)
    cy = min(max(y, r), h - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def windows_glyph(x: float, y: float, s: float) -> bool:
    """Draw a four-pane window mark with a small gap between panes."""
    panes = (
        (0.16, 0.16, 0.48, 0.48),
        (0.52, 0.16, 0.84, 0.48),
        (0.16, 0.52, 0.48, 0.84),
        (0.52, 0.52, 0.84, 0.84),
    )
    for x0, y0, x1, y1 in panes:
        if x0 * s <= x <= x1 * s and y0 * s <= y <= y1 * s:
            return True
    return False


def render(size: int) -> bytes:
    scaled = size * SCALE
    radius = scaled * 0.235
    glyph_s = scaled * 0.62
    glyph_x = (scaled - glyph_s) / 2
    glyph_y = (scaled - glyph_s) / 2

    rows: list[bytes] = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            totals = [0, 0, 0, 0]
            for sy in range(SCALE):
                for sx in range(SCALE):
                    x = px * SCALE + sx + 0.5
                    y = py * SCALE + sy + 0.5
                    if not rounded_rect(x, y, scaled, scaled, radius):
                        colour = (0, 0, 0, 0)
                    elif windows_glyph(x - glyph_x, y - glyph_y, glyph_s):
                        colour = (250, 250, 252, 255)
                    else:
                        colour = (21, 41, 71, 255)
                    for i, value in enumerate(colour):
                        totals[i] += value
            n = SCALE * SCALE
            row.extend(value // n for value in totals)
        rows.append(bytes(row))

    raw = b"".join(b"\x00" + row for row in rows)
    return png_bytes(scaled // SCALE, raw)


def chunk(tag: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def png_bytes(size: int, raw: bytes) -> bytes:
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for size in SIZES:
        path = OUT_DIR / f"icon-{size}.png"
        path.write_bytes(render(size))
        print(f"wrote {path.relative_to(OUT_DIR.parent.parent)}")


if __name__ == "__main__":
    main()
