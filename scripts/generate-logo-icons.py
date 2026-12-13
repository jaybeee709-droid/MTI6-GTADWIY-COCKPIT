#!/usr/bin/env python3
"""Regenerate MTI6 globe logo SVGs + installed-app PNG icons.

Daniel direction (2026-12-13, his screenshot): near-black navy bg,
big electric-blue/cyan wireframe globe filling the frame, bright
glowing rim, thin lat/long grid, glowing nodes, faint swivel/orbit
rings, little different-colour star/light specks inside (violet,
green, cyan, blue), realistic continent land outlines inside (Natural Earth country
outlines vendored in js/data/world-map.js, orthographic projection
centred lon -18 / lat 22: Americas, Africa/Europe, Asia at the
rim), dark interior, and
"MTI6 GTADWIY" small in the centre-middle, as light/bright as the
outline (font-size 25, fill #B8F6FF). No red needle, no big M6.

Outputs: icons/icon.svg, favicon.svg, icons/icon-192.png,
icons/icon-512.png, icons/icon-512-maskable.png (globe in the
maskable safe zone, full-bleed dark bg), the base64 prebuild
source scripts/logo-icons-data.mjs (same PNG bytes), and
src/mti6-globe-geometry.ts (same land paths + specks for
src/Mti6GlobeMark.tsx). PNGs are rendered
programmatically with PIL from the same geometry (glow via blur),
supersampled 4x and downscaled. Run: python3 scripts/generate-logo-icons.py
"""
import base64
import io
import json
import math
import random
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
C = 256.0          # centre in 512 space
R = 205.0          # globe radius: fills the frame
OUTLINE = "#00CFFF"
TEXT_FILL = "#B8F6FF"   # lighter/brighter than the outline
TEXT_SIZE = 25          # smaller than the previous 32
BG = "#01040D"
SPECK_COLORS = ["#8B5CFF", "#32D74B", "#00F0FF", "#2E7CFF", "#7DEFFF"]

# Realistic continent outlines: Natural Earth country polygons
# vendored in js/data/world-map.js (public domain, same geography
# as the World Globe floor), orthographic projection centred at
# lon -18 / lat 22 so the Americas sit left, Africa/Europe centre-
# right and Asia reaches the right rim. Rings are clipped to the
# visible hemisphere (limb crossings interpolated) and simplified
# Douglas-Peucker simplified (1.5px) in 512 space; tiny
# island runs are dropped.
CENTER_LON, CENTER_LAT = -18.0, 22.0


def _project(lon, lat):
    lam = math.radians((lon - CENTER_LON + 180) % 360 - 180)
    phi, phi0 = math.radians(lat), math.radians(CENTER_LAT)
    cosc = (math.sin(phi0) * math.sin(phi)
            + math.cos(phi0) * math.cos(phi) * math.cos(lam))
    x = C + R * math.cos(phi) * math.sin(lam)
    y = C - R * (math.cos(phi0) * math.sin(phi)
                 - math.sin(phi0) * math.cos(phi) * math.cos(lam))
    return x, y, cosc


def _limb_crossing(a, b):
    """Point on segment a->b (lon/lat) where cosc crosses 0."""
    lo, hi = 0.0, 1.0
    dlon = (b[0] - a[0] + 180) % 360 - 180
    for _ in range(24):
        mid = (lo + hi) / 2
        pt = (a[0] + dlon * mid, a[1] + (b[1] - a[1]) * mid)
        if (_project(*pt)[2] > 0) == (_project(*a)[2] > 0):
            lo = mid
        else:
            hi = mid
    t = (lo + hi) / 2
    return (a[0] + dlon * t, a[1] + (b[1] - a[1]) * t)


def _visible_runs(ring):
    pts = [(ring[i], ring[i + 1]) for i in range(0, len(ring) - 1, 2)]
    if len(pts) < 3:
        return []
    runs, run = [], []
    for i, a in enumerate(pts):
        b = pts[(i + 1) % len(pts)]
        a_in, b_in = _project(*a)[2] > 0, _project(*b)[2] > 0
        if a_in and not run:
            run = [a]
        if a_in and b_in:
            run.append(b)
        elif a_in and not b_in:
            run.append(_limb_crossing(a, b))
            runs.append(run)
            run = []
        elif not a_in and b_in:
            run = [_limb_crossing(a, b), b]
    if run:
        # A fully-visible ring comes back as one run wrapping the
        # start point; a limb-clipped ring may leave a trailing run
        # that joins the first run across the ring seam.
        if runs and _project(*pts[0])[2] > 0:
            runs[0] = run + runs[0][1:]
        else:
            runs.append(run)
    return runs


def _simplify(run):
    """Douglas-Peucker (1.5px tolerance in 512 space) on the
    projected run: keeps the realistic coastline shape at logo
    size without carrying every Natural Earth vertex."""
    xy = [_project(lon, lat)[:2] for lon, lat in run]
    if len(xy) > 3 and math.dist(xy[0], xy[-1]) < 2.0:
        # Closed ring: DP chord would be degenerate, so split at
        # the point farthest from the start and simplify both arcs.
        m = max(range(len(xy)), key=lambda k: math.dist(xy[0], xy[k]))
        head = _simplify_xy(xy[:m + 1])
        tail = _simplify_xy(xy[m:])
        return head + tail[1:]
    return _simplify_xy(xy)


def _simplify_xy(xy):
    if len(xy) <= 3:
        return [(round(x, 1), round(y, 1)) for x, y in xy]
    keep = [False] * len(xy)
    keep[0] = keep[-1] = True
    stack = [(0, len(xy) - 1)]
    while stack:
        i, j = stack.pop()
        if j <= i + 1:
            continue
        ax, ay = xy[i]
        bx, by = xy[j]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy) or 1.0
        worst, worst_d = -1, 1.5
        for k in range(i + 1, j):
            d = abs(dy * xy[k][0] - dx * xy[k][1] + bx * ay - by * ax) / norm
            if d > worst_d:
                worst, worst_d = k, d
        if worst >= 0:
            keep[worst] = True
            stack.append((i, worst))
            stack.append((worst, j))
    return [(round(x, 1), round(y, 1))
            for (x, y), k in zip(xy, keep) if k]


def _land_polygons():
    src = (ROOT / "js" / "data" / "world-map.js").read_text()
    data = json.loads(re.search(
        r"global\.WorldMapData = (\{.*\});\s*\}\)", src, re.S).group(1))
    polys = []
    for country in data["countries"]:
        for ring in country["p"]:
            for run in _visible_runs(ring):
                poly = _simplify(run)
                if len(poly) < 3:
                    continue
                xs = [q[0] for q in poly]
                ys = [q[1] for q in poly]
                if max(xs) - min(xs) < 4 and max(ys) - min(ys) < 4:
                    continue  # speck-sized island, invisible at logo size
                polys.append(poly)
    return polys


LAND = _land_polygons()

LAT_DY = [-160, -120, -80, -40, 0, 40, 80, 120, 160]
LONG_RX = [42, 84, 126, 168]
NODES = [(256, 51), (128, 116), (256, 116), (384, 116), (88, 216),
         (172, 176), (340, 176), (424, 216), (172, 336), (256, 376),
         (340, 336), (128, 396), (384, 396), (256, 461)]


def specks():
    """Deterministic multicolour star/light specks inside the globe,
    kept out of the centre text band so the name stays readable."""
    rng = random.Random(20261213)
    out = []
    while len(out) < 64:
        a = rng.uniform(0, 2 * math.pi)
        rr = R * 0.94 * math.sqrt(rng.uniform(0.02, 1.0))
        x, y = C + rr * math.cos(a), C + rr * math.sin(a)
        if 238 < y < 278 and 140 < x < 372:
            continue
        out.append((round(x, 1), round(y, 1), round(rng.uniform(1.2, 3.0), 1),
                    SPECK_COLORS[len(out) % len(SPECK_COLORS)]))
    return out


SPECKS = specks()


def lat_rx(dy):
    return math.sqrt(max(R * R - dy * dy, 1.0))


def svg(width, label):
    land = "\n".join(
        '      <path d="M' + " L".join(f"{x:.0f} {y:.0f}" for x, y in poly) + ' Z"/>'
        for poly in LAND)
    lats = "\n".join(
        f'      <ellipse cx="256" cy="{256 + dy}" rx="{lat_rx(dy):.0f}" ry="{lat_rx(dy) * 0.14:.0f}"/>'
        for dy in LAT_DY)
    longs = "\n".join(
        f'      <ellipse cx="256" cy="256" rx="{rx}" ry="205"/>' for rx in LONG_RX)
    speck = "\n".join(
        f'      <circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>' for x, y, r, col in SPECKS)
    nodes = "\n".join(
        f'      <circle cx="{x}" cy="{y}" r="5"/>' for x, y in NODES)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="{width}" height="{width}" role="img" aria-label="{label}">
  <title>MTI6 GTADWIY</title>
  <rect width="512" height="512" fill="{BG}"/>
  <defs>
    <radialGradient id="sphere" cx="50%" cy="46%" r="62%">
      <stop offset="0%" stop-color="#04182E"/>
      <stop offset="70%" stop-color="#020D1C"/>
      <stop offset="100%" stop-color="#01040D"/>
    </radialGradient>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="7" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <clipPath id="globe-clip"><circle cx="256" cy="256" r="205"/></clipPath>
  </defs>
  <!-- faint swivel / orbit rings -->
  <g fill="none" stroke="{OUTLINE}">
    <ellipse cx="256" cy="256" rx="244" ry="68" stroke-width="2" opacity="0.38" transform="rotate(-18 256 256)"/>
    <ellipse cx="256" cy="256" rx="244" ry="68" stroke-width="1.5" opacity="0.24" transform="rotate(28 256 256)"/>
  </g>
  <circle cx="256" cy="256" r="205" fill="url(#sphere)"/>
  <g clip-path="url(#globe-clip)">
    <!-- realistic Natural Earth continent land mask, orthographic
         projection (Americas / Africa / Europe / Asia rim) -->
    <g fill="#0B4F8A" fill-opacity="0.5" stroke="#35B6FF" stroke-opacity="0.85" stroke-width="1.6" stroke-linejoin="round">
{land}
    </g>
    <!-- thin electric-blue latitude / longitude wireframe grid -->
    <g fill="none" stroke="{OUTLINE}" stroke-width="1.6" opacity="0.55">
{lats}
{longs}
      <line x1="256" y1="51" x2="256" y2="461"/>
    </g>
    <!-- little different-colour star / light specks inside -->
    <g filter="url(#glow)" opacity="0.95">
{speck}
    </g>
  </g>
  <!-- bright glowing rim -->
  <circle cx="256" cy="256" r="205" fill="none" stroke="{OUTLINE}" stroke-width="13" opacity="0.20" filter="url(#glow)"/>
  <circle cx="256" cy="256" r="205" fill="none" stroke="{OUTLINE}" stroke-width="5"/>
  <circle cx="256" cy="256" r="202" fill="none" stroke="#D8F6FF" stroke-width="1.5" opacity="0.85"/>
  <!-- glowing nodes -->
  <g fill="#D8F6FF" stroke="{OUTLINE}" stroke-width="2" filter="url(#glow)">
{nodes}
      <circle cx="478" cy="176" r="6"/>
      <circle cx="40" cy="356" r="6"/>
  </g>
  <text x="256" y="265" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="{TEXT_SIZE}" letter-spacing="1.5" fill="{TEXT_FILL}" stroke="{BG}" stroke-width="4" paint-order="stroke" filter="url(#glow)">MTI6 GTADWIY</text>
</svg>
'''


def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def render_png(size, path, geom_scale=1.0):
    """Render at 4x supersample. geom_scale < 1 shrinks the globe
    into the maskable safe zone on a full-bleed dark background."""
    ss = 4
    canvas = size * ss
    k = canvas / 512.0            # 512-space -> canvas px

    def pt(x, y):
        return ((C + (x - C) * geom_scale) * k, (C + (y - C) * geom_scale) * k)

    def ln(v):
        return v * geom_scale * k

    img = Image.new("RGB", (canvas, canvas), hex_rgb(BG))
    # soft navy halo behind the globe
    halo = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    cx, cy = pt(C, C)
    hr = ln(R * 1.18)
    hd.ellipse([cx - hr, cy - hr, cx + hr, cy + hr], fill=(0, 90, 170, 90))
    img = Image.alpha_composite(img.convert("RGBA"),
                                halo.filter(ImageFilter.GaussianBlur(40 * k)))

    # faint swivel / orbit rings (drawn, rotated, glow copy beneath)
    for angle, alpha, w in ((-18, 110, 2.0), (28, 70, 1.5)):
        ring = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
        rd = ImageDraw.Draw(ring)
        rx, ry = ln(244), ln(68)
        rd.ellipse([cx - rx, cy - ry, cx + rx, cy + ry],
                   outline=hex_rgb(OUTLINE) + (alpha,), width=max(1, round(ln(w))))
        ring = ring.rotate(angle, center=(cx, cy), resample=Image.BICUBIC)
        img = Image.alpha_composite(img, ring.filter(ImageFilter.GaussianBlur(3 * k)))
        img = Image.alpha_composite(img, ring)

    # dark sphere interior (concentric gradient)
    sphere = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sphere)
    steps = 60
    for i in range(steps, 0, -1):
        t = i / steps                       # 1 at rim -> 0 centre
        col = tuple(round(a + (b - a) * (1 - t)) for a, b in
                    zip(hex_rgb("#01040D"), hex_rgb("#04182E")))
        r = ln(R) * t
        sd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (255,))
    img = Image.alpha_composite(img, sphere)

    # interior: subtle land + thin grid + specks, clipped to globe
    inner = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    d = ImageDraw.Draw(inner)
    for poly in LAND:
        d.polygon([pt(x, y) for x, y in poly],
                  fill=hex_rgb("#0B4F8A") + (128,),
                  outline=hex_rgb("#35B6FF") + (215,), width=max(1, round(ln(1.6))))
    grid = hex_rgb(OUTLINE) + (140,)
    gw = max(1, round(ln(1.6)))
    for dy in LAT_DY:
        rx, ry = ln(lat_rx(dy)), ln(lat_rx(dy) * 0.14)
        _, yy = pt(C, C + dy)
        d.ellipse([cx - rx, yy - ry, cx + rx, yy + ry], outline=grid, width=gw)
    for rx0 in LONG_RX:
        rx, ry = ln(rx0), ln(R)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=grid, width=gw)
    d.line([pt(256, 51), pt(256, 461)], fill=grid, width=gw)
    mask = Image.new("L", (canvas, canvas), 0)
    ImageDraw.Draw(mask).ellipse(
        [cx - ln(R), cy - ln(R), cx + ln(R), cy + ln(R)], fill=255)
    inner.putalpha(Image.composite(inner.split()[3],
                                   Image.new("L", (canvas, canvas), 0), mask))
    img = Image.alpha_composite(img, inner)

    # multicolour star specks: blurred glow + bright core
    glow = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    core = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    cd = ImageDraw.Draw(core)
    for x, y, r, col in SPECKS:
        px, py = pt(x, y)
        gd.ellipse([px - ln(r * 2.2), py - ln(r * 2.2),
                    px + ln(r * 2.2), py + ln(r * 2.2)],
                   fill=hex_rgb(col) + (170,))
        cd.ellipse([px - ln(r), py - ln(r), px + ln(r), py + ln(r)],
                   fill=hex_rgb(col) + (255,))
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(4 * k)))
    img = Image.alpha_composite(img, core)

    # bright glowing rim
    rim = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rim)
    r = ln(R)
    rd.ellipse([cx - r, cy - r, cx + r, cy + r],
               outline=hex_rgb(OUTLINE) + (255,), width=max(1, round(ln(6))))
    img = Image.alpha_composite(img, rim.filter(ImageFilter.GaussianBlur(10 * k)))
    img = Image.alpha_composite(img, rim.filter(ImageFilter.GaussianBlur(3 * k)))
    img = Image.alpha_composite(img, rim)
    d = ImageDraw.Draw(img)
    ri = ln(R - 3)
    d.ellipse([cx - ri, cy - ri, cx + ri, cy + ri],
              outline=hex_rgb("#D8F6FF") + (215,), width=max(1, round(ln(1.5))))

    # glowing nodes
    node_glow = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    nd = ImageDraw.Draw(node_glow)
    for x, y in NODES + [(478, 176), (40, 356)]:
        px, py = pt(x, y)
        nd.ellipse([px - ln(11), py - ln(11), px + ln(11), py + ln(11)],
                   fill=hex_rgb(OUTLINE) + (150,))
    img = Image.alpha_composite(img, node_glow.filter(ImageFilter.GaussianBlur(5 * k)))
    d = ImageDraw.Draw(img)
    for x, y in NODES + [(478, 176), (40, 356)]:
        px, py = pt(x, y)
        d.ellipse([px - ln(5), py - ln(5), px + ln(5), py + ln(5)],
                  fill=hex_rgb("#D8F6FF") + (255,),
                  outline=hex_rgb(OUTLINE) + (255,), width=max(1, round(ln(2))))

    # small bright centre name, letter-spaced, with a soft glow
    text = "MTI6 GTADWIY"
    font_path = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
    font = ImageFont.truetype(font_path, max(8, round(ln(TEXT_SIZE))))
    spacing = ln(1.5)
    widths = [d.textlength(ch, font=font) for ch in text]
    total = sum(widths) + spacing * (len(text) - 1)
    tx, ty = cx - total / 2, cy - ln(TEXT_SIZE) / 2 - ln(2)

    def draw_text(layer, fill, stroke_w, stroke_fill):
        td = ImageDraw.Draw(layer)
        x = tx
        for ch, w in zip(text, widths):
            td.text((x, ty), ch, font=font, fill=fill,
                    stroke_width=stroke_w, stroke_fill=stroke_fill)
            x += w + spacing

    text_glow = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    draw_text(text_glow, hex_rgb(OUTLINE) + (255,), 0, None)
    img = Image.alpha_composite(img, text_glow.filter(ImageFilter.GaussianBlur(5 * k)))
    text_layer = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    draw_text(text_layer, hex_rgb(TEXT_FILL) + (255,),
              max(1, round(ln(2))), hex_rgb(BG) + (255,))
    img = Image.alpha_composite(img, text_layer)

    img = img.convert("RGB").resize((size, size), Image.LANCZOS)
    img = img.quantize(colors=256, method=Image.MEDIANCUT,
                       dither=Image.NONE)
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    path.write_bytes(buf.getvalue())
    print(f"{path.relative_to(ROOT)} {size}x{size} {len(buf.getvalue())}B")
    return buf.getvalue()


def _b64_block(name, data):
    b64 = base64.b64encode(data).decode()
    chunks = [b64[i:i + 100] for i in range(0, len(b64), 100)]
    body = " +\n".join(f"  '{c}'" for c in chunks)
    return f"export const {name} =\n{body};\n"


def write_logo_icons_data(pngs):
    header = """// MTI6 GTADWIY installed-app icons, generated by
// scripts/generate-logo-icons.py (electric-blue wireframe globe,
// realistic Natural Earth continent outlines in orthographic
// projection, swivel rings, multicolour star specks, small bright
// MTI6 GTADWIY centre) and palette-quantised for size. Stored as
// base64 text so the icons travel with the source; the prebuild
// step (scripts/build-logo-icons.mjs) writes the PNGs Netlify
// serves, so a fresh install shows this globe, not a stale PNG.
// Do not edit by hand: rerun the generator.

"""
    text = header + "\n".join([
        _b64_block("ICON_192_B64", pngs[192]),
        _b64_block("ICON_512_B64", pngs[512]),
        _b64_block("ICON_512_MASKABLE_B64", pngs["maskable"]),
    ])
    (ROOT / "scripts" / "logo-icons-data.mjs").write_text(text)
    print("scripts/logo-icons-data.mjs written")


def write_ts_geometry():
    paths = ",\n".join(
        "  'M" + " L".join(f"{x:g} {y:g}" for x, y in poly) + " Z'"
        for poly in LAND)
    specks = ",\n".join(
        f"  [{x:g}, {y:g}, {r:g}, '{col}']" for x, y, r, col in SPECKS)
    text = f"""/* Generated by scripts/generate-logo-icons.py — do not edit.
 * One geometry for the MTI6 globe logo: realistic Natural Earth
 * continent outlines (vendored js/data/world-map.js) in
 * orthographic projection centred lon -18 / lat 22 (Americas,
 * Africa/Europe, Asia at the rim), clipped to the r=205 globe in
 * 512 space, plus the little different-colour star / light
 * specks inside. Consumed by src/Mti6GlobeMark.tsx; the same
 * geometry renders icons/icon.svg, favicon.svg and the PNGs. */

export const MTI6_GLOBE_LAND_PATHS: string[] = [
{paths},
];

export const MTI6_GLOBE_SPECKS: Array<[number, number, number, string]> = [
{specks},
];
"""
    (ROOT / "src" / "mti6-globe-geometry.ts").write_text(text)
    pts = sum(len(poly) for poly in LAND)
    print(f"src/mti6-globe-geometry.ts written ({len(LAND)} land paths, {pts} points)")


def main():
    (ROOT / "icons" / "icon.svg").write_text(svg(512, "MTI6 GTADWIY globe logo"))
    (ROOT / "favicon.svg").write_text(svg(64, "MTI6 GTADWIY favicon"))
    print("icons/icon.svg + favicon.svg written")
    pngs = {
        192: render_png(192, ROOT / "icons" / "icon-192.png"),
        512: render_png(512, ROOT / "icons" / "icon-512.png"),
        # maskable: globe diameter 0.80 * 410 = 328/512 = 64% < 80% safe zone
        "maskable": render_png(512, ROOT / "icons" / "icon-512-maskable.png",
                               geom_scale=0.80),
    }
    write_logo_icons_data(pngs)
    write_ts_geometry()


if __name__ == "__main__":
    main()
