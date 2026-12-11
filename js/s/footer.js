/* footer: live year + IST clock, centre-out wordmark reveal, pointer-lit blueprint band, logo "blueprint view" */
(() => {
  const root = document.querySelector('#footer');
  if (!root) return;
  const SR = window.SR || {};
  const G = window.gsap, ST = window.ScrollTrigger;

  /* year + India time (Asia/Kolkata), refreshed every 15s */
  const year = String(new Date().getFullYear());
  root.querySelectorAll('[data-year]').forEach((el) => (el.textContent = year));
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
  const clocks = root.querySelectorAll('[data-ist-time]');
  const tick = () => { const now = new Date(), t = fmt.format(now); clocks.forEach((el) => { if (el.textContent !== t) el.textContent = t; el.dateTime = now.toISOString(); }); };
  tick(); setInterval(tick, 15e3);

  const nameEl = root.querySelector('.footer__name');
  if (SR.reduce || !G || !ST) { if (nameEl) nameEl.style.opacity = 1; return; }

  if (!window.__srEases) {
    window.__srEases = true;
    const bez = (x1, y1, x2, y2) => (t) => {
      if (t <= 0 || t >= 1) return t;
      let u = t;
      for (let i = 0; i < 8; i++) {
        const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
        const d = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
        if (Math.abs(x) < 1e-5 || !d) break;
        u -= x / d;
      }
      u = Math.min(1, Math.max(0, u));
      return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
    };
    G.registerEase('df.out', bez(.22, 1, .36, 1));
    G.registerEase('df.inOut', bez(.65, 0, .35, 1));
    G.registerEase('df.expo', bez(.16, 1, .3, 1));
  }
  const fontsReady = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 800))]);

  /* ---------- wordmark: letters rise from the centre outwards ---------- */
  function splitName(el) {
    const text = el.textContent ?? '';
    el.dataset.text = text;
    const node = el.firstChild;
    if (!(node instanceof Text) || node.data !== text) throw new Error('wordmark: expected one text node');
    const width = el.getBoundingClientRect().width;
    const range = document.createRange();
    const lefts = Array.from(text, (_, i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect().left; });
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    const chars = [], at = [];
    Array.from(text).forEach((ch, i) => {
      if (ch === ' ') { vis.append(ch); return; }
      const s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = ch;
      vis.append(s); chars.push(s); at.push(i);
    });
    el.replaceChildren(sr, vis);
    const fs = parseFloat(getComputedStyle(el).fontSize);
    el.style.width = `${(width / fs).toFixed(5)}em`;
    const now = chars.map((s) => s.getBoundingClientRect().left);
    let acc = 0;
    chars.forEach((s, k) => { const off = lefts[at[k]] - now[k], d = off - acc; acc = off; if (Math.abs(d) > .005) s.style.marginLeft = `${(d / fs).toFixed(5)}em`; });
    return { chars, revert: () => { el.textContent = text; el.style.width = ''; } };
  }
  if (nameEl) {
    nameEl.dataset.revealReady = '1';
    G.set(nameEl, { autoAlpha: 0 });
    let done = false, st, io;
    const play = () => {
      if (done) return;
      done = true; st?.kill(); io?.disconnect();
      fontsReady().then(() => {
        const sp = splitName(nameEl), fs = parseFloat(getComputedStyle(nameEl).fontSize);
        const mid = (sp.chars.length - 1) / 2, dist = sp.chars.map((_, i) => Math.abs(i - mid)), min = Math.min(...dist);
        G.set(sp.chars, { y: .27 * fs, opacity: 0 });
        G.set(nameEl, { autoAlpha: 1 });
        G.to(sp.chars, { y: 0, opacity: 1, duration: .45, ease: 'power2.out', stagger: (i) => (dist[i] - min) * .04, onComplete: sp.revert });
      }).catch(() => { nameEl.textContent = nameEl.dataset.text ?? nameEl.textContent; nameEl.style.width = ''; G.set(nameEl, { autoAlpha: 1 }); });
    };
    const arm = () => {
      st = ST.create({ trigger: nameEl, start: 'clamp(top 85%)', once: true, onEnter: play });
      io = new IntersectionObserver(([e]) => e.isIntersecting && play(), { threshold: .9 });
      io.observe(nameEl);
    };
    if (document.getElementById('hero')) { let armed = false; const go = () => { if (!armed) { armed = true; arm(); } }; addEventListener('motion:intro-done', go, { once: true }); setTimeout(go, 1500); }
    else arm();
  }

  /* ---------- logo dots: a dot grid laid over each bar of the S ---------- */
  const host = root.querySelector('[data-logo-dots]');
  const BARS = [[70.32, 33.64, 67.85], [45.885, 58.075, 18.98], [70.32, 82.51, 43.41], [119.2, 106.95, 18.98], [45.885, 131.39, 67.85]];
  const dots = [];
  if (host) BARS.forEach(([x, y, w]) => {
    const cols = Math.max(1, Math.floor((w - 6 + 2) / 5)), gw = cols * 5 - 2;
    const g = document.createElement('span');
    g.className = 'logo__dots';
    g.style.cssText = `left:${(x + (w - gw) / 2).toFixed(2)}px;top:${(y + 3).toFixed(2)}px;grid-template-columns:repeat(${cols},3px)`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < cols; c++) {
      const d = document.createElement('span'); d.className = 'logo__dot';
      const gx = Math.round((x + (w - gw) / 2 + c * 5) / 5);
      d.dataset.gx = gx; d.dataset.edge = r === 1 ? 0 : 1;
      g.append(d); dots.push(d);
    }
    host.append(g);
  });

  const loop = (dur, fn) => G.to({}, { duration: dur, repeat: -1, ease: 'none', paused: true, onRepeat: fn });
  const setter = (els) => { const last = els.map(() => NaN); return (i, v) => { if (last[i] !== v) { last[i] = v; els[i].style.opacity = String(v); } }; };

  function logoDots() {
    const groups = [...root.querySelectorAll('.logo__dots')], set = setter(dots), meta = dots.map((d) => ({ gx: +d.dataset.gx, edge: +d.dataset.edge }));
    let o = 7;
    const level = (gx, edge) => { const n = Math.abs(gx - o); const v = n === 0 ? 1 : n === 1 ? .5 : n === 2 ? .4 : .2; return edge ? Math.max(.1, v * .6) : v; };
    const paint = () => meta.forEach(({ gx, edge }, i) => set(i, level(gx, edge)));
    const run = loop(.07, () => { o = o >= 30 ? 7 : o + 1; paint(); });
    paint();
    return {
      show() { run.play(); G.to(groups, { opacity: 1, duration: .45, ease: 'df.out', overwrite: true }); },
      hide(now = false) { if (now) { G.killTweensOf(groups); G.set(groups, { opacity: 0 }); run.pause(); } else G.to(groups, { opacity: 0, duration: .4, ease: 'df.inOut', overwrite: true, onComplete: () => run.pause() }); },
    };
  }

  function logoFx(wrap) {
    const logo = wrap.querySelector('.logo'), bloom = wrap.querySelector('.logo__bloom'), lit = wrap.querySelectorAll('.logo__lit, .logo__shine'), d = logoDots();
    G.set(bloom, { scale: .96 });
    return {
      set(on, now = false) {
        const t = { duration: now ? 0 : on ? .45 : .6, ease: 'df.out', overwrite: true };
        G.to(logo, { yPercent: on ? -1.5 : 0, scale: on ? 1.022 : 1, ...t });
        G.to(bloom, { opacity: +!!on, scale: on ? 1 : .96, ...t });
        G.to(lit, { opacity: +!!on, ...t, delay: on && !now ? .05 : 0 });
        on ? d.show() : d.hide(now);
      },
      press() { G.killTweensOf(wrap); G.timeline().to(wrap, { scale: .975, duration: .1, ease: 'power2.out' }).to(wrap, { scale: 1, duration: .5, ease: 'df.out' }); },
    };
  }

  /* ---------- schematic animations (paused until the band is lit) ---------- */
  const SPEED = { ring: 48, sweep: 7, orbit: 14, tape: 7, dash: 6 };
  function schematicFx(band) {
    const q = (s) => band.querySelector(s), qa = (s) => [...band.querySelectorAll(s)];
    const loops = [], keep = (t) => loops.push(t.pause());
    const rand = G.utils.random;
    const base = G.timeline({ paused: true });
    const spin = (el, vars, dur) => el && base.to(el, { ...vars, duration: dur, ease: 'none', repeat: -1 }, 0);
    spin(q('.schematic__ring-scale'), { rotation: 360 }, SPEED.ring);
    spin(q('.schematic__ring-sweep'), { rotation: 360 }, SPEED.sweep);
    spin(q('.schematic__ring-lit'), { rotation: -360 }, 1 / (1 / SPEED.sweep - 1 / SPEED.ring));
    spin(q('.schematic__orbit'), { rotation: -360 }, SPEED.orbit);
    qa('.schematic__tape').forEach((t) => { const p = +t.dataset.period; spin(t, { y: -p }, p / SPEED.tape); });
    qa('.schematic__line.is-dashed').forEach((l) => { const p = parseFloat(l.style.getPropertyValue('--p')), ax = l.classList.contains('is-h') ? 'x' : 'y'; spin(l.firstElementChild, { [ax]: p * +l.dataset.flow }, p / SPEED.dash); });
    keep(base);

    const fade = qa('.schematic__ring-sweep, .schematic__orbit');
    const codeParts = qa('.schematic__icon.is-code .schematic__glyph');
    const wave = q('.schematic__ping.is-wave'), rim = q('.schematic__ping.is-rim'), marks = qa('.schematic__mark');
    if (wave && rim) keep(G.timeline({ repeat: -1, repeatDelay: 2.6, delay: .8 })
      .to(codeParts, { x: (i) => (i ? 1 : -1), duration: .35, ease: 'df.out' }, 0)
      .to(codeParts, { x: 0, duration: .9, ease: 'df.inOut' }, .35)
      .fromTo(wave, { scale: 49 / 93.5, svgOrigin: '94 94', opacity: 0 }, { opacity: .8, duration: .15, ease: 'none' }, .15)
      .to(wave, { scale: 1, duration: 1.4, ease: 'power1.out' }, .15)
      .to(wave, { opacity: 0, duration: 1.2, ease: 'power1.in' }, .35)
      .to(marks, { '--lit': 1, duration: .18, ease: 'sine.out', yoyo: true, repeat: 1 }, .42)
      .to(rim, { opacity: .7, duration: .2, ease: 'sine.out', yoyo: true, repeat: 1 }, 1.3));

    const ticks = qa('.schematic__tick');
    if (ticks.length) keep(G.to(ticks, { scaleY: .34, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));

    /* fill both dot chips (8 x 3) */
    qa('[data-dots]').forEach((g) => { for (let i = 0; i < 24; i++) { const s = document.createElement('span'); s.style.opacity = [.4, .5, .2, .1][(i * 7) % 4]; g.append(s); } });
    const eq = qa('.schematic__chip.is-eq .schematic__dots > span');
    if (eq.length === 24) {
      const set = setter(eq), lv = [2, 1, 3, 2, 1, 2, 3, 1], goal = [...lv];
      keep(loop(.11, () => {
        lv.forEach((v, c) => { if (v === goal[c]) goal[c] = rand(0, 3, 1); lv[c] = v + Math.sign(goal[c] - v); });
        eq.forEach((_, i) => { const row = Math.floor(i / 8), h = lv[i % 8], lit = 3 - row <= h; set(i, lit ? (3 - row === h ? 1 : .4) : .1); });
      }));
    }
    const ld = qa('.schematic__chip.is-load .schematic__dots > span');
    if (ld.length === 24) {
      const set = setter(ld); let f = -1;
      keep(loop(.1, () => { f = f >= 12 ? -1 : f + 1; ld.forEach((_, i) => { const k = (i % 8) - (f - Math.floor(i / 8)); set(i, f > 10 ? .1 : k === 0 ? 1 : Math.abs(k) === 1 ? .5 : k < 0 ? .4 : k === 2 ? .2 : .1); }); }));
    }
    const typed = typing(band); if (typed) keep(typed);

    const knob = q('.schematic__knob'), fill = q('.schematic__toggle-fill');
    if (knob && fill) { const e = { duration: .34, ease: 'df.inOut' }; keep(G.timeline({ repeat: -1, delay: .9 }).to(knob, { x: 15, ...e }, 0).to(fill, { opacity: 1, ...e }, 0).to(knob, { x: 0, ...e }, 2.6).to(fill, { opacity: 0, ...e }, 2.6).to({}, { duration: 2.2 })); }
    const head = q('.schematic__icon.is-arrow .is-head'), bar = q('.schematic__icon.is-arrow .is-bar');
    if (head && bar) keep(G.timeline({ repeat: -1, repeatDelay: 2.8, delay: 1.4 }).to(head, { x: 2.5, duration: .45, ease: 'df.out' }, 0).to(bar, { x: 1.25, duration: .45, ease: 'df.out' }, .06).to([head, bar], { x: 0, duration: .7, ease: 'df.inOut' }, .55));
    const sq = qa('.schematic__square-fill');
    if (sq.length === 4) { const swap = (on) => ({ opacity: (i) => +on.includes(i), duration: .22, ease: 'power1.inOut', stagger: .08 }); keep(G.timeline({ repeat: -1, delay: .6 }).to(sq, swap([1, 2]), 0).to(sq, swap([0, 3]), 1.7).to({}, { duration: 1.4 })); }

    return {
      play() { loops.forEach((t) => t.paused(false)); G.to(fade, { opacity: 1, duration: .9, ease: 'df.out', overwrite: 'auto' }); },
      pause() { loops.forEach((t) => t.pause()); G.killTweensOf(fade, 'opacity'); G.set(fade, { opacity: 0 }); G.killTweensOf(base); base.timeScale(1); },
      boost(on) { G.to(base, { timeScale: on ? 1.8 : 1, duration: on ? 1.2 : 1.8, ease: 'power2.inOut', overwrite: true }); },
    };
  }

  /* typed chip: backspace the last word, retype it, blink */
  function typing(band) {
    const el = band.querySelector('.schematic__typed'), caret = band.querySelector('.schematic__caret'), chip = el?.closest('.schematic__chip');
    if (!el || !caret || !chip) return null;
    const text = el.textContent ?? '';
    el.textContent = '';
    const letters = Array.from(text, (ch) => { const s = document.createElement('span'); s.textContent = ch; el.append(s); return s; });
    const wordStart = text.lastIndexOf(' ') + 1;
    let stops = null;
    const measure = () => {
      const c = chip.getBoundingClientRect(), k = c.width / chip.offsetWidth || 1;
      const xs = letters.map((s) => (s.getBoundingClientRect().left - c.left) / k);
      const end = (letters[letters.length - 1].getBoundingClientRect().right - c.left) / k;
      const t = el.getBoundingClientRect();
      G.set(caret, { top: (t.top - c.top) / k - 2, height: t.height / k + 2 });
      return [...xs, end].map((v) => Math.round(v - 1));
    };
    const moveTo = (i) => () => { stops ??= measure(); G.set(caret, { x: stops[i] }); };
    const vis = (i, on) => () => (letters[i].style.visibility = on ? '' : 'hidden');
    const tl = G.timeline({ repeat: -1 });
    const blink = (n) => { for (let i = 0; i < n; i++) tl.set(caret, { opacity: 0 }, '+=0.36').set(caret, { opacity: 1 }, '+=0.3'); };
    tl.to({}, { duration: 3.4 }).call(moveTo(letters.length)).set(caret, { opacity: 1 });
    blink(1);
    for (let i = letters.length - 1; i >= wordStart; i--) tl.call(vis(i, false), [], '+=0.045').call(moveTo(i));
    blink(1);
    for (let i = wordStart; i < letters.length; i++) tl.call(vis(i, true), [], `+=${(.06 + ((i * 37) % 7) / 100).toFixed(2)}`).call(moveTo(i + 1));
    blink(1);
    tl.set(caret, { opacity: 0 }, '+=0.36');
    return tl;
  }

  /* ---------- pointer-lit band: 4 trailing light pools follow the pointer ---------- */
  const band = root.querySelector('.schematic');
  if (!band) return;
  const LAG = [.2, .38, .56, .78], IDLE = 500, BASE = { r: 230, core: 55 }, GROW = { duration: .7, ease: 'df.inOut' };
  const logoWrap = root.querySelector('.footer__logo');
  const fx = schematicFx(band);
  const lf = logoWrap ? logoFx(logoWrap) : null;
  const pools = LAG.map(() => ({ x: 0, y: 0 }));
  const to = pools.map((p, i) => ({ x: G.quickTo(p, 'x', { duration: LAG[i], ease: 'df.out' }), y: G.quickTo(p, 'y', { duration: LAG[i], ease: 'df.out' }) }));
  const win = { ...BASE };
  let lit = false, visible = false, wide = false, overLogo = false, pinned = false, touching = false, idle = 0;
  let origin = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
  const paintPools = () => pools.forEach((p, i) => { band.style.setProperty(`--x${i}`, `${p.x.toFixed(1)}px`); band.style.setProperty(`--y${i}`, `${p.y.toFixed(1)}px`); });
  const paintWin = () => { band.style.setProperty('--r', win.r.toFixed(1)); band.style.setProperty('--core', win.core.toFixed(1)); };
  const follow = () => { const x = ptr.x + scrollX - origin.x, y = ptr.y + scrollY - origin.y; to.forEach((q) => { q.x(x); q.y(y); }); };
  const armIdle = () => { clearTimeout(idle); if (!touching && !wide) idle = setTimeout(fadeOut, IDLE); };
  const coverAll = () => {
    if (!logoWrap) return BASE.core;
    const b = band.getBoundingClientRect(), l = logoWrap.getBoundingClientRect();
    const cx = l.left + l.width / 2 - b.left, cy = l.top + l.height / 2 - b.top;
    const far = Math.max(Math.hypot(cx, cy), Math.hypot(b.width - cx, cy), Math.hypot(cx, b.height - cy), Math.hypot(b.width - cx, b.height - cy));
    return (far + l.width * .75) / (l.width / 184 || 1);
  };
  const setWide = (on) => {
    if (on === wide) return;
    wide = on;
    const core = on ? coverAll() : BASE.core;
    G.to(win, { core, r: core + BASE.r - BASE.core, ...GROW, overwrite: true, onUpdate: paintWin });
    lf?.set(on); fx.boost(on);
    on ? clearTimeout(idle) : armIdle();
  };
  const syncWide = () => setWide(overLogo || pinned);
  const pin = (on) => { pinned = on; logoWrap?.setAttribute('aria-pressed', String(on)); };
  const reset = () => {
    clearTimeout(idle); G.killTweensOf(band); G.killTweensOf(win); G.set(band, { opacity: 0 });
    band.classList.remove('is-on'); G.ticker.remove(paintPools); removeEventListener('scroll', follow);
    Object.assign(win, BASE); paintWin(); fx.pause(); lf?.set(false, true); pin(false);
    lit = visible = wide = false;
  };
  function fadeOut() { clearTimeout(idle); if (lit && !wide) { visible = false; G.to(band, { opacity: 0, duration: .6, ease: 'df.inOut', overwrite: true, onComplete: reset }); } }
  function lightAt(x, y) {
    ptr = { x, y };
    if (!lit) {
      lit = true;
      const r = band.getBoundingClientRect();
      origin = { x: r.left + scrollX, y: r.top + scrollY };
      const lx = x - r.left, ly = y - r.top;
      to.forEach((q, i) => { q.x(lx, lx); q.y(ly, ly); pools[i].x = lx; pools[i].y = ly; });
      paintPools(); band.classList.add('is-on'); G.ticker.add(paintPools); addEventListener('scroll', follow, { passive: true }); fx.play();
    }
    follow();
    if (!visible) { visible = true; G.to(band, { opacity: 1, duration: .3, ease: 'df.out', overwrite: true }); }
    syncWide(); armIdle();
  }
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') lightAt(e.clientX, e.clientY); });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') { overLogo = false; syncWide(); fadeOut(); } });
  if (logoWrap) {
    logoWrap.setAttribute('role', 'button'); logoWrap.setAttribute('aria-label', 'Blueprint view'); logoWrap.tabIndex = 0; pin(false);
    const centre = () => { const r = logoWrap.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const flipPin = (pt = centre()) => { pin(!pinned); pinned ? lightAt(pt.x, pt.y) : syncWide(); };
    logoWrap.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { overLogo = true; lightAt(e.clientX, e.clientY); } });
    logoWrap.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') { overLogo = false; syncWide(); } });
    let kind = '';
    logoWrap.addEventListener('pointerdown', (e) => (kind = e.pointerType));
    logoWrap.addEventListener('click', (e) => { const k = kind; kind = ''; lf?.press(); if (k !== 'mouse' && k !== 'pen') flipPin(e.detail ? { x: e.clientX, y: e.clientY } : undefined); });
    logoWrap.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) { lf?.press(); flipPin(); } } });
    logoWrap.addEventListener('blur', () => { if (pinned) { pin(false); syncWide(); } });
  }
  const onTouch = (e) => { const t = e.touches[0]; if (t) { touching = true; lightAt(t.clientX, t.clientY); } };
  const offTouch = (e) => { if (!e.touches.length) { touching = false; armIdle(); } };
  root.addEventListener('touchstart', onTouch, { passive: true });
  root.addEventListener('touchmove', onTouch, { passive: true });
  root.addEventListener('touchend', offTouch, { passive: true });
  root.addEventListener('touchcancel', offTouch, { passive: true });
  ST.create({ trigger: root, start: 'top bottom', end: 'bottom top', onToggle: (s) => { if (!s.isActive && lit) reset(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && lit) reset(); });
})();
