import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from iso import *

OUT = os.path.expanduser("~/Desktop/saketraushan-portfolio/partials/mission.html")
E = lambda v: f(v / 100) + "em"


def piece(x0, y0, w, h, inner, cls="", extra=""):
    return (f'<svg class="art__el {cls}" viewBox="0 0 {f(w)} {f(h)}" preserveAspectRatio="none" overflow="visible" fill="none" '
            f'style="left:{E(x0)};top:{E(y0)};width:{E(w)};height:{E(h)}"{extra}>{inner}</svg>')


def face_box(cx, cy, s, r, pad=1):
    a, b, c, d = bbox_outline(cx, cy, s, r)
    return a - pad, b - pad, (c - a) + 2 * pad, (d - b) + 2 * pad


def dot(x, y, tone):
    return f'<span class="art__dot art__dot--{tone}" data-draw="dot" style="left:{E(x)};top:{E(y)}"></span>'


def guide(x, y, n):
    box = (x - 0.5, y, 1, 254)
    d = '<path d="M.5 0V254" stroke="#757575" stroke-dasharray="3 3"/>'
    lit = '<path d="M.5 0V254" stroke="#fff" stroke-dasharray="3 3"/>'
    return piece(*box, d, "art__rule art__twin") + piece(*box, lit, "art__rule art__lit art__guide")


FACE = 192.279
FR = 20
CX = 253.39


def lower(level, cy, walls_box, dots):
    cxw, cyw, sw, rw, hw = fit_slab(*walls_box)
    x0, y0, w, h = walls_box
    wall_d = slab(cxw, cyw, sw, rw, hw, x0, y0)
    out = [f'<div class="art__layer" data-level="{level}">']
    out.append(piece(x0, y0, w, h, f'<path d="{wall_d}" fill="#101010" stroke="#2A2A2A"/>', "art__twin"))
    out.append(piece(x0, y0, w, h, f'<path d="{wall_d}" stroke="#757575"/>', "art__lit art__walls"))
    bx, by, bw, bh = face_box(CX, cy, FACE, FR)
    fd = face_path(CX, cy, FACE, FR, bx, by)
    out.append(piece(bx, by, bw, bh, f'<path d="{fd}" fill="#101010" stroke="#2A2A2A"/>', "art__twin"))
    out.append(piece(bx, by, bw, bh, f'<path class="draw-fwd" d="{fd}" pathLength="1" stroke="#fff"/><path class="draw-rev" d="{fd}" pathLength="1" stroke="#fff"/>', "art__lit"))
    for (x, y, t) in dots:
        out.append(dot(x, y, t))
    out.append("</div>")
    return "\n".join(out)


def dots_at(dy, tones):
    base = [(114.5 + 1, 139.5 - 0.2), (391.5 + 1, 151.5 - 0.2), (251.5 + 1, 213.5 - 0.2), (255.5 + 1, 77.5 - 0.2)]
    return [(x, y + dy, t) for (x, y), t in zip(base, tones)]


# S glyph (logo #m mapped onto the plate: 32 symbol units -> 192 plate units, centred)
S_BARS = [(12.23, 5.85, 11.8, 3.3), (7.98, 10.1, 3.3, 3.3), (12.23, 14.35, 7.55, 3.3), (20.73, 18.6, 3.3, 3.3), (7.98, 22.85, 11.8, 3.3)]
SC = 6


def top_level():
    cy = 145.92
    out = ['<div class="art__layer" data-level="1">']
    wb = (92.88, 62.08, 321.12, 233.51)
    cxw, cyw, sw, rw, hw = fit_slab(*wb)
    x0, y0, w, h = wb
    wall_d = slab(cxw, cyw, sw, rw, hw, x0, y0)
    front_d = front(cxw, cyw, sw, rw, hw, x0, y0)
    out.append(piece(x0, y0, w, h, f'<path d="{wall_d}" fill="#101010" stroke="#757575"/>', "art__twin"))
    out.append(piece(x0, y0, w, h, f'<path class="draw-one" d="{front_d}" pathLength="1" stroke="#fff"/>', "art__lit"))
    # top face (lid)
    bx, by, bw, bh = face_box(CX, cy, FACE, FR)
    fd = face_path(CX, cy, FACE, FR, bx, by)
    hh = FACE / 2
    grad = (f'<defs><linearGradient id="mi-lid" gradientUnits="userSpaceOnUse" x1="0" y1="{-hh}" x2="0" y2="{hh}" '
            f'gradientTransform="matrix({A} {B} {C} {D} {f(CX - bx)} {f(cy - by)})"><stop stop-color="#2a2a2a" stop-opacity=".33"/>'
            f'<stop offset="1" stop-color="#909090" stop-opacity=".1"/></linearGradient></defs>')
    out.append(piece(bx, by, bw, bh, grad + f'<path d="{fd}" fill="url(#mi-lid)" stroke="#3D3C3C"/>', "art__lid", ' data-draw="face"'))
    # guides
    out.append(guide(252.0, 213.5, 0))
    out.append(guide(392.0, 150.5, 0))
    # rim: lid thickness line on the block body
    rim_d = lower_chain(cxw, cyw, sw, rw, 14.5, x0, y0)
    out.append(piece(x0, y0, w, h, f'<path d="{rim_d}" stroke="#757575"/>', "art__twin"))
    out.append(guide(115.0, 139.5, 0))
    for x, y, t in dots_at(0, ["n0"] * 4):
        out.append(dot(x, y, t))
    # figure on the lid: inner outline, logo construction (circle, rounded square, diagonals) and the S glyph
    m = f'matrix({A} {B} {C} {D} {f(CX - bx)} {f(cy - by)})'
    ns = 'vector-effect="non-scaling-stroke"'
    inner = []
    inner.append(f'<path d="{face_path(CX, cy, 176, 14, bx, by)}" stroke="#fff"/>')
    inner.append(f'<g transform="{m}" {""}>'
                 f'<circle r="74.4" stroke="#3D3C3C" {ns}/>'
                 f'<rect x="-72" y="-72" width="144" height="144" rx="38.4" stroke="#333232" {ns}/>'
                 f'<path d="M-84 -84L84 84M84 -84L-84 84" stroke="#333232" {ns}/>'
                 '</g>')
    bars = "".join(f'<rect data-bar="{i}" x="{f((x - 16) * SC)}" y="{f((y - 16) * SC)}" width="{f(w_ * SC)}" height="{f(h_ * SC)}" rx="6.6" {ns}/>'
                   for i, (x, y, w_, h_) in enumerate(S_BARS))
    mg = f'matrix({C} {D} {-A} {-B} {f(CX - bx)} {f(cy - by)})'
    inner.append(f'<g class="art__glyph" transform="{mg}" fill="#101010" stroke="#FF5900">{bars}</g>')
    out.append(piece(bx, by, bw, bh, "".join(inner), "art__fig art__ring"))
    out.append("</div>")
    return "\n".join(out)


def corner(pos):
    return (f'<svg class="art__corner art__corner--{pos}" viewBox="0 0 40 40" fill="none" overflow="visible" aria-hidden="true">'
            '<path d="M.75 40V32.75C.75 15.08 15.08 .75 32.75 .75H40" stroke="#fff" stroke-width="1.5"/></svg>')


art = "\n".join([
    '<div class="art" data-reveal aria-hidden="true">',
    '<div class="art__stage">',
    '<span class="art__inner"></span>',
    *[corner(p) for p in ("tl", "tr", "bl", "br")],
    lower(3, 403.2, (92.5, 320.355, 321, 187.567), dots_at(258.0, ["n600", "n600", "n600", "n500"])),
    lower(2, 287.43, (92.5, 204.58, 321, 187.567), dots_at(142.0, ["n600", "n600", "n600", "n500"])),
    top_level(),
    "</div>",
    "</div>",
])

statements = [
    ("Trust", "People don&#39;t move money on a hunch. They move it when the doubt is gone.", "Rate, bank and payout belong on the screen before anyone asks.", True),
    ("Clarity", "One confusing word can empty a funnel.", "Y1 lost 193 of 200 sign-ups to the word &ldquo;card&rdquo;.", False),
    ("Ship", "Nothing is real until it&#39;s in people&#39;s hands.", "Small releases, every week, on iOS and Android.", True),
]
lis = []
for i, (tag, lead, sub, roomy) in enumerate(statements):
    lis.append(
        f'<li class="statement{" is-active" if i == 0 else ""}{" statement--roomy" if roomy else ""}" data-mission-line="{i + 1}">'
        f'<button type="button" class="statement__btn" aria-pressed="{"true" if i == 0 else "false"}">'
        f'<span class="statement__lead"><span class="tag tag--dark-outline statement__tag"><span class="mono trim">{tag}</span></span>{lead}</span>'
        f'<span class="statement__sub">{sub}</span></button></li>')

label_ticks = '<span class="section-label__tick" aria-hidden="true"></span>'
html = f'''<section id="mission" class="mission mission--filled" aria-labelledby="mission-title">
<div class="mission__stage">
<div class="mission__canvas">
<div class="mission__panel" data-panel>
<span class="gl gl--h gl--r2" aria-hidden="true"></span>
<span class="gl gl--h gl--dash gl--r3" aria-hidden="true"></span>
<span class="gl gl--h gl--r5" aria-hidden="true"></span>
<span class="gl gl--v gl--rail gl--c2" aria-hidden="true"></span>
<span class="gl gl--v gl--c3" aria-hidden="true"></span>
<span class="gl gl--v gl--rail gl--c4" aria-hidden="true"></span>
<span class="mk mk--tl" aria-hidden="true"></span>
<span class="mk mk--tr" aria-hidden="true"></span>
<span class="mk mk--bl" aria-hidden="true"></span>
<span class="mk mk--br" aria-hidden="true"></span>
<header class="mission__label" data-reveal>
<div class="section-label section-label--dark" data-scramble-host>{label_ticks}<span class="section-label__chip"><span class="mono trim" data-scramble>01</span></span><span class="section-label__chip"><span class="mono trim" data-scramble>Mission</span></span>{label_ticks * 5}</div>
<h2 id="mission-title" class="sr-only">Mission</h2>
</header>
<div class="mission__body">
<div class="mission__copy" data-reveal>
<ul class="statements" role="list">
{chr(10).join(lis)}
</ul>
<p class="mission__thesis">I build to close that gap &mdash; between what a product is and what people think it is.</p>
</div>
{art}
</div>
</div>
</div>
</div>
<div class="mission__hold" aria-hidden="true"></div>
</section>
'''
open(OUT, "w").write(html)
print("wrote", OUT, len(html))
