"""Small engraved concept icons: a task object and a readable action motif.

Each catalogue recipe is explicit. No generated initials or random variants
are used to stand in for a task's visual identity.
"""

from engraving import ell, rect, poly
from objects_a import OBJECTS


def draw_concept(D, base, motif):
    # Keep the original object's geometry, with room for its action symbol.
    shadow_count = len(D.under)
    D.push("translate(1 1) scale(.8)")
    OBJECTS[base](D)
    D.pop()
    del D.under[shadow_count:]
    D.shape(ell(77, 76, 19), tone=.08, ramp=.3, sw=.8)
    D.push("translate(65 64)")
    draw_motif(D, motif)
    D.pop()


def draw_motif(D, motif):
    paths = {
        "check": "M3 12L9 18L21 5",
        "clock": "M12 5V12L17 15",
        "question": "M7 7Q7 2 12 2Q19 2 18 8Q18 11 12 13V16M12 21H12.1",
        "people": "M2 21V18Q2 12 8 12Q14 12 14 18V21M13 13Q21 11 22 18V21",
        "key": "M10 10L21 21M16 16L19 13M19 19L22 16",
        "arrow": "M2 12H21M14 5L21 12L14 19",
        "coins": "M4 5V19Q4 23 12 23Q20 23 20 19V5M4 12Q12 17 20 12",
        "chart": "M3 3V21H22M6 17L11 12L15 14L21 5",
        "flag": "M5 23V2L20 3L17 9L20 14H5",
        "link": "M9 15L15 9M9 18L6 21Q1 23 1 17L7 11Q10 9 12 11M15 6L18 3Q23 1 23 7L17 13Q14 15 12 13",
        "book": "M12 5Q6 1 2 3V21Q7 19 12 23Q17 19 22 21V3Q18 1 12 5V23",
        "search": "M16 16L23 23",
        "warning": "M12 7V14M12 18H12.1",
        "calendar": "M3 7H21M7 1V5M17 1V5M7 12H10M14 12H17M7 17H10M14 17H17",
        "folder": "M2 20V4H10L13 7H22V20Z",
        "pen": "M4 21L6 14L17 3L22 8L11 19L4 21M6 14L11 19",
        "box": "M2 6L12 1L22 6V19L12 24L2 19ZM2 6L12 11L22 6M12 11V24",
        "shield": "M12 1L22 5V12Q22 19 12 24Q2 19 2 12V5Z",
        "branch": "M4 3V14Q4 19 10 19H22M4 9H22M18 5L22 9L18 13M18 15L22 19L18 23",
    }
    if motif == "clock":
        D.shape(ell(12, 12, 10), sw=.7)
    elif motif == "people":
        D.shape(ell(8, 6, 4), sw=.7)
        D.shape(ell(18, 7, 3), sw=.7)
    elif motif == "key":
        D.shape(ell(6, 6, 5), sw=.7)
    elif motif == "coins":
        D.shape(ell(12, 5, 8, 4), sw=.7)
    elif motif == "search":
        D.shape(ell(9, 9, 8), sw=.7)
    elif motif == "warning":
        D.shape(poly([(12, 1), (23, 22), (1, 22)]), sw=.7)
    elif motif == "calendar":
        D.shape(rect(2, 3, 20, 19, 2), sw=.7)
    D.line(paths[motif], sw=1.1)
