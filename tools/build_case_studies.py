#!/usr/bin/env python3
"""Build work/<slug>.html case-study pages from content/projects.json.

Layout: a "manual" reading view — grey sidebar with every project as a chapter group
(the open project lists its sections, highlighted as you scroll), collapsible to an icon
rail; a white reading panel with a serif title, read-time / copy-link / share row, a grey
summary callout and a single 700px reading column.

Usage:  python3 tools/build_case_studies.py [slug ...]   (no args = every published project)
"""
import html, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import case_viz  # noqa: E402  research charts + UX diagrams (section "viz" blocks)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = ["raushco", "compounding-blueprint", "dehaat", "car-subscription", "contactless-retail", "customer-purchase-account", "ttx", "dhl", "tizen-community-forum",
         "tctd-iit-bombay", "broadcast-media", "ayurvedachary", "uncle-moo", "typo-book", "verbatim", "dissecting-design", "save-the-earth", "india-post"]
SHORT = {"raushco": "Y1 Money → Raushco", "car-subscription": "Maruti Suzuki Subscribe",
         "contactless-retail": "Max & Lifestyle Buddy", "customer-purchase-account": "Customer Purchase & Account",
         "compounding-blueprint": "The Compounding Blueprint", "dehaat": "DeHaat", "ttx": "TTX × Nagarro", "dhl": "DHL", "tizen-community-forum": "Samsung · TIZEN Forum", "tctd-iit-bombay": "TCTD, IIT Bombay",
         "broadcast-media": "Broadcast Media", "ayurvedachary": "Ayurvedachary", "uncle-moo": "Uncle Moo", "typo-book": "The Typo Book",
         "verbatim": "VERBATIM", "dissecting-design": "Dissecting Design", "save-the-earth": "Save the Earth", "india-post": "India Post"}
SITE = "https://saketraushan.com"
MARK = ('<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#fff"><rect x="12.23" y="5.85" width="11.8" height="3.3" rx="1.1"/>'
        '<rect x="7.98" y="10.1" width="3.3" height="3.3" rx="1.1"/><rect x="12.23" y="14.35" width="7.55" height="3.3" rx="1.1"/>'
        '<rect x="20.73" y="18.6" width="3.3" height="3.3" rx="1.1"/><rect x="7.98" y="22.85" width="11.8" height="3.3" rx="1.1"/></g></svg>')

e = lambda s: html.escape(str(s or ""), quote=True)


def gallery(images, layout=None):
    if not images:
        return ""
    wide = all(not im["src"].split("/")[-1].startswith(("ui-", "screen")) for im in images) and (len(images) <= 3 or "raushco-brand" in images[0]["src"])
    figs = "".join(
        f'<figure><img src="{e(im["src"])}" alt="{e(im.get("caption") or "")}" loading="lazy">'
        + (f'<figcaption>{e(im["caption"])}</figcaption>' if im.get("caption") else "")
        + "</figure>"
        for im in images
    )
    if layout in ("grid", "wide", "grid3"):
        return f'<div class="gallery {layout}">{figs}</div>'
    return f'<div class="gallery{" wide" if wide else ""}">{figs}</div>'


def stats(rows):
    if not rows:
        return ""
    cells = "".join(f'<div><b>{e(r["value"])}</b><span>{e(r["caption"])}</span></div>' for r in rows)
    return f'<div class="statrow n{min(len(rows), 4)}">{cells}</div>'


def slipbook(srcs):
    data = json.dumps(srcs).replace('"', "&quot;")
    return (f'<div class="slipbook" data-slipbook="{data}" tabindex="0" role="group" aria-label="Raushco deposit slip book — use arrow keys to flip">'
            '<div class="sb-stage"><div class="sb-book"><div class="sb-binding"></div></div></div>'
            '<div class="sb-ui"><button type="button" class="sb-prev" aria-label="Previous slip"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 11V3M3 7l4-4 4 4"/></svg></button>'
            f'<span class="sb-count">01 / {len(srcs):02d}</span>'
            '<button type="button" class="sb-next" aria-label="Next slip"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 3v8M3 7l4 4 4-4"/></svg></button></div>'
            '<span class="sb-hint">Tap or swipe up to flip</span></div>')


def section(s, first):
    out = [] if first else ['<p class="sep">—</p>']
    pt = s.get("part")
    if pt:  # a part divider (e.g. Part 1 · Design) before this section
        out = [f'<div class="part" id="part-{e(pt["n"])}"><small>Part {e(pt["n"])}</small><b>{e(pt["name"])}</b>' + (f'<p>{e(pt["text"])}</p>' if pt.get("text") else "") + "</div>"]
    out.append(f'<section class="chapter" id="{e(s["id"])}"><h2>{e(s.get("title") or s["heading"])}</h2>')
    out += [f"<p>{e(p)}</p>" for p in s.get("body", [])]
    if s.get("cards"):
        out.append('<div class="cards">' + "".join(f'<div><b>{e(c.get("label"))}</b><span>{e(c.get("text"))}</span></div>' for c in s["cards"]) + "</div>")
    bullets = (s.get("list") or []) + (s.get("findings") or [])
    if bullets:
        out.append("<ul>" + "".join(f"<li>{e(b)}</li>" for b in bullets) + "</ul>")
    out.append(case_viz.render(s.get("viz")))
    if s.get("slipbook"):
        out.append(slipbook(s["slipbook"]))
    out.append(stats(s.get("stats")))
    out.append(gallery(s.get("images"), s.get("layout")))
    if s.get("longform"):  # a tall presentation board, split into slices and stacked seamlessly
        out.append('<div class="longform">' + "".join(f'<img src="{e(x)}" alt="" loading="lazy">' for x in s["longform"]) + "</div>")
    if s.get("links"):
        out.append('<p class="links">' + "".join(f'<a class="btn" href="{e(l["href"])}" target="_blank" rel="noopener">{e(l["label"])} ↗</a>' for l in s["links"]) + "</p>")
    q = s.get("quote")
    if q:
        out.append(f'<blockquote>“{e(q["text"])}”<cite>{e(q.get("author"))}{(" · " + e(q.get("role"))) if q.get("role") else ""}</cite></blockquote>')
    out.append("</section>")
    return "\n".join(x for x in out if x)


def words(p):
    t = p.get("summary", "") + " " + " ".join(" ".join(s.get("body", []) + (s.get("list") or []) + [c.get("text", "") for c in (s.get("cards") or [])]) for s in p["sections"])
    return len(re.findall(r"\w+", t))


def sidebar(cur, by):
    groups = []
    for slug in ORDER:
        if slug not in by:
            continue
        on = slug == cur["slug"]
        chapters = ""
        if on:
            chapters = '<div class="nav-chapters">' + "".join(
                (f'<span class="nav-part">{e(s["part"]["n"])} · {e(s["part"]["name"])}</span>' if s.get("part") else "")
                + f'<a class="nav-link" href="#{e(s["id"])}" data-spy="{e(s["id"])}">{e(s["heading"])}</a>' for s in cur["sections"]) + "</div>"
        groups.append(f'<div class="nav-group{" is-open" if on else ""}"><a class="nav-group-title" href="/work/{slug}.html"><i></i>{e(SHORT.get(slug, by[slug]["name"]))}</a>{chapters}</div>')
    grid = '<svg width="30" height="14" viewBox="0 0 30 14" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="7.5" height="13" rx="1"/><rect x="11.25" y=".5" width="7.5" height="13" rx="1"/><rect x="22" y=".5" width="7.5" height="13" rx="1"/></svg>'
    return f"""<aside class="side" aria-label="Case studies">
  <div class="side-full">
    <a class="brand" href="/"><span class="brand-mark">{MARK}</span><span class="brand-title">Saket’s<br>Work</span></a>
    <h2 class="collection">Selected Case Studies</h2>
    <nav class="nav">{''.join(groups)}</nav>
    <a class="nav-all" href="/work/">{grid}All projects</a>
    <div class="side-foot"><a href="/">Home</a><a href="/assets/saket-raushan-resume.pdf?v=202612132355" target="_blank" rel="noopener">Resume</a></div>
  </div>
  <div class="side-rail">
    <a class="brand-mark" href="/" aria-label="Home">{MARK}</a>
    <div class="rail-mid"><div class="rail-lines" aria-hidden="true">{''.join('<i></i>' for _ in cur['sections'][:5])}</div>
    <a class="rail-all" href="/work/" aria-label="All projects">{grid}</a></div>
  </div>
  <button class="rail-search" type="button" aria-label="Search case studies" aria-keyshortcuts="/ Meta+K"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4"/></svg></button>
  <span class="rail-div" aria-hidden="true"></span>
  <a class="side-toggle" href="/" aria-label="Back to saketraushan.com"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 3v12M15 9H6m3-4L5 9l4 4"/></svg></a>
</aside>"""


def page(p, by, nxt):
    url = f"{SITE}/work/{p['slug']}.html"
    mins = max(1, round(words(p) / 200))
    meta = [("Role", p.get("role", "").split(";")[0]), ("Client", p.get("client")), ("Years", p.get("years")), ("Outcome", (p["metric"]["value"] + " " + p["metric"]["caption"]) if p.get("metric") else None)]
    meta_html = "".join(f"<div><span>{k}</span>{e(v)}</div>" for k, v in meta if v)
    tags = "".join(f"<span>{e(t)}</span>" for t in p.get("tags", []))
    cover = f'<figure class="cover"><img class="zoom" src="{e(p["cover"])}" alt="{e(p["name"])}"></figure>' if p.get("cover") else ""
    body = "\n".join(section(s, i == 0) for i, s in enumerate(p["sections"]))
    nxt_html = (f'<a class="next" href="/work/{e(nxt)}.html"><span>Next case study</span><b>{e(by[nxt]["name"])} →</b></a>') if nxt else ""
    share_x = f"https://twitter.com/intent/tweet?url={url}&text={html.escape(p['name'])}"
    share_in = f"https://www.linkedin.com/sharing/share-offsite/?url={url}"
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{e(p['name'])} — Saket Raushan</title>
  <meta name="description" content="{e(p.get('summary'))}">
  <meta property="og:title" content="{e(p['name'])} — Saket Raushan">
  <meta property="og:description" content="{e(p.get('summary'))}">
  <meta property="og:image" content="{SITE}{e(p.get('cover') or '')}">
  <meta name="theme-color" content="#fafafa">
  <link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,600;6..72,700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/case.css">
</head>
<body>
{sidebar(p, by)}
<main class="main">
  <a class="top-cta" href="/#contact"><span class="brand-mark">{MARK}</span><span><small>Get in touch with</small>Saket Raushan</span></a>
  <article class="article">
    <h1>{e(p['name'])}</h1>
    <div class="meta-line">
      <span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="8" cy="8" r="6.3"/><path d="M8 4.5V8l2.4 1.6"/></svg>{mins}min read</span>
      <button type="button" class="copy-link" data-url="{e(url)}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M6.6 9.4a3 3 0 0 0 4.2 0l2.1-2.1a3 3 0 0 0-4.2-4.2l-.9.9M9.4 6.6a3 3 0 0 0-4.2 0L3.1 8.7a3 3 0 0 0 4.2 4.2l.9-.9"/></svg><span>Get link</span></button>
      <span class="share">Share <a href="{e(share_x)}" target="_blank" rel="noopener" aria-label="Share on X"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M12.2 1.5h2.2l-4.8 5.5 5.6 7.5h-4.4L7.4 10l-3.9 4.5H1.3l5.1-5.9L1 1.5h4.5l3.1 4.1zm-.8 11.7h1.2L4.7 2.7H3.4z"/></svg></a><a href="{e(share_in)}" target="_blank" rel="noopener" aria-label="Share on LinkedIn"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M2 1.5h12a.5.5 0 0 1 .5.5v12a.5.5 0 0 1-.5.5H2a.5.5 0 0 1-.5-.5V2a.5.5 0 0 1 .5-.5zm2.3 5V12h1.8V6.5zm.9-2.8a1 1 0 1 0 0 2.1 1 1 0 0 0 0-2.1zM7.4 6.5V12h1.8V9.3c0-.8.2-1.4 1.1-1.4.8 0 .9.7.9 1.4V12H13V9c0-1.6-.4-2.7-2.2-2.7-.9 0-1.5.5-1.7.9V6.5z"/></svg></a></span>
    </div>
    <div class="callout">
      <p class="callout-title">{e(p.get('client'))} · {e(p.get('years') or (p.get('tags') or [''])[0])}</p>
      <p class="callout-text">{e(p.get('summary'))}</p>
      <a class="btn" href="/#contact">Get in touch</a>
    </div>
    {cover}
    {body}
    {nxt_html}
  </article>
  <footer class="foot"><span>© <span data-year>2026</span> Saket Raushan</span><a href="/">Home</a><a href="/work/">All projects</a><a href="/template/">Portfolio template</a></footer>
</main>
<div class="lightbox" aria-hidden="true"><img alt=""></div>
<div class="search" hidden role="dialog" aria-modal="true" aria-label="Search case studies">
  <div class="search-box">
    <label class="search-head"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4"/></svg><input type="search" placeholder="Search case studies" autocomplete="off" spellcheck="false" aria-controls="search-results"><kbd>Esc</kbd></label>
    <div class="search-results" id="search-results" role="listbox"></div>
  </div>
</div>
<div class="toast" role="status" aria-live="polite">Link copied</div>
<script src="/js/case.js"></script>
<script src="/js/slipbook.js"></script>
<script src="/js/gallery.js"></script>
</body>
</html>
"""


def main():
    data = json.load(open(os.path.join(ROOT, "content/projects.json")))
    by = {p["slug"]: p for p in data}
    want = sys.argv[1:] or [s for s in ORDER if s in by]
    for slug in want:
        i = ORDER.index(slug) if slug in ORDER else -1
        nxt = ORDER[(i + 1) % len(ORDER)] if i >= 0 else None
        out = os.path.join(ROOT, "work", slug + ".html")
        open(out, "w").write(page(by[slug], by, nxt))
        print("wrote", out)
    # search index for the sidebar search: one entry per section of every published case study
    index = []
    for slug in [s for s in ORDER if s in by]:
        p = by[slug]
        label = SHORT.get(slug, p["name"])
        index.append({"href": f"/work/{slug}.html", "project": label, "title": p["name"], "text": p.get("summary", "")})
        for s in p["sections"]:
            text = " ".join(s.get("body", []) + (s.get("list") or []) + [f'{c.get("label", "")}: {c.get("text", "")}' for c in (s.get("cards") or [])])
            text = (text + " " + case_viz.text(s.get("viz"))).strip()
            index.append({"href": f"/work/{slug}.html#{s['id']}", "project": label, "title": s.get("title") or s["heading"], "text": text})
    out = os.path.join(ROOT, "work", "search.json")
    open(out, "w").write(json.dumps(index, ensure_ascii=False))
    print("wrote", out)


if __name__ == "__main__":
    main()
