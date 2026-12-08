"""Procedural engraving engine for Time for Important illustrations.

Every illustration is an original monochrome drawing composed of simple
shapes. Each shape is painted in three layers:

1. a paper-coloured fill (so nearer objects hide what is behind them),
2. hatching clipped to the shape, denser towards the shaded side
   (light comes from the upper left), broken into short irregular strokes,
3. an ink contour.

A turbulence displacement filter makes every line slightly irregular, like
pen or pencil on paper. Output is deterministic for a given seed.
"""

import math
import random
import re

PAPER = "#f3f1ec"
INK = "#191914"

MODES = {
    # large: category illustrations (shown ~100-150px)
    "large": {"sw": 1.15, "hw": 0.42, "sp": 1.55, "detail": 0.7, "wobble": 1.25, "freq": 0.07},
    # small: agent icons (shown ~40-56px, up to ~112px on detail pages)
    "small": {"sw": 2.3, "hw": 0.75, "sp": 2.9, "detail": 1.2, "wobble": 0.9, "freq": 0.05},
}


def _f(v):
    return ("%.2f" % v).rstrip("0").rstrip(".")


# ---------------------------------------------------------------- geometry

class Geom:
    def __init__(self, d, bbox):
        self.d = d
        self.bbox = bbox  # x0, y0, x1, y1


def rect(x, y, w, h, r=0):
    if r <= 0:
        d = "M%s %sH%sV%sH%sZ" % (_f(x), _f(y), _f(x + w), _f(y + h), _f(x))
    else:
        r = min(r, w / 2, h / 2)
        d = ("M%s %sH%sQ%s %s %s %sV%sQ%s %s %s %sH%sQ%s %s %s %sV%sQ%s %s %s %sZ" % (
            _f(x + r), _f(y), _f(x + w - r), _f(x + w), _f(y), _f(x + w), _f(y + r),
            _f(y + h - r), _f(x + w), _f(y + h), _f(x + w - r), _f(y + h),
            _f(x + r), _f(x), _f(y + h), _f(x), _f(y + h - r),
            _f(y + r), _f(x), _f(y), _f(x + r), _f(y)))
    return Geom(d, (x, y, x + w, y + h))


def ell(cx, cy, rx, ry=None):
    ry = rx if ry is None else ry
    d = "M%s %sA%s %s 0 1 0 %s %sA%s %s 0 1 0 %s %sZ" % (
        _f(cx - rx), _f(cy), _f(rx), _f(ry), _f(cx + rx), _f(cy),
        _f(rx), _f(ry), _f(cx - rx), _f(cy))
    return Geom(d, (cx - rx, cy - ry, cx + rx, cy + ry))


def ring(cx, cy, r_out, r_in, ry_scale=1.0):
    """Annulus (use evenodd=True when painting)."""
    a = ell(cx, cy, r_out, r_out * ry_scale)
    b = ell(cx, cy, r_in, r_in * ry_scale)
    return Geom(a.d + b.d, a.bbox)


def poly(pts):
    d = "M" + "L".join("%s %s" % (_f(x), _f(y)) for x, y in pts) + "Z"
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return Geom(d, (min(xs), min(ys), max(xs), max(ys)))


def path(d):
    """Free path with absolute M/L/H/V/Q/C/Z commands (bbox approximated
    from control points, which is conservative and fine for hatching)."""
    xs, ys, vals = [], [], []
    cmd = None
    for t in re.findall(r"[A-Za-z]|-?\d*\.?\d+", d):
        if t.isalpha():
            cmd = t
            vals = []
            continue
        v = float(t)
        if cmd == "H":
            xs.append(v)
        elif cmd == "V":
            ys.append(v)
        else:
            vals.append(v)
            if len(vals) == 2:
                xs.append(vals[0])
                ys.append(vals[1])
                vals = []
    return Geom(d, (min(xs), min(ys), max(xs), max(ys)))


def gear(cx, cy, r, teeth, depth=5, hole=0):
    pts = []
    n = teeth * 4
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = r if (i % 4) in (0, 1) else r - depth
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    g = poly(pts)
    if hole:
        g = Geom(g.d + ell(cx, cy, hole).d, g.bbox)
    return g


# ---------------------------------------------------------------- drawing

class Drawing:
    def __init__(self, seed, mode="large", size=100):
        self.rng = random.Random(seed)
        self.seed = seed
        self.m = MODES[mode]
        self.mode = mode
        self.size = size
        self.out = []
        self.under = []
        self.defs = []
        self.n = 0

    # -- grouping
    def push(self, transform):
        self.out.append('<g transform="%s">' % transform)

    def pop(self):
        self.out.append("</g>")

    # -- hatching
    def _hatch(self, g, tone, angle, cross, ramp, sp_scale=1.0):
        rng = self.rng
        x0, y0, x1, y1 = g.bbox
        w = max(x1 - x0, 1)
        h = max(y1 - y0, 1)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        diag = math.hypot(w, h) / 2 + 2
        segs = []
        small = self.mode == "small"

        def family(theta, t_shift, sp):
            ux, uy = math.cos(theta), math.sin(theta)
            nx, ny = -uy, ux
            k = -diag
            while k <= diag:
                s = -diag
                while s < diag:
                    ln = rng.uniform(5.0, 14.0) * (1.7 if small else 1)
                    s2 = min(s + ln, diag)
                    mx = cx + nx * k + ux * (s + s2) / 2
                    my = cy + ny * k + uy * (s + s2) / 2
                    t = 0.68 * (mx - x0) / w + 0.32 * (my - y0) / h
                    p = tone + (t - 0.5) * ramp - t_shift
                    if rng.random() < p:
                        j = 0.07 * sp
                        ax = cx + nx * (k + rng.uniform(-j, j)) + ux * s
                        ay = cy + ny * (k + rng.uniform(-j, j)) + uy * s
                        bx = cx + nx * (k + rng.uniform(-j, j)) + ux * s2
                        by = cy + ny * (k + rng.uniform(-j, j)) + uy * s2
                        segs.append("M%s %sL%s %s" % (_f(ax), _f(ay), _f(bx), _f(by)))
                    s = s2 + rng.uniform(0.3, 1.2)
                k += sp * rng.uniform(0.85, 1.15)

        sp = self.m["sp"] * sp_scale
        family(math.radians(angle), 0.0, sp)
        if cross and tone > 0.45:
            family(math.radians(angle + 68), 0.45, sp * 1.1)
        return "".join(segs)

    def shape(self, g, tone=0.0, angle=-38, cross=True, ramp=1.25, fill=True,
              stroke=True, sw=1.0, dark=False, evenodd=False, sp=1.0, highlight=True):
        """Paint one shape. tone 0..1 controls hatch density; dark=True
        fills with ink and engraves paper-coloured highlights."""
        self.n += 1
        cid = "c%d_%d" % (self.seed % 100000, self.n)
        rule = ' fill-rule="evenodd" clip-rule="evenodd"' if evenodd else ""
        msw = self.m["sw"] * sw
        if dark:
            self.out.append('<path d="%s" fill="%s"%s/>' % (g.d, INK, rule))
            if highlight:
                self.defs.append('<clipPath id="%s"><path d="%s"%s/></clipPath>' % (cid, g.d, rule))
                hl = self._hatch(g, 0.5, angle, False, -1.7, sp)
                self.out.append('<path d="%s" clip-path="url(#%s)" stroke="%s" stroke-width="%s" fill="none"/>' % (
                    hl, cid, PAPER, _f(self.m["hw"] * 0.9)))
        else:
            if fill:
                self.out.append('<path d="%s" fill="%s"%s/>' % (g.d, PAPER, rule))
            if tone > 0:
                self.defs.append('<clipPath id="%s"><path d="%s"%s/></clipPath>' % (cid, g.d, rule))
                hd = self._hatch(g, tone, angle, cross, ramp, sp)
                if hd:
                    self.out.append('<path d="%s" clip-path="url(#%s)" stroke="%s" stroke-width="%s" fill="none"/>' % (
                        hd, cid, INK, _f(self.m["hw"])))
        if stroke:
            self.out.append('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round"%s/>' % (
                g.d, INK, _f(msw), rule))
        return self

    def line(self, d, sw=1.0):
        self.out.append('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (
            d, INK, _f(self.m["detail"] * sw)))
        return self

    def lines(self, segments, sw=1.0):
        d = "".join("M%s %sL%s %s" % (_f(a), _f(b), _f(c), _f(e)) for a, b, c, e in segments)
        return self.line(d, sw)

    def dot(self, x, y, r=1.0, paper=False):
        self.out.append('<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (
            _f(x), _f(y), _f(r), PAPER if paper else INK))
        return self

    def shadow(self, cx, cy, rx, ry, tone=0.8):
        """Cast shadow under an object: horizontal strokes, densest centre."""
        rng = self.rng
        sp = self.m["sp"] * (0.9 if self.mode == "large" else 0.8)
        segs = []
        y = cy - ry
        while y <= cy + ry:
            dy = (y - cy) / ry
            half = rx * math.sqrt(max(0.0, 1 - dy * dy))
            x = cx - half
            while x < cx + half:
                x2 = min(x + rng.uniform(2.5, 7.0), cx + half)
                dist = math.hypot(((x + x2) / 2 - cx) / rx, dy)
                if rng.random() < tone * (1.15 - dist):
                    segs.append("M%s %sL%s %s" % (_f(x), _f(y + rng.uniform(-.2, .2)),
                                                  _f(x2), _f(y + rng.uniform(-.2, .2))))
                x = x2 + rng.uniform(0.4, 2.0)
            y += sp
        self.under.append('<path d="%s" stroke="%s" stroke-width="%s" fill="none"/>' % (
            "".join(segs), INK, _f(self.m["hw"])))
        return self

    def svg(self, title):
        m = self.m
        fid = "w%d" % (self.seed % 100000)
        t = title.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" width="{s}" height="{s}">'
            '<title>{t}</title>'
            '<defs><filter id="{fid}" x="-5%" y="-5%" width="110%" height="110%">'
            '<feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="2" seed="{seed}"/>'
            '<feDisplacementMap in="SourceGraphic" scale="{wob}" xChannelSelector="R" yChannelSelector="G"/>'
            '</filter>{defs}</defs>'
            '<g filter="url(#{fid})" stroke-linecap="round">{under}{body}</g></svg>\n'
        ).format(s=self.size, t=t, fid=fid, freq=m["freq"], seed=self.seed % 997,
                 wob=m["wobble"], defs="".join(self.defs), under="".join(self.under),
                 body="".join(self.out))
