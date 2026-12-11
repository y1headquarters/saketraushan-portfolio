/* floating dock: active-section pill, icon open/draw, progress comb (seek bar), compact menu, show/hide */
(() => {
  const nav = document.querySelector('[data-nav]');
  if (!nav || nav.dataset.ready) return;
  nav.dataset.ready = 'true';
  const SR = window.SR || {};
  const G = window.gsap;
  const motion = !SR.reduce && !!G;

  /* shared eases (cubic-bezier) */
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
  if (G && !window.__srEases) {
    window.__srEases = true;
    G.registerEase('df.out', bez(.22, 1, .36, 1));
    G.registerEase('df.inOut', bez(.65, 0, .35, 1));
    G.registerEase('df.expo', bez(.16, 1, .3, 1));
  }

  /* interaction sounds (own tiny synth; off when the toggle says so) */
  const sound = (() => {
    const btn = nav.querySelector('[data-sound-toggle]');
    const label = nav.querySelector('[data-sound-label]');
    let on = true, ctx = null;
    try { on = localStorage.getItem('sr-sound') !== 'off'; } catch (e) {}
    const paint = () => {
      if (!btn) return;
      btn.dataset.state = on ? 'on' : 'off';
      btn.setAttribute('aria-pressed', String(on));
      if (label) label.textContent = on ? 'Sound on' : 'Sound off';
    };
    const tone = (f, dur, peak, glide) => {
      if (!on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f * (glide || 1), t); o.frequency.exponentialRampToValueAtTime(f, t + .02);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
      } catch (e) {}
    };
    const play = (kind) => {
      if (kind === 'open') tone(880, .09, .05, 1.4);
      else if (kind === 'close') tone(660, .08, .045, .8);
      else if (kind === 'forward') tone(1046, .07, .04, 1.3);
      else if (kind === 'back') tone(784, .07, .04, .8);
      else tone(1174, .05, .035, 1.5);
    };
    btn?.addEventListener('click', () => {
      on = !on; paint();
      try { localStorage.setItem('sr-sound', on ? 'on' : 'off'); } catch (e) {}
      if (on) play('tap');
    });
    paint();
    return play;
  })();

  if (motion) nav.classList.add('nav--motion');
  const $ = (s) => nav.querySelector(s);
  const toggle = $('[data-nav-toggle]'), menu = $('[data-nav-menu]'), list = $('.nav__list'), pill = $('[data-nav-pill]');
  const comb = $('[data-nav-progress]'), preview = $('[data-nav-preview]'), idxEl = $('[data-nav-index]'), pctEl = $('[data-nav-percent]'), curLabel = $('[data-nav-current-label]');

  /* build the tick comb */
  const SIZES = ['sm', 'md', 'lg'];
  if (comb && !comb.querySelector('[data-tick]')) {
    const n = +comb.dataset.count || 115, frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) { const t = document.createElement('span'); t.className = 'nav__tick nav__tick--sm'; t.dataset.tick = ''; frag.append(t); }
    comb.prepend(frag);
  }
  const ticks = [...nav.querySelectorAll('[data-tick]')];
  const links = [...nav.querySelectorAll('.nav__list [data-nav-link]')];
  const allLinks = [...nav.querySelectorAll('.nav__list [data-nav-link], .nav__menu [data-nav-link]')];
  const compactMQ = matchMedia('(max-width: 768px)');
  const names = new Map();
  links.forEach((a) => names.set(a.dataset.navLink, a.querySelector('.nav__text').textContent.trim()));
  const ctaId = $('.nav__cta')?.dataset.navLink;
  if (ctaId) names.set(ctaId, 'Contact');
  const ids = [...names.keys()];
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const OUT = { duration: .5, ease: 'df.out' }, OUT_FAST = { duration: .25, ease: 'df.out' };
  const drawDelay = (dist) => Math.min(.12, Math.max(0, dist - 60) * 4e-4);

  let current = $('[aria-current]')?.dataset.navLink ?? ids[0];
  if (curLabel) curLabel.style.setProperty('--label-w', $('.nav__list [aria-current] .nav__text')?.style.getPropertyValue('--label-w') || '0px');
  let introDone = false, pastFooter = false, focused = false, hovered = false, seeking = null;
  let shown = !motion;
  const isOpen = () => nav.dataset.open === 'true';
  const HIDE_Y = 16;

  function updateShown() {
    const want = introDone && (!pastFooter || focused || hovered || seeking !== null || isOpen());
    if (want === shown) return;
    shown = want;
    nav.toggleAttribute('data-hidden', !want);
    if (motion) {
      G.to(nav, want ? { autoAlpha: 1, y: 0, duration: .6, ease: 'df.out', overwrite: true, clearProps: 'transform' } : { opacity: 0, y: HIDE_Y, duration: .4, ease: 'df.inOut', overwrite: true });
      if (want) placePill(false);
    }
  }
  nav.addEventListener('focusin', (e) => { focused = e.target.matches(':focus-visible') || isOpen(); updateShown(); });
  nav.addEventListener('focusout', (e) => {
    const to = e.relatedTarget;
    if (to && nav.contains(to)) return;
    focused = false;
    if (isOpen() && to) setOpen(false, false);
    updateShown();
  });
  nav.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') hovered = true; });
  nav.addEventListener('pointerleave', () => { hovered = false; updateShown(); });
  const footName = document.querySelector('#footer .footer__name') || document.querySelector('#footer');
  if (footName) new IntersectionObserver(([e]) => { pastFooter = e.isIntersecting || e.boundingClientRect.top < 0; updateShown(); }, { rootMargin: '0px 0px 64px 0px' }).observe(footName);

  /* compact menu */
  function setOpen(open, moveFocus = true) {
    if (open === isOpen() || !toggle || !menu) return;
    nav.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    menu.inert = !open;
    updateShown();
    if (moveFocus) (open ? menu.querySelector('[aria-current]') ?? menu.querySelector('a') : toggle)?.focus({ preventScroll: true });
  }
  const flip = (moveFocus) => { const o = !isOpen(); setOpen(o, moveFocus); sound(o ? 'open' : 'close'); };
  toggle?.addEventListener('click', () => flip(true));
  $('[data-nav-current-pill]')?.addEventListener('click', () => flip(false));
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false, false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { e.preventDefault(); setOpen(false); } });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !nav.contains(e.target)) setOpen(false, false); });
  compactMQ.addEventListener('change', (e) => { if (!e.matches) setOpen(false, false); });

  /* gliding active pill */
  const rectIn = (el) => { const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - n.left - nav.clientLeft, y: r.top - n.top - nav.clientTop, w: r.width, h: r.height }; };
  let lastLink = null;
  function placePill(animate, from) {
    if (!motion || !pill) return 0;
    G.killTweensOf(pill);
    const link = links.find((a) => a.dataset.navLink === current);
    if (!link || !link.offsetWidth) {
      const r = animate && lastLink?.offsetWidth ? rectIn(lastLink) : null;
      if (r) G.to(pill, { x: r.x, width: r.w, ...OUT });
      G.to(pill, { opacity: 0, duration: animate ? .3 : 0 });
      return 0;
    }
    lastLink = link;
    const r = rectIn(link);
    if (!animate || !shown) { G.set(pill, { top: r.y, height: r.h, x: r.x, width: r.w, opacity: 1 }); return 0; }
    const visible = Number(G.getProperty(pill, 'opacity')) > .5;
    const dist = visible ? Math.abs(r.x - Number(G.getProperty(pill, 'x'))) : 0;
    G.set(pill, visible ? { top: r.y, height: r.h } : { top: r.y, height: r.h, x: from?.x ?? r.x, width: from?.w ?? r.w });
    G.to(pill, { x: r.x, width: r.w, ...OUT });
    G.to(pill, { opacity: 1, duration: .3, ease: 'df.out' });
    return dist;
  }

  /* per-link icon open/draw */
  const icons = links.map((a) => a.querySelector('.nav__icon'));
  const curIcons = new Map([...nav.querySelectorAll('.nav__current-icon > [data-nav-icon]')].map((e) => [e.dataset.navIcon, e]));
  const killAll = (els) => els.forEach((el) => G.getTweensOf(el).forEach((t) => t.kill()));
  const num = (el, p) => Number(G.getProperty(el, p)) || 0;
  function snapshotIcons() {
    const s = icons.map((el) => ({ open: num(el, '--nav-open'), draw: num(el, '--nav-draw') }));
    killAll(icons);
    G.set(icons, { clearProps: '--nav-open,--nav-draw' });
    return s;
  }
  function animateIcons(prev, dist) {
    icons.forEach((el, i) => {
      const target = +(links[i].dataset.navLink === current);
      const { open, draw } = prev[i];
      if (Math.abs(open - target) > .001) G.fromTo(el, { '--nav-open': open }, { '--nav-open': target, ...OUT, clearProps: '--nav-open' });
      if (Math.abs(draw - target) > .001) {
        const cfg = target ? { ...OUT, delay: draw > .05 ? 0 : drawDelay(dist) } : OUT_FAST;
        G.fromTo(el, { '--nav-draw': draw }, { '--nav-draw': target, ...cfg, clearProps: '--nav-draw' });
      }
    });
  }
  const state = (el) => ({ o: Number(G.getProperty(el, 'opacity')), s: Number(G.getProperty(el, 'scale')) });
  function swapCurrentIcon(id, animate) {
    const next = curIcons.get(id);
    if (!next || next.classList.contains('is-current')) return;
    const all = [...curIcons.values()], st = motion ? all.map(state) : [];
    if (motion) { killAll(all); G.set(all, { clearProps: 'all' }); }
    all.forEach((el) => el.classList.toggle('is-current', el === next));
    if (animate) all.forEach((el, i) => {
      const s = st[i];
      if (el === next) G.fromTo(el, { autoAlpha: s.o, scale: s.o > .02 ? s.s : .6 }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'df.out', clearProps: 'all' });
      else if (s.o > .02) G.fromTo(el, { autoAlpha: s.o, scale: s.s }, { autoAlpha: 0, scale: .6, duration: .3, ease: 'df.out', clearProps: 'all' });
    });
  }
  if (motion && list) new ResizeObserver(() => { if (!icons.some((el) => G.isTweening(el))) placePill(false); }).observe(list);
  new ResizeObserver(([e]) => { const w = e.borderBoxSize?.[0]?.inlineSize ?? nav.offsetWidth; nav.style.setProperty('--nav-dock-w', `${Math.round(w)}px`); }).observe(nav);

  /* mission icon fills in step by step (mission section may dispatch `mission:step`) */
  const missionIcons = [...nav.querySelectorAll('[data-nav-icon="mission"]')];
  let mStep = document.getElementById('mission')?.dataset.missionStep;
  if (mStep !== undefined) missionIcons.forEach((el) => (el.dataset.step = mStep));
  let bump = null;
  function bumpMission() {
    const el = compactMQ.matches ? curIcons.get('mission') : icons[links.findIndex((a) => a.dataset.navLink === 'mission')];
    if (!el) return;
    const glyph = el.querySelector('.nav__glyph');
    if ((compactMQ.matches ? Number(G.getProperty(el, 'opacity')) : num(el, '--nav-draw')) < .9) return;
    bump?.kill();
    bump = G.timeline().to(glyph, { scale: .86, duration: .14, ease: 'power2.out' }).to(glyph, { scale: 1, duration: .55, ease: 'df.out', clearProps: 'transform' });
  }
  window.addEventListener('mission:step', (e) => {
    const d = e.detail, n = typeof d === 'number' ? d : d?.step;
    if (typeof n !== 'number' || !Number.isFinite(n)) return;
    const s = String(Math.min(3, Math.max(0, Math.round(n))));
    if (s === mStep) return;
    const first = mStep === undefined;
    mStep = s;
    missionIcons.forEach((el) => (el.dataset.step = s));
    if (!first && motion && shown && current === 'mission') bumpMission();
  });

  function setCurrent(id) {
    if (id === current) return;
    const anim = motion && shown, wide = !compactMQ.matches;
    const i = links.findIndex((a) => a.dataset.navLink === id);
    const from = anim && wide && i >= 0 ? rectIn(links[i]) : undefined;
    const prev = motion ? snapshotIcons() : null;
    current = id;
    allLinks.forEach((a) => (a.dataset.navLink === id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    swapCurrentIcon(id, anim && !wide);
    if (curLabel) { curLabel.textContent = names.get(id) ?? ''; const lw = nav.querySelector(`.nav__list [data-nav-link="${id}"] .nav__text`)?.style.getPropertyValue('--label-w'); curLabel.style.setProperty('--label-w', lw || '0px'); }
    if (idxEl) idxEl.textContent = String(ids.indexOf(id) + 1).padStart(2, '0');
    const dist = placePill(true, from);
    if (prev && anim && wide) animateIcons(prev, dist);
    syncAria();
  }

  /* which section is under the viewport's midline */
  let lockUntil = 0;
  const live = new Set();
  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
  const byMidline = () => sections.filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop()?.id;
  const resolve = () => {
    if (performance.now() < lockUntil) return;
    lockUntil = 0;
    const id = ids.filter((k) => live.has(k)).pop() ?? byMidline();
    if (id) setCurrent(id);
  };
  const unlock = () => { if (lockUntil) { lockUntil = 0; resolve(); } };
  const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? live.add(e.target.id) : live.delete(e.target.id))); resolve(); }, { rootMargin: '-50% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-nav-link]'), id = a?.dataset.navLink;
    if (!id || !document.getElementById(id)) return;
    endSeek(); setCurrent(id);
    lockUntil = performance.now() + 1500;
    setTimeout(resolve, 1550);
    if (!SR.lenis) { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: SR.reduce ? 'auto' : 'smooth' }); }
  });
  window.addEventListener('scrollend', unlock);
  window.addEventListener('wheel', () => { unlock(); endSeek(); }, { passive: true });
  window.addEventListener('touchstart', (e) => { if (!nav.contains(e.target)) unlock(); }, { passive: true });

  /* progress comb */
  const N = ticks.length;
  let onCount = 0, pct = 0, ticking = !!motion, vh = 0, maxY = 0;
  const measure = () => { vh = innerHeight; maxY = Math.max(0, document.documentElement.scrollHeight - vh); };
  const progAt = (y) => clamp01((Math.min(Math.max(y, 0), maxY) + vh) / (maxY + vh || 1));
  const yFor = (p) => Math.min(maxY, Math.max(0, clamp01(p) * (maxY + vh) - vh));
  const tickClass = (i, n) => i >= n ? 'nav__tick nav__tick--sm' : `nav__tick nav__tick--${SIZES[i === 0 || i === n - 1 ? 0 : i <= 2 || i >= n - 3 ? 1 : 2]} is-on`;
  const handleAt = (n) => clamp01((n - .5) / Math.max(1, N - 1));
  function paintTicks(n, force) {
    if (n !== onCount || force) {
      const a = force ? 0 : Math.max(0, Math.min(n, onCount) - 3), b = force ? N - 1 : Math.min(N - 1, Math.max(n, onCount));
      for (let i = a; i <= b; i++) { const c = tickClass(i, n); if (ticks[i].className !== c) ticks[i].className = c; }
      onCount = n;
    }
    comb?.style.setProperty('--nav-p', String(handleAt(onCount)));
  }
  function syncAria() {
    if (!comb) return;
    const v = seeking === null ? pct : Math.round(seeking * 100), txt = `${v}% — ${names.get(current) ?? ''}`;
    if (comb.getAttribute('aria-valuetext') !== txt) { comb.setAttribute('aria-valuenow', String(v)); comb.setAttribute('aria-valuetext', txt); }
  }
  function update() {
    const p = progAt(scrollY);
    paintTicks(Math.round(p * N));
    const v = Math.round(p * 100);
    if (pctEl && v !== pct) { pctEl.textContent = `${String(v).padStart(2, '0')}%`; pctEl.classList.toggle('is-wide', v >= 100); }
    pct = v; syncAria();
  }
  let raf = 0;
  const schedule = () => { if (ticking && !raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); };
  measure(); paintTicks(0, true); update();
  addEventListener('scroll', () => { ticking = true; schedule(); }, { passive: true });
  const atTop = () => { const t = scrollY <= 2; if (nav.hasAttribute('data-at-top') !== t) nav.toggleAttribute('data-at-top', t); };
  atTop(); addEventListener('scroll', atTop, { passive: true });
  const onResize = () => { measure(); schedule(); };
  addEventListener('resize', onResize);
  new ResizeObserver(onResize).observe(document.body);

  /* seeking: click / keys glide the page to a point on the comb */
  const smoothBusy = () => SR.lenis ? SR.lenis.isScrolling === 'smooth' : false;
  let seekRaf = 0;
  function endSeek() { cancelAnimationFrame(seekRaf); seekRaf = 0; if (seeking !== null) { seeking = null; syncAria(); updateShown(); } }
  const watchSeek = () => { seekRaf = 0; if (smoothBusy()) seekRaf = requestAnimationFrame(watchSeek); else endSeek(); };
  function seekTo(p) {
    measure();
    seeking = Math.min(1, Math.max(progAt(0), p));
    ticking = true; unlock(); updateShown(); syncAria();
    const y = yFor(seeking);
    if (SR.lenis) SR.lenis.scrollTo(y, { duration: 1.2 });
    else { scrollTo({ top: y, behavior: SR.reduce ? 'auto' : 'smooth' }); setTimeout(endSeek, SR.reduce ? 0 : 900); }
    schedule();
    cancelAnimationFrame(seekRaf);
    if (SR.lenis) seekRaf = requestAnimationFrame(() => requestAnimationFrame(watchSeek));
  }
  if (comb) {
    const minN = () => Math.round(progAt(0) * N);
    const nAt = (x) => { const r = comb.getBoundingClientRect(), f = (x - r.left - .5) / Math.max(1, r.width - 1) * (N - 1); return Math.min(N, Math.max(minN(), Math.round(f + .5))); };
    comb.addEventListener('click', (e) => {
      if (e.button !== 0) return;
      measure();
      const n = nAt(e.clientX), p = n <= minN() ? 0 : n / N;
      sound(p < progAt(scrollY) ? 'back' : 'forward');
      seekTo(p);
    });
    const STEP = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, PageDown: 10, PageUp: -10 };
    comb.addEventListener('keydown', (e) => {
      let v = null;
      if (e.key === 'Home') v = 0; else if (e.key === 'End') v = 100;
      else if (e.key in STEP) v = Math.round((seeking ?? progAt(scrollY)) * 100) + STEP[e.key];
      if (v === null) return;
      e.preventDefault();
      if (!e.repeat) sound(v / 100 < (seeking ?? progAt(scrollY)) ? 'back' : 'forward');
      seekTo(v / 100);
    });
    if (preview) {
      let px = null, pr = 0;
      const paint = () => { pr = 0; if (px === null) return; const w = comb.getBoundingClientRect().width, x = handleAt(nAt(px)) * (w - 1) + .5; preview.style.transform = `translateX(${Math.round(x - 1)}px)`; };
      const fine = (e) => e.pointerType === 'mouse' || e.pointerType === 'pen';
      comb.addEventListener('pointerenter', (e) => { if (!fine(e)) return; measure(); px = e.clientX; paint(); comb.toggleAttribute('data-preview', true); });
      comb.addEventListener('pointermove', (e) => { if (!fine(e)) return; px = e.clientX; pr ||= requestAnimationFrame(paint); });
      comb.addEventListener('pointerleave', () => { px = null; cancelAnimationFrame(pr); pr = 0; comb.toggleAttribute('data-preview', false); });
    }
  }

  /* entrance: wait for the hero intro (or 1.6s), then rise in */
  if (motion) G.set(nav, { autoAlpha: 0, y: HIDE_Y });
  let fallback = 0;
  const arrive = () => { if (introDone) return; introDone = true; clearTimeout(fallback); updateShown(); };
  placePill(false);
  if (!motion || !document.getElementById('hero')) arrive();
  else { addEventListener('motion:intro-done', arrive, { once: true }); fallback = setTimeout(arrive, 1600); }
  if (!motion) { nav.style.visibility = 'visible'; resolve(); }
  else requestAnimationFrame(resolve);
})();
