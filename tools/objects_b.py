"""Agent-scale objects. Drawn bolder and simpler so they read at 40-56px."""

import math
from engraving import rect, ell, ring, poly, path, gear
from objects_a import obj, pt, _key, _open_ledger, _book_side


def _sheet(D, x, y, w, h, rows=5, tone=0.06, lines_from=None, tilt=0):
    if tilt:
        D.push("rotate(%s %s %s)" % (tilt, x + w / 2, y + h / 2))
    D.shape(rect(x, y, w, h, 1), tone, ramp=0.5)
    segs = []
    start = lines_from if lines_from is not None else y + 8
    for i in range(rows):
        yy = start + i * 7
        if yy > y + h - 5:
            break
        segs.append((x + 6, yy, x + w - (6 if i % 3 else 14), yy))
    D.lines(segs, 0.8)
    if tilt:
        D.pop()


@obj("target-arrow")
def target_arrow(D):
    D.shadow(50, 90, 30, 3)
    D.shape(rect(46, 70, 8, 20), 0.6)
    D.shape(ell(46, 46, 36, 38), 0.55)
    D.shape(ell(46, 46, 26, 28), 0.05)
    D.shape(ell(46, 46, 16, 17), 0.5)
    D.shape(ell(46, 46, 7, 7.5), dark=True, highlight=False)
    D.line("M46 46L92 12", 2.2)
    D.shape(poly([(84, 10), (96, 4), (94, 16), (90, 14)]), dark=True, highlight=False)


@obj("open-ledger")
def open_ledger(D):
    D.shadow(50, 88, 46, 4)
    _open_ledger(D, 34, rows=6)
    D.line("M20 52L28 48L36 50L44 42", 1.4)


@obj("notebook-spectacles")
def notebook_spectacles(D):
    D.shadow(50, 88, 42, 4)
    D.shape(poly([(10, 30), (66, 20), (86, 76), (30, 86)]), 0.55)
    D.shape(poly([(14, 30), (64, 22), (82, 74), (32, 82)]), 0.05, ramp=0.4)
    D.lines([(22, 38, 58, 32), (25, 46, 61, 40), (28, 54, 64, 48)], 0.8)
    D.shape(ring(38, 66, 11, 8, 0.8), 0.6, evenodd=True)
    D.shape(ring(66, 60, 11, 8, 0.8), 0.6, evenodd=True)
    D.line("M47 62Q52 58 56 59", 2)
    D.line("M28 62L10 54M76 56L94 46", 1.6)


@obj("abacus")
def abacus(D):
    D.shadow(50, 90, 40, 3)
    D.shape(rect(8, 12, 84, 76, 2), 0.6)
    D.shape(rect(15, 19, 70, 62), 0.02, cross=False, ramp=0.2)
    D.shape(rect(15, 40, 70, 4), 0.7)
    rows = [24, 31, 52, 60, 68, 75]
    for y in rows:
        D.line("M15 %sH85" % y, 0.6)
    import random
    r = random.Random(3)
    for y in rows:
        n = r.randint(2, 5)
        x0 = 20 if y < 40 else 22 + r.randint(0, 3) * 6
        for i in range(n):
            D.shape(ell(x0 + i * 8.5, y, 4, 3.2), 0.55, cross=False)


@obj("key-tag")
def key_tag(D):
    D.shadow(56, 88, 34, 3)
    D.line("M24 30Q30 36 40 34", 1.2)
    D.shape(poly([(4, 18), (22, 10), (34, 36), (16, 44), (8, 38)]), 0.12, ramp=0.6)
    D.shape(ell(24, 18, 2.5), 0.0)
    D.lines([(13, 30, 26, 24), (15, 35, 27, 30)], 0.7)
    _key(D, 50, 40, 38, 44, 11, 0.55)


@obj("desk-calendar")
def desk_calendar(D, ribbon=False):
    D.shadow(50, 90, 42, 3)
    D.shape(poly([(14, 86), (26, 20), (74, 20), (86, 86)]), 0.7)
    D.shape(rect(18, 22, 64, 62, 2), 0.06, ramp=0.4)
    D.shape(rect(18, 22, 64, 16, 2), dark=True)
    for x in (30, 44, 56, 70):
        D.shape(rect(x - 2, 14, 4, 13, 2), 0.3)
    segs = []
    for r in range(4):
        for c in range(5):
            x = 25 + c * 11
            y = 46 + r * 9
            segs.append((x, y, x + 5, y))
    D.lines(segs, 1.4)
    D.shape(ell(58, 55, 7, 5.5), 0, fill=False, sw=0.9)
    if ribbon:
        D.shape(poly([(66, 22), (76, 22), (76, 96), (71, 90), (66, 96)]), dark=True)


@obj("paintbrush")
def paintbrush(D):
    D.shadow(50, 90, 40, 3)
    D.push("rotate(-40 50 50)")
    D.shape(rect(44, 46, 12, 50, 6), dark=True)
    D.shape(rect(43, 32, 14, 16, 1), 0.35)
    D.lines([(43, 36, 57, 36), (43, 44, 57, 44)], 1)
    D.shape(path("M43 32Q42 14 50 2Q58 14 57 32Z"), 0.6)
    D.pop()
    D.line("M8 84Q20 78 30 84T50 84", 2.4)


@obj("ink-stamp")
def ink_stamp(D):
    D.shadow(50, 88, 40, 4)
    D.shape(ell(50, 18, 12, 11), 0.5)
    D.shape(path("M44 28H56L60 52H40Z"), 0.6)
    D.shape(rect(22, 52, 56, 12, 2), 0.4)
    D.shape(rect(24, 64, 52, 6), dark=True)
    D.shape(poly([(10, 78), (90, 78), (94, 90), (6, 90)]), 0.05, cross=False)
    D.shape(rect(30, 80, 40, 8, 1), 0, fill=False, sw=0.9)


@obj("fountain-pen")
def fountain_pen(D):
    D.shadow(50, 90, 40, 3)
    D.push("rotate(45 50 50)")
    D.shape(rect(42, -2, 16, 44, 7), dark=True)
    D.shape(rect(41, 38, 18, 5, 1), 0.3)
    D.shape(path("M43 43H57V70H43Z"), 0.55)
    D.shape(path("M43 70H57L50 100Z"), 0.25)
    D.line("M50 76V94", 1)
    D.shape(ell(50, 80, 1.6), dark=True, highlight=False)
    D.shape(rect(55, 2, 4, 30, 1.5), 0.3)
    D.pop()


@obj("telescope")
def telescope(D):
    D.shadow(50, 90, 30, 3)
    D.lines([(48, 50, 26, 90), (50, 50, 50, 90), (52, 50, 74, 90)], 2)
    D.push("rotate(-24 50 46)")
    D.shape(rect(8, 38, 26, 14, 2), 0.45)
    D.shape(rect(32, 36, 32, 18, 2), 0.6)
    D.shape(rect(62, 33, 30, 24, 2), dark=True)
    D.shape(rect(30, 36, 4, 18), 0.8)
    D.shape(rect(60, 33, 4, 24), 0.2)
    D.pop()
    D.shape(ell(50, 50, 4), 0.3)


@obj("sealed-envelope")
def sealed_envelope(D):
    D.shadow(50, 86, 44, 4)
    D.shape(rect(6, 24, 88, 58, 2), 0.2)
    D.shape(poly([(6, 82), (50, 52), (94, 82)]), 0.4)
    D.shape(poly([(6, 24), (94, 24), (50, 58)]), 0.1, ramp=0.6)
    D.shape(path("M40 56Q38 48 46 46Q52 42 58 48Q64 54 58 62Q50 66 44 62Q38 60 40 56Z"), dark=True)
    D.shape(ell(50, 55, 5), 0, fill=False, sw=0.6)


@obj("paper-invoice")
def paper_invoice(D):
    D.shadow(52, 90, 34, 3)
    pts = [(18, 8), (82, 8), (82, 86)]
    for i in range(8):
        x = 82 - i * 8
        pts += [(x - 4, 92), (x - 8, 86)]
    pts += [(18, 86)]
    D.shape(poly(pts), 0.12, ramp=0.6)
    D.shape(rect(26, 16, 22, 6), dark=True, highlight=False)
    D.lines([(26, 32, 74, 32), (26, 42, 60, 42), (26, 50, 66, 50), (26, 58, 56, 58)], 1.1)
    D.lines([(66, 42, 74, 42), (68, 50, 74, 50), (66, 58, 74, 58)], 1.1)
    D.line("M50 70H74", 2.4)


@obj("receipt-wallet")
def receipt_wallet(D):
    D.shadow(50, 88, 44, 4)
    D.shape(poly([(30, 10), (60, 6), (66, 44), (34, 48)]), 0.06)
    D.lines([(35, 16, 56, 13), (36, 22, 52, 20), (37, 28, 58, 25)], 0.9)
    D.shape(poly([(14, 22), (40, 18), (44, 46), (18, 50)]), 0.06)
    D.lines([(19, 28, 37, 25), (20, 34, 34, 32)], 0.9)
    D.shape(rect(6, 34, 88, 52, 6), 0.65)
    D.shape(path("M6 40Q6 34 12 34H88Q94 34 94 40V52H6Z"), 0.4)
    D.shape(rect(70, 48, 24, 14, 4), dark=True)
    D.shape(ell(78, 55, 2.6), 0.0)
    D.line("M10 80H90", 0.7)


def _hourglass(D, x=50, top=8, bot=92, w=30):
    D.shape(rect(x - w - 4, top, 2 * w + 8, 7, 2), 0.6)
    D.shape(rect(x - w - 4, bot - 7, 2 * w + 8, 7, 2), 0.6)
    D.shape(rect(x - w, top + 7, 4, bot - top - 14), 0.6)
    D.shape(rect(x + w - 4, top + 7, 4, bot - top - 14), 0.6)
    mid = (top + bot) / 2
    gl = path("M%s %sQ%s %s %s %sQ%s %s %s %sH%sQ%s %s %s %sQ%s %s %s %sZ" % (
        x - w + 6, top + 8, x - w + 6, mid - 6, x - 2, mid, x - w + 6, mid + 6, x - w + 6, bot - 8,
        x + w - 6, x + w - 6, mid + 6, x + 2, mid, x + w - 6, mid - 6, x + w - 6, top + 8))
    D.shape(gl, 0.04, ramp=0.4)
    D.shape(path("M%s %sQ%s %s %s %sQ%s %s %s %sZ" % (
        x - 14, top + 22, x - 8, mid - 4, x, mid, x + 8, mid - 4, x + 14, top + 22)), 0.7)
    D.shape(path("M%s %sQ%s %s %s %sZ" % (x - w + 7, bot - 8, x, bot - 26, x + w - 7, bot - 8)), 0.7)
    D.line("M%s %sV%s" % (x, mid, bot - 18), 0.8)


@obj("hourglass")
def hourglass(D):
    D.shadow(50, 92, 36, 3)
    _hourglass(D)


@obj("hourglass-on-book")
def hourglass_on_book(D):
    D.shadow(50, 92, 44, 3)
    _book_side(D, 6, 72, 88, 18, 0.6)
    _hourglass(D, 50, 6, 72, 24)


@obj("clipboard")
def clipboard(D, table=False, ticks=False):
    D.shadow(52, 92, 36, 3)
    D.shape(rect(14, 12, 72, 82, 4), 0.65)
    D.shape(rect(20, 20, 60, 68, 1), 0.04, ramp=0.3)
    D.shape(path("M36 8H64V20H36Z"), dark=True)
    D.shape(ell(50, 8, 5, 3), 0.3)
    if table:
        D.lines([(26, 34, 74, 34), (26, 46, 74, 46), (26, 58, 74, 58), (26, 70, 74, 70), (40, 28, 40, 80), (62, 28, 62, 80)], 0.9)
    else:
        D.lines([(26, 32, 70, 32), (26, 42, 64, 42), (26, 52, 70, 52), (26, 62, 58, 62), (26, 72, 66, 72)], 1.1)
    if ticks:
        for y in (40, 52, 64):
            D.line("M66 %sL69 %sL74 %s" % (y, y + 3, y - 4), 1.6)


@obj("shipping-crate")
def shipping_crate(D, pair=False, tag=False, pallet=False):
    def crate(x, y, s, tone):
        D.shape(rect(x, y, s, s * 0.8), tone)
        for i in range(1, 4):
            D.line("M%s %sH%s" % (x, y + i * s * 0.2, x + s), 0.6)
        D.shape(rect(x, y, s * 0.12, s * 0.8), tone + 0.2, cross=False)
        D.shape(rect(x + s * 0.88, y, s * 0.12, s * 0.8), tone + 0.2, cross=False)
        D.shape(poly([(x + s * 0.12, y + s * 0.72), (x + s * 0.2, y + s * 0.8), (x + s * 0.88, y + s * 0.08), (x + s * 0.8, y)]), tone + 0.25, cross=False)
    if pair:
        D.shadow(50, 88, 46, 4)
        crate(4, 46, 46, 0.3)
        crate(50, 40, 48, 0.45)
    else:
        D.shadow(50, 90, 44, 4)
        if pallet:
            D.shape(rect(6, 78, 88, 5), 0.6)
            for x in (8, 46, 84):
                D.shape(rect(x, 83, 8, 7), dark=True, highlight=False)
        crate(12, 18, 76, 0.3)
        if tag:
            D.shape(rect(28, 40, 26, 16, 1), 0.02)
            D.lines([(31, 45, 50, 45), (31, 50, 46, 50)], 0.9)


@obj("pocket-watch")
def pocket_watch(D):
    D.shadow(50, 90, 34, 3)
    D.shape(ring(50, 12, 7, 4.5), 0.5, evenodd=True)
    D.shape(rect(46, 16, 8, 8, 2), 0.6)
    D.line("M43 12Q20 14 14 40Q10 60 22 76", 1.4)
    D.line("M18 52L14 56M15 64L11 67", 1)
    D.shape(ell(50, 56, 34), 0.6)
    D.shape(ell(50, 56, 28), 0.05, ramp=0.4)
    segs = []
    for i in range(12):
        x1, y1 = pt(50, 56, 26, i * 30)
        x2, y2 = pt(50, 56, 22, i * 30)
        segs.append((x1, y1, x2, y2))
    D.lines(segs, 1.2)
    D.lines([(50, 56, 50, 38), (50, 56, 64, 64)], 2)
    D.dot(50, 56, 2.4)


@obj("inspection-magnifier")
def inspection_magnifier(D):
    D.shadow(50, 90, 40, 3)
    # hex nut under the lens
    D.shape(poly([(26, 70), (40, 62), (54, 70), (54, 84), (40, 92), (26, 84)]), 0.5)
    D.shape(ell(40, 77, 6), dark=True, highlight=False)
    D.push("rotate(40 70 64)")
    D.shape(rect(66, 64, 10, 30, 4), dark=True)
    D.pop()
    D.shape(ell(42, 40, 28), 0.6)
    D.shape(ell(42, 40, 22), 0.02, cross=False, ramp=0.3)
    D.line("M34 32L50 48M50 32L34 48", 2.6)


@obj("ring-binder")
def ring_binder(D):
    D.shadow(52, 92, 38, 3)
    D.shape(rect(16, 6, 70, 86, 3), 0.55)
    D.shape(rect(16, 6, 16, 86, 2), dark=True)
    D.shape(ell(24, 74, 4.5), 0.1)
    D.shape(rect(44, 20, 32, 20, 1), 0.02)
    D.lines([(48, 26, 72, 26), (48, 32, 66, 32)], 1)
    D.shape(rect(86, 12, 6, 74, 1), 0.2)
    for y in (24, 40, 56, 72):
        D.line("M86 %sH92" % y, 0.6)


@obj("spanner-tag")
def spanner_tag(D):
    D.shadow(50, 90, 40, 3)
    D.push("rotate(-40 50 50)")
    D.shape(rect(44, 24, 12, 56, 4), 0.5)
    D.shape(path("M36 10Q36 2 44 0V14H56V0Q64 2 64 10Q64 24 50 26Q36 24 36 10Z"), 0.55)
    D.shape(path("M38 90Q38 76 50 76Q62 76 62 90Q62 100 56 102V92H44V102Q38 100 38 90Z"), 0.55)
    D.pop()
    D.line("M62 52Q72 52 74 60", 1.2)
    D.shape(poly([(66, 60), (86, 58), (90, 80), (70, 84)]), 0.06)
    D.shape(ell(72, 64, 2.2), 0.0)
    D.line("M74 72L78 76L86 66", 1.6)


@obj("scientific-book")
def scientific_book(D):
    D.shadow(50, 88, 46, 4)
    _open_ledger(D, 30, rows=0, cols=False)
    D.shape(ell(30, 48, 10), 0, fill=False, sw=0.9)
    D.line("M22 48H38M30 40V56", 0.8)
    D.line("M58 54L64 44L70 50L76 38L82 42", 1.4)
    D.lines([(58, 62, 84, 60), (16, 64, 42, 66)], 0.8)


@obj("lab-notebook")
def lab_notebook(D):
    D.shadow(50, 90, 44, 3)
    D.shape(rect(8, 10, 58, 80, 2), 0.6)
    D.shape(rect(8, 10, 10, 80), dark=True)
    D.shape(rect(26, 22, 32, 14, 1), 0.02)
    D.line("M30 29H54", 1)
    # test tube
    D.push("rotate(14 80 50)")
    D.shape(path("M72 14H88V76Q88 86 80 86Q72 86 72 76Z"), 0.04, ramp=0.4)
    D.shape(path("M72 52H88V76Q88 86 80 86Q72 86 72 76Z"), 0.6)
    D.shape(rect(70, 10, 20, 5, 1), 0.5)
    D.pop()


@obj("light-bulb")
def light_bulb(D):
    D.shadow(50, 92, 22, 3)
    D.shape(path("M50 4Q80 4 80 34Q80 48 66 60V68H34V60Q20 48 20 34Q20 4 50 4Z"), 0.05, ramp=0.5)
    D.line("M42 66V48Q42 40 46 44L50 50L54 44Q58 40 58 48V66", 1.3)
    D.line("M32 22Q36 12 46 10", 1.6)
    for i in range(4):
        y = 68 + i * 5
        D.shape(rect(34 + i * 0.6, y, 32 - i * 1.2, 5, 2), 0.6)
    D.shape(path("M42 88H58L54 94H46Z"), dark=True, highlight=False)


@obj("parchment-scroll")
def parchment_scroll(D):
    D.shadow(50, 90, 40, 3)
    D.shape(rect(18, 16, 64, 64), 0.06, ramp=0.5)
    D.lines([(26, 30, 74, 30), (26, 38, 70, 38), (26, 46, 74, 46), (26, 54, 62, 54), (26, 62, 70, 62)], 0.9)
    D.shape(rect(10, 8, 80, 12, 6), 0.55)
    D.shape(ell(10, 14, 5, 6), 0.3)
    D.shape(rect(10, 76, 80, 12, 6), 0.55)
    D.shape(ell(90, 82, 5, 6), 0.3)
    D.shape(path("M54 82L50 96L58 90L64 98L62 82Z"), dark=True, highlight=False)


@obj("quill-inkwell")
def quill_inkwell(D):
    D.shadow(40, 90, 34, 3)
    D.shape(path("M18 62H58Q62 62 62 66V86Q62 90 58 90H18Q14 90 14 86V66Q14 62 18 62Z"), dark=True)
    D.shape(rect(28, 54, 20, 9, 2), 0.6)
    D.shape(path("M40 56Q56 30 94 4Q84 34 54 50Z"), 0.25)
    D.line("M40 56L90 8", 1.2)
    for i in range(7):
        x = 50 + i * 6
        y = 46 - i * 5.5
        D.line("M%s %sL%s %s" % (x, y, x + 5, y + 4), 0.8)


@obj("padlock")
def padlock(D):
    D.shadow(50, 92, 36, 3)
    D.shape(path("M28 46V30Q28 8 50 8Q72 8 72 30V46H63V30Q63 17 50 17Q37 17 37 30V46Z"), 0.5)
    D.shape(rect(16, 42, 68, 48, 6), dark=True)
    D.shape(ell(50, 60, 6), 0.0)
    D.shape(poly([(47, 62), (53, 62), (55, 78), (45, 78)]), 0.0)


@obj("punched-tape")
def punched_tape(D):
    D.shadow(50, 90, 42, 3)
    D.shape(ell(36, 40, 30), 0.45)
    D.shape(ell(36, 40, 22), 0.3)
    D.shape(ell(36, 40, 8), dark=True)
    D.shape(ell(36, 40, 3), 0.0)
    D.shape(poly([(56, 62), (96, 74), (92, 90), (52, 78)]), 0.04, cross=False)
    import random
    r = random.Random(9)
    for i in range(7):
        for j in range(3):
            if r.random() < 0.6:
                x = 60 + i * 5 + j * -1.2
                y = 68 + i * 1.5 + j * 5
                D.dot(x, y, 1.3)


@obj("switchboard")
def switchboard(D):
    D.shadow(50, 92, 44, 3)
    D.shape(rect(8, 8, 84, 62, 2), 0.55)
    D.shape(rect(14, 14, 72, 50), 0.15)
    for r in range(3):
        for c in range(6):
            D.shape(ell(22 + c * 11.2, 24 + r * 14, 3), dark=True, highlight=False)
    D.shape(poly([(6, 70), (94, 70), (98, 84), (2, 84)]), 0.45)
    D.line("M33 38Q40 60 56 50", 1.6)
    D.line("M22 24Q30 66 78 52", 1.6)
    for x in (24, 40, 56, 72):
        D.shape(rect(x, 74, 4, 8, 1), 0.7)


@obj("document-tray")
def document_tray(D, letters=False):
    D.shadow(50, 88, 46, 4)
    for i, (x, y, t) in enumerate(((20, 22, -4), (24, 28, 3), (18, 34, -1))):
        D.shape(poly([(x, y + 2 * (i % 2)), (x + 58, y), (x + 60, y + 34), (x + 2, y + 36)]), 0.05)
        if letters:
            D.shape(poly([(x, y), (x + 29, y + 14), (x + 58, y)]), 0, fill=False, sw=0.7)
        else:
            D.lines([(x + 6, y + 8, x + 44, y + 7)], 0.8)
    D.shape(path("M6 56H94L88 84H12Z"), 0.5)
    D.shape(rect(4, 52, 92, 6, 2), 0.3)
    D.shape(rect(40, 64, 20, 8, 1), 0.05, cross=False)


@obj("bound-ledger")
def bound_ledger(D, emblem=None):
    D.shadow(50, 92, 42, 3)
    D.shape(rect(14, 8, 72, 84, 3), 0.55)
    D.shape(rect(80, 12, 6, 76, 1), 0.05, cross=False)
    D.shape(rect(14, 8, 14, 84, 2), dark=True)
    D.lines([(14, 20, 28, 20), (14, 80, 28, 80)], 1)
    D.out.append('<path d="M14 20H28M14 80H28" stroke="#f3f1ec" stroke-width="1.4"/>')
    if emblem == "building":
        D.shape(rect(42, 28, 28, 34, 1), 0.04)
        D.shape(poly([(40, 30), (56, 18), (72, 30)]), 0.5)
        for x in (47, 58):
            for y in (36, 46):
                D.shape(rect(x, y, 6, 6), 0.8, cross=False)
        D.shape(rect(53, 54, 6, 8), dark=True, highlight=False)
    else:
        D.shape(rect(38, 26, 36, 16, 1), 0.02)
        D.line("M42 34H70", 1)
        D.shape(rect(20, 46, 70, 10, 1), 0.7)        # strap
        D.shape(rect(64, 44, 10, 14, 1), 0.2)


@obj("date-stamp")
def date_stamp(D):
    D.shadow(50, 90, 40, 3)
    D.shape(ell(50, 14, 11, 9), 0.5)
    D.shape(rect(46, 22, 8, 16), 0.6)
    D.shape(path("M22 38H78V44H22Z"), 0.6)
    D.shape(rect(22, 44, 6, 30), 0.6)
    D.shape(rect(72, 44, 6, 30), 0.6)
    D.shape(rect(30, 48, 40, 22, 3), 0.1)
    for i in range(4):
        D.shape(rect(32 + i * 9.5, 50, 7, 18, 1), 0.35 + 0.1 * i, cross=False)
    D.shape(rect(18, 74, 64, 8, 1), dark=True)


@obj("envelope-stack")
def envelope_stack(D):
    D.shadow(50, 90, 46, 3)
    for i, y in enumerate((50, 38, 26, 14)):
        x = 8 + (i % 2) * 6
        D.shape(rect(x, y, 78, 40, 2), 0.1 + 0.1 * (3 - i))
        D.shape(poly([(x, y), (x + 78, y), (x + 39, y + 20)]), 0, fill=False, sw=0.8)
    D.shape(rect(64, 18, 12, 14, 1), 0.6, cross=False)


@obj("index-cards")
def index_cards(D):
    D.shadow(50, 90, 44, 3)
    for i, (x, y, tab) in enumerate(((10, 20, 18), (16, 32, 44), (22, 44, 66))):
        D.shape(path("M%s %sH%sV%sH%sV%sH%sV%sH%sZ" % (x, y, x + tab, y - 8, x + tab + 16, y, x + 70, y + 42, x)), 0.05 + 0.15 * i)
        D.lines([(x + 6, y + 10, x + 60, y + 10), (x + 6, y + 18, x + 50, y + 18)], 0.7)
    D.shape(path("M6 86H94"), 0, fill=False, sw=0.6)


@obj("red-pencil")
def red_pencil(D):
    D.shadow(50, 88, 40, 3)
    D.line("M10 86L18 92L34 74", 3)
    D.push("rotate(45 56 46)")
    D.shape(rect(48, 6, 16, 58), 0.6)
    D.lines([(53.3, 6, 53.3, 64), (58.6, 6, 58.6, 64)], 0.6)
    D.shape(rect(48, 0, 16, 8, 1), 0.2)
    D.shape(path("M48 64H64L56 88Z"), 0.08, ramp=0.4)
    D.shape(path("M53 79H59L56 88Z"), dark=True, highlight=False)
    D.pop()


@obj("wax-seal")
def wax_seal(D):
    D.shadow(50, 90, 40, 3)
    D.push("rotate(-30 70 30)")
    D.shape(rect(56, 4, 12, 40, 2), 0.55)
    D.shape(path("M56 4Q62 -4 68 4Z"), dark=True, highlight=False)
    D.pop()
    D.shape(path("M18 62Q14 46 28 42Q36 32 48 40Q62 38 64 52Q74 62 62 72Q58 86 44 82Q28 88 24 76Q12 72 18 62Z"), dark=True)
    D.shape(ell(41, 62, 13), 0.4, ramp=0.6, sw=0.8)
    D.line("M35 62Q41 54 47 62Q41 70 35 62Z", 1)


@obj("desk-bell")
def desk_bell(D):
    D.shadow(50, 88, 42, 4)
    D.shape(rect(48, 16, 4, 10), 0.6)
    D.shape(ell(50, 14, 6, 3), dark=True, highlight=False)
    D.shape(path("M14 72Q14 28 50 26Q86 28 86 72Z"), 0.45)
    D.line("M26 50Q30 38 40 34", 1.8)
    D.shape(rect(8, 72, 84, 8, 3), 0.65)
    D.shape(rect(14, 80, 72, 6, 2), dark=True)


@obj("filing-cabinet")
def filing_cabinet(D):
    D.shadow(50, 93, 34, 3)
    D.shape(rect(18, 4, 64, 88, 2), 0.5)
    for i in range(4):
        y = 9 + i * 20.5
        D.shape(rect(23, y, 54, 18, 1), 0.25 if i != 1 else 0.6)
        D.shape(rect(42, y + 4, 16, 5, 1), 0.02)
        D.shape(rect(46, y + 11, 8, 3, 1.5), dark=True, highlight=False)
    D.shape(poly([(82, 12), (86, 14), (86, 92), (82, 92)]), 0.8)


@obj("house-blueprint")
def house_blueprint(D):
    D.shadow(50, 90, 44, 3)
    D.shape(rect(8, 10, 84, 76, 1), dark=True)
    P = "#f3f1ec"
    D.out.append(
        '<g fill="none" stroke="%s" stroke-width="1.6">'
        '<path d="M20 74V36L50 20L80 36V74Z"/><path d="M20 52H56V74M56 52V36H80"/>'
        '<path d="M30 74V64Q36 60 42 64V74"/><path d="M62 60H74V68H62Z"/>'
        '</g><g fill="none" stroke="%s" stroke-width="0.7" stroke-dasharray="2 2"><path d="M14 80H86M14 16V80"/></g>' % (P, P))


@obj("measuring-tape")
def measuring_tape(D):
    D.shadow(50, 88, 46, 4)
    D.shape(poly([(56, 70), (96, 70), (96, 82), (56, 82)]), 0.12, ramp=0.3)
    segs = [(60 + i * 4, 70, 60 + i * 4, 70 + (6 if i % 2 == 0 else 3)) for i in range(9)]
    D.lines(segs, 0.9)
    D.shape(rect(92, 66, 5, 18, 1), dark=True, highlight=False)
    D.shape(rect(6, 26, 56, 58, 12), 0.55)
    D.shape(ell(34, 55, 18), 0.15)
    D.shape(ell(34, 55, 6), dark=True)
    D.shape(rect(14, 20, 16, 8, 2), 0.6)


@obj("closed-umbrella")
def closed_umbrella(D):
    D.shadow(50, 92, 22, 3)
    D.shape(rect(48.5, 2, 3, 10, 1), 0.6)
    D.shape(path("M50 8Q62 30 58 70H42Q38 30 50 8Z"), 0.55)
    D.line("M50 10Q54 34 52 70M50 10Q46 34 46 70", 0.9)
    D.shape(path("M44 46Q50 50 57 44L58 50Q50 56 43 52Z"), dark=True, highlight=False)
    D.shape(rect(48.5, 70, 3, 10), 0.6)
    D.shape(path("M48.5 80V82Q48.5 94 38 94Q28 94 28 84H32Q32 90 38 90Q45 90 45 82V80Z"), dark=True)


@obj("document-folder")
def document_folder(D):
    D.shadow(50, 90, 44, 3)
    D.shape(path("M8 22Q8 18 12 18H36L42 26H88Q92 26 92 30V84Q92 88 88 88H12Q8 88 8 84Z"), 0.6)
    D.shape(poly([(16, 30), (80, 24), (84, 76), (20, 80)]), 0.04)
    D.lines([(24, 38, 70, 34), (25, 46, 66, 42)], 0.9)
    D.shape(path("M6 40Q6 36 10 36H90Q94 36 94 40L90 84Q90 88 86 88H14Q10 88 10 84Z"), 0.35)
    D.shape(rect(36, 54, 28, 12, 1), 0.02)


@obj("spectacles")
def spectacles(D):
    D.shadow(50, 80, 44, 4)
    D.shape(ring(28, 52, 20, 15, 0.85), 0.6, evenodd=True)
    D.shape(ring(72, 52, 20, 15, 0.85), 0.6, evenodd=True)
    D.shape(ell(28, 52, 15, 12.75), 0.02, cross=False, ramp=0.2)
    D.shape(ell(72, 52, 15, 12.75), 0.02, cross=False, ramp=0.2)
    D.line("M46 48Q50 42 54 48", 2.4)
    D.line("M8 48L2 30M92 48L98 30", 2)
    D.line("M18 46Q20 42 26 40M62 46Q64 42 70 40", 1.2)


@obj("ribbon-timeline")
def ribbon_timeline(D):
    D.shadow(50, 86, 44, 3)
    D.shape(path("M4 50Q18 34 32 50T60 50T96 46L96 58Q78 66 60 62Q46 74 32 62Q18 48 4 62Z"), 0.45)
    D.line("M8 72H92", 1.4)
    for x in (18, 42, 66, 86):
        D.shape(ell(x, 72, 4), dark=True, highlight=False)
        D.line("M%s 76V84" % x, 0.8)
    D.shape(poly([(96, 46), (100, 52), (96, 58), (92, 52)]), dark=True, highlight=False)


@obj("minute-book")
def minute_book(D):
    D.shadow(50, 92, 36, 3)
    D.shape(rect(20, 4, 60, 88, 3), dark=True)
    D.shape(rect(74, 8, 6, 80), 0.05, cross=False)
    D.shape(rect(30, 18, 38, 22, 1), 0, fill=False, sw=0.9)
    D.out.append('<path d="M30 18H68V40H30Z M36 26H62 M36 32H56" fill="none" stroke="#f3f1ec" stroke-width="1.3"/>')
    D.shape(poly([(56, 88), (66, 88), (66, 100), (61, 95), (56, 100)]), 0.6)


@obj("rolled-blueprint")
def rolled_blueprint(D):
    D.shadow(50, 88, 46, 4)
    D.push("rotate(-16 50 50)")
    for i, (y, t) in enumerate(((30, 0.2), (46, 0.6), (62, 0.35))):
        D.shape(rect(8, y, 80, 14, 1), t)
        D.shape(ell(88, y + 7, 4, 7), 0.05)
        D.shape(ell(88, y + 7, 1.6, 3), dark=True, highlight=False)
    D.pop()
    D.line("M30 24L30 82", 1.6)


@obj("parallel-ruler")
def parallel_ruler(D):
    D.shadow(50, 88, 46, 4)
    D.push("rotate(-14 50 50)")
    D.shape(rect(4, 24, 92, 14, 2), 0.25)
    D.shape(rect(4, 62, 92, 14, 2), 0.45)
    D.line("M26 31L36 69M66 31L76 69", 3)
    for x in (26, 36, 66, 76):
        y = 31 if x in (26, 66) else 69
        D.shape(ell(x, y, 3), dark=True, highlight=False)
    segs = [(8 + i * 4, 24, 8 + i * 4, 24 + (5 if i % 5 == 0 else 2.5)) for i in range(22)]
    D.lines(segs, 0.6)
    D.pop()


@obj("tool-chest")
def tool_chest(D):
    D.shadow(50, 90, 46, 3)
    D.shape(path("M30 30V20Q30 16 34 16H66Q70 16 70 20V30H64V22H36V30Z"), dark=True)
    D.shape(rect(6, 30, 88, 56, 2), 0.5)
    D.shape(rect(6, 30, 88, 16, 2), 0.3)
    D.shape(rect(44, 40, 12, 10, 1), 0.05)
    D.shape(rect(12, 52, 76, 14, 1), 0.65)
    D.shape(rect(12, 68, 76, 14, 1), 0.65)
    D.shape(rect(42, 56, 16, 5, 2), 0.05)
    D.shape(rect(42, 72, 16, 5, 2), 0.05)


@obj("folding-rule")
def folding_rule(D):
    D.shadow(50, 88, 46, 4)
    pts = [(6, 82), (30, 30), (54, 78), (78, 26), (94, 56)]
    for i in range(len(pts) - 1):
        (x1, y1), (x2, y2) = pts[i], pts[i + 1]
        ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
        L = math.hypot(x2 - x1, y2 - y1)
        D.push("rotate(%s %s %s)" % (ang, x1, y1))
        D.shape(rect(x1, y1 - 5, L, 10, 1), 0.15 + 0.15 * (i % 2))
        segs = [(x1 + 4 + k * 4, y1 - 5, x1 + 4 + k * 4, y1 - (1 if k % 2 else -1)) for k in range(int(L / 4) - 1)]
        D.lines(segs, 0.6)
        D.pop()
    for x, y in pts[1:-1]:
        D.shape(ell(x, y, 3.2), dark=True, highlight=False)


@obj("letter-tray")
def letter_tray(D):
    document_tray(D, letters=True)


@obj("pocket-notebook")
def pocket_notebook(D):
    D.shadow(50, 92, 36, 3)
    D.shape(rect(18, 6, 56, 86, 6), dark=True)
    D.shape(rect(62, 6, 4, 86), 0.3, cross=False)
    D.out.append('<path d="M63 6V92" stroke="#f3f1ec" stroke-width="1"/>')
    D.push("rotate(-12 82 50)")
    D.shape(rect(78, 8, 9, 72), 0.4)
    D.shape(path("M78 80H87L82.5 94Z"), 0.08)
    D.shape(path("M80.8 88H84.2L82.5 94Z"), dark=True, highlight=False)
    D.shape(rect(78, 4, 9, 6, 1), 0.7)
    D.pop()


@obj("butterfly-net")
def butterfly_net(D):
    D.shadow(50, 92, 30, 3)
    D.line("M60 46L22 94", 3.4)
    D.shape(ell(70, 28, 24, 20), 0, fill=False, sw=1.2)
    D.shape(path("M46 28Q48 64 80 78Q86 66 90 40Q84 26 70 8Q50 10 46 28Z"), 0.2, sp=1.4, ramp=0.6)
    D.shape(ell(70, 28, 24, 20), 0, fill=False, sw=1.4)
    D.shape(path("M18 20Q12 10 6 16Q4 24 16 24Q6 28 10 34Q16 36 18 24Z"), dark=True, highlight=False)
    D.line("M18 22L22 14", 0.8)


@obj("desk-clock")
def desk_clock(D):
    D.shadow(50, 92, 42, 3)
    D.shape(path("M10 90V50Q10 14 50 12Q90 14 90 50V90Z"), 0.55)
    D.shape(rect(6, 84, 88, 8, 2), 0.7)
    D.shape(ell(50, 46, 24), 0.05, ramp=0.4)
    segs = []
    for i in range(12):
        x1, y1 = pt(50, 46, 22, i * 30)
        x2, y2 = pt(50, 46, 18, i * 30)
        segs.append((x1, y1, x2, y2))
    D.lines(segs, 1.1)
    D.lines([(50, 46, 58, 32), (50, 46, 40, 52)], 2)
    D.dot(50, 46, 2)
    D.shape(rect(36, 74, 28, 6, 1), 0.2)


@obj("shorthand-notebook")
def shorthand_notebook(D):
    D.shadow(50, 92, 38, 3)
    D.shape(rect(16, 12, 68, 80, 2), 0.04, ramp=0.4)
    D.shape(rect(16, 12, 68, 8), dark=True, highlight=False)
    for x in range(22, 82, 7):
        D.shape(ring(x, 12, 3, 1.6), 0.6, evenodd=True)
    D.line("M50 22V90", 0.8)
    for i, y in enumerate((30, 38, 46, 54, 62, 70, 78)):
        D.line("M22 %sq3 -3 6 0t6 -1q4 2 8 -1M54 %sq4 2 6 -2t8 1q3 -2 6 0" % (y, y), 0.9)


@obj("knotted-handkerchief")
def knotted_handkerchief(D):
    D.shadow(50, 90, 44, 3)
    D.shape(path("M8 72Q20 52 44 48L56 48Q80 52 92 72Q70 88 50 84Q30 88 8 72Z"), 0.3)
    D.shape(path("M44 48Q30 30 34 10Q44 22 50 40Z"), 0.5)
    D.shape(path("M56 48Q72 34 70 14Q58 24 50 40Z"), 0.35)
    D.shape(ell(50, 46, 9, 8), 0.65)
    D.line("M20 70Q34 64 46 66M54 66Q68 64 80 70", 0.8)
    D.line("M12 74Q16 76 20 74M80 74Q84 76 88 74", 0.6)


@obj("book-press")
def book_press(D):
    D.shadow(50, 92, 44, 3)
    D.shape(rect(8, 80, 84, 10, 1), 0.6)
    D.shape(rect(12, 24, 8, 58), 0.55)
    D.shape(rect(80, 24, 8, 58), 0.55)
    D.shape(rect(8, 18, 84, 10, 1), 0.55)
    D.shape(rect(46.5, 6, 7, 40), 0.5)
    for y in range(10, 44, 4):
        D.line("M46.5 %sL53.5 %s" % (y, y + 2.5), 0.7)
    D.shape(rect(22, 6, 56, 5, 2), dark=True)
    D.shape(rect(22, 46, 56, 8, 1), 0.4)
    for i, y in enumerate((54, 63, 71)):
        D.shape(rect(24, y, 52, 8 if i < 2 else 9, 1), 0.2 + 0.2 * i)


@obj("card-catalogue")
def card_catalogue(D):
    D.shadow(50, 92, 46, 3)
    D.shape(rect(6, 12, 88, 76, 2), 0.6)
    for r in range(3):
        for c in range(3):
            x = 10 + c * 28
            y = 16 + r * 24
            D.shape(rect(x, y, 24, 20, 1), 0.2 if (r + c) % 2 else 0.35)
            D.shape(rect(x + 6, y + 4, 12, 5, 0.5), 0.0)
            D.shape(ell(x + 12, y + 14, 3, 2.2), dark=True, highlight=False)
    D.shape(poly([(34, 40), (62, 40), (62, 30), (34, 30)]), 0.02)
    D.line("M38 35H58", 0.8)


@obj("typewriter")
def typewriter(D):
    D.shadow(50, 90, 46, 4)
    D.shape(poly([(28, 6), (70, 6), (72, 34), (26, 34)]), 0.03, ramp=0.4)
    D.lines([(32, 14, 66, 14), (32, 20, 60, 20), (32, 26, 64, 26)], 0.9)
    D.shape(rect(10, 30, 80, 10, 5), dark=True)
    D.shape(ell(7, 35, 5), 0.5)
    D.shape(ell(93, 35, 5), 0.5)
    D.shape(poly([(14, 40), (86, 40), (94, 86), (6, 86)]), 0.55)
    D.shape(path("M30 42Q50 54 70 42Z"), dark=True, highlight=False)
    for r in range(3):
        for c in range(8 - (r % 2)):
            x = 16 + c * 9.5 + r * 3
            D.shape(ell(x, 62 + r * 7.5, 3, 2.6), 0.05, cross=False)
    D.shape(rect(30, 82, 40, 4, 2), 0.2)


@obj("pigeonholes")
def pigeonholes(D):
    D.shadow(50, 92, 44, 3)
    D.shape(rect(6, 8, 88, 84, 1), 0.55)
    for r in range(3):
        for c in range(4):
            x = 10 + c * 21
            y = 12 + r * 26.5
            D.shape(rect(x, y, 19, 24), 0.9)
            if (r * 4 + c) % 3 != 1:
                D.shape(poly([(x + 2, y + 24), (x + 2, y + 10 + (c % 2) * 3), (x + 17, y + 8 + (r % 2) * 4), (x + 17, y + 24)]), 0.05, cross=False)


@obj("signet-stamp")
def signet_stamp(D):
    D.shadow(50, 92, 36, 3)
    D.shape(ell(50, 14, 10), 0.45)
    D.shape(path("M44 22Q40 40 46 54H54Q60 40 56 22Z"), 0.55)
    D.shape(ell(50, 58, 20, 6), 0.5)
    D.shape(path("M30 58V70Q50 78 70 70V58Q50 66 30 58Z"), dark=True)
    D.shape(ell(50, 86, 22, 6), 0.06, cross=False)
    D.line("M42 86Q50 80 58 86Q50 92 42 86Z", 1)


@obj("baton-ribbon")
def baton_ribbon(D):
    D.shadow(50, 88, 44, 3)
    D.push("rotate(-30 50 50)")
    D.shape(rect(8, 42, 84, 16, 8), 0.55)
    D.shape(rect(30, 42, 8, 16), 0.2, cross=False)
    D.shape(rect(62, 42, 8, 16), 0.2, cross=False)
    D.pop()
    D.shape(path("M50 54Q40 70 26 74L30 82Q44 74 52 60Z"), dark=True)
    D.shape(path("M52 56Q66 70 80 70L78 78Q62 78 50 62Z"), 0.45)
    D.shape(ell(51, 56, 5), dark=True, highlight=False)


@obj("milestone-marker")
def milestone_marker(D):
    D.shadow(50, 90, 44, 4)
    D.shape(path("M24 90V36Q24 12 50 12Q76 12 76 36V90Z"), 0.55)
    D.shape(path("M32 84V40Q32 22 50 22Q68 22 68 40V84Z"), 0, fill=False, sw=0.6)
    D.lines([(40, 46, 60, 46), (42, 56, 58, 56), (40, 66, 60, 66)], 1.2)
    D.shape(path("M8 92Q20 84 30 88Q40 82 50 88Q64 82 74 88Q84 84 94 92Z"), 0.45)
    D.line("M80 88V30", 1.4)
    D.shape(poly([(80, 30), (96, 34), (80, 40)]), dark=True, highlight=False)


@obj("aneroid-barometer")
def aneroid_barometer(D):
    D.shadow(50, 92, 36, 3)
    D.shape(ell(50, 50, 40), 0.6)
    D.shape(ell(50, 50, 33), 0.04, ramp=0.4)
    segs = []
    for i in range(25):
        a = 150 + i * 10
        x1, y1 = pt(50, 50, 31, a)
        x2, y2 = pt(50, 50, 26 if i % 4 == 0 else 28.5, a)
        segs.append((x1, y1, x2, y2))
    D.lines(segs, 1)
    D.line("M50 50L68 32", 2.2)
    D.shape(poly([(66, 30), (72, 28), (70, 34)]), dark=True, highlight=False)
    D.line("M50 50L36 60", 1.2)
    D.shape(ell(50, 50, 4), dark=True)
    D.shape(ell(50, 72, 8, 3), 0, fill=False, sw=0.7)


@obj("ruled-spreadsheet")
def ruled_spreadsheet(D):
    D.shadow(50, 92, 42, 3)
    D.shape(rect(10, 8, 80, 84, 1), 0.04, ramp=0.3)
    D.shape(rect(10, 8, 80, 12), 0.6, cross=False)
    D.shape(rect(10, 8, 16, 84), 0.3, cross=False)
    segs = [(10, y, 90, y) for y in range(20, 92, 9)] + [(x, 8, x, 92) for x in (26, 48, 70)]
    D.lines(segs, 0.8)
    for y in (24, 42, 60, 69):
        D.line("M74 %sL77 %sL84 %s" % (y + 2, y + 5, y - 1), 1.6)
    D.shape(ell(59, 51, 9, 5), 0, fill=False, sw=1)


@obj("printing-press")
def printing_press(D):
    D.shadow(50, 92, 46, 3)
    D.shape(rect(10, 10, 10, 74), 0.6)
    D.shape(rect(80, 10, 10, 74), 0.6)
    D.shape(rect(6, 6, 88, 10, 2), dark=True)
    D.shape(rect(46, 14, 8, 22), 0.5)
    D.line("M50 26L86 34", 2.4)
    D.shape(ell(88, 34, 4), dark=True, highlight=False)
    D.shape(rect(24, 36, 52, 10, 1), 0.55)
    D.shape(rect(4, 62, 92, 8, 1), 0.45)
    D.shape(poly([(26, 50), (74, 50), (76, 62), (24, 62)]), 0.05)
    D.lines([(30, 54, 66, 54), (30, 58, 60, 58)], 0.8)
    D.shape(rect(8, 84, 84, 6, 1), 0.7)


@obj("antique-key")
def antique_key(D):
    D.shadow(50, 84, 44, 4)
    _key(D, 30, 56, -18, 60, 16, 0.55)
    D.line("M10 40Q4 30 12 24", 1)
