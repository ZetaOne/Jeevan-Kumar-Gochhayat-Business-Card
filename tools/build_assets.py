#!/usr/bin/env python3
"""Generate the site's assets from tools/card.json.

  assets/logo.svg      the mark: a van der Pol trajectory spiralling onto its
                       limit cycle, with the phase point on the cycle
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
NAVY, NAVY_DIM = "#0b1153", "#6b2f4a"     # business-card palette (from the Canva design)


# ---------------------------------------------------------------- logo
def vdp(mu=0.55, x=0.04, y=0.0, dt=0.01, steps=3600):
    """van der Pol oscillator, RK4. Returns the trajectory as a list of (x, y)."""
    f = lambda x, y: (y, mu * (1 - x * x) * y - x)
    pts = [(x, y)]
    for _ in range(steps):
        k1 = f(x, y)
        k2 = f(x + dt / 2 * k1[0], y + dt / 2 * k1[1])
        k3 = f(x + dt / 2 * k2[0], y + dt / 2 * k2[1])
        k4 = f(x + dt * k3[0], y + dt * k3[1])
        x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        pts.append((x, y))
    return pts


def path_d(pts, close=False):
    d = "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts)
    return d + (" Z" if close else "")


def make_logo():
    traj = vdp()
    # the limit cycle: last full period of the trajectory (T ~ 6.5 for mu=0.55)
    period_steps = 650
    cycle = traj[-period_steps:]
    transient = traj[:-period_steps]
    a = math.radians(-32)              # tilt for a livelier mark

    def rot(p):                        # rotate, flip y (SVG y points down)
        x, y = p[0], -p[1]
        return (x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a))

    rc = [rot(p) for p in cycle]
    xs, ys = [p[0] for p in rc], [p[1] for p in rc]
    cx, cy = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    S = 42 / max(max(xs) - min(xs), max(ys) - min(ys))   # cycle spans 42 of 64

    def tr(p):
        x, y = rot(p)
        return (32 + (x - cx) * S, 32 + (y - cy) * S)

    cyc = [tr(p) for p in cycle[::5]]
    tra = [tr(p) for p in transient[::4]]
    dot = tr(cycle[int(period_steps * 0.62)])
    def mark(line, faint, dotc, w=2.6):
        return (f'<path d="{path_d(tra)}" fill="none" stroke="{faint}" stroke-width="{w * .46:.2f}" '
                f'stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{path_d(cyc, True)}" fill="none" stroke="{line}" stroke-width="{w}" '
                f'stroke-linejoin="round"/>'
                f'<circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="3.6" fill="{dotc}"/>'
                f'<circle cx="{dot[0]:.2f}" cy="{dot[1]:.2f}" r="6.2" fill="none" stroke="{dotc}" '
                f'stroke-opacity=".45" stroke-width="1"/>')
    head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    t = f'<title>{CARD["initials"]}</title>'
    gold = mark(GOLD, GOLD_DIM, GOLD)
    (ASSETS / "logo.svg").write_text(f'{head}{t}<rect width="64" height="64" rx="14" fill="{TILE}"/>{gold}</svg>\n')
    (ASSETS / "logo-mark.svg").write_text(f'{head}{t}{gold}</svg>\n')
    # for the business card: navy line on the coral disc, white phase point
    (ASSETS / "logo-navy.svg").write_text(f'{head}{t}{mark(NAVY, NAVY_DIM, "#ffffff", 3.0)}</svg>\n')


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
