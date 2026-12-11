/* HERO + TUNNEL
   - intro: headline/lede/CTA rise out of a blur, cursor tags fade in
   - rolling word in the pill (letter roll + pill width), cursor tags pick a word, tags are draggable
   - tile ring: tiles ride an ellipse sized to clear the copy, drift slowly, grow near the pointer
   - scroll (sticky stage): copy lifts away, stage goes dark, tiles regroup around the experience lines,
     then everything spreads out and fades as the next section arrives */
(() => {
  const root = document.getElementById('hero');
  if (!root || !window.gsap) return;
  const SR = window.SR || { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const reduce = !!SR.reduce;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- easing (cubic-bezier, solved numerically) ---------- */
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const err = X(t) - x;
        if (Math.abs(err) < 1e-6) return Y(t);
        const d = dX(t);
        if (Math.abs(d) < 1e-6) break;
        t -= err / d;
      }
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 30; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return Y(t);
    };
  }
  const EASE = { out: bezier(0.22, 1, 0.36, 1), inOut: bezier(0.65, 0, 0.35, 1), expo: bezier(0.16, 1, 0.3, 1) };
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TAU = Math.PI * 2;
  const angle = (x, y) => (Math.atan2(y, x) + TAU) % TAU;

  /* ======================================================================
     TUNNEL
     ====================================================================== */
  const CFG = {
    period: 150, size: 0.122, flatScale: 1.3, squareScale: 1.12,
    rings: [{ out: 0, size: 1, shift: 0 }, { out: 1.2, size: 1.22, shift: 0.5 }],
    aspect: { min: 0.8, max: 1.45, wide: 1.75 },
    clear: { want: 130, min: 40 }, keep: 0.5,
    compact: { full: 1020, min: 0.8 },
    narrow: { clear: 48, top: 80 },
    rest: { spread: 1.1, scale: 0.9 },
    intro: { duration: 1.9, sweep: 0.75, delay: 0.15, outerDelay: 0.14, radius: 0.6 },
    xp: {
      until: 0.9, copyOut: [0, 0.2], copyRise: 70, dark: [0.02, 0.3], field: [0.03, 0.52], stagger: 0.16, scale: 0.8,
      textIn: [0.3, 0.58], exit: [0.68, 1], exitSpread: 0.55, textOut: [0.8, 1], float: 6, far: 0.6, clear: 44,
      // slot layout around the lines: [x, y] in half-stage units, z = apparent depth (px at 1440)
      inner: [[0.72, -0.3, -420], [0.66, 0.4, -560], [0.36, 0.66, -300], [-0.04, 0.74, -620], [-0.38, 0.62, -420], [-0.72, 0.3, -600], [-0.7, -0.24, -340], [-0.42, -0.66, -620], [-0.04, -0.72, -420], [0.34, -0.66, -640], [1.5, 0.08, -400], [-1.5, -0.06, -400]],
      outer: [[0.98, 0.04, 40], [0.82, 0.8, -60], [0.4, 1.02, 80], [-0.16, 0.98, -100], [-0.62, 0.92, 60], [-1, 0.46, -80], [-0.94, -0.3, 80], [-0.78, -0.92, -40], [-0.22, -1.02, 60], [0.3, -0.96, -120], [0.86, -0.78, 80], [1.5, -0.42, 0], [-1.5, 0.88, 0], [0.02, 1.5, 0]],
    },
    lookLerp: 0.06, lookCopy: 6,
    magnify: { grow: 0.35, sigma: 230, lerp: 0.14, fade: 0.25 },
    pause: { grace: 300, stop: 0.12, resume: 0.6 },
    radius: 7,
  };
  const PERSP = 1100; // virtual camera distance used for slot depths
  const SAMPLES = 720;

  // ellipse x-radius `rx`, y-radius 1, sampled with cumulative arc length (constant-speed travel)
  function makeCurve(rx) {
    const xs = new Float32Array(SAMPLES + 1), ys = new Float32Array(SAMPLES + 1), ss = new Float32Array(SAMPLES + 1);
    let len = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const a = (i / SAMPLES) * TAU;
      xs[i] = rx * Math.cos(a); ys[i] = Math.sin(a);
      if (i) len += Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
      ss[i] = len;
    }
    return { len, xs, ys, ss };
  }
  function curveAt(c, s) {
    s = ((s % c.len) + c.len) % c.len;
    let lo = 0, hi = SAMPLES;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c.ss[mid] <= s) lo = mid; else hi = mid; }
    const f = (s - c.ss[lo]) / (c.ss[hi] - c.ss[lo] || 1);
    return [c.xs[lo] + (c.xs[hi] - c.xs[lo]) * f, c.ys[lo] + (c.ys[hi] - c.ys[lo]) * f];
  }

  const stage = root.querySelector('[data-tun-stage]');
  const world = root.querySelector('[data-tun-world]');
  const copy = root.querySelector('[data-tun-copy]');
  const xp = root.querySelector('[data-tun-xp]');
  const dark = root.querySelector('[data-tun-dark]');
  const edges = root.querySelector('[data-tun-edges]');
  if (reduce) root.classList.add('is-static');

  const tileEls = [...root.querySelectorAll('[data-tun-tile]')];
  const ringOf = (el) => Math.min(CFG.rings.length - 1, Number(el.dataset.ring) || 0);
  const tiles = tileEls.map((el, k) => ({
    el, wrap: el.parentElement, ring: ringOf(el), i: Number(el.dataset.i) || 0,
    n: tileEls.filter((o) => ringOf(o) === ringOf(el)).length,
    ar: Number(el.dataset.ar) || 1, w: 0, h: 0, z: 0,
    intro: { v: reduce ? 1 : 0 }, pose: [0, 0, 1], slot: null,
    lag: ((k * 7) % tileEls.length) / tileEls.length,
    lastT: '', lastO: '', lastR: '',
  }));
  const xpShrink = CFG.xp.scale / CFG.flatScale;
  const sqScale = (ar) => (ar === 1 ? CFG.squareScale : 1);

  let hx = 720, hy = 450, L = 1, base = 144, ringR = 340, curve = makeCurve(1);
  let drift = 0, time = 0, progress = 0, field = 0, exitP = 0;
  let slots = [[], []];
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const mag = { x: 0, y: 0, tx: 0, ty: 0, want: false, on: 0 };
  const hover = { target: null, over: null, pause: 0, timer: 0 };
  let worldT = '', copyT = '', copyO = '-', xpO = '', edgeK = '';

  // experience lines: each word (and each kept group / pill) reveals on its own
  let xpTl = null, xpP = -1;
  function splitWords(el, out) {
    for (const node of [...el.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        for (const part of (node.textContent || '').split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) frag.append(document.createTextNode(part));
          else { const s = document.createElement('span'); s.className = 'tun__w'; s.textContent = part; frag.append(s); out.push(s); }
        }
        node.replaceWith(frag);
      } else if (node instanceof HTMLElement) {
        if (node.matches('.tun__keep, .tun__pill')) out.push(node);
        else if (!node.matches('br, .sr-only')) splitWords(node, out);
      }
    }
    return out;
  }
  if (xp && !reduce) {
    const words = [...xp.querySelectorAll('[data-tun-line]')].flatMap((l) => splitWords(l, []));
    xpTl = gsap.timeline({ paused: true }).fromTo(words, { autoAlpha: 0, y: 12, filter: 'blur(8px)' },
      { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.5, ease: EASE.out, stagger: 0.035 }, 0);
    xp.style.visibility = 'visible';
  }
  // popovers stay inside the viewport
  if (xp) for (const host of xp.querySelectorAll('.tun__hint, .tun__pill-more')) {
    const pop = host.querySelector(':scope > .tun__pop');
    if (!pop) continue;
    const place = () => {
      const r = host.getBoundingClientRect(), w = pop.offsetWidth, left = r.left + r.width / 2 - w / 2;
      const max = Math.max(16, document.documentElement.clientWidth - 16 - w);
      pop.style.setProperty('--nudge', `${Math.round(clamp(left, 16, max) - left)}px`);
    };
    host.addEventListener('pointerenter', place);
    host.addEventListener('focusin', place);
  }

  function copyRects() {
    if (!copy) return [];
    const c = copy.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    return [...copy.querySelectorAll('.hero__title, .hero__lede, .hero__cta')].filter((e) => e.offsetWidth).map((e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left - cx, t: r.top - cy, r: r.right - cx, b: r.bottom - cy };
    });
  }

  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight, sr = stage.getBoundingClientRect();
    hx = sr.width / 2 || vw / 2; hy = sr.height / 2 || vh / 2;
    const span = Math.min(Math.max(vw, vh), vh * 1.75);
    L = span / 1440;
    const k = vw >= 700 ? clamp(vh / CFG.compact.full, CFG.compact.min, 1) : 1;
    const ks = String(+k.toFixed(3));
    if (root.style.getPropertyValue('--k') !== ks) root.style.setProperty('--k', ks);
    const unit = CFG.size * span * CFG.flatScale;
    tiles.forEach((t) => {
      const ring = CFG.rings[t.ring];
      t.z = t.ar === 1 ? 0.5 : -0.5;
      t.w = unit * ring.size * Math.sqrt(t.ar) * ((PERSP - t.z) / PERSP) * sqScale(t.ar);
      t.h = t.w / t.ar;
      t.el.style.width = `${t.w.toFixed(1)}px`;
      t.lastT = '';
    });
    base = unit;

    // size the ring so the inner tiles clear the copy
    const rects = copyRects();
    const grow = (d) => rects.map((r) => ({ l: r.l - d, t: r.t - d, r: r.r + d, b: r.b + d }));
    const want = grow(CFG.clear.want * L);
    const extX = Math.max(0, ...want.map((r) => Math.max(-r.l, r.r)));
    const extY = Math.max(0, ...want.map((r) => Math.max(-r.t, r.b)));
    const halves = [...new Set(tiles.filter((t) => t.ring === 0).map((t) => t.ar))]
      .map((ar) => [(unit * Math.sqrt(ar) * sqScale(ar)) / 2, ((unit / Math.sqrt(ar)) * sqScale(ar)) / 2]);
    const clearAt = (c, scale, boxes) => {
      for (let i = 0; i < SAMPLES; i += 4) {
        const x = scale * c.xs[i], y = scale * c.ys[i];
        for (const [w2, h2] of halves) {
          if (Math.abs(x) - w2 >= hx || Math.abs(y) - h2 >= hy) continue; // fully off stage
          for (const b of boxes) if (x + w2 > b.l && x - w2 < b.r && y + h2 > b.t && y - h2 < b.b) return false;
        }
      }
      return true;
    };
    const minScale = (c, boxes) => {
      let lo = 40, hi = Math.max(vw, vh) * 2;
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (clearAt(c, m, boxes)) hi = m; else lo = m; }
      return hi;
    };
    const restH = Math.max(...halves.map(([, h2]) => h2)) * CFG.rest.scale;
    if (extX > hx) {
      // copy wider than the stage: a tall ring, tiles above and below the copy
      const boxes = grow(CFG.narrow.clear * L);
      const top = Math.max(0, ...boxes.map((b) => -b.t));
      const ry = Math.max(hy - restH - CFG.narrow.top * L, top + restH / CFG.rest.scale + 1);
      let lo = 1, hi = Math.max(vw, vh) * 4;
      for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (clearAt(makeCurve(m / ry), ry, boxes)) hi = m; else lo = m; }
      curve = makeCurve(hi / ry); ringR = ry;
    } else {
      const ey = extY + Math.max(...halves.map(([, h2]) => h2));
      let ex = extX;
      for (let i = 0; i < 6; i++) ex = extX + Math.max(...halves.map(([w2]) => w2));
      const aspect = clamp(ex / ey, CFG.aspect.min, CFG.aspect.max);
      curve = makeCurve(aspect);
      let r = minScale(curve, want) * CFG.rest.spread;
      const cap = hy + restH - CFG.keep * 2 * restH;
      if (r > cap) {
        curve = makeCurve(clamp((aspect * r) / cap, aspect, CFG.aspect.wide));
        r = Math.max(cap, minScale(curve, grow(CFG.clear.min * L)));
      }
      ringR = r;
    }
    if (xp) layoutSlots();
    frame();
  }

  // the field around the experience lines: slots pushed clear of the text block
  function layoutSlots() {
    const s = CFG.rest.scale * xpShrink, pad = CFG.xp.clear * L;
    const bw = xp.offsetWidth / 2 + pad, bh = xp.offsetHeight / 2 + pad;
    slots = [CFG.xp.inner, CFG.xp.outer].map((list, ring) => {
      const ts = tiles.filter((t) => t.ring === ring);
      const tw = Math.max(...ts.map((t) => t.w)) * s, th = Math.max(...ts.map((t) => t.h)) * s;
      return list.map(([fx, fy, fz]) => {
        const z = fz * L, persp = PERSP / (PERSP - z), w2 = (tw / 2) * persp, h2 = (th / 2) * persp;
        let x = fx * hx, y = fy * hy;
        if (Math.abs(x) < bw + w2 && Math.abs(y) < bh + h2) {
          const penX = bw + w2 - Math.abs(x);
          if (bh + h2 - Math.abs(y) <= penX) y = (y < 0 ? -1 : 1) * (bh + h2);
          else x = (x < 0 ? -1 : 1) * (bw + w2);
        }
        const farness = clamp01(-z / (700 * L));
        return { x, y, z, o: Math.abs(fx) > 1.2 || Math.abs(fy) > 1.2 ? 0 : 1 - farness * (1 - CFG.xp.far), a: angle(x, y) };
      }).sort((a, b) => a.a - b.a);
    });
  }

  // hand each tile the slot that keeps the ring's order with the least travel
  function assignSlots() {
    for (let ring = 0; ring < slots.length; ring++) {
      const R = CFG.rings[ring], list = slots[ring];
      const order = tiles.filter((t) => t.ring === ring).map((t) => {
        const [x, y] = curveAt(curve, ((t.i + R.shift) / t.n + drift) * curve.len);
        return { t, a: angle(x, y) };
      }).sort((a, b) => a.a - b.a);
      const n = Math.min(list.length, order.length);
      if (!n) continue;
      let best = 0, bestCost = Infinity;
      for (let off = 0; off < n; off++) {
        let cost = 0;
        for (let j = 0; j < n; j++) { const d = Math.abs(order[j].a - list[(j + off) % n].a) % TAU; cost += Math.min(d, TAU - d); }
        if (cost < bestCost) { bestCost = cost; best = off; }
      }
      order.forEach(({ t }, j) => (t.slot = j < n ? list[(j + best) % n] : null));
    }
  }

  const introDone = () => tiles.every((t) => t.intro.v >= 1);
  const canPick = () => exitP < 0.02 && introDone() && (field < 0.02 || (!!xp && field >= CFG.xp.field[1]));

  function frame() {
    const t = clamp01(progress / CFG.xp.until);
    field = t;
    const [e0, e1] = CFG.xp.exit;
    exitP = xp && !reduce ? clamp01((progress - e0) / (e1 - e0)) : 0;
    const [c0, c1] = CFG.xp.copyOut;
    const out = EASE.inOut(clamp01((t - c0) / (c1 - c0)));

    if (xp && xpTl) {
      const [i0, i1] = CFG.xp.textIn, p = clamp01((t - i0) / (i1 - i0));
      if (p !== xpP) { xpTl.progress(p); xpP = p; }
      const [o0, o1] = CFG.xp.textOut, r = EASE.inOut(clamp01((progress - o0) / (o1 - o0)));
      const key = r > 0 ? r.toFixed(3) : '';
      if (key !== xpO) {
        xpO = key;
        xp.style.opacity = r > 0 ? (1 - r).toFixed(3) : '';
        xp.style.filter = r > 0 ? `blur(${(r * 10).toFixed(2)}px)` : '';
        xp.style.transform = r > 0 ? `translate3d(0, ${(-r * 40).toFixed(1)}px, 0)` : '';
      }
      const inert = xpP < 0.5 || r > 0.5;
      if (xp.inert !== inert) xp.inert = inert;
      if (copy && copy.inert !== out > 0.5) copy.inert = out > 0.5;
    }

    let span = 0;
    if (xp) {
      const [d0, d1] = CFG.xp.dark, dk = EASE.inOut(clamp01((t - d0) / (d1 - d0))).toFixed(3);
      if (root.style.getPropertyValue('--dark') !== dk) { root.style.setProperty('--dark', dk); if (dark) dark.style.opacity = dk; }
      if (t <= 0.001 || !tiles[0].slot) assignSlots();
      span = CFG.xp.field[1] - CFG.xp.field[0] - CFG.xp.stagger;
      if (edges) {
        const [f0, f1] = CFG.xp.field, kk = (EASE.inOut(clamp01((t - f0) / (f1 - f0))) * (1 - exitP)).toFixed(3);
        if (kk !== edgeK) { edges.style.setProperty('--pb-k', kk); edgeK = kk; }
      }
    }

    tiles.forEach((tile, idx) => {
      const ring = CFG.rings[tile.ring];
      const r0 = ringR + ring.out * base;
      const [ux, uy] = curveAt(curve, ((tile.i + ring.shift) / tile.n + drift) * curve.len);
      const iv = tile.intro.v, rest = 1 - iv;
      const rad = r0 * (1 - (1 - CFG.intro.radius) * rest);
      let x = ux * rad, y = uy * rad, z = tile.z, op = 1;
      let scale = CFG.rest.scale * (1 - 0.3 * rest), shrink = 1;
      if (xp && tile.slot && t > CFG.xp.field[0]) {
        const m = EASE.inOut(clamp01((t - CFG.xp.field[0] - CFG.xp.stagger * tile.lag) / span));
        if (m > 0) {
          const fl = CFG.xp.float * L * m;
          const sx = tile.slot.x + Math.sin(time * 0.45 + idx * 1.7) * fl, sy = tile.slot.y + Math.cos(time * 0.37 + idx * 2.3) * fl;
          x += (sx - x) * m; y += (sy - y) * m;
          shrink *= 1 + (PERSP / (PERSP - tile.slot.z) - 1) * m;
          shrink *= 1 + (xpShrink - 1) * m;
          scale *= shrink;
          op *= 1 + (tile.slot.o - 1) * m;
        }
      }
      if (exitP > 0) {
        const m = EASE.inOut(clamp01(exitP * 1.35 - 0.35 * tile.lag));
        x *= 1 + CFG.xp.exitSpread * m; y *= 1 + CFG.xp.exitSpread * m;
        scale *= 1 - 0.2 * m; op *= 1 - m;
      }
      if (mag.on > 0.001) {
        const dx = x - mag.x, dy = y - mag.y, sg = CFG.magnify.sigma * L;
        const g = CFG.magnify.grow * mag.on * Math.exp(-(dx * dx + dy * dy) / (2 * sg * sg));
        scale *= 1 + g; z += g * 8;
      }
      const rr = (CFG.radius / shrink).toFixed(1);
      if (rr !== tile.lastR) { tile.el.style.borderRadius = `${rr}px`; tile.lastR = rr; }
      const tf = `translate3d(${(x - tile.w / 2).toFixed(1)}px, ${(y - tile.h / 2).toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      if (tf !== tile.lastT) { tile.wrap.style.transform = tf; tile.lastT = tf; }
      tile.pose[0] = x; tile.pose[1] = y; tile.pose[2] = scale;
      const o = Math.min(1, iv * 2.2) * op, os = o >= 1 ? '1' : o.toFixed(3);
      if (os !== tile.lastO) { tile.wrap.style.opacity = os; tile.lastO = os; }
    });

    const wt = `translate(${(-look.x * 8).toFixed(2)}px, ${(-look.y * 6).toFixed(2)}px)`;
    if (wt !== worldT) world.style.transform = worldT = wt;
    if (copy) {
      const rise = -(xp ? CFG.xp.copyRise : 0) * out;
      const ct = `translate3d(${(-look.x * CFG.lookCopy).toFixed(2)}px, ${(rise - look.y * CFG.lookCopy * 0.6).toFixed(2)}px, 0)`;
      if (ct !== copyT) copy.style.transform = copyT = ct;
      const ok = out > 0 ? out.toFixed(3) : '';
      if (ok !== copyO) {
        copyO = ok;
        copy.style.opacity = out > 0 ? (1 - out).toFixed(3) : '';
        copy.style.filter = out > 0 ? `blur(${(out * 12).toFixed(2)}px)` : '';
      }
    }
  }

  // brand bar: white or ink, whichever reads on whatever passes under it
  const inkEls = [...root.querySelectorAll('[data-tun-ink]')];
  const inkLight = inkEls.map(() => false);
  const lum = new Map();
  const luma = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  function updateInk() {
    if (!inkEls.length) return;
    const dv = parseFloat(root.style.getPropertyValue('--dark'));
    const dk = Number.isFinite(dv) ? dv : 0;
    const bg = 0.98 - 0.91 * dk;
    const boxes = tiles.map((t) => (+t.lastO > 0.01 ? t.el.getBoundingClientRect() : null));
    inkEls.forEach((el, n) => {
      const r = el.getBoundingClientRect(), area = r.width * r.height;
      if (!area) return;
      let cover = 0, acc = 0;
      tiles.forEach((t, j) => {
        const b = boxes[j];
        if (!b || cover >= 1) return;
        const w = Math.min(r.right, b.right) - Math.max(r.left, b.left), h = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
        if (w <= 0 || h <= 0) return;
        const share = Math.min(1 - cover, (w * h) / area) * +t.lastO;
        acc += share * (lum.get(t.el) ?? 0.5) * (1 - 0.25 * dk);
        cover += share;
      });
      const v = acc + (1 - cover) * bg;
      const light = inkLight[n] ? v < 0.56 : v < 0.44;
      if (light !== inkLight[n] || (!el.classList.contains('is-light') && !el.classList.contains('is-ink'))) {
        inkLight[n] = light;
        el.classList.toggle('is-light', light);
        el.classList.toggle('is-ink', !light);
      }
    });
  }
  tiles.forEach((t) => {
    const img = t.el.querySelector('img');
    if (!img) return;
    const probe = new Image();
    probe.src = img.currentSrc || img.src;
    probe.decode().then(() => {
      const c = document.createElement('canvas'); c.width = c.height = 12;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) return;
      g.drawImage(probe, 0, 0, 12, 12);
      const d = g.getImageData(0, 0, 12, 12).data;
      let s = 0;
      for (let i = 0; i < d.length; i += 4) s += luma(d[i], d[i + 1], d[i + 2]);
      lum.set(t.el, s / (d.length / 4));
      updateInk();
    }).catch(() => {});
  });

  // hovering a tile pauses the drift
  if (fine) {
    root.classList.add('is-pickable');
    tiles.forEach((t) => {
      t.el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        hover.over = t; clearTimeout(hover.timer);
        if (canPick()) hover.target = t;
      });
      t.el.addEventListener('pointerleave', () => {
        if (hover.over === t) hover.over = null;
        clearTimeout(hover.timer);
        hover.timer = setTimeout(() => { if (!hover.over) hover.target = null; }, CFG.pause.grace);
      });
    });
  }

  layout();
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
  document.fonts?.ready.then(layout);
  updateInk();

  let st = null;
  if (!reduce) {
    tiles.forEach((t) => gsap.to(t.intro, {
      v: 1, duration: CFG.intro.duration, ease: EASE.expo,
      delay: CFG.intro.delay + (t.i / t.n) * CFG.intro.sweep + t.ring * CFG.intro.outerDelay,
    }));
    if (window.ScrollTrigger) st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', onUpdate: (s) => (progress = s.progress) });
    if (fine) {
      window.addEventListener('pointermove', (e) => {
        look.tx = (e.clientX / window.innerWidth) * 2 - 1;
        look.ty = (e.clientY / window.innerHeight) * 2 - 1;
        const r = stage.getBoundingClientRect();
        mag.tx = e.clientX - r.left - hx; mag.ty = e.clientY - r.top - hy;
        const was = mag.want;
        mag.want = e.clientY >= r.top && e.clientY <= r.bottom;
        if (mag.want && !was && mag.on < 0.01) { mag.x = mag.tx; mag.y = mag.ty; }
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { look.tx = 0; look.ty = 0; mag.want = false; });
    }
    let visible = true, lastInk = -1;
    new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(stage);
    gsap.ticker.add((_, delta) => {
      if (!visible) return;
      if (st) progress = st.progress;
      if (time - lastInk >= 0.12) { lastInk = time; updateInk(); }
      const dt = Math.min(delta, 100) / 1000;
      time += dt;
      if (hover.target && !canPick()) hover.target = null;
      const want = hover.target ? 1 : 0;
      hover.pause += (want - hover.pause) * (1 - Math.exp(-dt / (want ? CFG.pause.stop : CFG.pause.resume)));
      const hold = Math.max(hover.pause, xp ? clamp01(field / 0.04) : 0);
      drift = (drift + (dt / CFG.period) * (1 - hold)) % 1;
      look.x += (look.tx - look.x) * CFG.lookLerp; look.y += (look.ty - look.y) * CFG.lookLerp;
      mag.x += (mag.tx - mag.x) * CFG.magnify.lerp; mag.y += (mag.ty - mag.y) * CFG.magnify.lerp;
      const on = mag.want && exitP < 0.02 && field < 0.02 && introDone() ? 1 : 0;
      mag.on += (on - mag.on) * (1 - Math.exp(-dt / CFG.magnify.fade));
      frame();
    });
  }

  /* ======================================================================
     HEADLINE: rolling word + cursor tags
     ====================================================================== */
  const title = root.querySelector('.hero__title');
  const pill = root.querySelector('.hero__pill');
  const pillText = root.querySelector('.hero__pill-text');
  const icon = root.querySelector('.hero__pill-icon');
  const cursors = [...root.querySelectorAll('.hero__cursor')];
  const words = [...root.querySelectorAll('.hero__word')].map((el) => {
    const chars = [];
    if (!reduce) {
      const text = el.textContent; el.textContent = '';
      for (const ch of text) {
        if (ch === ' ') { el.append(' '); continue; }
        const s = document.createElement('span'); s.className = 'hero__char'; s.textContent = ch; el.append(s); chars.push(s);
      }
    }
    return { el, chars, who: el.dataset.cursor };
  });
  const STEP = 1.5; // seconds a word rests before the next one rolls in
  let cur = 0, swapTl = null, queued = null, started = false, timer = null;
  const holds = new Set();
  const setActive = (who) => cursors.forEach((c) => c.classList.toggle('is-active', c.dataset.cursor === who));
  const hold = (why, on) => { on ? holds.add(why) : holds.delete(why); holds.size ? timer?.pause() : timer?.resume(); };
  const schedule = () => {
    if (!started) return;
    timer?.kill();
    timer = gsap.delayedCall(STEP, () => swapTl || swap((cur + 1) % words.length));
    if (holds.size) timer.pause();
  };
  setActive(words[0]?.who);

  function swap(next) {
    timer?.kill();
    const a = words[cur], b = words[next];
    cur = next;
    if (reduce) { a.el.classList.add('is-hidden'); b.el.classList.remove('is-hidden'); setActive(b.who); return; }
    const w0 = pillText.getBoundingClientRect().width;
    const w1 = w0 - a.el.getBoundingClientRect().width + b.el.getBoundingClientRect().width;
    pillText.style.width = `${w0}px`;
    gsap.set(b.chars, { yPercent: 110, opacity: 0 });
    a.el.classList.add('is-out');
    b.el.classList.remove('is-hidden'); b.el.classList.add('is-out');
    swapTl = gsap.timeline({
      onComplete: () => {
        a.el.classList.replace('is-out', 'is-hidden');
        b.el.classList.remove('is-out');
        pillText.style.width = '';
        gsap.set(a.chars, { clearProps: 'transform,opacity' });
        swapTl = null;
        const q = queued; queued = null;
        if (q !== null && q !== cur) swap(q); else schedule();
      },
    })
      .to(a.chars, { yPercent: -110, opacity: 0, duration: 0.35, ease: EASE.inOut, stagger: 0.012 }, 0)
      .to(icon, { scale: 0.93, duration: 0.28, ease: EASE.inOut }, 0.06)
      .to(icon, { scale: 1, duration: 0.6, ease: EASE.out, clearProps: 'transform' }, 0.34)
      .to(pillText, { width: w1, duration: 0.7, ease: EASE.inOut }, 0.16)
      .call(() => setActive(b.who), [], 0.32)
      .to(b.chars, { yPercent: 0, opacity: 1, duration: 0.6, ease: EASE.expo, stagger: 0.02 }, 0.42);
  }
  function show(who) {
    const target = words.findIndex((w) => w.who === who);
    if (target < 0) return;
    if (swapTl) {
      if (words[cur].who === who) { queued = null; return; }
      queued = target; swapTl.timeScale(3);
    } else if (words[cur].who === who) { setActive(who); schedule(); }
    else swap(target);
  }
  function startRoll() {
    started = true;
    new IntersectionObserver(([en]) => hold('offscreen', !en.isIntersecting)).observe(pill);
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    title.addEventListener('pointerenter', () => hold('hover', true));
    title.addEventListener('pointerleave', () => hold('hover', false));
    title.addEventListener('focusin', () => hold('focus', true));
    title.addEventListener('focusout', () => hold('focus', false));
    hold('hidden', document.hidden);
    if (!swapTl) schedule();
  }

  // cursor tags: click picks their word; on a fine pointer they can be dragged around the hero
  cursors.forEach((c) => {
    let dragged = false;
    c.addEventListener('click', (e) => { if (dragged && e.detail !== 0) { dragged = false; return; } show(c.dataset.cursor); });
    if (reduce || !fine || c.offsetParent === null) return;
    c.classList.add('is-draggable');
    let sx = 0, sy = 0, ox = 0, oy = 0, id = null, lastX = 0, lastY = 0, lastT = 0, vx = 0, vy = 0, moved = false;
    const bounds = () => {
      const h = root.getBoundingClientRect(), r = c.getBoundingClientRect();
      const x = gsap.getProperty(c, 'x'), y = gsap.getProperty(c, 'y');
      return { minX: x + (h.left - r.left), maxX: x + (h.right - r.right), minY: y + (h.top - r.top), maxY: y + (h.bottom - r.bottom) };
    };
    let lim = null;
    const resist = (v, a, b) => (v < a ? a + (v - a) * 0.2 : v > b ? b + (v - b) * 0.2 : v);
    c.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      id = e.pointerId; c.setPointerCapture(id);
      gsap.killTweensOf(c, 'x,y');
      sx = e.clientX; sy = e.clientY; ox = gsap.getProperty(c, 'x'); oy = gsap.getProperty(c, 'y');
      lastX = e.clientX; lastY = e.clientY; lastT = performance.now(); vx = vy = 0; moved = false; dragged = false;
      lim = bounds();
      c.classList.add('is-lifted'); c.style.zIndex = '6';
    });
    c.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = dragged = true;
      const now = performance.now(), dt = Math.max(1, now - lastT);
      vx = vx * 0.6 + ((e.clientX - lastX) / dt) * 0.4; vy = vy * 0.6 + ((e.clientY - lastY) / dt) * 0.4;
      lastX = e.clientX; lastY = e.clientY; lastT = now;
      gsap.set(c, { x: resist(ox + dx, lim.minX, lim.maxX), y: resist(oy + dy, lim.minY, lim.maxY) });
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null; c.classList.remove('is-lifted');
      if (!moved) return;
      const x = gsap.getProperty(c, 'x'), y = gsap.getProperty(c, 'y');
      const tx = clamp(x + vx * 220, lim.minX, lim.maxX), ty = clamp(y + vy * 220, lim.minY, lim.maxY);
      const dur = clamp(Math.hypot(tx - x, ty - y) / 900, 0.2, 1);
      gsap.to(c, { x: tx, y: ty, duration: dur, ease: EASE.out });
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
  });

  /* ---------- intro ---------- */
  const fadeIns = [...root.querySelectorAll('[data-hero-reveal]')];
  const tags = [...root.querySelectorAll('[data-hero-fade]')];
  let announced = false;
  const announce = () => { if (!announced) { announced = true; window.dispatchEvent(new CustomEvent('motion:intro-done')); } };
  if (reduce) { gsap.set([...fadeIns, ...tags], { autoAlpha: 1 }); announce(); return; }
  const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 800))]);
  fontsReady.then(() => {
    try {
      gsap.timeline({ onComplete: () => {} })
        .fromTo(fadeIns, { autoAlpha: 0, y: 16, filter: 'blur(14px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.1, ease: EASE.expo, clearProps: 'transform,filter' }, 0)
        .call(announce, [], 0.45)
        .fromTo(tags, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: EASE.out }, 0.3);
      startRoll();
    } catch (err) {
      gsap.set([...fadeIns, ...tags], { autoAlpha: 1, clearProps: 'transform,filter' });
      announce();
    }
  });
})();
