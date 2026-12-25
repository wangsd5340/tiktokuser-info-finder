#!/usr/bin/env python3
"""Generate favicon matching site header blue rounded square + white 't' (stdlib only)."""
import math, os, struct, zlib

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public"))
BG = (29, 78, 216)   # #1d4ed8

def in_round_rect(x, y, x0, y0, x1, y1, r):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

def is_T(px, py):
    # top bar: x 58..198, y 58..100
    if in_round_rect(px, py, 58, 58, 198, 100, 6):
        return True
    # stem: x 107..149, y 58..200
    if in_round_rect(px, py, 107, 58, 149, 200, 4):
        return True
    return False

def render(size):
    ss = 4
    n = size * ss
    scale = n / 256.0
    raw = bytearray()
    for y in range(n):
        raw.append(0)
        py = (y + 0.5) / scale
        for x in range(n):
            px = (x + 0.5) / scale
            if not in_round_rect(px, py, 6, 6, 250, 250, 56):
                raw.extend((0, 0, 0, 0))
            elif is_T(px, py):
                raw.extend((255, 255, 255, 255))
            else:
                raw.extend((BG[0], BG[1], BG[2], 255))
    out = bytearray()
    row_bytes = n * 4 + 1
    for y in range(size):
        out.append(0)
        for x in range(size):
            acc = [0, 0, 0, 0]
            for dy in range(ss):
                off = (y * ss + dy) * row_bytes + 1 + (x * ss) * 4
                for dx in range(ss):
                    p = off + dx * 4
                    for k in range(4):
                        acc[k] += raw[p + k]
            out.extend(v // (ss * ss) for v in acc)
    return png_encode(size, size, bytes(out))

def png_encode(w, h, rgba):
    def chunk(tag, data):
        return struct.pack("!I", len(data)) + tag + data + struct.pack("!I", zlib.crc32(tag + data) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack("!IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(rgba, 9)) + chunk(b"IEND", b"")

p32, p16, p48, p180 = render(32), render(16), render(48), render(180)
imgs = [(16, p16), (32, p32), (48, p48)]
header = struct.pack("<HHH", 0, 1, len(imgs))
offset = 6 + 16 * len(imgs)
entries = body = b""
for w, d in imgs:
    entries += struct.pack("<BBBBHHII", w, w, 0, 0, 1, 32, len(d), offset)
    body += d
    offset += len(d)
open(os.path.join(ROOT, "favicon.ico"), "wb").write(header + entries + body)
open(os.path.join(ROOT, "favicon-32.png"), "wb").write(p32)
open(os.path.join(ROOT, "apple-touch-icon.png"), "wb").write(p180)
# SVG using font-free path close to geometric t
svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <rect x="6" y="6" width="244" height="244" rx="56" fill="#1d4ed8"/>
  <rect x="58" y="58" width="140" height="42" rx="6" fill="#fff"/>
  <rect x="107" y="58" width="42" height="142" rx="4" fill="#fff"/>
</svg>'''
open(os.path.join(ROOT, "favicon.svg"), "w", encoding="utf-8").write(svg)
print("favicon 't' files regenerated")
