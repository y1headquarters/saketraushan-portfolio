#!/usr/bin/env python3
"""Build work/<slug>.html case-study pages from content/projects.json.

Usage:  python3 tools/build_case_studies.py [slug ...]
(no args = every project except the hand-written Y1 page)
"""
import html, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = {"y1-financial-identity"}  # Y1 has its own hand-written page (work/y1.html)
ORDER = ["raushco", "car-subscription", "contactless-retail", "customer-purchase-account"]
TITLES = {}

e = lambda s: html.escape(str(s or ""), quote=True)


def gallery(images):
    if not images:
        return ""
    wide = all(not im["src"].split("/")[-1].startswith(("ui-", "screen")) for im in images) and (len(images) <= 3 or "raushco-brand" in images[0]["src"])
    figs = "".join(
        f'<figure><img src="{e(im["src"])}" alt="{e(im.get("caption") or "")}" loading="lazy">'
        + (f'<figcaption>{e(im["caption"])}</figcaption>' if im.get("caption") else "")
        + "</figure>"
        for im in images
    )
    return f'<div class="gallery {"wide" if wide else ""} rv">{figs}</div>'


def stats(rows):
    if not rows:
        return ""
    cells = "".join(f'<div><b>{e(r["value"])}</b><span>{e(r["caption"])}</span></div>' for r in rows)
    return f'<div class="statrow n{min(len(rows), 4)} rv">{cells}</div>'


def section(i, s):
    body = "".join(f"<p>{e(p)}</p>" for p in s.get("body", []))
    cards = s.get("cards") or []
    if cards:
        body += '<div class="cards-3">' + "".join(f'<div><b>{e(c.get("label"))}</b><span>{e(c.get("text"))}</span></div>' for c in cards) + "</div>"
    bullets = (s.get("list") or []) + (s.get("findings") or [])
    if bullets:
        body += "<ul>" + "".join(f"<li>{e(b)}</li>" for b in bullets) + "</ul>"
    if s.get("note"):
        body += f'<p class="credit-note">{e(s["note"])} <a href="https://surbhisingh.me/" target="_blank" rel="noopener">surbhisingh.me ↗</a></p>'
    if s.get("slipbook"):
        srcs = json.dumps(s["slipbook"]).replace('"', "&quot;")
        body += (f'<div class="slipbook rv" data-slipbook="{srcs}" tabindex="0" role="group" aria-label="Raushco deposit slip book — use arrow keys to flip">'
                 '<div class="sb-stage"><div class="sb-book"><div class="sb-binding"></div></div></div>'
                 '<div class="sb-ui"><button type="button" class="sb-prev" aria-label="Previous slip"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 11V3M3 7l4-4 4 4"/></svg></button>'
                 '<span class="sb-count">01 / 18</span>'
                 '<button type="button" class="sb-next" aria-label="Next slip"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 3v8M3 7l4 4 4-4"/></svg></button></div>'
                 '<span class="sb-hint">Tap or swipe up to flip</span></div>')
    q = s.get("quote")
    quote = ""
    if q:
        quote = f'<blockquote class="quote rv">“{e(q["text"])}”<cite>{e(q.get("author"))}{(" · " + e(q.get("role"))) if q.get("role") else ""}</cite></blockquote>'
    return f"""
  <section class="cs-sec" id="{e(s['id'])}">
    <aside><span class="sec-num">{i:02d}</span> <span class="sec-label">{e(s['heading'])}</span></aside>
    <div>
      <div class="rv"><h2>{e(s.get('title') or s['heading'])}</h2>{body}</div>
      {stats(s.get('stats'))}
      {gallery(s.get('images'))}
      {quote}
    </div>
  </section>"""


def page(p, nxt):
    meta = [("Role", p.get("role", "").split(";")[0]), ("Client", p.get("client")), ("Tools", p.get("tools")), ("Outcome", (p["metric"]["value"] + " " + p["metric"]["caption"]) if p.get("metric") else None)]
    meta_html = "".join(f"<div><span>{k}</span>{e(v)}</div>" for k, v in meta if v)
    tags = "".join(f'<span class="tag">{e(t)}</span>' for t in p.get("tags", []))
    secs = "".join(section(i + 1, s) for i, s in enumerate(p["sections"]))
    nav = "".join(f'<a class="opt" data-sec="{e(s["id"])}" href="#{e(s["id"])}">{e(s["heading"])}</a>' for s in p["sections"][:5])
    cover = f'<div class="cs-cover-img rv"><img class="zoom" src="{e(p["cover"])}" alt="{e(p["name"])}"></div>' if p.get("cover") else ""
    nxt_html = f'<a class="next-cs" href="/work/{e(nxt[0])}.html"><span>Next case study</span><b>{e(nxt[1])} →</b></a>' if nxt else ""
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{e(p['name'])} — Saket Raushan</title>
  <meta name="description" content="{e(p.get('summary'))}">
  <meta property="og:image" content="https://saketraushan.com{e(p.get('cover') or '')}">
  <meta name="theme-color" content="#fbfbf9">
  <link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Geist+Mono:wght@300;400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/site.css">
</head>
<body>
<header class="topbar">
  <a class="name" href="/">Saket Raushan</a>
  <span class="topright"><span class="role">Case study · {e(p.get('client'))}</span><a class="tpl-link" href="/assets/saket-raushan-resume.pdf" target="_blank" rel="noopener">Resume ↗</a></span>
</header>
<main class="wrap">
  <section class="cs-hero" id="top">
    <a class="back-link" href="/#projects">← All work</a>
    <div class="tags rv">{tags}</div>
    <h1 class="split">{e(p['name'])}</h1>
    <p class="lede rv">{e(p.get('summary'))}</p>
    <div class="meta-row rv">{meta_html}</div>
  </section>
  {cover}
  {secs}
  {nxt_html}
</main>
<footer class="foot">
  <div class="foot-grid" aria-hidden="true"></div>
  <div class="foot-cells" aria-hidden="true"></div>
  <div class="wrap">
    <p class="foot-name">Saket Raushan</p>
    <div class="foot-meta"><span>© <span data-year>2026</span> · All rights reserved.</span><span>India</span><a href="/template/">Portfolio template ↗</a><a href="/">Home ↗</a></div>
  </div>
</footer>
<nav class="pillnav" aria-label="Case study sections">
  <a class="logo-dot" href="/" aria-label="Home"><svg width="16" height="16" viewBox="0 0 32 32"><g fill="#fff"><rect x="12.23" y="5.85" width="11.8" height="3.3" rx="1.1"/><rect x="7.98" y="10.1" width="3.3" height="3.3" rx="1.1"/><rect x="12.23" y="14.35" width="7.55" height="3.3" rx="1.1"/><rect x="20.73" y="18.6" width="3.3" height="3.3" rx="1.1"/><rect x="7.98" y="22.85" width="11.8" height="3.3" rx="1.1"/></g></svg></a>
  {nav}
  <span class="pct opt">0%</span>
  <a class="cta" href="/#contact">Get in Touch</a>
</nav>
<div class="lightbox" aria-hidden="true"><img alt=""></div>
<script src="/js/site.js"></script>
<script src="/js/slipbook.js"></script>
<script src="/js/gallery.js"></script>
</body>
</html>
"""


def main():
    data = json.load(open(os.path.join(ROOT, "content/projects.json")))
    by = {p["slug"]: p for p in data}
    want = sys.argv[1:] or [p["slug"] for p in data if p["slug"] not in SKIP]
    for slug in want:
        p = by[slug]
        i = ORDER.index(slug) if slug in ORDER else -1
        ns = ORDER[(i + 1) % len(ORDER)] if i >= 0 else None
        nxt = (ns, TITLES.get(ns) or by[ns]["name"]) if ns else None
        out = os.path.join(ROOT, "work", slug + ".html")
        open(out, "w").write(page(p, nxt))
        print("wrote", out)


if __name__ == "__main__":
    main()
