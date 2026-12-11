"""Category-scale objects (also reused as agent variants)."""

import math
from engraving import rect, ell, ring, poly, path, gear

OBJECTS = {}


def obj(name):
    def deco(fn):
        OBJECTS[name] = fn
        return fn
    return deco


def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return cx + r * math.cos(a), cy + r * math.sin(a)


# ------------------------------------------------------------ Management
@obj("antique-compass")
def antique_compass(D, needle=35):
    D.shadow(52, 86, 34, 5)
    D.shape(ell(50, 12, 6, 5), 0.0)
    D.shape(ell(50, 12, 3, 2.4), 0.0)
    D.shape(rect(46, 14, 8, 7, 1.5), 0.55)
    D.shape(ell(50, 52, 36), 0.62)               # brass case
    D.shape(ell(50, 52, 30), 0.12, ramp=1.6)     # dial
    D.shape(ell(50, 52, 30), 0.0, fill=False, sw=0.6)
    segs = []
    for i in range(32):
        a = i * 360 / 32
        r1 = 26.5 if i % 4 else 23.5
        x1, y1 = pt(50, 52, 29, a)
        x2, y2 = pt(50, 52, r1, a)
        segs.append((x1, y1, x2, y2))
    D.lines(segs, 0.9)
    D.shape(ell(50, 52, 14), 0.0, fill=False, sw=0.5)
    # needle
    a = needle
    tip = pt(50, 52, 24, a - 90)
    tail = pt(50, 52, 24, a + 90)
    l = pt(50, 52, 4.5, a + 180)
    r = pt(50, 52, 4.5, a)
    D.shape(poly([tip, r, (50, 52), l]), dark=True, highlight=False)
    D.shape(poly([tail, r, (50, 52), l]), 0.35, cross=False)
    D.shape(ell(50, 52, 2.6), 0.0)
    D.dot(50, 52, 0.9)


# ------------------------------------------------------------ People & HR
@obj("people-team")
def people_team(D):
    """Three engraved portrait busts: people supporting a shared team."""
    D.shadow(50, 88, 42, 4)
    # Rear colleagues frame the central person; generous gaps keep the
    # three heads legible at the category card's small display size.
    D.shape(path("M8 78V67Q8 54 21 51H31Q44 54 44 67V78Z"), 0.38)
    D.shape(path("M56 78V67Q56 54 69 51H79Q92 54 92 67V78Z"), 0.52)
    D.shape(path("M22 48V54L26 59L30 54V48Z"), 0.16)
    D.shape(path("M70 48V54L74 59L78 54V48Z"), 0.2)
    D.shape(ell(26, 36, 10, 13), 0.12, ramp=0.5)
    D.shape(ell(74, 36, 10, 13), 0.16, ramp=0.5)
    D.line("M17 33Q17 22 26 23Q35 23 35 33M65 32Q65 23 74 23Q83 23 83 32", 1.1)
    D.line("M17 66V77M83 66V77M18 55L26 61L34 55M66 55L74 61L82 55", 0.9)
    # Foreground portrait, drawn last for clean overlap and depth.
    D.shape(path("M28 86V73Q28 59 43 56H57Q72 59 72 73V86Z"), 0.42)
    D.shape(path("M45 51V59L50 64L55 59V51Z"), 0.14)
    D.shape(ell(50, 36, 12, 16), 0.12, ramp=0.65)
    D.line("M39 32Q39 20 50 20Q61 20 61 32M39 30Q46 29 49 24Q54 30 61 30", 1.1)
    D.line("M40 59L50 67L60 59M38 73V85M62 73V85", 1.0)


# ------------------------------------------------------------ Marketing
@obj("megaphone")
def megaphone(D):
    D.shadow(52, 86, 38, 5)
    D.push("rotate(-14 50 50)")
    D.shape(rect(18, 58, 7, 18, 2), 0.7)                       # handle
    D.shape(poly([(12, 44), (22, 43), (80, 26), (80, 74), (22, 57), (12, 56)]), 0.38)
    D.shape(poly([(8, 43), (16, 43), (16, 57), (8, 57)]), 0.75)  # mouthpiece
    D.shape(ell(80, 50, 8, 24), 0.0)                           # bell rim
    D.shape(ell(80, 50, 5.5, 20), 0.9, cross=True)
    D.lines([(36, 39, 36, 61), (52, 34.5, 52, 65.5)], 0.9)
    D.pop()


# ------------------------------------------------------------ Sales
@obj("rotary-telephone")
def rotary_telephone(D):
    D.shadow(50, 87, 40, 5)
    D.shape(poly([(16, 84), (24, 44), (76, 44), (84, 84)]), dark=True)
    D.shape(rect(14, 82, 72, 5, 2), 0.8)
    D.shape(ell(50, 64, 15, 13), 0.15)            # dial plate
    for i in range(10):
        x, y = pt(50, 64, 10, -60 + i * 28)
        D.shape(ell(x, y, 2.1, 1.9), 0.7, cross=False)
    D.shape(ell(50, 64, 4.5, 4), 0.3)
    # handset
    D.shape(path("M14 40Q12 26 24 26H76Q88 26 86 40L80 42Q78 34 72 34H28Q22 34 20 42Z"), dark=True)
    D.shape(path("M10 38Q10 46 20 46L22 40Z"), dark=True, highlight=False)
    D.shape(path("M90 38Q90 46 80 46L78 40Z"), dark=True, highlight=False)
    D.line("M86 70Q94 72 92 78Q90 84 95 86", 1.2)


# ------------------------------------------------------------ Finance
@obj("adding-machine")
def adding_machine(D):
    D.shadow(50, 87, 42, 5)
    D.shape(rect(30, 10, 34, 18, 1), 0.08, ramp=0.8)     # paper
    D.lines([(34, 15, 58, 15), (34, 19, 54, 19), (34, 23, 57, 23)], 0.6)
    D.shape(ell(47, 30, 20, 4), 0.6)                     # roller
    D.shape(poly([(12, 84), (20, 34), (76, 34), (86, 84)]), 0.55)
    D.shape(poly([(20, 34), (76, 34), (80, 46), (17, 46)]), 0.3)
    for r in range(4):
        for c in range(6):
            x = 26 + c * 8.5 + r * 1.2
            y = 54 + r * 7
            D.shape(ell(x, y, 2.6, 2.2), 0.15, ramp=0.5)
    # crank
    D.shape(rect(84, 50, 4, 14, 1), 0.7)
    D.line("M86 52L96 40", 1.6)
    D.shape(ell(96, 39, 2.5), dark=True, highlight=False)


# ------------------------------------------------------------ Operations
@obj("gears")
def gears(D):
    D.shadow(50, 88, 40, 4)
    D.shape(gear(36, 52, 27, 12, 5, 0), 0.55)
    D.shape(ell(36, 52, 17), 0.25)
    for a in (0, 90, 180, 270):
        x, y = pt(36, 52, 10, a + 20)
        D.shape(ell(x, y, 3.5), 0.9, cross=True)
    D.shape(ell(36, 52, 5), dark=True, highlight=False)
    D.shape(gear(72, 34, 17, 9, 4, 0), 0.45)
    D.shape(ell(72, 34, 9), 0.2)
    D.shape(ell(72, 34, 3.5), dark=True, highlight=False)
    D.shape(gear(74, 72, 13, 8, 3.5, 0), 0.6)
    D.shape(ell(74, 72, 4), dark=True, highlight=False)


# ------------------------------------------------------------ Quality
@obj("magnifying-glass")
def magnifying_glass(D, subject=None):
    D.shadow(56, 88, 34, 4)
    # The grip and collar share the lens's radial axis. Paint them behind
    # the rim so the joint reads as one continuous magnifying glass.
    D.push("rotate(-40 40 40)")
    D.shape(rect(35, 68, 10, 28, 4), dark=True)
    D.shape(rect(34, 63, 12, 8, 1), 0.6)
    D.pop()
    D.shape(ell(40, 40, 28), 0.55)
    D.shape(ell(40, 40, 23), 0.05, ramp=0.6)
    D.line("M24 34Q26 24 36 20", 1.4)
    D.line("M27 40Q28 32 33 28", 0.8)


# ------------------------------------------------------------ R&D
@obj("flask")
def flask(D):
    D.shadow(50, 89, 34, 4)
    body = path("M42 12H58V38L80 80Q83 88 74 88H26Q17 88 20 80L42 38Z")
    D.shape(body, 0.05, ramp=0.6)
    D.shape(path("M33 60H67L80 80Q83 88 74 88H26Q17 88 20 80Z"), 0.55)
    D.shape(rect(39, 8, 22, 5, 1.5), 0.5)
    D.lines([(44, 42, 50, 42), (42, 48, 50, 48), (40, 54, 50, 54)], 0.8)
    for x, y, r in ((44, 72, 2.5), (54, 66, 1.8), (60, 76, 3), (49, 80, 1.5)):
        D.shape(ell(x, y, r), 0.0)
    D.line("M46 16V36", 0.8)


# ------------------------------------------------------------ Legal
@obj("balance-scales")
def balance_scales(D, tilt=0, left_item=None, weights=False):
    D.shadow(50, 89, 30, 4)
    D.shape(path("M30 88Q32 80 44 79H56Q68 80 70 88Z"), 0.5)
    D.shape(rect(47, 22, 6, 58, 1), 0.55)
    D.shape(ell(50, 18, 5), 0.4)
    D.push("rotate(%s 50 26)" % tilt)
    D.shape(rect(12, 24, 76, 4, 2), 0.5)
    D.shape(ell(14, 26, 3), dark=True, highlight=False)
    D.shape(ell(86, 26, 3), dark=True, highlight=False)
    D.pop()
    import math as _m
    t = _m.radians(tilt)
    ly = 26 - 36 * _m.sin(t)
    ry = 26 + 36 * _m.sin(t)
    for cx, cy in ((14, ly), (86, ry)):
        D.lines([(cx, cy, cx - 11, cy + 30), (cx, cy, cx + 11, cy + 30)], 0.8)
        D.shape(path("M%s %sQ%s %s %s %sZ" % (cx - 14, cy + 30, cx, cy + 42, cx + 14, cy + 30)), 0.5)
    if left_item == "paper":
        D.shape(poly([(4, ly + 22), (18, ly + 19), (22, ly + 30), (7, ly + 31)]), 0.05)
        D.lines([(8, ly + 24, 17, ly + 22.5), (9, ly + 27, 18, ly + 25.5)], 0.6)
    if weights:
        D.shape(rect(80, ry + 21, 12, 9, 1.5), dark=True)
        D.shape(rect(7, ly + 23, 8, 7, 1.2), 0.6)
        D.shape(rect(16, ly + 25, 6, 5, 1), 0.6)


# ------------------------------------------------------------ IT
@obj("desktop-computer")
def desktop_computer(D):
    D.shadow(50, 88, 44, 5)
    D.shape(poly([(18, 14), (78, 14), (82, 64), (14, 64)]), 0.35)
    D.shape(rect(24, 20, 48, 34, 5), dark=True)
    D.lines([(30, 28, 48, 28), (30, 33, 56, 33), (30, 38, 44, 38)], 0.8)
    D.out.append('<path d="M30 28H48M30 33H56M30 38H44" stroke="#f3f1ec" stroke-width="1.1"/>')
    D.shape(rect(58, 57, 14, 2.4), 0.8)
    D.shape(poly([(36, 64), (60, 64), (64, 70), (32, 70)]), 0.6)
    D.shape(poly([(10, 74), (86, 74), (92, 86), (4, 86)]), 0.3)
    for r in range(2):
        for c in range(10):
            x = 12 + c * 7.6 + r * 1.5
            D.shape(rect(x, 76.5 + r * 4.4, 5.6, 3), 0.4, cross=False, sw=0.6)


# ------------------------------------------------------------ Accounting
def _book_side(D, x, y, w, h, tone=0.5, bands=True):
    D.shape(rect(x, y, w, h, 1.2), tone)
    D.shape(rect(x + w - 4, y + 1.5, 3, h - 3, 0.6), 0.05, cross=False, ramp=0.2)
    if bands:
        D.lines([(x + 6, y, x + 6, y + h), (x + 10, y, x + 10, y + h)], 0.8)


@obj("stack-of-ledgers")
def stack_of_ledgers(D):
    D.shadow(50, 88, 42, 4)
    _book_side(D, 10, 72, 78, 15, 0.7)
    _book_side(D, 16, 58, 68, 14, 0.45)
    _book_side(D, 8, 45, 74, 13, 0.6)
    _book_side(D, 20, 33, 60, 12, 0.35)
    D.shape(rect(26, 22, 50, 11, 1.2), 0.8)
    D.shape(rect(70, 23.5, 4, 8, 0.6), 0.0)
    D.line("M42 10Q44 22 44 33", 1.2)  # bookmark ribbon


# ------------------------------------------------------------ Audit
def _open_ledger(D, y=40, rows=6, cols=True):
    D.shape(path("M6 %sQ28 %s 50 %sQ72 %s 94 %sL94 %sQ72 %s 50 %sQ28 %s 6 %sZ" % (
        y + 40, y + 36, y + 42, y + 36, y + 40, y + 44, y + 40, y + 46, y + 40, y + 44)), 0.7)
    D.shape(path("M8 %sQ28 %s 50 %sV%sQ28 %s 8 %sZ" % (y + 2, y - 4, y + 2, y + 41, y + 35, y + 38)), 0.08, ramp=0.4)
    D.shape(path("M92 %sQ72 %s 50 %sV%sQ72 %s 92 %sZ" % (y + 2, y - 4, y + 2, y + 41, y + 35, y + 38)), 0.18, ramp=0.6)
    segs = []
    for i in range(rows):
        yy = y + 7 + i * 5
        segs.append((13, yy - 3 + i * 0.05, 45, yy))
        segs.append((55, yy, 87, yy - 3))
    D.lines(segs, 0.5)
    if cols:
        D.lines([(36, y + 4, 36, y + 38), (64, y + 4, 64, y + 38)], 0.5)


@obj("magnifier-over-ledger")
def magnifier_over_ledger(D):
    D.shadow(50, 88, 46, 4)
    _open_ledger(D, 38)
    # Keep grip and collar on the lens's radial axis, behind its rim.
    D.push("rotate(-38 58 34)")
    D.shape(rect(54.5, 52, 7, 24, 3), dark=True)
    D.shape(rect(54, 48, 8, 8, 1), 0.6)
    D.pop()
    D.shape(ell(58, 34, 17), 0.55)
    D.shape(ell(58, 34, 13.5), 0.0)
    D.lines([(49, 31, 66, 29), (49, 36, 67, 34)], 0.9)
    D.line("M49 28Q51 22 57 21", 1.2)


# ------------------------------------------------------------ Notary
@obj("embossing-seal")
def embossing_seal(D):
    D.shadow(52, 88, 40, 4)
    D.shape(rect(14, 78, 74, 9, 2), 0.6)                 # base
    D.shape(path("M20 78Q22 50 46 46H70Q78 46 78 54V78Z"), dark=True)  # cast body
    D.shape(ell(58, 64, 9, 7), 0.2)
    D.shape(rect(66, 66, 18, 10, 1), 0.5)                # die
    D.shape(path("M44 48Q44 26 64 22L96 14L97 20L66 30Q54 34 54 48Z"), 0.55)  # lever
    D.shape(ell(95, 16, 4.5), dark=True, highlight=False)
    D.shape(ell(49, 47, 4), 0.2)
    D.shape(poly([(66, 86), (90, 82), (92, 87), (68, 90)]), 0.05, cross=False)


# ------------------------------------------------------------ Valuation
@obj("ruler-and-house")
def ruler_and_house(D):
    D.shadow(48, 88, 40, 4)
    D.shape(poly([(18, 50), (48, 24), (78, 50)]), 0.7)    # roof
    D.shape(rect(66, 26, 7, 14), 0.6)                    # chimney
    D.shape(poly([(18, 50), (48, 24), (78, 50)]), 0.7)
    D.shape(rect(24, 48, 48, 38), 0.25)
    D.shape(rect(30, 56, 12, 11), 0.8)
    D.lines([(36, 56, 36, 67), (30, 61.5, 42, 61.5)], 0.8)
    D.shape(rect(52, 62, 12, 24), 0.55)
    D.push("rotate(-24 50 70)")
    D.shape(rect(4, 72, 92, 10), 0.12, ramp=0.4)
    segs = []
    for i in range(23):
        x = 8 + i * 3.8
        segs.append((x, 72, x, 72 + (5 if i % 5 == 0 else 2.6)))
    D.lines(segs, 0.7)
    D.pop()


# ------------------------------------------------------------ Insurance
@obj("open-umbrella")
def open_umbrella(D):
    D.shadow(50, 89, 28, 3.5)
    D.shape(path("M8 46Q14 14 50 10Q86 14 92 46Q85 41 78 46Q70 40 64 46Q57 40 50 46Q43 40 36 46Q30 40 22 46Q15 41 8 46Z"), 0.42)
    for x0 in (22, 36, 50, 64, 78):
        D.line("M50 11Q%s 24 %s 45" % ((x0 + 50) / 2 + (x0 - 50) * 0.3, x0), 0.8)
    D.shape(rect(48.5, 4, 3, 7, 1), 0.6)
    D.shape(rect(48.5, 44, 3, 32), 0.6)
    D.shape(path("M48.5 76V80Q48.5 90 40 90Q32 90 32 82L35.5 82Q35.5 86.5 40 86.5Q45 86.5 45 80V76Z"), dark=True)


# ------------------------------------------------------------ Law
@obj("briefcase")
def briefcase(D, papers=False):
    D.shadow(50, 88, 44, 4)
    D.shape(path("M36 30V22Q36 16 42 16H58Q64 16 64 22V30H58V23Q58 21 56 21H44Q42 21 42 23V30Z"), dark=True)
    if papers:
        D.shape(poly([(22, 22), (58, 18), (60, 40), (24, 40)]), 0.05, ramp=0.4)
        D.lines([(27, 26, 52, 23), (27, 30, 48, 28)], 0.6)
    D.shape(rect(8, 30, 84, 56, 6), 0.55)
    D.shape(path("M8 36Q8 30 14 30H86Q92 30 92 36V52Q50 60 8 52Z"), 0.3)
    D.shape(rect(26, 48, 8, 9, 1.5), 0.1)
    D.shape(rect(66, 48, 8, 9, 1.5), 0.1)
    D.dot(30, 54, 1)
    D.dot(70, 54, 1)
    D.line("M12 80H88", 0.6)


# ------------------------------------------------------------ Property
def _key(D, x, y, ang, L=40, bow=9, tone=0.55, ornate=True):
    D.push("rotate(%s %s %s)" % (ang, x, y))
    D.shape(rect(x, y - 2.2, L, 4.4, 1), tone)
    D.shape(poly([(x + L - 10, y + 2), (x + L - 10, y + 10), (x + L - 6, y + 10), (x + L - 6, y + 6),
                  (x + L - 3, y + 6), (x + L - 3, y + 10), (x + L, y + 10), (x + L, y + 2)]), tone)
    D.shape(ring(x - bow + 1, y, bow, bow * 0.5), tone, evenodd=True)
    if ornate:
        D.shape(ell(x + 3, y, 3.2, 3.2), 0.4)
    D.pop()


@obj("ring-of-keys")
def ring_of_keys(D):
    D.shadow(54, 88, 38, 4)
    D.shape(ring(30, 30, 16, 13.5), 0.5, evenodd=True)
    _key(D, 40, 38, 52, 46, 8, 0.6)
    _key(D, 36, 44, 82, 40, 7, 0.4)
    _key(D, 44, 34, 24, 44, 9, 0.7)


# ------------------------------------------------------------ Architecture
@obj("drafting-compass")
def drafting_compass(D, sheet=False):
    if sheet:
        D.shape(poly([(4, 70), (70, 60), (96, 78), (30, 92)]), 0.08, ramp=0.4)
        D.line("M28 84Q50 70 80 74", 0.7)
    D.shadow(50, 89, 30, 3)
    D.shape(rect(46, 4, 8, 12, 2), 0.7)
    for i in range(4):
        D.line("M46 %sH54" % (6 + i * 2.5), 0.6)
    D.shape(ell(50, 20, 7), 0.45)
    D.shape(ell(50, 20, 2.4), dark=True, highlight=False)
    D.shape(poly([(45, 24), (49, 25), (28, 80), (25, 79)]), 0.55)    # needle leg
    D.shape(poly([(25, 79), (28, 80), (25, 89)]), dark=True, highlight=False)
    D.shape(poly([(51, 25), (55, 24), (72, 72), (68, 73)]), 0.55)   # pencil leg
    D.shape(rect(66, 70, 7, 10, 1), 0.3)
    D.shape(poly([(66, 80), (73, 80), (72, 87)]), dark=True, highlight=False)
    D.shape(rect(36, 48, 28, 3, 1), 0.6)


# ------------------------------------------------------------ Construction
@obj("hard-hat")
def hard_hat(D, on_paper=False):
    if on_paper:
        D.shape(poly([(6, 80), (66, 70), (94, 82), (32, 94)]), 0.08, ramp=0.4)
        D.lines([(30, 84, 62, 78), (36, 87, 70, 81)], 0.6)
    D.shadow(50, 80, 42, 5)
    D.shape(path("M6 72Q4 66 16 64H84Q96 66 94 72Q92 78 50 78Q8 78 6 72Z"), 0.6)
    D.shape(path("M16 66Q14 26 50 22Q86 26 84 66Z"), 0.4)
    D.shape(path("M44 23Q50 21 56 23L58 66H42Z"), 0.25)
    D.line("M20 52Q50 46 80 52", 0.8)
    D.line("M30 32Q34 28 40 26", 1.1)


# ------------------------------------------------------------ Logistics
@obj("delivery-truck")
def delivery_truck(D, cone=False):
    D.shadow(50, 84, 46, 4)
    D.shape(rect(6, 24, 56, 46, 2), 0.3)                       # box
    for x in (20, 34, 48):
        D.line("M%s 26V68" % x, 0.6)
    D.shape(path("M62 36H80Q86 36 88 44L94 56V70H62Z"), 0.5)     # cab
    D.shape(path("M66 40H79Q83 40 85 46L87 52H66Z"), dark=True)  # window
    D.shape(rect(4, 68, 92, 6, 1.5), 0.7)
    for cx in (22, 76):
        D.shape(ell(cx, 76, 9.5), dark=True)
        D.shape(ell(cx, 76, 4), 0.3)
        D.dot(cx, 76, 1)
    D.shape(rect(90, 60, 6, 5, 1), 0.1)
    if cone:
        D.shape(poly([(44, 92), (50, 74), (56, 92)]), 0.25)
        D.shape(rect(41, 90, 18, 3), 0.7)


# ------------------------------------------------------------ Productivity
@obj("kitchen-timer")
def kitchen_timer(D):
    D.shadow(50, 87, 34, 5)
    D.shape(path("M18 54Q18 82 50 84Q82 82 82 54Z"), 0.55)
    D.shape(ell(50, 54, 32, 10), 0.15)
    D.shape(path("M22 52Q22 28 50 26Q78 28 78 52Z"), 0.3)
    segs = []
    for i in range(13):
        x = 24 + i * 4.3
        segs.append((x, 60 + 7 * math.sin(i / 12 * math.pi), x, 64 + 7 * math.sin(i / 12 * math.pi)))
    D.lines(segs, 0.8)
    D.shape(poly([(48, 54), (52, 54), (51, 68), (49, 68)]), dark=True, highlight=False)
    D.shape(rect(44, 18, 12, 9, 2), 0.6)
    D.shape(rect(40, 14, 20, 5, 2), 0.5)


# ------------------------------------------------------------ Meetings
@obj("alarm-clock")
def alarm_clock(D):
    D.shadow(50, 89, 32, 4)
    D.shape(path("M26 70L18 88"), 0, fill=False, sw=1.4)
    D.shape(path("M74 70L82 88"), 0, fill=False, sw=1.4)
    D.shape(path("M12 26Q14 8 32 10Z"), 0.6)    # bells
    D.shape(path("M88 26Q86 8 68 10Z"), 0.6)
    D.shape(path("M44 8H56"), 0, fill=False, sw=1.6)
    D.shape(rect(48, 8, 4, 8), 0.6)
    D.shape(ell(50, 50, 32), 0.6)
    D.shape(ell(50, 50, 26), 0.05, ramp=0.5)
    segs = []
    for i in range(12):
        x1, y1 = pt(50, 50, 24, i * 30)
        x2, y2 = pt(50, 50, 20 if i % 3 == 0 else 22, i * 30)
        segs.append((x1, y1, x2, y2))
    D.lines(segs, 1.0)
    D.lines([(50, 50, 50, 32), (50, 50, 62, 56)], 1.8)
    D.dot(50, 50, 2)


# ------------------------------------------------------------ Documents
@obj("bookcase")
def bookcase(D):
    D.shadow(50, 90, 40, 3)
    D.shape(rect(12, 8, 76, 82, 1), 0.55)
    D.shape(rect(17, 13, 66, 74), 0.85)
    import random
    rng = random.Random(7)
    for sy in (13, 38, 63):
        x = 18
        while x < 80:
            w = rng.uniform(3.5, 6.5)
            h = rng.uniform(16, 22)
            if x + w > 82:
                break
            lean = rng.random() < 0.12
            if lean:
                D.shape(poly([(x, sy + 24), (x + w, sy + 24), (x + w + 6, sy + 24 - h), (x + 6, sy + 24 - h)]), rng.uniform(0.2, 0.6))
                x += w + 6
            else:
                D.shape(rect(x, sy + 24 - h, w, h, 0.5), rng.uniform(0.1, 0.7), cross=False)
                if rng.random() < 0.5:
                    D.line("M%s %sH%s" % (x, sy + 24 - h + 3, x + w), 0.5)
                x += w + 0.4
        D.shape(rect(17, sy + 24, 66, 2), 0.7)


# ------------------------------------------------------------ Decisions
@obj("crossroads-sign")
def crossroads_sign(D):
    D.shadow(50, 89, 26, 3)
    D.shape(rect(46, 10, 7, 80, 1), 0.55)
    D.shape(ell(49.5, 9, 4, 2), 0.5)
    D.shape(poly([(48, 18), (86, 16), (95, 23), (86, 30), (48, 30)]), 0.3)
    D.shape(poly([(52, 38), (16, 40), (6, 47), (16, 54), (52, 52)]), 0.45)
    D.shape(poly([(48, 60), (80, 62), (88, 68), (80, 74), (48, 72)]), 0.25)
    D.lines([(56, 23, 78, 22.5), (20, 47, 44, 46), (56, 66, 74, 67.5)], 0.7)
    D.shape(path("M30 90Q40 84 50 84Q60 84 70 90Z"), 0.6)


# ------------------------------------------------------------ Planning
@obj("folding-map")
def folding_map(D, route=True, missing=False, flag=False):
    D.shadow(50, 88, 44, 4)
    panels = [
        [(6, 20), (34, 14), (36, 82), (8, 88)],
        [(34, 14), (64, 22), (64, 90), (36, 82)],
        [(64, 22), (94, 14), (92, 82), (64, 90)],
    ]
    tones = [0.08, 0.38, 0.12]
    for p, t in zip(panels, tones):
        D.shape(poly(p), t, ramp=0.5)
    D.line("M12 40Q20 36 28 44T34 48", 0.5)
    D.line("M40 30Q50 40 58 34", 0.5)
    D.line("M70 60Q80 50 88 58", 0.5)
    if route:
        D.line("M14 74L22 62M26 56L32 46M38 40L46 52M50 58L58 50M66 46L74 36M78 32L86 26", 2)
        D.shape(ell(86, 26, 3), dark=True, highlight=False)
    if missing:
        D.shape(poly([(66, 40), (88, 34), (88, 64), (66, 70)]), 0, sw=0.8)
        D.out.append('<path d="M66 40L88 34L88 64L66 70Z" fill="#f3f1ec" stroke="#191914" stroke-width="1.4" stroke-dasharray="3 3"/>')
    if flag:
        D.line("M86 26V8", 1.4)
        D.shape(poly([(86, 8), (98, 11), (86, 15)]), dark=True, highlight=False)


# ------------------------------------------------------------ Data
@obj("barograph")
def barograph(D):
    D.shadow(50, 88, 44, 4)
    D.shape(poly([(6, 70), (94, 70), (90, 86), (10, 86)]), 0.6)
    D.shape(rect(4, 66, 92, 5, 1), 0.4)
    D.shape(rect(14, 26, 34, 40, 3), 0.25)               # drum
    D.shape(ell(31, 26, 17, 4), 0.1)
    D.line("M15 52Q22 46 26 50T36 44T47 46", 1.0)
    for y in (36, 44, 58):
        D.line("M15 %sH47" % y, 0.4)
    D.shape(rect(56, 44, 30, 22, 2), 0.5)                 # aneroid stack
    for y in (48, 53, 58):
        D.line("M58 %sH84" % y, 0.6)
    D.line("M70 44V38L44 48", 1.2)                        # pen arm
    D.shape(ell(44, 48, 1.8), dark=True, highlight=False)
