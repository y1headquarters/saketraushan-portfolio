#!/usr/bin/env python3
"""Assemble index.html from partials/*.html (section order below). Run after editing any partial."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = set(filter(None, os.environ.get("SKIP", "").split(",")))
ORDER = ["hero", "mission", "projects", "how-i-work", "services", "about", "trusted", "contact", "footer", "nav"]
ORDER = [n for n in ORDER if n not in SKIP]
CSS = ["base"] + ORDER
head = open(os.path.join(ROOT, "partials/_head.html")).read()
links = "\n".join(f'  <link rel="stylesheet" href="/css/s/{n}.css">' if n != "base" else '  <link rel="stylesheet" href="/css/base.css">' for n in CSS if n == "base" or os.path.exists(os.path.join(ROOT, f"css/s/{n}.css")))
body = []
for n in ORDER:
    p = os.path.join(ROOT, f"partials/{n}.html")
    if os.path.exists(p):
        body.append(f"<!-- ===== {n} ===== -->\n" + open(p).read().strip())
scripts = "\n".join(f'<script src="/js/s/{n}.js" defer></script>' for n in ORDER if os.path.exists(os.path.join(ROOT, f"js/s/{n}.js")))
html = head.replace("<!--CSS-->", links) + "\n<main>\n" + "\n\n".join(b for b in body if "===== footer" not in b and "===== nav" not in b) + "\n</main>\n" + "\n\n".join(b for b in body if "===== footer" in b or "===== nav" in b) + f"""

<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="/js/main.js"></script>
{scripts}
</body>
</html>
"""
open(os.path.join(ROOT, "index.html"), "w").write(html)
print("index.html built from", [n for n in ORDER if os.path.exists(os.path.join(ROOT, f"partials/{n}.html"))])
