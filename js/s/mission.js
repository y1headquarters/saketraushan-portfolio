/* 01 · Mission — pinned three-beat sequence. Statements light word by word, the isometric stack
   lights one level per beat, and the S glyph on the lid re-arranges for each beat. */
(() => {
  const root = document.getElementById('mission');
  if (!root || !window.gsap) return;
  const SR = window.SR || { reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, lenis: null };
  const ST = window.ScrollTrigger;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => Array.from(root.querySelectorAll(s));

  // cubic-bezier easing (same curves as the CSS tokens)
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
  const p1InOut = gsap.parseEase('power1.inOut');
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const r3 = (v) => Math.round(v * 1000) / 1000;

  /* ---------- section label scramble + generic reveals (skipped if a global runtime already did them) ---------- */
  const GLYPHS = '!#+?$%&*/<>=_0123456789';
  const scramble = (el, ms = 640) => {
    const text = el.dataset.scrambleText || el.textContent;
    const t0 = performance.now();
    cancelAnimationFrame(el._scr || 0);
    const frame = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      const done = Math.floor(u * text.length);
      let s = '';
      for (let i = 0; i < text.length; i++) s += i < done || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = u >= 1 ? text : s;
      if (u < 1) el._scr = requestAnimationFrame(frame);
    };
    el._scr = requestAnimationFrame(frame);
  };
  const initScramble = () => {
    $$('[data-scramble]').forEach((el) => {
      if (el.dataset.scrambleReady) return;
      el.dataset.scrambleReady = '1';
      el.dataset.scrambleText = el.textContent;
      const w = el.getBoundingClientRect().width; if (w) el.style.minWidth = `${w}px`;
      if (SR.reduce || !ST) return;
      ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => scramble(el) });
      (el.closest('[data-scramble-host]') || el).addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') scramble(el, 520); });
    });
  };
  const initReveal = (skip) => {
    const els = $$('[data-reveal]').filter((e) => !e.dataset.revealReady && e !== skip);
    if (!els.length) return;
    els.forEach((e) => (e.dataset.revealReady = '1'));
    if (SR.reduce || !ST) { gsap.set(els, { opacity: 1 }); return; }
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
  };

  const stage = $('.mission__stage');
  const panel = $('[data-panel]');
  const list = $('.statements');
  const thesis = $('.mission__thesis');
  const copy = $('.mission__copy');
  const art = $('.art');
  const lines = $$('[data-mission-line]');
  const btns = lines.map((l) => l.querySelector('.statement__btn'));
  const levels = [1, 2, 3].map((n) => $(`[data-level="${n}"]`));
  const filled = root.classList.contains('mission--filled');
  if (!stage || !panel || !list || !thesis || !art || lines.length !== 3 || levels.some((l) => !l)) return;

  const setStatements = (step) => {
    lines.forEach((l, i) => {
      l.classList.toggle('is-lit', i < step);
      l.classList.toggle('is-active', i === step - 1);
      btns[i]?.setAttribute('aria-pressed', String(i === step - 1));
    });
  };
  const announce = (step) => {
    root.dataset.missionStep = String(step);
    window.dispatchEvent(new CustomEvent('mission:step', { detail: { step } }));
  };
  const setLevels = (v) => {
    levels.forEach((l, i) => { l.classList.toggle('is-lit', i < v); l.classList.toggle('is-current', i === v - 1); });
    art.dataset.lit = String(v);
  };

  /* ---------- the glyph on the lid: S (logo) -> list (clarity) -> rising bars (ship) ---------- */
  const SHAPES = {
    s: [[-22.62, -60.9, 70.8, 19.8], [-48.12, -35.4, 19.8, 19.8], [-22.62, -9.9, 45.3, 19.8], [28.38, 15.6, 19.8, 19.8], [-48.12, 41.1, 70.8, 19.8]],
    list: [[-48.12, -60.9, 96, 19.8], [-48.12, -35.4, 70.8, 19.8], [-48.12, -9.9, 96, 19.8], [-48.12, 15.6, 45.3, 19.8], [-48.12, 41.1, 70.8, 19.8]],
    bars: [[-48.12, 30.9, 15.6, 30], [-27.92, 10.9, 15.6, 50], [-7.72, -9.1, 15.6, 70], [12.48, -34.1, 15.6, 95], [32.68, -61.1, 15.6, 122]],
  };
  const GLYPH_FOR = ['s', 's', 'list', 'bars'];
  const ORDER = { 's>list': 'yx', 'list>s': 'xy', 'list>bars': 'xy', 'bars>list': 'yx', 's>bars': 'yx', 'bars>s': 'xy' };
  const glyph = (() => {
    const bars = $$('.art__glyph rect');
    if (bars.length !== 5) return null;
    let cur = 's', want = 's', held = true, tl = null;
    const DUR = 0.84, AX = 0.58;
    const apply = (name) => bars.forEach((b, i) => { const [x, y, w, h] = SHAPES[name][i]; b.setAttribute('x', x); b.setAttribute('y', y); b.setAttribute('width', w); b.setAttribute('height', h); });
    const go = () => {
      if (held || want === cur || tl) return;
      const from = cur, to = want;
      if (SR.reduce) { apply(to); cur = to; return; }
      const order = ORDER[`${from}>${to}`] || 'xy';
      const first = order === 'xy' ? ['x', 'width'] : ['y', 'height'];
      const second = order === 'xy' ? ['y', 'height'] : ['x', 'width'];
      tl = gsap.timeline({ onComplete: () => { tl = null; cur = to; go(); } });
      bars.forEach((b, i) => {
        const [x, y, w, h] = SHAPES[to][i];
        const v = { x, y, width: w, height: h };
        tl.to(b, { attr: { [first[0]]: v[first[0]], [first[1]]: v[first[1]] }, duration: DUR * AX, ease: easeInOut }, 0);
        tl.to(b, { attr: { [second[0]]: v[second[0]], [second[1]]: v[second[1]] }, duration: DUR * AX, ease: easeInOut }, DUR * (1 - AX));
      });
    };
    return { show(name) { want = name; go(); }, hold(h) { held = h; go(); }, snap(name) { tl?.kill(); tl = null; apply(name); cur = want = name; } };
  })();

  /* ---------- reduced motion: static art, statements switch on click ---------- */
  if (SR.reduce || !ST) {
    initScramble(); initReveal();
    btns.forEach((b, i) => b?.addEventListener('click', () => {
      const step = i + 1;
      root.classList.add('mission--live', 'mission--still');
      setStatements(step); setLevels(step); glyph?.hold(false); glyph?.snap(GLYPH_FOR[step]); announce(step);
    }));
    return;
  }

  root.classList.add('mission--live');

  /* ---------- intro draw of the art: bottom-up stroke trace, fills, then dots ---------- */
  const DRAW = {
    stroke: { start: 0, spread: 0.3, dur: 0.48, ease: easeInOut },
    fill: { start: 0.3, spread: 0.26, dur: 0.3, ease: p1InOut },
    accent: { start: 0.48, spread: 0.2, dur: 0.3, ease: easeOut },
  };
  const ORANGE = 'rgb(255, 89, 0)';
  const intro = (() => {
    const layers = $$('.art__layer');
    const parts = [];
    const state = { t: 0 };
    let total = 1, built = false;
    const part = (kind, n, apply) => { const s = DRAW[kind]; const a = s.start + s.spread * n; parts.push({ a, b: a + s.dur, ease: s.ease, q: NaN, apply }); };
    const lengthOf = (el) => {
      let L = 0; try { L = el.getTotalLength(); } catch { const b = el.getBBox(); L = 2 * (b.width + b.height); }
      if (getComputedStyle(el).vectorEffect === 'non-scaling-stroke') { const m = el.getScreenCTM(); if (m) L *= Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); }
      return L;
    };
    const build = () => {
      if (built) return; built = true;
      const box = art.getBoundingClientRect();
      const yOf = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.height / 2 - box.top) / (box.height || 1); };
      const items = [];
      art.querySelectorAll('.art__twin :is(path, circle, rect), .art__fig :is(path, circle, rect)').forEach((el) => {
        const cs = getComputedStyle(el);
        const stroke = cs.stroke !== 'none' && parseFloat(cs.strokeWidth) > 0;
        const fill = cs.fill !== 'none' && !cs.fill.startsWith('url');
        const accent = cs.stroke === ORANGE;
        items.push({ y: yOf(el), make: (n) => {
          if (stroke) {
            const da = cs.strokeDasharray;
            if (da && da !== 'none') dashed(el, da, n); else solid(el, accent ? 'accent' : 'stroke', n);
          }
          if (fill) { const fo = parseFloat(cs.fillOpacity) || 1; const st = el.style; part('fill', n, (e) => (e >= 1 ? st.removeProperty('fill-opacity') : (st.fillOpacity = `${r3(fo * e)}`))); }
        } });
      });
      art.querySelectorAll('[data-draw]').forEach((el) => {
        items.push({ y: yOf(el), make: (n) => {
          const st = el.style;
          if (el.dataset.draw === 'dot') part('accent', n, (e) => (e >= 1 ? st.removeProperty('scale') : (st.scale = `${r3(e)}`)));
          else part('fill', n, (e) => (e >= 1 ? st.removeProperty('opacity') : (st.opacity = `${r3(e)}`)));
        } });
      });
      const ys = items.map((i) => i.y); const lo = Math.min(...ys); const span = Math.max(...ys) - lo || 1;
      items.forEach((i) => i.make(1 - (i.y - lo) / span));
      total = Math.ceil(Math.max(...parts.map((p) => p.b)) * 1000) / 1000;
    };
    const solid = (el, kind, n) => {
      const L = lengthOf(el) + 1; const st = el.style;
      part(kind, n, (e) => { if (e >= 1) { st.removeProperty('stroke-dasharray'); st.removeProperty('stroke-dashoffset'); } else { st.strokeDasharray = `${r3(L)} ${r3(L)}`; st.strokeDashoffset = `${r3(L * (1 - e))}`; } });
    };
    const dashed = (el, da, n) => {
      const seg = da.split(/[\s,]+/).map(parseFloat).filter((v) => v >= 0);
      const period = seg.reduce((a, b) => a + b, 0) * (seg.length % 2 ? 2 : 1);
      if (!period) return solid(el, 'stroke', n);
      const L = lengthOf(el); const reps = Math.ceil(L / period) + 1;
      const unit = seg.length % 2 ? [...seg, ...seg] : seg;
      const arr = Array.from({ length: reps }, () => unit).flat(); arr[arr.length - 1] += L + period;
      const str = arr.map(r3).join(' '); const run = reps * period; const st = el.style;
      part('stroke', n, (e) => { if (e >= 1) { st.removeProperty('stroke-dasharray'); st.removeProperty('stroke-dashoffset'); } else { st.strokeDasharray = str; st.strokeDashoffset = `${r3((1 - e) * run)}`; } });
    };
    const render = () => {
      const t = state.t;
      layers.forEach((l) => (l.style.visibility = t > 0 ? '' : 'hidden'));
      if (t <= 0) return;
      for (const p of parts) { const v = t >= total ? 1 : p.ease(clamp01((t - p.a) / (p.b - p.a))); if (v !== p.q) { p.q = v; p.apply(v); } }
    };
    render();
    return {
      play(done) { build(); gsap.to(state, { t: total, duration: total, ease: 'none', onUpdate: render, onComplete: () => { state.t = total; render(); done?.(); } }); },
      finish() { build(); state.t = total; render(); },
    };
  })();
  glyph?.hold(true);

  /* ---------- layout: pin mode, band growth, beat positions ---------- */
  const NAV = 96, GAP = 24, TALL_MAX = 320, MIN_BAND = 32;
  const FLOW_HOLD = 0.6, FLOW_BEATS = [0.3, 0.78];
  const FILLED = { hold: 0.75, beats: [0.24, 0.5], thesis: 0.74 };
  const PRE = 0.06, TALL_STEP = 0.18, FLOW_AT = 0.55, BLEED_AT = 0.92, START_AT = 0.2, LEVEL_DELAY = 0.2;
  let grow = { top: 0, bottom: 0 };
  let L;
  const measure = () => {
    const vh = window.innerHeight;
    const sr = stage.getBoundingClientRect();
    const secTop = root.getBoundingClientRect().top + window.scrollY;
    const rel = (el) => { const r = el.getBoundingClientRect(); return { top: r.top - sr.top - grow.top, bottom: r.bottom - sr.top - grow.top }; };
    const a = rel(art);
    const top = Math.min(rel(list).top, a.top);
    const content = Math.max(rel(thesis).bottom, a.bottom) - top;
    const panelH = panel.offsetHeight - grow.top - grow.bottom;
    const fits = content <= vh - NAV - GAP;
    const cs = getComputedStyle(root);
    const bandTop = parseFloat(cs.getPropertyValue('--band-top')) || 0;
    const bandBottom = parseFloat(cs.getPropertyValue('--band-bottom')) || 0;
    const inner = panelH - bandTop - bandBottom;
    const mode = fits ? ((vh - inner) / 2 <= TALL_MAX ? 'fill' : 'tall') : 'flow';
    let gT = mode === 'tall' ? TALL_MAX - bandTop : 0;
    let gB = mode === 'tall' ? TALL_MAX - bandBottom : 0;
    if (mode === 'fill') {
      const t = Math.max(MIN_BAND, Math.floor((vh - inner) / 2));
      const b = Math.max(MIN_BAND, vh - inner - t);
      gT = t - bandTop; gB = b - bandBottom;
    }
    const total = panelH + gT + gB;
    let stick = 0, hold = 0, beats, thesisAt, gate = -Infinity, start, end;
    if (mode === 'fill') {
      stick = Math.round((vh - total) / 2);
      hold = Math.round(vh * (filled ? FILLED.hold : FLOW_HOLD));
      const base = secTop - stick;
      beats = [base - PRE * vh, ...(filled ? FILLED.beats : FLOW_BEATS).map((k) => base + k * hold)];
      thesisAt = filled ? base + FILLED.thesis * hold : beats[2];
      start = base; end = base + hold;
    } else if (mode === 'tall') {
      const c = secTop + total / 2 - vh / 2;
      const r = Math.max((vh - total) / 2, TALL_STEP * vh);
      beats = [c - r, c, c + r];
      thesisAt = filled ? beats[2] + r / 2 : beats[2];
      start = Math.min(beats[0], secTop - START_AT * vh); end = beats[2] + r;
    } else {
      beats = lines.map((l) => secTop + rel(l).top - FLOW_AT * vh);
      thesisAt = filled ? Math.max(beats[2], secTop + rel(thesis).top - FLOW_AT * vh) : beats[2];
      gate = secTop + Math.min(a.bottom - (vh - NAV), a.top - 0.4 * vh);
      start = secTop - START_AT * vh;
      end = Math.max(beats[2] + (beats[2] - beats[1]), thesisAt);
    }
    const bleedStart = secTop - BLEED_AT * vh;
    return { mode, stick, gT, gB, hold, beats, thesisAt, gate, bleedStart, bleedEnd: Math.max(bleedStart + 1, start), end };
  };
  const layout = () => {
    L = measure();
    root.classList.toggle('mission--pinned', L.mode === 'fill');
    root.style.setProperty('--mission-stick', `${L.stick}px`);
    root.style.setProperty('--mission-grow-top', `${L.gT}px`);
    root.style.setProperty('--mission-grow-bottom', `${L.gB}px`);
    root.style.setProperty('--mission-hold', `${L.hold}px`);
    grow = { top: L.gT, bottom: L.gB };
  };
  layout();
  ST.addEventListener('refreshInit', layout);

  if (filled) gsap.set(stage, { '--bleed': 1 });
  else gsap.fromTo(stage, { '--bleed': 0 }, { '--bleed': 1, ease: 'power1.inOut', scrollTrigger: { trigger: root, start: () => L.bleedStart, end: () => L.bleedEnd, scrub: 0.3 } });

  /* grid draws in as the section arrives */
  if (filled) {
    const v = $$('.gl--v'), h = $$('.gl--h'), mk = $$('.mk');
    gsap.set(v, { scaleY: 0, transformOrigin: '50% 0%' });
    gsap.set(h, { scaleX: 0, transformOrigin: '50% 50%' });
    gsap.set(mk, { autoAlpha: 0, scale: 0.4 });
    gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 70%', toggleActions: 'play none none reverse' } })
      .to(v, { scaleY: 1, duration: 1.1, ease: easeInOut, stagger: 0.08 }, 0)
      .to(h, { scaleX: 1, duration: 1.1, ease: easeInOut, stagger: 0.1 }, 0.15)
      .to(mk, { autoAlpha: 1, scale: 1, duration: 0.4, ease: easeOut, stagger: 0.05 }, 0.85);
  }

  /* ---------- word-by-word lighting of statements + thesis ---------- */
  const split = (host) => {
    const words = [];
    const walk = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const part of (n.textContent || '').split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) frag.append(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'mission__w'; s.textContent = part; frag.append(s); words.push(s); }
          }
          n.replaceWith(frag);
        } else if (n instanceof HTMLElement) {
          if (n.matches('.statement__tag')) words.push(n);
          else if (!n.matches('br, .sr-only')) walk(n);
        }
      }
    };
    walk(host);
    return words;
  };
  const words = (() => {
    if (!filled) return null;
    const groups = [...lines.map((l) => split(l.querySelector('.statement__btn') || l)), split(thesis)];
    const hidden = { opacity: 0, y: 12, filter: 'blur(8px)' };
    const shown = { opacity: 1, y: 0, filter: 'blur(0px)', clearProps: 'filter,transform', overwrite: true };
    gsap.set(groups.flat(), hidden);
    if (copy) { copy.dataset.revealReady = '1'; gsap.set(copy, { opacity: 1 }); }
    const on = groups.map(() => false);
    root.addEventListener('focusin', (e) => lines.forEach((l, i) => { if (!on[i] && l.contains(e.target)) { on[i] = true; gsap.to(groups[i], { ...shown, duration: 0.35, ease: easeOut }); } }));
    const THESIS_GAP = 0.5;
    return {
      show(step, withThesis) {
        let delay = 0, lastEnd = 0;
        groups.forEach((g, i) => {
          const want = i < 3 ? i < step : withThesis;
          if (want === on[i]) return;
          on[i] = want;
          if (want) {
            const d = i === 3 && lastEnd ? Math.max(delay, lastEnd + THESIS_GAP) : delay;
            gsap.to(g, { ...shown, duration: 0.5, ease: easeOut, stagger: 0.035, delay: d });
            delay = d + 0.12 + g.length * 0.035;
            lastEnd = d + (g.length - 1) * 0.035 + 0.5;
          } else {
            gsap.to(g, { ...hidden, duration: 0.3, ease: easeOut, stagger: { each: 0.012, from: 'end' }, overwrite: true });
          }
        });
      },
    };
  })();

  initScramble();
  initReveal(filled ? copy : null);

  /* ---------- level stepping: one level at a time, LEVEL_DELAY apart ---------- */
  let lit = 0, target = 0, pending = null;
  const paint = () => { setLevels(lit); glyph?.show(GLYPH_FOR[lit]); };
  const stepOnce = () => { pending = null; if (lit === target) return; lit += Math.sign(target - lit); paint(); if (lit !== target) pending = gsap.delayedCall(LEVEL_DELAY, stepOnce); };
  const aim = (v) => { target = v; if (!pending) stepOnce(); };
  paint();

  let shownStep = -1, jump = null;
  const update = () => {
    const y = window.scrollY;
    const base = L.beats.filter((b) => y >= b).length;
    if (jump && base !== jump.base) jump = null;
    const step = jump ? jump.step : base;
    aim(jump || y >= L.gate ? step : 0);
    words?.show(step, step >= 3 && (jump !== null || y >= L.thesisAt));
    if (step !== shownStep) { shownStep = step; setStatements(step); announce(step); }
  };
  const scrollToY = (y) => { if (SR.lenis) SR.lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' }); };
  const select = (step) => {
    if (L.mode === 'flow') { jump = { step, base: L.beats.filter((b) => window.scrollY >= b).length }; update(); return; }
    jump = null;
    const b = L.beats;
    scrollToY(Math.round(step < 3 ? (b[step - 1] + b[step]) / 2 : (Math.max(b[2], L.thesisAt) + L.end) / 2));
  };
  btns.forEach((b, i) => b?.addEventListener('click', () => select(i + 1)));
  ST.create({ trigger: root, start: 'top bottom', end: 'bottom top', onUpdate: update, onRefresh: update });
  update();

  ST.create({
    trigger: art, start: 'top 80%', once: true,
    onEnter: () => { if (art.getBoundingClientRect().bottom < 0) { intro.finish(); glyph?.hold(false); } else intro.play(() => glyph?.hold(false)); },
  });
})();
