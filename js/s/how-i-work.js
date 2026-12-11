/* 03 · How I work — hover/focus/tap a card to light it; the art panel traces that card's drawing,
   the orange corner bracket travels to the card's corner, and settled art idles (float, pulse, flicker). */
(() => {
  const root = document.getElementById('how-i-work');
  const body = root?.querySelector('.hiw__body');
  if (!root || !body || !window.gsap) return;
  const SR = window.SR || { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, lenis: null };
  const ST = window.ScrollTrigger;
  const reduce = SR.reduce;
  const HOME = 'ai';
  const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));

  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t;
    const sy = (t) => ((ay * t + by) * t + cy) * t;
    const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-6 || !d) break; t -= e / d; }
      return sy(Math.min(1, Math.max(0, t)));
    };
  };
  const easeOut = bezier(0.22, 1, 0.36, 1);
  const easeInOut = bezier(0.65, 0, 0.35, 1);
  const easeExpo = bezier(0.16, 1, 0.3, 1);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const cosHalf = (t) => (1 - Math.cos(Math.PI * t)) / 2;
  const wave = (t, half) => (t <= 0 ? 0 : (1 - Math.cos((Math.PI * t) / half)) / 2);

  /* ---------- label scramble + reveals (only if nothing global did them) ---------- */
  const GLYPHS = '!#+?$%&*/<>=_0123456789';
  const scramble = (el, ms = 640) => {
    const text = el.dataset.scrambleText || el.textContent;
    const t0 = performance.now();
    cancelAnimationFrame(el._scr || 0);
    const frame = (now) => {
      const u = Math.min(1, (now - t0) / ms); const done = Math.floor(u * text.length); let s = '';
      for (let i = 0; i < text.length; i++) s += i < done || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = u >= 1 ? text : s;
      if (u < 1) el._scr = requestAnimationFrame(frame);
    };
    el._scr = requestAnimationFrame(frame);
  };
  $$('[data-scramble]').forEach((el) => {
    if (el.dataset.scrambleReady) return;
    el.dataset.scrambleReady = '1'; el.dataset.scrambleText = el.textContent;
    const w = el.getBoundingClientRect().width; if (w) el.style.minWidth = `${w}px`;
    if (reduce || !ST) return;
    ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => scramble(el) });
    (el.closest('[data-scramble-host]') || el).addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') scramble(el, 520); });
  });
  (() => {
    const els = $$('[data-reveal]').filter((e) => !e.dataset.revealReady);
    if (!els.length) return;
    els.forEach((e) => (e.dataset.revealReady = '1'));
    if (reduce || !ST) { gsap.set(els, { opacity: 1 }); return; }
    gsap.set(els, { opacity: 0, y: 16 });
    ST.batch(els, {
      start: 'top 92%', once: true,
      onEnter: (batch) => {
        const gone = batch.filter((e) => e.getBoundingClientRect().bottom < 0);
        if (gone.length) gsap.to(gone, { opacity: 1, y: 0, duration: 0, clearProps: 'transform' });
        const rest = batch.filter((e) => !gone.includes(e));
        if (rest.length) gsap.to(rest, { opacity: 1, y: 0, duration: 0.9, ease: easeExpo, clearProps: 'transform', stagger: { each: 0.06, amount: Math.min(0.3, 0.06 * (rest.length - 1)) } });
      },
    });
  })();

  const cards = $$('[data-hiw-card]');
  const variants = $$('[data-hiw-variant]');
  if (!cards.length) return;
  const mobile = matchMedia('(max-width: 640px)');

  /* ---------- on phones the art folds into the open card ---------- */
  const placeArt = (() => {
    const visual = root.querySelector('.hiw__visual');
    const parent = visual?.parentElement; const next = visual?.nextElementSibling;
    let slot = null;
    return (key) => {
      if (!visual || !parent) return;
      const target = mobile.matches ? root.querySelector(`[data-hiw-card="${key}"] [data-hiw-slot]`) : null;
      if (target === slot) return;
      if (slot && target) { const spacer = document.createElement('div'); spacer.style.height = `${visual.offsetHeight}px`; slot.append(spacer); setTimeout(() => spacer.remove(), 700); }
      if (target) target.append(visual); else parent.insertBefore(visual, next);
      slot = target;
      root.classList.toggle('is-folded', !!target);
    };
  })();
  placeArt(HOME);

  /* ---------- per-variant draw: strokes trace, fills fade, accents pop; ordered bottom-up ---------- */
  const DRAW = {
    stroke: { start: 0, spread: 0.3, dur: 0.48, ease: easeInOut },
    fill: { start: 0.3, spread: 0.26, dur: 0.3, ease: gsap.parseEase('power1.inOut') },
    accent: { start: 0.48, spread: 0.2, dur: 0.3, ease: easeOut },
  };
  const BACK_SPEED = 1.85, OVERLAP = 0.04;
  const ORANGE = 'rgb(255, 89, 0)', WHITE = 'rgb(255, 255, 255)';
  const MICRO = { fps: 30, float: { y: -4, half: 2.6 }, pulse: { floor: 0.5, half: 1.2, chase: 0.6 }, flicker: { every: 0.5, fade: 0.24, hold: 0.4, levels: [0.1, 0.5, 1] }, flow: 4, home: 0.45 };
  const lengthOf = (el) => { try { return el.getTotalLength(); } catch { const b = el.getBBox(); return 2 * (b.width + b.height); } };

  class Variant {
    constructor(el, art) {
      this.el = el; this.art = art; this.id = el.dataset.hiwVariant || '';
      this.t = 0; this.T = 1; this.parts = []; this.dashed = []; this.dots = []; this.tween = null; this.built = false;
      this.micro = null; this.returning = []; this.floatY = { y: 0 };
      this.cells = $$('[data-hiw~="flicker"] > i', el);
      this.cellDesign = this.cells.map((c) => parseFloat(c.style.opacity) || 1);
      this.render = this.render.bind(this);
    }
    part(kind, n, apply, stretch = 1) { const s = DRAW[kind]; const a = s.start + s.spread * n; this.parts.push({ a, b: a + s.dur * stretch, ease: s.ease, q: NaN, apply }); }
    build() {
      if (this.built) return; this.built = true;
      const box = this.art.getBoundingClientRect();
      const yOf = (e) => { const r = e.getBoundingClientRect(); return (r.top + r.height / 2 - box.top) / (box.height || 1); };
      const items = [];
      $$('svg.piece :is(path, rect, circle, line)', this.el).forEach((e) => {
        const cs = getComputedStyle(e);
        const stroke = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0;
        const fill = cs.fill !== 'none';
        items.push({ y: yOf(e), make: (n) => {
          if (stroke) { const acc = cs.stroke === ORANGE; const da = cs.strokeDasharray; if (da && da !== 'none') this.addDashed(e, da, acc ? 'accent' : 'stroke', n); else this.addStroke(e, acc ? 'accent' : 'stroke', n); }
          if (fill) this.addFill(e, parseFloat(cs.fillOpacity) || 1, cs.fill === ORANGE || (cs.fill === WHITE && !stroke) ? 'accent' : 'fill', n);
        } });
      });
      $$('[data-draw]', this.el).forEach((e) => {
        items.push({ y: yOf(e), make: (n) => this.addHtml(e, n) });
        if (e.dataset.hiw?.includes('pulse')) this.dots.push(e);
      });
      const ys = items.map((i) => i.y); const lo = Math.min(...ys); const span = Math.max(...ys) - lo || 1;
      items.forEach((i) => i.make(1 - (i.y - lo) / span));
      this.T = Math.ceil(Math.max(...this.parts.map((p) => p.b)) * 1000) / 1000;
    }
    addStroke(e, kind, n) {
      const L = lengthOf(e) + 1; const st = e.style;
      this.part(kind, n, (v) => { if (v >= 1) { st.removeProperty('stroke-dasharray'); st.removeProperty('stroke-dashoffset'); } else { st.strokeDasharray = `${r3(L)} ${r3(L)}`; st.strokeDashoffset = `${r3(L * (1 - v))}`; } });
    }
    addDashed(e, da, kind, n) {
      const seg = da.split(/[\s,]+/).map(parseFloat).filter((v) => v >= 0);
      const period = seg.reduce((a, b) => a + b, 0) * (seg.length % 2 ? 2 : 1);
      if (!period) return this.addStroke(e, kind, n);
      const L = lengthOf(e); const reps = Math.ceil(L / period) + 1; const run = reps * period;
      const unit = seg.length % 2 ? [...seg, ...seg] : seg;
      const arr = Array.from({ length: reps }, () => unit).flat(); arr[arr.length - 1] += L + period;
      const str = arr.map(r3).join(' ');
      const d = { el: e, period, phase: 0 }; this.dashed.push(d);
      const st = e.style;
      this.part(kind, n, (v) => {
        if (v >= 1) { st.removeProperty('stroke-dasharray'); if (d.phase) st.strokeDashoffset = `${r3(d.phase)}`; else st.removeProperty('stroke-dashoffset'); }
        else { st.strokeDasharray = str; st.strokeDashoffset = `${r3(v * d.phase + (1 - v) * run)}`; }
      });
    }
    addFill(e, fo, kind, n) { const st = e.style; this.part(kind, n, (v) => (v >= 1 ? st.removeProperty('fill-opacity') : (st.fillOpacity = `${r3(fo * v)}`))); }
    addHtml(e, n) {
      const st = e.style;
      switch (e.dataset.draw) {
        case 'tile':
          this.part('stroke', n, (v) => {
            if (v >= 1) { st.removeProperty('mask-image'); st.removeProperty('-webkit-mask-image'); }
            else { const m = `conic-gradient(from 135deg, #000 ${r3(v * 360)}deg, transparent 0)`; st.setProperty('mask-image', m); st.setProperty('-webkit-mask-image', m); }
          });
          this.part('fill', n, (v) => (v >= 1 ? st.removeProperty('--fill') : st.setProperty('--fill', `${r3(v)}`)));
          break;
        case 'dot': this.part('accent', n, (v) => (v >= 1 ? st.removeProperty('scale') : (st.scale = `${r3(v)}`))); break;
        case 'label': this.part('accent', n, (v) => (v >= 1 ? st.removeProperty('opacity') : (st.opacity = `${r3(v)}`))); break;
        case 'pixels': {
          const kids = Array.from(e.children);
          this.part('accent', n, (v) => kids.forEach((k, i) => { const p = clamp01((v - ((i % 8) / 7) * 0.55) / 0.45); if (v >= 1) k.style.removeProperty('scale'); else k.style.scale = `${r3(p)}`; }), 1.3);
          break;
        }
      }
    }
    render() {
      const t = this.t;
      this.el.style.visibility = t > 0 ? 'inherit' : 'hidden';
      if (t <= 0) return;
      for (const p of this.parts) { const v = t >= this.T ? 1 : p.ease(clamp01((t - p.a) / (p.b - p.a))); if (v !== p.q) { p.q = v; p.apply(v); } }
    }
    forward(delay = 0, done) {
      this.build(); this.tween?.kill();
      if (this.t >= this.T) { this.render(); done?.(); return; }
      this.tween = gsap.to(this, { t: this.T, duration: this.T - this.t, delay, ease: 'none', onUpdate: this.render, onComplete: () => { this.tween = null; this.t = this.T; this.render(); done?.(); } });
    }
    backward() {
      this.stopMicro(); this.tween?.kill();
      if (this.t <= 0) return;
      this.tween = gsap.to(this, { t: 0, duration: this.t / BACK_SPEED, ease: 'none', onUpdate: this.render, onComplete: () => { this.tween = null; this.t = 0; this.render(); this.reset(); } });
    }
    reset() { this.dashed.forEach((d) => (d.phase = 0)); this.parts.forEach((p) => { p.apply(1); p.q = NaN; }); }
    finish() { this.build(); this.tween?.kill(); this.tween = null; this.t = this.T; this.render(); }
    get settled() { return this.t >= this.T && !this.tween; }
    floats() { return $$('[data-hiw~="float"]', this.el); }
    applyFloat(els) { const y = r3(this.floatY.y); els.forEach((e) => (e.style.translate = y ? `0 calc(${y} * var(--u))` : '')); }
    startMicro() {
      if (this.micro || !this.settled) return;
      const wait = Math.max(0, ...this.returning.map((t) => t.duration() - t.time()));
      this.returning = []; this.micro = new Micro(this, wait);
    }
    stopMicro() {
      if (!this.micro) return;
      this.micro.pause(); this.micro = null;
      const fl = this.floats(); const o = { duration: MICRO.home, ease: easeInOut };
      this.returning = [
        gsap.to(this.floatY, { ...o, y: 0, onUpdate: () => this.applyFloat(fl) }),
        ...this.dots.map((d) => gsap.to(d, { ...o, opacity: 1, clearProps: 'opacity' })),
        ...this.cells.map((c, i) => gsap.to(c, { ...o, opacity: this.cellDesign[i], overwrite: true })),
      ];
    }
    pauseMicro(p) { if (p) this.micro?.pause(); else this.micro?.play(); }
  }

  class Micro {
    constructor(v, wait) {
      this.v = v; this.clock = -wait; this.acc = 0; this.running = false; this.floats = v.floats();
      this.flicks = []; this.nextFlick = MICRO.flicker.every;
      const { pulse } = MICRO;
      this.waves = v.dots.map((d, i) => ({ style: d.style, floor: pulse.floor, half: pulse.half, at: (i % 4) * pulse.chase, last: 1 }));
      this.tick = this.tick.bind(this);
    }
    play() { if (this.running) return; this.running = true; this.acc = 0; gsap.ticker.add(this.tick); }
    pause() { if (!this.running) return; this.running = false; gsap.ticker.remove(this.tick); }
    tick(time, dt) {
      this.acc += Math.min(dt, 100) / 1000;
      if (this.acc < 1 / MICRO.fps - 0.002) return;
      const step = this.acc; this.acc = 0; this.update(step);
    }
    update(dt) {
      this.clock += dt; const t = this.clock; if (t < 0) return;
      const v = this.v;
      if (this.floats.length) { v.floatY.y = MICRO.float.y * wave(t, MICRO.float.half); v.applyFloat(this.floats); }
      for (const w of this.waves) { const o = r3(1 - (1 - w.floor) * wave(t - w.at, w.half)); if (o !== w.last) { w.last = o; w.style.opacity = String(o); } }
      const shift = MICRO.flow * dt;
      for (const d of v.dashed) { d.phase = (((d.phase - shift) % d.period) + d.period) % d.period; d.el.style.strokeDashoffset = `${r3(d.phase)}`; }
      const { cells, cellDesign } = v;
      if (!cells.length) return;
      const { every, fade, hold, levels } = MICRO.flicker;
      while (t >= this.nextFlick) {
        const busy = new Set(this.flicks.map((f) => f.i));
        const free = cells.map((_, i) => i).filter((i) => !busy.has(i));
        const pick = free[Math.floor(Math.random() * free.length)];
        if (pick !== undefined) { const opts = levels.filter((l) => l !== cellDesign[pick]); this.flicks.push({ i: pick, to: opts[Math.floor(Math.random() * opts.length)], t0: this.nextFlick }); }
        this.nextFlick += every;
      }
      this.flicks = this.flicks.filter((f) => {
        const age = t - f.t0;
        const k = age < fade ? cosHalf(age / fade) : age < fade + hold ? 1 : cosHalf(Math.max(0, 1 - (age - fade - hold) / fade));
        const base = cellDesign[f.i];
        cells[f.i].style.opacity = String(r3(base + (f.to - base) * k));
        return age < 2 * fade + hold;
      });
    }
  }

  const artCtl = (() => {
    const art = root.querySelector('[data-hiw-art]');
    if (!art || reduce) return null;
    const list = variants.map((v) => new Variant(v, art));
    const byId = new Map(list.map((v) => [v.id, v]));
    let current = HOME, started = false, inView = false;
    art.toggleAttribute('data-draw-live', true);
    list.forEach((v) => v.render());
    const cur = () => byId.get(current);
    const idle = () => { const v = cur(); if (v?.settled) { v.startMicro(); v.pauseMicro(!inView || document.hidden); } };
    const show = (id) => {
      current = id; started = true;
      const v = byId.get(id); if (!v) return;
      const busy = list.some((o) => o !== v && o.t > o.T * 0.3);
      list.forEach((o) => o !== v && o.backward());
      v.forward(busy ? OVERLAP : 0, () => current === id && idle());
    };
    if (ST) ST.create({ trigger: art, start: 'top 80%', once: true, onEnter: () => { if (started) return; if (art.getBoundingClientRect().bottom < 0) { started = true; cur()?.finish(); idle(); } else show(current); } });
    else show(current);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; cur()?.pauseMicro(!inView || document.hidden); }).observe(art);
    document.addEventListener('visibilitychange', () => cur()?.pauseMicro(!inView || document.hidden));
    return { show };
  })();

  /* ---------- orange corner bracket travels to the active card's corner ---------- */
  const STROKE_IN = DRAW.stroke.spread + DRAW.stroke.dur;
  const STROKE_OUT = STROKE_IN / BACK_SPEED;
  const cornersCtl = (() => {
    const groups = new Map();
    $$('svg[data-hiw-accent]').forEach((svg) => {
      const at = svg.dataset.hiwCorner || ''; const path = svg.querySelector('path'); if (!path) return;
      const len = path.getTotalLength();
      const g = groups.get(at) || { at, strokes: [], gray: root.querySelector(`.hiw-corner--gray[data-hiw-corner="${at}"]`), max: 0, v: 0, tween: null };
      g.strokes.push({ svg, path, len }); g.max = Math.max(g.max, len); groups.set(at, g);
    });
    groups.forEach((g) => (g.v = g.strokes.some((s) => s.svg.classList.contains('is-on')) ? g.max : 0));
    const paint = (g) => {
      const v = g.v;
      for (const { svg, path, len } of g.strokes) {
        svg.classList.toggle('is-on', v > 0);
        if (v <= 0 || v >= len) { path.style.removeProperty('stroke-dasharray'); path.style.removeProperty('stroke-dashoffset'); }
        else { path.style.strokeDasharray = `${r3(v)} ${r3(len + 1)}`; path.style.strokeDashoffset = `${r3(-(len - v) / 2)}`; }
      }
      g.gray?.classList.toggle('is-covered', v >= g.max);
    };
    return {
      move(at) {
        groups.forEach((g) => {
          const to = g.at === at ? g.max : 0;
          g.tween?.kill(); g.tween = null;
          if (reduce) { g.v = to; paint(g); return; }
          if (g.v === to) return;
          const growing = to > 0;
          g.tween = gsap.to(g, { v: to, duration: (growing ? STROKE_IN : STROKE_OUT) * Math.max(0.4, Math.abs(to - g.v) / g.max), delay: growing ? OVERLAP : 0, ease: easeInOut, onUpdate: () => paint(g), onComplete: () => { g.tween = null; g.v = to; paint(g); } });
        });
      },
    };
  })();

  /* ---------- which card is active: hover > tap > keyboard focus > home ---------- */
  const cornerOf = new Map(cards.map((c) => [c.dataset.hiwCard, c.dataset.hiwCornerFor]));
  let hovered = null, tapped = null, focused = null, active = HOME;
  const sync = () => {
    const id = (hovered || tapped || focused)?.dataset.hiwCard || HOME;
    if (id === active) return;
    active = id;
    cards.forEach((c) => c.classList.toggle('is-active', c.dataset.hiwCard === id));
    variants.forEach((v) => v.classList.toggle('is-active', v.dataset.hiwVariant === id));
    placeArt(id);
    artCtl?.show(id);
    cornersCtl.move(cornerOf.get(id) || '');
  };
  const inCard = (el) => el instanceof Element && !!el.closest('[data-hiw-card]');
  mobile.addEventListener('change', () => { hovered = null; tapped = null; sync(); placeArt(active); });

  let refreshTimer = 0;
  body.addEventListener('transitionend', (e) => { if (e.propertyName === 'grid-template-rows' && ST) { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ST.refresh(), 120); } });

  // on phones, keep the opened card comfortably in view while it unfolds
  const KEEP = { ms: 520, top: 56, bottom: 96 };
  const keepInView = (card) => {
    const startTop = card.getBoundingClientRect().top; const t0 = performance.now();
    const frame = (now) => {
      const p = reduce ? 1 : Math.min(1, (now - t0) / KEEP.ms);
      const r = card.getBoundingClientRect();
      const goal = Math.max(KEEP.top, Math.min(startTop, window.innerHeight - KEEP.bottom - r.height));
      const y = window.scrollY + r.top - (startTop + (goal - startTop) * cosHalf(p));
      if (SR.lenis) SR.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  cards.forEach((card) => {
    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch' || mobile.matches) return; hovered = card; sync(); });
    card.addEventListener('pointerup', (e) => {
      if ((e.pointerType !== 'touch' && !mobile.matches) || e.button !== 0) return;
      const before = active; tapped = card; sync();
      if (mobile.matches && active !== before) keepInView(card);
    });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const before = active; tapped = card; sync(); if (mobile.matches && active !== before) keepInView(card); } });
    card.addEventListener('focusin', () => { focused = card.matches(':focus-visible') ? card : null; sync(); });
    card.addEventListener('focusout', (e) => { if (!inCard(e.relatedTarget)) { focused = null; sync(); } });
  });
  body.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch' || mobile.matches) return; hovered = null; sync(); });
  document.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch' && tapped && !mobile.matches && !(e.target instanceof Node && body.contains(e.target))) { tapped = null; sync(); } });
})();
