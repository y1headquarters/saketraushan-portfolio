/* 02 · Projects: reveal, label scramble, metric count-up, dock magnify + hover preview.
   Also defines window.SRK — small motion helpers reused by services/about/trusted. */
(() => {
  const SR = window.SR || { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };

  // cubic-bezier -> easing fn (so GSAP can use the site's curves without CustomEase)
  const bezier = (x1, y1, x2, y2) => {
    const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = (a) => 3 * a;
    const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
    const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const s = slope(t, x1, x2); if (Math.abs(s) < 1e-6) break; t -= (calc(t, x1, x2) - x) / s; }
      t = Math.min(1, Math.max(0, t));
      return calc(t, y1, y2);
    };
  };
  const ease = { out: bezier(.22, 1, .36, 1), expo: bezier(.16, 1, .3, 1) };

  // [data-reveal]: fade + rise as they enter (top 92%), batched with a small stagger
  const reveal = (root) => {
    const els = gsap.utils.toArray(root.querySelectorAll('[data-reveal]')).filter((e) => !e.dataset.revealReady);
    if (!els.length) return;
    const pending = new Set(els);
    els.forEach((e) => { e.dataset.revealReady = '1'; gsap.set(e, e.dataset.reveal === 'fade' ? { opacity: 0 } : { opacity: 0, y: 16 }); });
    const show = (list, vars = {}) => { list.forEach((e) => pending.delete(e)); return gsap.to(list, { opacity: 1, y: 0, overwrite: true, clearProps: 'transform', ...vars }); };
    ScrollTrigger.batch(els, {
      start: 'top 92%', once: true,
      onEnter: (batch) => {
        const passed = batch.filter((e) => e.getBoundingClientRect().bottom < 0);
        const live = batch.filter((e) => !passed.includes(e) && pending.has(e));
        if (passed.length) show(passed, { duration: 0 });
        if (live.length) show(live, { duration: .9, ease: ease.expo, stagger: { each: .06, amount: Math.min(.3, .06 * (live.length - 1)) } });
      },
    });
    root.addEventListener('focusin', (ev) => { const hit = els.filter((e) => pending.has(e) && e.contains(ev.target)); if (hit.length) show(hit, { duration: .35, ease: ease.out }); });
  };

  // [data-scramble]: mono labels resolve from random glyphs on enter and on host hover
  const GLYPHS = '!#+?$%&*/<>=_0123456789';
  const frames = new WeakMap();
  const scrambleRun = (el, dur = 640) => {
    const text = el.dataset.scrambleText ?? (el.dataset.scrambleText = el.textContent ?? '');
    cancelAnimationFrame(frames.get(el) || 0);
    const t0 = performance.now(); let last = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      if (p < 1 && now - last < 42) { frames.set(el, requestAnimationFrame(tick)); return; }
      last = now;
      const fixed = Math.floor(Math.max(0, (p - .15) / .85) * text.length);
      let s = '';
      for (let i = 0; i < text.length; i++) s += i < fixed || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = p >= 1 ? text : s;
      if (p < 1) frames.set(el, requestAnimationFrame(tick));
    };
    frames.set(el, requestAnimationFrame(tick));
  };
  const lockWidth = (el) => { el.style.minWidth = ''; const w = el.getBoundingClientRect().width; if (w) el.style.minWidth = `${w}px`; };
  const scramble = (root) => {
    const list = [];
    root.querySelectorAll('[data-scramble]').forEach((el) => {
      if (el.dataset.scrambleReady) return;
      el.dataset.scrambleReady = '1'; el.dataset.scrambleText = el.textContent ?? '';
      list.push(el); lockWidth(el);
      if (!el.closest('[aria-hidden="true"]')) {
        const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = el.dataset.scrambleText;
        el.setAttribute('aria-hidden', 'true'); el.after(sr);
      }
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => scrambleRun(el) });
      (el.closest('[data-scramble-host]') || el).addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') scrambleRun(el, 520); });
    });
    document.fonts?.ready.then(() => list.forEach(lockWidth));
  };

  // [data-count-up]: integers count from 0 (power3.out, 1.4s), width locked so text doesn't jitter
  const countUp = (root) => {
    const items = new Map();
    const fit = (it) => {
      const el = it.el, cur = el.textContent;
      el.style.width = ''; el.style.fontVariantNumeric = ''; el.textContent = it.text;
      const w = el.getBoundingClientRect().width;
      el.style.fontVariantNumeric = 'tabular-nums'; el.textContent = '0'.repeat(it.text.length);
      if (el.getBoundingClientRect().width > w + 2) el.style.fontVariantNumeric = '';
      el.style.width = `${w}px`; el.style.textAlign = 'right'; el.textContent = cur;
    };
    const done = (it) => { if (it.done) return; it.done = it.started = true; const el = it.el; el.textContent = it.text; el.style.width = ''; el.style.textAlign = ''; el.style.fontVariantNumeric = ''; };
    const run = (it, delay) => {
      if (it.started) return; it.started = true; fit(it);
      const o = { v: 0 }; let shown = 0;
      const tw = gsap.to(o, { v: it.target, duration: 1.4, delay, ease: 'power3.out',
        onUpdate: () => { const n = Math.round(o.v); if (n !== shown) { shown = n; if (n < it.target) it.el.textContent = String(n); else { done(it); tw.kill(); } } },
        onComplete: () => done(it) });
    };
    root.querySelectorAll('[data-count-up]').forEach((el) => {
      const text = el.textContent.trim();
      if (el.dataset.countReady || !/^\d+$/.test(text)) return;
      el.dataset.countReady = '1';
      const it = { el, text, target: +text, started: false, done: false };
      fit(it); el.textContent = '0'; items.set(el, it);
    });
    if (!items.size) return;
    ScrollTrigger.addEventListener('refresh', () => items.forEach((it) => { if (!it.started) fit(it); }));
    ScrollTrigger.batch([...items.keys()], { start: 'top 90%', once: true,
      onEnter: (batch) => { let k = 0; batch.forEach((el) => { const it = items.get(el); if (el.getBoundingClientRect().bottom < 0) done(it); else run(it, .15 + k++ * .12); }); } });
  };

  const ok = !SR.reduce && window.gsap && window.ScrollTrigger;
  window.SRK = { ok, ease, reveal, scramble, countUp };

  const root = document.getElementById('projects');
  if (!root || !ok) return;
  reveal(root); scramble(root); countUp(root);

  const dock = root.querySelector('.friends__dock');
  if (!dock) return;
  const tiles = [...dock.querySelectorAll('.tile')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // tiles rise in one after another
  gsap.set(tiles, { y: 14, opacity: 0 });
  ScrollTrigger.create({ trigger: dock, start: 'top 92%', once: true,
    onEnter: () => gsap.to(tiles, { y: 0, opacity: 1, duration: .8, ease: ease.expo, stagger: .05, delay: .1 }) });

  // macOS-style magnification following the cursor; the plate stretches with the tiles
  if (fine && tiles.length > 1) {
    const qv = { duration: .4, ease: ease.out };
    const q = tiles.map((t) => ({ sx: gsap.quickTo(t, 'scaleX', qv), sy: gsap.quickTo(t, 'scaleY', qv), x: gsap.quickTo(t, 'x', qv) }));
    const plate = { sx: 1 };
    const plateTo = gsap.quickTo(plate, 'sx', { ...qv, onUpdate: () => dock.style.setProperty('--dock-sx', plate.sx.toFixed(4)) });
    let geo = [], left = 0, width = 0, gap = 0, reach = 0, active = false;
    const update = (cx) => {
      const px = cx - left;
      const scales = geo.map(({ c }) => { const d = Math.abs(px - c); return d >= reach ? 1 : 1 + .25 * (.5 + .5 * Math.cos(Math.PI * d / reach)); });
      const extra = geo.reduce((s, g, i) => s + g.w * (scales[i] - 1), 0);
      let x = geo[0].c - geo[0].w / 2 - extra / 2;
      geo.forEach((g, i) => { const w = g.w * scales[i]; q[i].x(x + w / 2 - g.c); q[i].sx(scales[i]); q[i].sy(scales[i]); x += w + gap; });
      plateTo((width + extra) / width);
    };
    dock.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      geo = tiles.map((t) => ({ c: t.offsetLeft + t.offsetWidth / 2, w: t.offsetWidth }));
      const r = dock.getBoundingClientRect(); left = r.left; width = r.width;
      gap = parseFloat(getComputedStyle(dock).columnGap) || 0; reach = geo[0].w * 2.3;
      active = tiles.every((t) => t.offsetTop === tiles[0].offsetTop);
      if (active) update(e.clientX);
    });
    dock.addEventListener('pointermove', (e) => { if (active && e.pointerType === 'mouse') update(e.clientX); });
    dock.addEventListener('pointerleave', () => { if (!active) return; active = false; q.forEach((o) => { o.sx(1); o.sy(1); o.x(0); }); plateTo(1); });
  }

  // hover preview card above the dock
  const modal = root.querySelector('[data-friends-modal]');
  if (fine && modal) {
    const items = new Map([...modal.querySelectorAll('[data-preview-id]')].map((f) => [f.dataset.previewId, f]));
    let current = null, timer = 0;
    const open = (id) => {
      clearTimeout(timer);
      if (current !== id) { items.forEach((f, k) => f.classList.toggle('is-active', k === id)); current = id; }
      modal.classList.add('is-open');
    };
    const close = () => { timer = setTimeout(() => { modal.classList.remove('is-open'); current = null; }, 140); };
    tiles.forEach((t) => { const id = t.dataset.preview; if (id && items.has(id)) { t.addEventListener('pointerenter', () => open(id)); t.addEventListener('pointerleave', close); } });
  }
})();
