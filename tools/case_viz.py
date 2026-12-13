"""Visual blocks for case studies: research charts and UX diagrams, rendered as plain HTML + inline SVG.

A section in content/projects.json can carry  "viz": [{"type": "<name>", ...data}]  and each block is
rendered by the function of that name below. Everything is static markup styled by css/case.css (.viz-*),
so it prints, scales and stays readable without JavaScript.
"""
import html

e = lambda s: html.escape(str(s if s is not None else ""), quote=True)


def _fig(kind, inner, caption=None, wide=False):
    cap = f'<figcaption>{e(caption)}</figcaption>' if caption else ""
    return f'<figure class="viz viz-{kind}{" viz-wide" if wide else ""}">{inner}{cap}</figure>'


def funnel(b):
    """Horizontal funnel. steps: [{label, value}] -> bar width relative to the first step."""
    top = max(s["value"] for s in b["steps"]) or 1
    rows = []
    for i, s in enumerate(b["steps"]):
        pct = s["value"] / top * 100
        share = "" if i == 0 else f'<em>{s["value"] / top * 100:.0f}% of {e(b["steps"][0]["label"].lower())}</em>' if pct >= 1 else f'<em>{s["value"] / top * 100:.1f}% of {e(b["steps"][0]["label"].lower())}</em>'
        rows.append(f'<div class="fn-row{" is-drop" if s.get("highlight") else ""}"><span class="fn-label">{e(s["label"])}</span>'
                    f'<span class="fn-track"><i style="width:{max(pct, 1.2):.2f}%"></i></span>'
                    f'<b>{e(s["value"])}</b>{share}</div>')
    return _fig("funnel", "".join(rows), b.get("caption"))


def process(b):
    """Double Diamond: four phases, each with the methods used in it."""
    svg = ('<svg viewBox="0 0 700 120" aria-hidden="true" preserveAspectRatio="none">'
           '<path d="M2 60 L176 4 L350 60 L176 116 Z" class="dd-a"/><path d="M350 60 L524 4 L698 60 L524 116 Z" class="dd-b"/>'
           '<line x1="176" y1="4" x2="176" y2="116" class="dd-l"/><line x1="524" y1="4" x2="524" y2="116" class="dd-l"/></svg>')
    cols = "".join(
        f'<div><b>{e(p["phase"])}</b><small>{e(p.get("mode", ""))}</small><ul>' + "".join(f"<li>{e(m)}</li>" for m in p["methods"]) + "</ul></div>"
        for p in b["phases"])
    return _fig("process", f'<div class="dd-shape">{svg}</div><div class="dd-cols">{cols}</div>', b.get("caption"))


def usability(b):
    """Task-by-participant result grid (pass / partial / fail / n-a)."""
    head = "<tr><th></th>" + "".join(f'<th scope="col">{e(t)}</th>' for t in b["tasks"]) + "</tr>"
    label = {"pass": "Pass", "partial": "Partial", "fail": "Fail", "na": "N/A"}
    body = "".join(
        f'<tr><th scope="row">{e(p["name"])}<small>{e(p.get("who", ""))}</small></th>'
        + "".join(f'<td><span class="ut ut-{r}">{label[r]}</span></td>' for r in p["results"]) + "</tr>"
        for p in b["people"])
    legend = "".join(f'<span class="ut ut-{k}">{v}</span>' for k, v in label.items())
    return _fig("usability", f'<div class="viz-scroll"><table>{head}{body}</table></div><div class="ut-legend">{legend}</div>', b.get("caption"))


def sailboat(b):
    """Sailboat retro: island = goals, wind/sail = drivers, anchor = barriers."""
    svg = ('<svg class="sb-art" viewBox="0 0 640 230" aria-hidden="true">'
           '<path d="M0 168 Q40 160 80 168 T160 168 T240 168 T320 168 T400 168 T480 168 T560 168 T640 168 V230 H0Z" class="sa-sea"/>'
           '<path d="M470 168 Q520 112 600 168 Z" class="sa-island"/><path d="M530 136 v-34" class="sa-tree"/><path d="M530 104 q-14 -8 -26 2 M530 104 q12 -10 26 0 M530 104 q-4 -14 6 -22" class="sa-tree"/>'
           '<path d="M150 160 L300 160 L282 184 L168 184 Z" class="sa-hull"/><path d="M226 160 V54" class="sa-mast"/>'
           '<path d="M230 60 Q292 104 284 152 L230 152 Z" class="sa-sail"/><path d="M222 72 Q178 116 186 152 L222 152 Z" class="sa-sail sa-sail2"/>'
           '<path d="M28 70 q26 -12 52 0 M40 92 q26 -12 52 0 M20 48 q22 -10 44 0" class="sa-wind"/>'
           '<path d="M192 184 V212" class="sa-rope"/><path d="M182 222 q10 8 20 0 M192 212 v12 M186 214 h12" class="sa-anchor"/></svg>')
    def col(cls, title, sub, items):
        return (f'<div class="sa-col sa-{cls}"><b>{e(title)}</b><small>{e(sub)}</small><ul>'
                + "".join(f"<li>{e(i)}</li>" for i in items) + "</ul></div>")
    cols = col("goals", "Island · goals", "Where we are heading", b["goals"]) + \
        col("drivers", "Wind · drivers", "What pushes us forward", b["drivers"]) + \
        col("barriers", "Anchor · barriers", "What holds us back", b["barriers"])
    return _fig("sailboat", svg + f'<div class="sa-cols">{cols}</div>', b.get("caption"))


def themes(b):
    """Grouped themes (e.g. premortem clusters) with a count of notes per theme."""
    top = max(t.get("count", 1) for t in b["themes"]) or 1
    rows = "".join(
        f'<li><span class="th-name">{e(t["name"])}</span><span class="th-bar"><i style="width:{t.get("count", 1) / top * 100:.0f}%"></i></span>'
        f'<b>{e(t.get("count", ""))}</b><small>{e(t.get("note", ""))}</small></li>' for t in b["themes"])
    return _fig("themes", f'<ul>{rows}</ul>', b.get("caption"))


def personas(b):
    """Mind-map personas: a centre node with four branches each."""
    out = []
    for p in b["people"]:
        br = p["branches"]
        def node(k, side):
            items = "".join(f"<li>{e(x)}</li>" for x in br[k])
            return f'<div class="mm-node mm-{side}"><b>{e(k)}</b><ul>{items}</ul></div>'
        keys = list(br.keys())
        left, right = keys[:2], keys[2:4]
        lines = ('<svg class="mm-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'
                 '<path d="M50 50 C38 50 34 22 24 22"/><path d="M50 50 C38 50 34 78 24 78"/>'
                 '<path d="M50 50 C62 50 66 22 76 22"/><path d="M50 50 C62 50 66 78 76 78"/></svg>')
        centre = (f'<div class="mm-centre"><span class="mm-av" style="--c:{e(p.get("color", "#5266EB"))}">{e(p["initials"])}</span>'
                  f'<b>{e(p["name"])}</b><small>{e(p["sub"])}</small>'
                  + (f'<q>{e(p["quote"])}</q>' if p.get("quote") else "") + "</div>")
        out.append(f'<div class="mm">{lines}<div class="mm-col">{node(left[0], "l")}{node(left[1], "l")}</div>{centre}'
                   f'<div class="mm-col">{node(right[0], "r")}{node(right[1], "r")}</div></div>'
                   + (f'<p class="mm-basis">{e(p["basis"])}</p>' if p.get("basis") else ""))
    return _fig("personas", "".join(out), b.get("caption"))


def journey(b):
    """Journey map: an emotion curve (before vs after) over stages, then rows of detail per stage."""
    n = len(b["stages"])
    w, h, pad = 700, 150, 18
    xs = [pad + (w - 2 * pad) * (i + .5) / n for i in range(n)]
    def y(v):  # v in -2..2
        return h / 2 - v * (h / 2 - pad) / 2
    def line(vals, cls):
        pts = " ".join(f"{xs[i]:.1f},{y(v):.1f}" for i, v in enumerate(vals))
        dots = "".join(f'<circle cx="{xs[i]:.1f}" cy="{y(v):.1f}" r="4.5"/>' for i, v in enumerate(vals))
        return f'<g class="jm-{cls}"><polyline points="{pts}"/>{dots}</g>'
    grid = "".join(f'<line x1="{x:.1f}" y1="6" x2="{x:.1f}" y2="{h - 6}" class="jm-g"/>' for x in xs)
    curve = (f'<svg viewBox="0 0 {w} {h}" class="jm-curve" role="img" aria-label="{e(b.get("curve_label", "Emotion across the journey"))}">'
             f'<line x1="0" y1="{h / 2}" x2="{w}" y2="{h / 2}" class="jm-mid"/>{grid}'
             + "".join(line(c["values"], c["cls"]) for c in b["curves"]) + "</svg>")
    legend = "".join(f'<span class="jm-key jm-{c["cls"]}"><i></i>{e(c["label"])}</span>' for c in b["curves"])
    head = "".join(f'<th scope="col">{e(s)}</th>' for s in b["stages"])
    rows = "".join(
        f'<tr><th scope="row">{e(r["label"])}</th>' + "".join(f"<td>{e(c)}</td>" for c in r["cells"]) + "</tr>"
        for r in b["rows"])
    table = f'<table><thead><tr><th></th>{head}</tr></thead><tbody><tr class="jm-curve-row"><th scope="row">Feeling</th><td colspan="{n}">{curve}</td></tr>{rows}</tbody></table>'
    return _fig("journey", f'<div class="jm-legend">{legend}</div><div class="viz-scroll">{table}</div>', b.get("caption"), wide=True)


def principles(b):
    items = "".join(f'<li><span>{i + 1:02d}</span><b>{e(p["name"])}</b><p>{e(p["text"])}</p></li>' for i, p in enumerate(b["items"]))
    return _fig("principles", f"<ol>{items}</ol>", b.get("caption"))


def products(b):
    """Product ecosystem: groups of products around one home."""
    groups = "".join(
        f'<div class="pe-group"><b>{e(g["name"])}</b><small>{e(g.get("job", ""))}</small><ul>'
        + "".join(f'<li{" class=is-soon" if isinstance(x, dict) and x.get("soon") else ""}>{e(x["name"] if isinstance(x, dict) else x)}'
                  + ('<em>soon</em>' if isinstance(x, dict) and x.get("soon") else "") + "</li>" for x in g["items"])
        + "</ul></div>" for g in b["groups"])
    hub = f'<div class="pe-hub"><b>{e(b["hub"])}</b><small>{e(b.get("hub_sub", ""))}</small></div>'
    return _fig("products", hub + f'<div class="pe-grid">{groups}</div>', b.get("caption"))


def positioning(b):
    """2x2 positioning map. players: [{name, x, y (0..1), era, closed?, us?}]."""
    W, H, P = 640, 420, 40
    def px(v): return P + v * (W - 2 * P)
    def py(v): return H - P - v * (H - 2 * P)
    ax = b["axes"]
    dots = []
    for p in b["players"]:
        cls = "pm-us" if p.get("us") else ("pm-closed" if p.get("closed") else "pm-them")
        x, y_ = px(p["x"]), py(p["y"])
        anchor = "end" if p["x"] > .78 else "start"
        dx = -12 if anchor == "end" else 12
        label = e(p["name"]) + (" (closed)" if p.get("closed") else "")
        dots.append(f'<g class="{cls}"><circle cx="{x:.0f}" cy="{y_:.0f}" r="{9 if p.get("us") else 7}"/>'
                    f'<text x="{x + dx:.0f}" y="{y_ + 4:.0f}" text-anchor="{anchor}">{label}</text>'
                    + (f'<text x="{x + dx:.0f}" y="{y_ + 19:.0f}" text-anchor="{anchor}" class="pm-era">{e(p["era"])}</text>' if p.get("era") else "") + "</g>")
    if b.get("arrow"):
        a, z = b["arrow"]
        dots.insert(0, f'<path d="M{px(a[0]):.0f} {py(a[1]):.0f} L{px(z[0]):.0f} {py(z[1]):.0f}" class="pm-arrow" marker-end="url(#pm-head)"/>')
    svg = (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{e(b.get("label", "Positioning map"))}">'
           '<defs><marker id="pm-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z"/></marker></defs>'
           f'<rect x="{P}" y="{P}" width="{W - 2 * P}" height="{H - 2 * P}" class="pm-box"/>'
           f'<line x1="{W / 2}" y1="{P}" x2="{W / 2}" y2="{H - P}" class="pm-axis"/><line x1="{P}" y1="{H / 2}" x2="{W - P}" y2="{H / 2}" class="pm-axis"/>'
           f'<text x="{P}" y="{H - 12}" class="pm-ax">← {e(ax["x"][0])}</text><text x="{W - P}" y="{H - 12}" text-anchor="end" class="pm-ax">{e(ax["x"][1])} →</text>'
           f'<text x="{P}" y="{P - 14}" class="pm-ax">↑ {e(ax["y"][1])}</text><text x="{P + 10}" y="{H - P - 12}" class="pm-ax">↓ {e(ax["y"][0])}</text>'
           + "".join(dots) + "</svg>")
    return _fig("positioning", svg, b.get("caption"))


def milestones(b):
    """Simple growth chart through a few real milestones (no invented points in between)."""
    W, H, P, B = 640, 240, 30, 34
    pts = b["points"]
    top = max(p["value"] for p in pts) or 1
    xmax = max(p["x"] for p in pts) or 1
    def px(v): return P + 20 + v / xmax * (W - 2 * P - 60)
    def py(v): return H - B - v / top * (H - B - P - 10)
    path = " ".join(f"{'M' if i == 0 else 'L'}{px(p['x']):.0f} {py(p['value']):.0f}" for i, p in enumerate(pts))
    area = path + f" L{px(pts[-1]['x']):.0f} {H - B} L{px(pts[0]['x']):.0f} {H - B} Z"
    marks = "".join(
        f'<g><circle cx="{px(p["x"]):.0f}" cy="{py(p["value"]):.0f}" r="5"/>'
        f'<text x="{px(p["x"]):.0f}" y="{py(p["value"]) - 14:.0f}" text-anchor="middle" class="ms-v">{e(p["label"])}</text>'
        f'<text x="{px(p["x"]):.0f}" y="{H - 12}" text-anchor="middle" class="ms-x">{e(p["when"])}</text></g>' for p in pts)
    svg = (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{e(b.get("label", "Growth milestones"))}">'
           f'<line x1="{P}" y1="{H - B}" x2="{W - P}" y2="{H - B}" class="ms-base"/><path d="{area}" class="ms-area"/><path d="{path}" class="ms-line"/>{marks}</svg>')
    return _fig("milestones", svg, b.get("caption"))


def raci(b):
    """RACI matrix: rows = areas of work, columns = people/roles, cells = R/A/C/I (several letters allowed)."""
    names = {"R": "Responsible", "A": "Accountable", "C": "Consulted", "I": "Informed"}
    head = "<tr><th></th>" + "".join(f'<th scope="col">{e(c["name"])}<small>{e(c.get("sub", ""))}</small></th>' for c in b["cols"]) + "</tr>"
    def cell(v):
        return "".join(f'<span class="rc rc-{x}" title="{names[x]}">{x}</span>' for x in (v or "")) or '<span class="rc-none">—</span>'
    body = "".join(f'<tr><th scope="row">{e(r["area"])}</th>' + "".join(f"<td>{cell(v)}</td>" for v in r["cells"]) + "</tr>" for r in b["rows"])
    legend = "".join(f'<span><span class="rc rc-{k}">{k}</span>{v}</span>' for k, v in names.items())
    rituals = ""
    if b.get("rituals"):
        rituals = '<ul class="rc-rituals">' + "".join(f'<li><b>{e(x["name"])}</b>{e(x["who"])}</li>' for x in b["rituals"]) + "</ul>"
    return _fig("raci", f'<div class="rc-legend">{legend}</div><div class="viz-scroll"><table>{head}{body}</table></div>{rituals}', b.get("caption"))


def flow(b):
    """A left-to-right process of numbered steps (e.g. how AI agents took a task from brief to release)."""
    steps = "".join(f'<li><span>{i + 1}</span><b>{e(st["name"])}</b><p>{e(st["text"])}</p></li>' for i, st in enumerate(b["steps"]))
    return _fig("flow", f"<ol>{steps}</ol>", b.get("caption"))


def tree(b):
    """Information architecture tree. nodes: [{name, note?, tag?, children?}] (tag: native|web|sheet|hidden)."""
    def ul(nodes):
        return "<ul>" + "".join(
            f'<li><span class="ia-n{(" ia-" + n["tag"]) if n.get("tag") else ""}"><b>{e(n["name"])}</b>'
            + (f'<small>{e(n["note"])}</small>' if n.get("note") else "") + (f'<em>{e(n["tag"])}</em>' if n.get("tag") else "") + "</span>"
            + (ul(n["children"]) if n.get("children") else "") + "</li>" for n in nodes) + "</ul>"
    legend = "".join(f'<span class="ia-key ia-{k}"><i></i>{v}</span>' for k, v in (b.get("legend") or {}).items())
    return _fig("tree", (f'<div class="ia-legend">{legend}</div>' if legend else "") + f'<div class="ia">{ul(b["nodes"])}</div>', b.get("caption"))


def userflows(b):
    """One or more user flows. steps: [{name, kind: screen|action|decision|system|end|error, text?, alt?}]."""
    icons = {"screen": "▢", "action": "●", "decision": "◆", "system": "⚙", "end": "✓", "error": "!"}
    out = []
    for f in b["flows"]:
        steps = "".join(
            f'<li class="uf-{st.get("kind", "screen")}"><i aria-hidden="true">{icons.get(st.get("kind", "screen"), "▢")}</i><div><b>{e(st["name"])}</b>'
            + (f'<p>{e(st["text"])}</p>' if st.get("text") else "")
            + "".join(f'<p class="uf-alt">↳ {e(a)}</p>' for a in (st.get("alt") or [])) + "</div></li>" for st in f["steps"])
        cons = ""
        if f.get("constraints"):
            cons = '<div class="uf-cons"><b>Constraints</b><ul>' + "".join(f"<li>{e(c)}</li>" for c in f["constraints"]) + "</ul></div>"
        out.append(f'<div class="uf"><div class="uf-head"><b>{e(f["name"])}</b>' + (f'<small>{e(f["goal"])}</small>' if f.get("goal") else "")
                   + f'</div><ol>{steps}</ol>{cons}</div>')
    legend = "".join(f'<span class="uf-key uf-{k}"><i>{v}</i>{k}</span>' for k, v in icons.items())
    return _fig("userflows", f'<div class="uf-legend">{legend}</div><div class="uf-grid">' + "".join(out) + "</div>", b.get("caption"))


def states(b):
    """State machine: a main chain of states, plus side exits."""
    chain = "".join(f'<li><b>{e(st["name"])}</b>' + (f'<small>{e(st["note"])}</small>' if st.get("note") else "") + "</li>" for st in b["states"])
    exits = "".join(f'<li><span>{e(x["from"])}</span><i>→</i><span class="st-to">{e(x["to"])}</span><small>{e(x.get("label", ""))}</small></li>' for x in (b.get("exits") or []))
    return _fig("states", f'<ol class="st-chain">{chain}</ol>' + (f'<ul class="st-exits">{exits}</ul>' if exits else ""), b.get("caption"))


def heuristics(b):
    rows = "".join(f'<li><span>{i + 1:02d}</span><b>{e(h["name"])}</b><p>{e(h["how"])}</p></li>' for i, h in enumerate(b["items"]))
    return _fig("heuristics", f"<ol>{rows}</ol>", b.get("caption"))


def arch(b):
    """Layered architecture diagram: layers top to bottom, each with components."""
    layers = "".join(
        f'<div class="ar-layer"><b>{e(l["name"])}</b><ul>' + "".join(f'<li>{e(c)}</li>' for c in l["items"]) + "</ul></div>"
        + ('<div class="ar-arrow" aria-hidden="true">↓</div>' if i < len(b["layers"]) - 1 else "") for i, l in enumerate(b["layers"]))
    return _fig("arch", layers, b.get("caption"))


def chips(b):
    """Labelled groups of short tags (e.g. a tech stack)."""
    groups = "".join(f'<div class="ch-g"><b>{e(g["name"])}</b><ul>' + "".join(f"<li>{e(x)}</li>" for x in g["items"]) + "</ul></div>" for g in b["groups"])
    return _fig("chips", groups, b.get("caption"))


def board(b):
    """A workshop board of sticky notes grouped by theme; the author is shown by role only."""
    prompt = b.get("prompt")
    head = ""
    if prompt:
        head = (f'<div class="bd-prompt"><small>{e(prompt.get("kicker", ""))}</small><b>{e(prompt["title"])}</b>'
                + (f'<p>{e(prompt["text"])}</p>' if prompt.get("text") else "")
                + ("<ol>" + "".join(f"<li>{e(x)}</li>" for x in prompt.get("steps", [])) + "</ol>" if prompt.get("steps") else "") + "</div>")
    roles = b.get("roles", {})
    groups = "".join(
        f'<div class="bd-group"><b>{e(g["theme"])} <em>{len(g["notes"])}</em></b><ul>'
        + "".join(f'<li style="--n:{e(roles.get(n["by"], "#eee"))}"><small>{e(n["by"])}</small>{e(n["text"])}</li>' for n in g["notes"])
        + "</ul></div>" for g in b["groups"])
    legend = "".join(f'<span><i style="background:{e(c)}"></i>{e(r)}</span>' for r, c in roles.items())
    return _fig("board", head + f'<div class="bd-legend">{legend}</div><div class="bd-groups">{groups}</div>', b.get("caption"))


def snapshots(b):
    """Interview snapshots: one card per participant."""
    cards = "".join(
        f'<li><span class="sn-av">{e(p["name"][0])}</span><b>{e(p["name"])}, {e(p["age"])}</b><small>{e(p["who"])}</small>'
        f'<dl><dt>Wanted</dt><dd>{e(p["wanted"])}</dd><dt>Needed</dt><dd>{e(p["needed"])}</dd></dl></li>' for p in b["people"])
    return _fig("snapshots", f"<ul>{cards}</ul>", b.get("caption"))


def embed(b):
    """An interactive embed (e.g. a Figma file), lazy-loaded, with a link to open it full screen."""
    src = b["src"]
    ok = src.startswith("https://www.figma.com/embed")
    if not ok:
        raise ValueError("embed: only Figma embeds are allowed")
    link = f'<a class="em-open" href="{e(b["open"])}" target="_blank" rel="noopener">Open in Figma ↗</a>' if b.get("open") else ""
    return _fig("embed", f'<div class="em-frame"><iframe src="{e(src)}" title="{e(b.get("title", "Design file"))}" loading="lazy" allowfullscreen></iframe></div>{link}', b.get("caption"))


def render(blocks):
    return "".join(globals()[b["type"]](b) for b in (blocks or []))


def text(blocks):
    """Plain text of every block, for the search index and read time."""
    out = []
    def walk(v):
        if isinstance(v, str):
            out.append(v)
        elif isinstance(v, dict):
            for k, x in v.items():
                if k not in ("type", "color", "cls", "x", "y", "values", "value", "arrow", "initials"):
                    walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
    walk(blocks or [])
    return " ".join(out)
