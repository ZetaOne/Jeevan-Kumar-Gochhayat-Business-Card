#!/usr/bin/env python3
"""Generate the site's assets from tools/card.json.

  assets/logo.svg      the mark: an insect antennal lobe whose glomeruli carry
                       the combinatorial code of an odour mixture
  assets/logo-mark.svg the same mark without the tile (for the card itself)
  assets/qr.svg        QR code of the site URL (pure vector)
  assets/icon-192.png  touch icon
  jkg.vcf              vCard so phones can save the contact

Run from the repo root:  python3 tools/build_assets.py
Needs: qrcode (pip install qrcode); cairosvg only for the PNG icon.
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARD = json.loads((ROOT / "tools" / "card.json").read_text())
ASSETS = ROOT / "assets"
ASSETS.mkdir(exist_ok=True)

GOLD, GOLD_DIM, TILE = "#e2b46a", "#8a6f45", "#131210"
NAVY = "#0b1153"     # business-card palette (from the Canva design)


# ---------------------------------------------------------------- logo
# An insect antennal lobe: glomeruli packed in the lobe, the filled ones are
# the combinatorial code of an odour mixture (the brightest three: the
# strongest responses). The antenna enters from the top left, with a few
# odour molecules drifting at its tip.
import random


def glomeruli(cx=36.5, cy=36.5, R=21.0, r=2.75, gap=6.15, seed=26):
    rnd = random.Random(seed)
    cells = []
    rows = int(R / (gap * 0.866)) + 1
    for j in range(-rows, rows + 1):
        y = cy + j * gap * 0.866
        off = gap / 2 if j % 2 else 0
        for i in range(-6, 7):
            x = cx + i * gap + off
            if math.hypot((x - cx) * 0.96, (y - cy) * 1.04) <= R - r:
                cells.append([x, y, r * rnd.uniform(0.86, 1.08), 0])
    # the odour code: ~1/3 active, three of them strongest
    for c in rnd.sample(cells, len(cells) // 3):
        c[3] = 1
    for c in rnd.sample([c for c in cells if c[3]], 3):
        c[3] = 2
    return cells


def antenna():
    """Beads along a curve from the lobe out to the top-left corner."""
    beads = []
    p0, p1, p2 = (19.0, 22.0), (13.0, 9.0), (4.0, 5.5)
    n = 8
    for k in range(n):
        t = k / (n - 1)
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
        beads.append((x, y, 2.5 - 1.3 * t))
    return beads


def make_logo():
    cells, beads = glomeruli(), antenna()
    odour = [(12.5, 3.2, .9), (17.5, 5.0, .7), (20.5, 2.2, .55), (9.0, 15.5, .6)]

    def mark(line, faint, hot, faint_op=.5):
        out = [f'<ellipse cx="36.5" cy="36.5" rx="23.6" ry="22.8" fill="none" stroke="{line}" '
               f'stroke-width="1.5"/>']
        for x, y, rr, st in cells:
            if st == 0:
                out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rr:.2f}" fill="none" stroke="{faint}" '
                           f'stroke-opacity="{faint_op}" stroke-width=".75"/>')
            else:
                out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rr:.2f}" fill="{line if st == 1 else hot}"/>')
        out += [f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rr:.2f}" fill="{line}"/>' for x, y, rr in beads]
        out += [f'<circle cx="{x}" cy="{y}" r="{rr}" fill="{hot}"/>' for x, y, rr in odour]
        return '<g transform="translate(5.2 5.6) scale(.84)">' + "".join(out) + "</g>"

    head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    t = f'<title>{CARD["initials"]}: an antennal lobe encoding an odour mixture</title>'
    gold = mark(GOLD, GOLD_DIM, "#fff2d8", .75)
    (ASSETS / "logo.svg").write_text(f'{head}{t}<rect width="64" height="64" rx="14" fill="{TILE}"/>{gold}</svg>\n')
    (ASSETS / "logo-mark.svg").write_text(f'{head}{t}{gold}</svg>\n')
    # for the business card: navy on the coral disc, white = strongest glomeruli
    (ASSETS / "logo-navy.svg").write_text(f'{head}{t}{mark(NAVY, NAVY, "#ffffff", .38)}</svg>\n')


# ---------------------------------------------------------------- QR
def make_qr():
    import qrcode
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    qr.add_data(CARD["site"])
    qr.make(fit=True)
    m = qr.get_matrix()
    n = len(m)
    d = "".join(f"M{x} {y}h1v1h-1z" for y, row in enumerate(m) for x, v in enumerate(row) if v)
    (ASSETS / "qr.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
        f'<title>QR: {CARD["site"]}</title><path d="{d}" fill="currentColor"/></svg>\n')
    return d, n


# ---------------------------------------------------------------- vCard
def make_vcf():
    c = CARD
    lines = ["BEGIN:VCARD", "VERSION:3.0",
             f"N:{c['family']};{c['given']};;;", f"FN:{c['name']}",
             f"ORG:{c['org']};{c.get('dept', '')}", f"TITLE:{c['title']}",
             f"ADR;TYPE=WORK:;;;{c['location'].split(',')[0]};;;{c['location'].split(',')[-1].strip()}",
             f"URL:{c['site']}", f"URL;TYPE=GitHub:{c['github']}",
             f"URL;TYPE=ResearchGate:{c['researchgate']}"]
    if c.get("email"):
        lines.append(f"EMAIL;TYPE=INTERNET:{c['email']}")
    if c.get("orcid"):
        lines.append(f"URL;TYPE=ORCID:{c['orcid']}")
    lines.append("END:VCARD")
    (ROOT / "jkg.vcf").write_text("\r\n".join(lines) + "\r\n")


def make_icon():
    try:
        import cairosvg
    except ImportError:
        print("cairosvg not installed: skipping icon-192.png")
        return
    cairosvg.svg2png(url=str(ASSETS / "logo.svg"), write_to=str(ASSETS / "icon-192.png"),
                     output_width=192, output_height=192)


if __name__ == "__main__":
    make_logo()
    make_qr()
    make_vcf()
    make_icon()
    print("assets written:", sorted(p.name for p in ASSETS.iterdir()), "+ jkg.vcf")
