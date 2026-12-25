#!/usr/bin/env python3
"""Regenerate MTI6 globe logo SVGs + installed-app PNG icons.

Daniel direction (2026-12-13, his screenshot): near-black navy bg,
big electric-blue/cyan wireframe globe filling the frame, bright
glowing rim, thin lat/long grid, glowing nodes, faint swivel/orbit
rings, little different-colour star/light specks inside (violet,
green, cyan, blue), realistic continent land outlines inside (Natural Earth country
outlines vendored in js/data/world-map.js, orthographic projection
centred lon -18 / lat 20: Americas, Africa/Europe, Asia at the
rim), dark interior, and "MTI6 GTADWIY" small in the
centre-middle, as light/bright as the outline (font-size 25, fill
#B8F6FF) — the Crypto Globe IS the platform logo, same centred
name in both globes. SVG stars twinkle (prefers-reduced-motion
respected). No red needle, no big M6.

Outputs: icons/icon.svg, favicon.svg, icons/icon-192.png,
icons/icon-512.png, icons/icon-512-maskable.png (globe in the
maskable safe zone, full-bleed dark bg), the base64 prebuild
source scripts/logo-icons-data.mjs (palette-quantised PNG bytes;
prebuild writes them to the installed-app paths), and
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

# Realistic continent outlines: Natural Earth country rings from
# the vendored js/data/world-map.js (public domain, see its header),
# orthographic projection centred lon -18 / lat 20 so the Americas,
# Africa/Europe and the Asia edge all read inside the globe.
LAND_EDGE = "#35B6FF"
_LON0, _LAT0 = math.radians(-18), math.radians(20)


def _proj(lon, lat):
    la, lo = math.radians(lat), math.radians(lon) - _LON0
    visible = (math.sin(_LAT0) * math.sin(la)
               + math.cos(_LAT0) * math.cos(la) * math.cos(lo)) > 0.02
    x = C + R * math.cos(la) * math.sin(lo)
    y = C - R * (math.cos(_LAT0) * math.sin(la)
                 - math.sin(_LAT0) * math.cos(la) * math.cos(lo))
    return x, y, visible


def _land_paths():
    raw = (ROOT / "js" / "data" / "world-map.js").read_text()
    data, _ = json.JSONDecoder().raw_decode(raw[raw.index('{"countries"'):])
    paths = []
    for country in data["countries"]:
        for ring in country["p"]:
            pts = [(ring[i], ring[i + 1]) for i in range(0, len(ring) - 1, 2)]
            run = []
            for lon, lat in pts + [pts[0]]:
                x, y, vis = _proj(lon, lat)
                if vis:
                    if not run or math.hypot(x - run[-1][0], y - run[-1][1]) >= 1.4:
                        run.append((round(x, 1), round(y, 1)))
                elif len(run) >= 3:
                    paths.append(run)
                    run = []
                else:
                    run = []
            if len(run) >= 3:
                paths.append(run)
    return paths


LAND = _land_paths()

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
    while len(out) < 56:
        a = rng.uniform(0, 2 * math.pi)
        rr = R * 0.94 * math.sqrt(rng.uniform(0.02, 1.0))
        x, y = C + rr * math.cos(a), C + rr * math.sin(a)
        if 238 < y < 278 and 140 < x < 372:
            continue
        out.append((round(x, 1), round(y, 1), round(rng.uniform(1.8, 4.2), 1),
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
    def _speck(i, x, y, r, col):
        style = (f'style="animation-delay:{(i % 13) * 0.21:.2f}s;'
                 f'animation-duration:{2.1 + (i % 5) * 0.45:.2f}s"')
        if i % 3 == 0:  # 4-point twinkling star
            d = (f"M{x} {y - r * 2.1:.1f} L{x + r * 0.55:.1f} {y - r * 0.55:.1f} "
                 f"L{x + r * 2.1:.1f} {y} L{x + r * 0.55:.1f} {y + r * 0.55:.1f} "
                 f"L{x} {y + r * 2.1:.1f} L{x - r * 0.55:.1f} {y + r * 0.55:.1f} "
                 f"L{x - r * 2.1:.1f} {y} L{x - r * 0.55:.1f} {y - r * 0.55:.1f} Z")
            return f'      <path class="mti6-speck" {style} d="{d}" fill="{col}"/>'
        return (f'      <circle class="mti6-speck" {style} cx="{x}" cy="{y}" '
                f'r="{r}" fill="{col}"/>')
    speck = "\n".join(_speck(i, x, y, r, col)
                      for i, (x, y, r, col) in enumerate(SPECKS))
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
    <style>
      @keyframes mti6-twinkle {{ 0%,100% {{ opacity: .35; }} 50% {{ opacity: 1; }} }}
      .mti6-speck {{ animation: mti6-twinkle 2.6s ease-in-out infinite; }}
      @media (prefers-reduced-motion: reduce) {{ .mti6-speck {{ animation: none; }} }}
    </style>
  </defs>
  <!-- faint swivel / orbit rings -->
  <g fill="none" stroke="{OUTLINE}">
    <ellipse cx="256" cy="256" rx="244" ry="68" stroke-width="2" opacity="0.38" transform="rotate(-18 256 256)"/>
    <ellipse cx="256" cy="256" rx="244" ry="68" stroke-width="1.5" opacity="0.24" transform="rotate(28 256 256)"/>
  </g>
  <circle cx="256" cy="256" r="205" fill="url(#sphere)"/>
  <g clip-path="url(#globe-clip)">
    <!-- realistic continent land outline (Natural Earth, orthographic) -->
    <g fill="#0B4F8A" stroke="{LAND_EDGE}" stroke-width="1.6" opacity="0.66" stroke-linejoin="round">
{land}
    </g>
    <!-- thin electric-blue latitude / longitude wireframe grid -->
    <g fill="none" stroke="{OUTLINE}" stroke-width="1.6" opacity="0.55">
{lats}
{longs}
      <line x1="256" y1="51" x2="256" y2="461"/>
    </g>
    <!-- little different-colour twinkling stars / light specks inside -->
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
                  fill=hex_rgb("#0B4F8A") + (150,),
                  outline=hex_rgb(LAND_EDGE) + (210,), width=max(1, round(ln(1.6))))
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
    for i, (x, y, r, col) in enumerate(SPECKS):
        px, py = pt(x, y)
        gd.ellipse([px - ln(r * 2.2), py - ln(r * 2.2),
                    px + ln(r * 2.2), py + ln(r * 2.2)],
                   fill=hex_rgb(col) + (170,))
        if i % 3 == 0:  # 4-point star (twinkles in SVG; static in PNG)
            a, b = ln(r * 2.1), ln(r * 0.55)
            cd.polygon([(px, py - a), (px + b, py - b), (px + a, py),
                        (px + b, py + b), (px, py + a), (px - b, py + b),
                        (px - a, py), (px - b, py - b)],
                       fill=hex_rgb(col) + (255,))
        else:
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
    # palette-quantise for size (installed icons + base64 source)
    img = img.quantize(colors=256, method=Image.MEDIANCUT)
    img.save(path, "PNG", optimize=True)
    print(f"{path.relative_to(ROOT)} {size}x{size} {path.stat().st_size}B")
    return img


def _b64(img):
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return base64.b64encode(buf.getvalue()).decode()


def write_base64_source(imgs):
    lines = [
        "// MTI6 GTADWIY installed-app icons, generated by",
        "// scripts/generate-logo-icons.py (electric-blue wireframe",
        "// globe, realistic Natural Earth continent outlines, swivel",
        "// rings, twinkling multicolour stars, small bright MTI6",
        "// GTADWIY centre) and palette-quantised for size. Stored as",
        "// base64 text so the icons travel with the source; the",
        "// prebuild step (scripts/build-logo-icons.mjs) writes the",
        "// PNGs Netlify serves, so a fresh install shows this globe,",
        "// not a stale committed PNG. Do not hand-edit.",
        "",
    ]
    for name, img in imgs:
        b64 = _b64(img)
        chunks = [b64[i:i + 100] for i in range(0, len(b64), 100)]
        lines.append(f"export const {name} =")
        lines += [f"  '{c}'" + (" +" if j < len(chunks) - 1 else ";")
                  for j, c in enumerate(chunks)]
        lines.append("")
    (ROOT / "scripts" / "logo-icons-data.mjs").write_text("\n".join(lines))
    print("scripts/logo-icons-data.mjs written")


def write_geometry_ts():
    # Relative lineto deltas (Dec 21 bundle trim): same points,
    # ~19 KB raw / ~7.7 KB gzip smaller than absolute coords.
    def _rel(poly):
        pts = [(round(x), round(y)) for x, y in poly]
        deltas = " ".join(f"{x-px} {y-py}" for (px, py), (x, y)
                           in zip(pts, pts[1:])).replace(" -", "-")
        return f"M{pts[0][0]} {pts[0][1]} l{deltas}Z"
    land = "|".join(_rel(poly) for poly in LAND)
    specks = "\n".join(
        f"  [{x}, {y}, {r}, '{col}']," for x, y, r, col in SPECKS)
    (ROOT / "src" / "mti6-globe-geometry.ts").write_text(f"""/* Generated by scripts/generate-logo-icons.py — do not hand-edit.
 * Realistic continent outlines (Natural Earth country rings from
 * js/data/world-map.js, orthographic lon -18 / lat 20) and the
 * little different-colour twinkling stars, in 512 space, shared
 * by the logo globe and the Crypto Globe (one unified mark). */
export const MTI6_GLOBE_LAND_PATHS: string[] = '{land}'.split('|');
export const MTI6_GLOBE_SPECKS: Array<[number, number, number, string]> = [
{specks}
];
""")
    print(f"src/mti6-globe-geometry.ts written ({len(LAND)} land paths, "
          f"{sum(len(p) for p in LAND)} points)")


def main():
    # RETIRED Dec 25 2026: owner logo is the water-edge compass shield
    # (scripts/logo-icons-data.mjs). This script draws the OLD globe;
    # running it would overwrite the owner logo icons. Crypto Globe
    # geometry/SVG regeneration needs a deliberate, separate ruling.
    raise SystemExit("retired: owner logo lives in scripts/logo-icons-data.mjs")
    (ROOT / "icons" / "icon.svg").write_text(svg(512, "MTI6 GTADWIY globe logo"))
    (ROOT / "favicon.svg").write_text(svg(64, "MTI6 GTADWIY favicon"))
    print("icons/icon.svg + favicon.svg written")
    i192 = render_png(192, ROOT / "icons" / "icon-192.png")
    i512 = render_png(512, ROOT / "icons" / "icon-512.png")
    # maskable: globe diameter 0.80 * 410 = 328/512 = 64% < 80% safe zone
    imask = render_png(512, ROOT / "icons" / "icon-512-maskable.png",
                       geom_scale=0.80)
    write_base64_source([("ICON_192_B64", i192), ("ICON_512_B64", i512),
                         ("ICON_512_MASKABLE_B64", imask)])
    write_geometry_ts()


if __name__ == "__main__":
    main()
