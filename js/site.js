/* saketraushan.com — interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- intro curtain ---- */
  const curtain = $('.curtain');
  if (curtain) {
    const lift = () => { curtain.classList.add('go'); setTimeout(() => curtain.remove(), 1400); };
    if (reduce) curtain.remove(); else setTimeout(lift, 750);
  }

  /* ---- split headings into words ---- */
  $$('.split').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
  });

  /* ---- reveal on scroll ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  $$('.rv, .split').forEach((el) => io.observe(el));

  /* ---- hero word cycler ---- */
  const words = $$('.cycle-words > span');
  const chip = $('.chip');
  const chipColors = ['#ff5a1f', '#2f54eb', '#16a34a', '#121212'];
  if (words.length) {
    let k = 0;
    words[0].classList.add('on');
    if (!reduce) setInterval(() => {
      const prev = words[k];
      prev.classList.remove('on'); prev.classList.add('off');
      setTimeout(() => prev.classList.remove('off'), 800);
      k = (k + 1) % words.length;
      words[k].classList.add('on');
      if (chip) chip.style.background = chipColors[k % chipColors.length];
    }, 2400);
  }

  /* ---- hero tiles: entrance + scroll/mouse parallax ---- */
  const tiles = $$('.tile');
  tiles.forEach((t, i) => setTimeout(() => t.classList.add('in'), 900 + i * 90));
  let mx = 0, my = 0, sy = 0, ticking = false;
  const paint = () => {
    ticking = false;
    tiles.forEach((t) => {
      const d = parseFloat(t.dataset.depth || 0.2);
      const r = parseFloat(t.dataset.rot || 0);
      const dx = mx * d * 40;
      const dy = my * d * 40 - sy * d * 1.1;
      t.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${r + sy * d * 0.01}deg)`;
    });
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  if (!reduce && tiles.length) {
    addEventListener('mousemove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; queue(); }, { passive: true });
    addEventListener('scroll', () => { sy = Math.min(scrollY, innerHeight * 1.5); queue(); }, { passive: true });
  }
  paint();

  /* ---- magnetic buttons ---- */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.btn, .magnet').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* ---- counters ---- */
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target, to = parseFloat(el.dataset.to), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
      if (reduce) { el.textContent = pre + to + suf; return; }
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - p, 4);
        el.textContent = pre + Math.round(to * v) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-to]').forEach((el) => cio.observe(el));

  /* ---- pill nav: show after hero, active section, scroll % ---- */
  const nav = $('.pillnav');
  if (nav) {
    const pct = $('.pct', nav);
    const links = $$('a[data-sec]', nav);
    const secs = links.map((a) => document.getElementById(a.dataset.sec)).filter(Boolean);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (pct) pct.textContent = Math.round((scrollY / Math.max(1, max)) * 100) + '%';
      nav.classList.toggle('show', scrollY > innerHeight * 0.35 || nav.dataset.always === '1');
      let cur = secs[0] && secs[0].id;
      secs.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) cur = s.id; });
      links.forEach((a) => a.classList.toggle('active', a.dataset.sec === cur));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- footer: lit grid cells ---- */
  const cells = $('.foot-cells');
  if (cells && !reduce) {
    for (let i = 0; i < 14; i++) {
      const c = document.createElement('i');
      c.style.left = Math.floor(Math.random() * 30) * 48 + 1 + 'px';
      c.style.top = Math.floor(Math.random() * 8) * 48 + 1 + 'px';
      c.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
      cells.append(c);
    }
  }

  /* ---- lightbox (case studies) ---- */
  const lb = $('.lightbox');
  if (lb) {
    const img = $('img', lb);
    $$('.gallery img, .zoom').forEach((g) => g.addEventListener('click', () => {
      img.src = g.currentSrc || g.src; img.alt = g.alt; lb.classList.add('open');
    }));
    const close = () => lb.classList.remove('open');
    lb.addEventListener('click', close);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---- year ---- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
