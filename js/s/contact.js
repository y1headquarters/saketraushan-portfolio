/* 06 · Contact: fade-up reveals, mono scramble, live pulse on the "open" dot */
(() => {
  const root = document.querySelector('#contact');
  if (!root) return;
  const SR = window.SR || {};
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !SR.reduce && G && ST;

  if (G && !window.__srEases) {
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

  const items = [...root.querySelectorAll('[data-reveal]')].filter((el) => !el.dataset.revealReady);
  if (!motion) { items.forEach((el) => (el.style.opacity = 1)); return; }

  /* reveal: fade up 16px, batched, once */
  items.forEach((el) => { el.dataset.revealReady = '1'; G.set(el, { opacity: 0, y: 16 }); });
  const pending = new Set(items);
  const show = (els, cfg) => { els.forEach((el) => pending.delete(el)); return G.to(els, { opacity: 1, y: 0, overwrite: true, clearProps: 'transform', ...cfg }); };
  ST.batch(items, {
    start: 'top 92%', once: true,
    onEnter: (els) => {
      const past = els.filter((el) => el.getBoundingClientRect().bottom < 0);
      const now = els.filter((el) => !past.includes(el) && pending.has(el));
      if (past.length) show(past, { duration: 0 });
      if (now.length) show(now, { duration: .9, ease: 'df.expo', stagger: { each: .06, amount: Math.min(.3, .06 * (now.length - 1)) } });
    },
  });
  root.addEventListener('focusin', (e) => { const hit = items.filter((el) => pending.has(el) && el.contains(e.target)); if (hit.length) show(hit, { duration: .35, ease: 'df.out' }); });

  /* scramble: random glyphs resolve left to right */
  const GLYPHS = '!#+?$%&*/<>=_0123456789';
  const raf = new WeakMap();
  const scramble = (el, dur = 640) => {
    const text = el.dataset.scrambleText ?? (el.dataset.scrambleText = el.textContent ?? '');
    cancelAnimationFrame(raf.get(el) ?? 0);
    const t0 = performance.now();
    let last = 0;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      if (p < 1 && now - last < 42) { raf.set(el, requestAnimationFrame(step)); return; }
      last = now;
      const fixed = Math.floor(Math.max(0, (p - .15) / .85) * text.length);
      let s = '';
      for (let i = 0; i < text.length; i++) s += i < fixed || text[i] === ' ' ? text[i] : GLYPHS[(Math.random() * 23) | 0];
      el.textContent = p >= 1 ? text : s;
      if (p < 1) raf.set(el, requestAnimationFrame(step));
    };
    raf.set(el, requestAnimationFrame(step));
  };
  const lockWidth = (el) => { el.style.minWidth = ''; const w = el.getBoundingClientRect().width; if (w) el.style.minWidth = `${w}px`; };
  const scr = [...root.querySelectorAll('[data-scramble]')].filter((el) => !el.dataset.scrambleReady);
  scr.forEach((el) => {
    el.dataset.scrambleReady = '1';
    el.dataset.scrambleText = el.textContent ?? '';
    lockWidth(el);
    if (!el.closest('[aria-hidden="true"]')) {
      const sr = document.createElement('span');
      sr.className = 'sr-only'; sr.textContent = el.dataset.scrambleText;
      el.setAttribute('aria-hidden', 'true'); el.after(sr);
    }
    ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => scramble(el) });
    (el.closest('[data-scramble-host]') ?? el).addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') scramble(el, 520); });
  });
  document.fonts?.ready.then(() => scr.forEach(lockWidth));

  /* the green dot pulses only while the section is on screen and the tab is visible */
  let onScreen = false;
  const sync = () => root.classList.toggle('is-live', onScreen && !document.hidden);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(root);
  document.addEventListener('visibilitychange', sync);
})();
