"""Isometric geometry helpers (own code). Projection = the 3D-ish matrix used across the site:
x' = A*x + C*y ; y' = B*x + D*y  (rotate(-25) skew(35) scaleY(.819))."""
import math
A, B, C, D = 0.906308, -0.422618, 0.866025, 0.5
K = 0.5523


def P(x, y):
    return (A * x + C * y, B * x + D * y)


def f(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def rsq_local(s, r):
    """rounded square centred on 0, as list of segments starting at left edge top (-h, -h+r), clockwise on screen."""
    h = s / 2
    k = r * K
    segs = []
    # start (-h,-h+r) -> corner TL -> (-h+r,-h)
    segs.append(("M", [(-h, -h + r)]))
    segs.append(("C", [(-h, -h + r - k), (-h + r - k, -h), (-h + r, -h)]))
    segs.append(("L", [(h - r, -h)]))
    segs.append(("C", [(h - r + k, -h), (h, -h + r - k), (h, -h + r)]))
    segs.append(("L", [(h, h - r)]))
    segs.append(("C", [(h, h - r + k), (h - r + k, h), (h - r, h)]))
    segs.append(("L", [(-h + r, h)]))
    segs.append(("C", [(-h + r - k, h), (-h, h - r + k), (-h, h - r)]))
    segs.append(("Z", []))
    return segs


def face_path(cx, cy, s, r, ox=0, oy=0):
    """projected rounded square face as path d (affine maps beziers exactly)."""
    out = []
    for cmd, pts in rsq_local(s, r):
        if cmd == "Z":
            out.append("Z")
            continue
        q = []
        for (x, y) in pts:
            X, Y = P(x, y)
            q.append(f"{f(X + cx - ox)} {f(Y + cy - oy)}")
        out.append(cmd + " ".join(q))
    return "".join(out)


def outline(cx, cy, s, r, n=24):
    """dense projected outline points, clockwise from leftmost-ish."""
    h = s / 2
    pts = []
    corners = [(-h + r, -h + r, 180, 270), (h - r, -h + r, 270, 360), (h - r, h - r, 0, 90), (-h + r, h - r, 90, 180)]
    for (ccx, ccy, a0, a1) in corners:
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n)
            x, y = ccx + r * math.cos(a), ccy + r * math.sin(a)
            X, Y = P(x, y)
            pts.append((X + cx, Y + cy))
    return pts


def chains(pts):
    L = min(range(len(pts)), key=lambda i: pts[i][0])
    R = max(range(len(pts)), key=lambda i: pts[i][0])
    n = len(pts)
    # upper chain: from L going forward to R (clockwise on screen goes over the top)
    up = []
    i = L
    while True:
        up.append(pts[i])
        if i == R:
            break
        i = (i + 1) % n
    lo = []
    i = R
    while True:
        lo.append(pts[i])
        if i == L:
            break
        i = (i + 1) % n
    return up, lo  # lo goes R -> L over the bottom


def poly(pts, ox, oy, start="M"):
    return start + "L".join(f"{f(x - ox)} {f(y - oy)}" for x, y in pts)


def slab(cx, cy, s, r, h, ox, oy):
    """silhouette of an extruded rounded square (top face centre cx,cy; depth h)."""
    up, lo = chains(outline(cx, cy, s, r))
    lo2 = [(x, y + h) for x, y in lo]
    return poly(up, ox, oy) + "L" + poly(lo2, ox, oy, "")[0:] + "Z"


def front(cx, cy, s, r, h, ox, oy):
    """visible front contour of the slab bottom (left side down, around the front, right side up)."""
    up, lo = chains(outline(cx, cy, s, r))
    lo2 = [(x, y + h) for x, y in lo]
    l0 = up[0]
    r0 = up[-1]
    pts = [l0] + list(reversed(lo2)) + [r0]
    return poly(pts, ox, oy)


def lower_chain(cx, cy, s, r, dy, ox, oy):
    up, lo = chains(outline(cx, cy, s, r))
    return poly([(x, y + dy) for x, y in reversed(lo)], ox, oy)


def bbox_outline(cx, cy, s, r):
    pts = outline(cx, cy, s, r)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def fit_slab(x0, y0, w, H, ratio=20 / 192.279):
    """find s (r = ratio*s), depth h, centre for a slab whose stroke-inclusive bbox is (x0,y0,w,H)."""
    lo, hi = 50, 300
    for _ in range(60):
        s = (lo + hi) / 2
        a, b, c, d = bbox_outline(0, 0, s, s * ratio)
        if c - a > w - 1:
            hi = s
        else:
            lo = s
    s = (lo + hi) / 2
    r = s * ratio
    a, b, c, d = bbox_outline(0, 0, s, r)
    h = (H - 1) - (d - b)
    cx = x0 + 0.5 - a
    cy = y0 + 0.5 - b
    return cx, cy, s, r, h
