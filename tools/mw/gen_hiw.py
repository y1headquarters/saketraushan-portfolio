import sys, os, random
sys.path.insert(0, os.path.dirname(__file__))
from iso import *

OUT = os.path.expanduser("~/Desktop/saketraushan-portfolio/partials/how-i-work.html")
GREY = "#3D3C3C"


def piece(x0, y0, w, h, inner, attrs=""):
    return (f'<svg class="piece" style="--x:{f(x0)};--y:{f(y0)};--w:{f(w)};--h:{f(h)}" viewBox="0 0 {f(w)} {f(h)}" '
            f'preserveAspectRatio="none" overflow="visible" fill="none" aria-hidden="true" focusable="false"{attrs}>{inner}</svg>')


def bbox_slab(cx, cy, s, r, h, pad=1):
    a, b, c, d = bbox_outline(cx, cy, s, r)
    return a - pad, b - pad, c - a + 2 * pad, d - b + h + 2 * pad


def walls(cx, cy, s, r, h, stroke=GREY, fill="#101010", attrs=""):
    x0, y0, w, H = bbox_slab(cx, cy, s, r, h)
    return piece(x0, y0, w, H, f'<path d="{slab(cx, cy, s, r, h, x0, y0)}" fill="{fill}" stroke="{stroke}"/>', attrs)


def outline_face(cx, cy, s, r, stroke="#fff", dash=None, attrs="", fill="none", width=None):
    x0, y0, w, H = bbox_slab(cx, cy, s, r, 0)
    da = f' stroke-dasharray="{dash}"' if dash else ""
    sw = f' stroke-width="{width}"' if width else ""
    return piece(x0, y0, w, H, f'<path d="{face_path(cx, cy, s, r, x0, y0)}" fill="{fill}" stroke="{stroke}"{da}{sw}/>', attrs)


def tile(kind, x, y, extra="", attrs=' data-draw="tile"'):
    return f'<span class="tile tile--{kind}"{attrs} style="--x:{f(x)};--y:{f(y)}{extra}"></span>'


def dot(x, y, pulse=True, muted=False):
    cls = "dot" + (" tile--dot-muted" if muted else "")
    pa = ' data-hiw="pulse"' if pulse else ""
    return f'<span class="tile tile--{cls}" data-draw="dot"{pa} style="--x:{f(x)};--y:{f(y)}"></span>'


def corner_dots(cx, cy, k):
    return "".join(dot(cx + X, cy + Y) for X, Y in (P(-k, -k), P(k, -k), P(k, k), P(-k, k)))


def line(x1, y1, x2, y2, stroke="#757575", dash="3 3", attrs="", width=None):
    x0, y0 = min(x1, x2), min(y1, y2)
    w, h = max(abs(x2 - x1), 1), max(abs(y2 - y1), 1)
    da = f' stroke-dasharray="{dash}"' if dash else ""
    sw = f' stroke-width="{width}"' if width else ""
    return piece(x0, y0, w, h, f'<path d="M{f(x1 - x0)} {f(y1 - y0)}L{f(x2 - x0)} {f(y2 - y0)}" stroke="{stroke}"{da}{sw}/>', attrs)


def slab_block(cx, cy, s, r, h, top="plate", lit=False, extra=""):
    out = [walls(cx, cy, s, r, h)]
    out.append(tile(top, cx, cy, f";--s:{f(s)};--r:{f(r)}" + extra))
    if lit:
        out.append(outline_face(cx, cy, s - 16, max(r - 6, 4)))
    return "".join(out)


# ---------------------------------------------------------------- variants
def v_money():
    o = []
    # tall centre block: marked top (rate glyph + construction circle)
    o.append(slab_block(240, 142, 132, 13.7, 190))
    o.append(outline_face(240, 142, 116, 9))
    x0, y0, w, H = bbox_slab(240, 142, 132, 13.7, 0)
    m = f'matrix({A} {B} {C} {D} {f(240 - x0)} {f(142 - y0)})'
    o.append(piece(x0, y0, w, H, f'<g transform="{m}"><circle r="44" stroke="{GREY}" vector-effect="non-scaling-stroke"/>'
                   f'<path d="M-54 0H54M0 -54V54" stroke="{GREY}" vector-effect="non-scaling-stroke"/></g>'))
    o.append('<span class="face-label" data-draw="label" style="--x:240;--y:142"><span class="face-label__text trim">%</span></span>')
    # side blocks
    o.append(slab_block(118, 318, 108, 11.2, 64))
    o.append(slab_block(366, 296, 108, 11.2, 104))
    # front plate, lit
    o.append(slab_block(240, 430, 132, 13.7, 26, lit=True))
    o.append(corner_dots(240, 430, 48))
    return "".join(o)


def v_own():
    o = []
    k = 92
    step = (0.866025 * k, 0.5 * k)
    c = [(116 + step[0] * i, 206 + step[1] * i) for i in range(4)]
    s, r = 92, 9.6
    a0, a1 = c[0], c[3]
    ext0, ext1 = 0.8, 0.8
    rails = [P(-s / 2 - 12, 0), P(s / 2 + 12, 0)]
    for idx, (ox, oy) in enumerate(rails):
        o.append(line(a0[0] + ox - step[0] * ext0, a0[1] + oy - step[1] * ext0, a1[0] + ox + step[0] * ext1, a1[1] + oy + step[1] * ext1, stroke="#757575", dash="3 3"))
    # stage 0: fuzzy (dashed outline)
    o.append(outline_face(*c[0], s, r, stroke="#757575", dash="3 3"))
    o.append(dot(*c[0], muted=True))
    # stage 1: outline only
    o.append(outline_face(*c[1], s, r, stroke=GREY, fill="#101010"))
    # stage 2: a slab
    o.append(slab_block(*c[2], s, r, 26))
    # stage 3: shipped (lit, dots)
    o.append(slab_block(*c[3], s, r, 52, lit=True))
    o.append(corner_dots(*c[3], 32))
    # the run, in orange, along the front rail: fuzzy to shipped
    ox, oy = rails[0]
    o.append(line(a0[0] + ox, a0[1] + oy, a1[0] + ox, a1[1] + oy, stroke="#FF5900", dash=None))
    o.append(dot(a0[0] + ox, a0[1] + oy))
    o.append(dot(a1[0] + ox, a1[1] + oy))
    return "".join(o)


def chip_group():
    cx, cy, s, r, h = 240, 116, 89.589, 9.319, 46
    o = ['<div class="art__group" data-hiw="float">']
    o.append(walls(cx, cy, s, r, h))
    # wall centres for label / pixels
    L = P(-s / 2, -s / 2); F = P(-s / 2, s / 2); R = P(s / 2, s / 2)
    lx, ly = (L[0] + F[0]) / 2 + cx, (L[1] + F[1]) / 2 + cy + h / 2
    rx, ry = (F[0] + R[0]) / 2 + cx, (F[1] + R[1]) / 2 + cy + h / 2
    o.append(f'<span class="chip-label" data-draw="label" style="--x:{f(lx)};--y:{f(ly)}"><span class="chip-label__text trim">AI</span></span>')
    o.append(tile("chip", cx, cy))
    random.seed(7)
    cells = "".join(f'<i style="opacity:{random.choice([0.1, 0.1, 0.5, 1])}"></i>' for _ in range(24))
    o.append(f'<span class="pixels" data-draw="pixels" data-hiw="flicker" style="--x:{f(rx)};--y:{f(ry)}">{cells}</span>')
    o.append("</div>")
    return "".join(o)


def v_ai():
    o = []
    o.append(tile("ground", 52, 552))
    o.append(tile("ground", 428, 560))
    o.append(slab_block(240, 386, 192.279, 20, 34))
    o.append(outline_face(240, 386, 176, 14))
    o.append(corner_dots(240, 386, 80))
    for i, (yy, ss) in enumerate([(338, 168), (300, 146), (264, 124)]):
        o.append(outline_face(240, yy, ss, 12, stroke=GREY))
    o.append(outline_face(240, 226, 89.589, 9.319))
    o.append(line(240, 232, 240, 300, dash="3 3"))
    o.append(chip_group())
    return "".join(o)


def v_listen():
    o = []
    o.append(tile("ground", 240, 560))
    o.append(slab_block(240, 400, 170, 17.7, 30))
    o.append(corner_dots(240, 400, 66))
    o.append(slab_block(240, 322, 170, 17.7, 30))
    o.append(slab_block(240, 244, 170, 17.7, 30))
    # the empty slot on top, marked in orange
    o.append(outline_face(240, 238, 104, 10.8, stroke="#FF5900"))
    # the plate that left: lifted out to the right, dashed trail back to its slot
    lc = (360, 124)
    for k in (P(-52, -52), P(52, 52), P(52, -52)):
        o.append(line(240 + k[0], 238 + k[1], lc[0] + k[0], lc[1] + k[1], dash="3 3"))
    o.append(slab_block(*lc, 104, 10.8, 20, lit=True))
    o.append(corner_dots(*lc, 36))
    return "".join(o)


VARIANTS = [
    ("money", "Isometric illustration: a tall block with a marked top among smaller blocks", v_money),
    ("own", "Isometric illustration: plates moving from a dashed outline to a finished block along one line", v_own),
    ("ai", "Isometric illustration: an AI chip lifting off a stack of layers above a base plate", v_ai),
    ("listen", "Isometric illustration: a plate that left the stack, with a dashed trail back to its empty slot", v_listen),
]

CARDS = [
    ("money", "left", "top", "tl", "Learn the money first",
     "Rates, payouts, DICGC cover, KYC rules. I learn the domain before I draw it, so the first screen already speaks its language.",
     "A deposit app lives or dies on the details people check twice."),
    ("own", "left", "bottom", "bl", "Own it end to end",
     "Design, build, partners, App Store and support &mdash; from fuzzy to shipped, every call in between.",
     "Give me a problem, not a ticket. I&#39;ll carry it all the way to shipped."),
    ("ai", "right", "top", "tr", "AI-Native",
     "I prototype and build in code with Claude &mdash; SwiftUI, Compose, web and backend &mdash; so designs reach users instead of dying in handoff.",
     "AI does the fast part. The taste, the cuts and the final call stay mine."),
    ("listen", "right", "bottom", "br", "Listen to users, early and often",
     "Numbers show what is happening. Conversations show why. I talk to users myself, and I bring the team along.",
     "Our best product decisions came straight from user conversations."),
]


def card(c):
    key, col, pos, corner, title, body, accent = c
    home = " hiw-card--home is-active" if key == "ai" else ""
    return (f'<li class="hiw-card hiw-card--text-{pos}{home}" data-hiw-card="{key}" data-hiw-corner-for="{corner}" tabindex="0">'
            '<div class="hiw-card__surface"><div class="hiw-card__text">'
            f'<h3 class="hiw-card__title">{title}</h3>'
            '<div class="hiw-card__fold"><div class="hiw-card__fold-in"><div class="hiw-card__art" data-hiw-slot></div>'
            f'<p class="hiw-card__body">{body}</p></div></div></div>'
            f'<div class="hiw-card__fold"><div class="hiw-card__fold-in"><p class="hiw-card__accent">{accent}</p></div></div>'
            '<span class="hiw-card__icon" aria-hidden="true"></span></div></li>')


GRAY_CORNER = '<svg class="hiw-corner hiw-corner--gray{cov}" data-hiw-corner="{p}" viewBox="0 0 39.75 39.75" fill="none" overflow="visible" aria-hidden="true"><path d="M.75 39.75V32.75C.75 15.08 15.08 .75 32.75 .75H39.75" stroke="#757575" stroke-width="1.5"/></svg>'
ACCENT = '<svg class="hiw-corner hiw-corner--accent{on}" data-hiw-corner="{p}" data-hiw-accent width="{n}" height="{n}" viewBox="0 0 {n} {n}" fill="none" overflow="visible" aria-hidden="true"><path d="M1 {n}V33C1 15.33 15.33 1 33 1H{n}" stroke="#FF5900" stroke-width="2"/></svg>'

corners = "".join(GRAY_CORNER.format(p=p, cov=" is-covered" if p == "tr" else "") for p in ("tl", "bl", "br", "tr"))
corners += "".join(ACCENT.format(p=p, n=100, on=" is-on" if p == "tr" else "") for p in ("tl", "bl", "br", "tr"))
corners += ACCENT.format(p="tr", n=40, on=" is-on")

variants = "\n".join(f'<div class="art__variant{" is-active" if k == "ai" else ""}" data-hiw-variant="{k}" role="img" aria-label="{lab}">{fn()}</div>' for k, lab, fn in VARIANTS)
ticks = '<span class="section-label__tick" aria-hidden="true"></span>'
left = "".join(card(c) for c in CARDS if c[1] == "left")
right = "".join(card(c) for c in CARDS if c[1] == "right")
markers = "".join(f'<span class="hiw__marker hiw__marker--{s} hiw__marker--{p}" aria-hidden="true"></span>' for s in "lr" for p in "tmb")

html = f'''<section id="how-i-work" class="hiw" aria-labelledby="how-i-work-title">
<div class="hiw__canvas">
<div class="hiw__panel" data-panel>
<header class="hiw__head" data-reveal>
<div class="hiw__label"><div class="section-label section-label--dark" data-scramble-host>{ticks * 3}<span class="section-label__chip"><span class="mono trim" data-scramble>03</span></span><span class="section-label__chip"><span class="mono trim" data-scramble>How I work</span></span>{ticks * 3}</div></div>
<h2 id="how-i-work-title" class="hiw__title">The part that actually moves the numbers</h2>
</header>
<div class="hiw__body" data-reveal>
<span class="hiw__rule hiw__rule--above" aria-hidden="true"></span>
<span class="hiw__rule hiw__rule--top" aria-hidden="true"></span>
<span class="hiw__rule hiw__rule--bottom" aria-hidden="true"></span>
<div class="hiw__visual">
<span class="hiw__rail hiw__rail--l" aria-hidden="true"></span>
<span class="hiw__rail hiw__rail--r" aria-hidden="true"></span>
<div class="art" data-hiw-art>
{variants}
</div>
<div class="corners" aria-hidden="true">{corners}</div>
</div>
<div class="hiw__cards">
<span class="hiw__rule hiw__rule--cards" aria-hidden="true"></span>
<ul class="hiw__col hiw__col--left" role="list">{left}</ul>
<ul class="hiw__col hiw__col--right" role="list">{right}</ul>
{markers}
</div>
</div>
</div>
</div>
</section>
'''
open(OUT, "w").write(html)
print("wrote", OUT, len(html))
