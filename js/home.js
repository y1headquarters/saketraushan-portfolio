/* saketraushan.com — homepage motion */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const W = () => innerWidth, H = () => innerHeight;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------------- hero tiles ---------------- */
  const Y = '/assets/work/y1/', R = '/assets/work/raushco/';
  // x,y: offset from centre at a 1440x900 viewport; w,h: size; z: depth
  const TILES = [
    { img: Y + 'v1-splash.webp', x: -560, y: -230, w: 130, h: 282, z: 0, cls: 'blk' },
    { img: R + 'feature-graphic.webp', x: 330, y: -300, w: 270, h: 132, z: -60 },
    { img: R + 'icon-512.webp', x: -300, y: -320, w: 108, h: 108, z: 40 },
    { txt: ['Y1 · 8 months', '₹2.5M+', 'in assets, from 7 deposits'], x: -590, y: 150, w: 170, h: 112, z: 60 },
    { img: Y + 'v2-deposit-keypad.webp', x: -330, y: 300, w: 116, h: 253, z: -20 },
    { img: R + '1-home.webp', x: 600, y: -130, w: 128, h: 256, z: 30 },
    { img: Y + 'v2-onboarding-1-deposit-app.webp', x: 560, y: 260, w: 128, h: 279, z: -40 },
    { txt: ['Shipping', 'iOS +', 'Android'], cls: 'org', x: 300, y: 330, w: 128, h: 112, z: 80, light: 1 },
    { img: Y + 'v1-jini-monk.webp', x: -40, y: 430, w: 104, h: 225, z: -120, cls: 'blk' },
    { img: R + '5-cards.webp', x: -90, y: -440, w: 108, h: 216, z: -260 },
    { img: Y + 'v2-home-fd.webp', x: 120, y: -400, w: 100, h: 218, z: -380 },
    { img: R + '3-deposit.webp', x: -720, y: -40, w: 104, h: 208, z: -420 },
    { img: Y + 'v1-gold-chart.webp', x: 730, y: 90, w: 96, h: 208, z: -360, cls: 'blk' },
    { img: R + '6-splash.webp', x: 420, y: -10, w: 92, h: 184, z: -700, cls: 'blk' },
    { img: Y + 'v2-onboarding-2-850.webp', x: -430, y: -40, w: 92, h: 200, z: -760 },
    { img: R + '8-onboarding-info.webp', x: 180, y: 260, w: 92, h: 184, z: -820 },
    { img: Y + 'v1-cards-list.webp', x: -200, y: 140, w: 86, h: 200, z: -900, cls: 'blk' },
    { img: Y + 'v2-kyc-aadhaar-intro.webp', x: 260, y: -190, w: 86, h: 188, z: -980 },
  ];
  const tileBox = $('.tiles');
  const tiles = TILES.map((d, i) => {
    const el = document.createElement('div');
    el.className = 't ' + (d.cls || '') + (d.txt ? ' txt' : '');
    if (d.img) { const im = new Image(); im.src = d.img; im.alt = ''; im.decoding = 'async'; el.append(im); }
    if (d.txt) {
      el.innerHTML = `<span class="mono"${d.light ? ' style="color:#fff"' : ''}>${d.txt[0]}</span><b${d.light ? ' style="color:#fff"' : ''}>${d.txt[1]}${d.light ? '<br>' + d.txt[2] : ''}</b>${d.light ? '' : `<span>${d.txt[2]}</span>`}`;
    }
    tileBox && tileBox.append(el);
    setTimeout(() => el.classList.add('in'), 250 + i * 60);
    return { el, d };
  });

  /* ---------------- word cycler ---------------- */
  const words = $$('.cw > span');
  if (words.length) {
    let k = 0; words[0].classList.add('on');
    if (!reduce) setInterval(() => {
      const p = words[k]; p.classList.remove('on'); p.classList.add('off');
      setTimeout(() => p.classList.remove('off'), 800);
      k = (k + 1) % words.length; words[k].classList.add('on');
    }, 2600);
  }

  /* ---------------- isometric stacks (own drawings) ---------------- */
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };
  function drawStack(svg, { layers, top0, gap, glyph }) {
    const cx = 200, w = 128, h = 72, t = 14;
    const groups = [];
    const conn = mk('g', {}, svg);
    for (const x of [cx - w, cx, cx + w]) mk('line', { x1: x, y1: top0 + (x === cx ? h : 0), x2: x, y2: top0 + gap * (layers - 1) + t + (x === cx ? h : 0), stroke: '#4a4a46', 'stroke-dasharray': '3 4' }, conn);
    for (let i = layers - 1; i >= 0; i--) {
      const y = top0 + i * gap;
      const g = mk('g', { class: 'layer' }, svg);
      g.dataset.i = i;
      mk('polygon', { points: `${cx - w},${y} ${cx},${y + h} ${cx},${y + h + t} ${cx - w},${y + t}`, fill: '#121212', stroke: '#5c5c58' }, g);
      mk('polygon', { points: `${cx + w},${y} ${cx},${y + h} ${cx},${y + h + t} ${cx + w},${y + t}`, fill: '#0e0e0e', stroke: '#5c5c58' }, g);
      mk('polygon', { points: `${cx},${y - h} ${cx + w},${y} ${cx},${y + h} ${cx - w},${y}`, fill: i === 0 ? '#1c1c1c' : '#171717', stroke: '#a3a39e' }, g);
      for (const [px, py] of [[cx, y - h], [cx + w, y], [cx, y + h], [cx - w, y]]) mk('circle', { cx: px, cy: py, r: 2.2, fill: '#e8e8e2' }, g);
      // inset outline on every layer
      const face = mk('g', { transform: `matrix(${w / 100},${-h / 100},${w / 100},${h / 100},${cx - w},${y})` }, g);
      mk('rect', { x: 12, y: 12, width: 76, height: 76, rx: 8, fill: 'none', stroke: i === 0 ? '#ff5a1f' : '#3a3a37', 'stroke-width': 0.9, 'vector-effect': 'non-scaling-stroke' }, face);
      if (i === 0 && glyph === 's') mk('path', { d: 'M66 30H42a10 10 0 0 0 0 20h16a10 10 0 0 1 0 20H34', fill: 'none', stroke: '#ff5a1f', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }, face);
      if (i === 0 && glyph === 'ai') {
        const tx = mk('text', { x: 50, y: 58, 'text-anchor': 'middle', fill: '#ff5a1f', 'font-family': 'JetBrains Mono, monospace', 'font-size': 26, 'font-weight': 500 }, face);
        tx.textContent = 'AI';
        for (let k = 0; k < 4; k++) mk('rect', { x: 22 + k * 15, y: 72, width: 9, height: 4, rx: 1, fill: k % 2 ? '#ff5a1f' : '#6b3a22' }, face);
      }
      if (i > 0) for (const px of [cx - w, cx + w]) mk('circle', { cx: px, cy: y + t / 2, r: 1.8, fill: '#ff5a1f' }, g);
      groups.unshift(g);
    }
    return groups;
  }
  const isoMission = $('[data-iso="mission"]');
  const missionLayers = isoMission ? drawStack(isoMission, { layers: 3, top0: 110, gap: 105, glyph: 's' }) : [];
  const isoHow = $('[data-iso="how"]');
  const howLayers = isoHow ? drawStack(isoHow, { layers: 4, top0: 95, gap: 78, glyph: 'ai' }) : [];

  /* ---------------- grid lines with dots ---------------- */
  function buildGrid(el) {
    el.innerHTML = '';
    const r = el.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || Math.max(16, Math.min(40, W() * 0.028));
    const xs = el.dataset.grid === 'foot' ? [pad, r.width * 0.41, r.width * 0.59, r.width - pad] : [pad, r.width - pad];
    const ys = el.dataset.grid === 'foot' ? [70, 200, 330] : [56, r.height - 56];
    xs.forEach((x) => { const v = document.createElement('i'); v.className = 'v'; v.style.left = x + 'px'; el.append(v); });
    ys.forEach((y) => { const h = document.createElement('i'); h.className = 'h'; h.style.top = y + 'px'; el.append(h); });
    xs.forEach((x) => ys.forEach((y) => { const d = document.createElement('i'); d.className = 'dot'; d.style.left = x + 'px'; d.style.top = y + 'px'; el.append(d); }));
  }
  const grids = $$('[data-grid]');
  const regrid = () => grids.forEach(buildGrid);
  regrid(); addEventListener('resize', regrid);

  /* ---------------- reveals ---------------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  $$('.rv').forEach((el) => io.observe(el));

  /* counters */
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to; if (reduce) return;
    const t0 = performance.now();
    const step = (t) => { const p = clamp((t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-to]').forEach((el) => cio.observe(el));

  /* ---------------- pill nav ---------------- */
  const ticks = $('.ticks');
  const NT = 46;
  if (ticks) for (let i = 0; i < NT; i++) ticks.append(document.createElement('i'));
  const tickEls = ticks ? [...ticks.children] : [];
  const navLinks = $$('.pnav a[data-sec]');
  const navSecs = navLinks.map((a) => document.getElementById(a.dataset.sec));
  const pctEl = $('[data-pct]'), numEl = $('[data-secnum]');

  /* ---------------- main scroll loop ---------------- */
  const stage = $('.stage'), pin = $('.stage-pin'), copy = $('.hero-copy'), lines = $$('.intro-lines .ln'), curs = $$('.cur');
  const mission = $('.mission'), how = $('.how');
  let mx = 0, my = 0, dirty = true;
  const LIGHT = [244, 244, 241], DARK = [22, 22, 22];

  function frame() {
    if (dirty) {
      dirty = false;
      const vw = W(), vh = H();
      const sx = vw / 1440, sy = vh / 900, ss = clamp(Math.min(sx, sy), 0.5, 1.25);
      /* stage progress */
      const sr = stage.getBoundingClientRect();
      const p = clamp(-sr.top / Math.max(1, sr.height - vh));
      const darkT = clamp((p - 0.1) / 0.18);
      const bg = LIGHT.map((c, i) => Math.round(lerp(c, DARK[i], darkT)));
      pin.style.setProperty('--stage-bg', `rgb(${bg.join(',')})`);
      const fly = reduce ? 0 : p;
      tiles.forEach(({ el, d }) => {
        const spread = 1 + fly * 0.9;
        const x = d.x * sx * spread + mx * (30 + d.z * 0.02) * -1;
        const y = d.y * sy * spread + my * (30 + d.z * 0.02) * -1;
        const z = d.z + fly * 760;
        el.style.width = d.w * ss + 'px'; el.style.height = d.h * ss + 'px';
        el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(0)}px)`;
        const near = z > 600 ? clamp(1 - (z - 600) / 250) : 1;
        const base = d.z < -300 ? darkT : 1; // far tiles only show once the stage turns dark
        el.style.opacity = el.classList.contains('in') ? (near * base).toFixed(3) : '';
        el.style.filter = darkT > 0.01 ? `brightness(${lerp(1, 0.82, darkT).toFixed(2)})` : '';
      });
      const fade = clamp(1 - (p - 0.04) / 0.13);
      copy.style.opacity = fade; copy.style.transform = `translateY(${(-60 * (1 - fade)).toFixed(1)}px)`;
      copy.style.pointerEvents = fade < 0.5 ? 'none' : '';
      curs.forEach((c) => { c.style.opacity = fade; });
      lines.forEach((ln, i) => {
        const a = clamp((p - (0.32 + i * 0.12)) / 0.1);
        ln.style.opacity = a; ln.style.transform = `translateY(${(20 * (1 - a)).toFixed(1)}px)`;
      });

      /* exploded iso stacks */
      const spreadOf = (el) => { if (!el) return 0; const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh + r.height * 0.6)); };
      const ms = spreadOf(mission);
      missionLayers.forEach((g, i) => { g.style.transform = `translateY(${((i - 1) * lerp(-26, 22, ms)).toFixed(1)}px)`; });
      const hs = spreadOf(how);
      howLayers.forEach((g, i) => { g.style.transform = `translateY(${((i - 1.5) * lerp(-18, 16, hs)).toFixed(1)}px)`; });

      /* dark/light label colour */
      const darkEls = [...$$('.dark'), pin];
      const onDark = darkEls.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 24 && r.bottom >= 24 && (el !== pin || darkT > 0.5); });
      document.body.classList.toggle('is-dark', onDark);

      /* nav */
      const max = document.documentElement.scrollHeight - vh;
      const pct = clamp(scrollY / Math.max(1, max));
      if (pctEl) pctEl.textContent = Math.round(pct * 100) + '%';
      const on = Math.round(pct * NT);
      tickEls.forEach((t, i) => t.classList.toggle('on', i < on));
      let cur = 0;
      navSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.5) cur = i; });
      navLinks.forEach((a, i) => a.classList.toggle('active', i === cur));
      if (numEl) numEl.textContent = String(cur + 1).padStart(2, '0');
    }
    requestAnimationFrame(frame);
  }
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; });
  if (!reduce && matchMedia('(hover: hover)').matches) addEventListener('mousemove', (e) => { mx = e.clientX / W() - 0.5; my = e.clientY / H() - 0.5; dirty = true; }, { passive: true });
  // keep re-painting while tiles fade in
  const kick = setInterval(() => { dirty = true; }, 120); setTimeout(() => clearInterval(kick), 2600);
  requestAnimationFrame(frame);

  /* magnetic buttons */
  if (!reduce && matchMedia('(hover: hover)').matches) $$('.btn-s').forEach((b) => {
    b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  /* how cells: hovering one moves the highlight */
  const cells = $$('.how-cell');
  cells.forEach((c) => c.addEventListener('mouseenter', () => cells.forEach((o) => o.classList.toggle('hot', o === c))));

  /* clock + year */
  const clock = $('[data-clock]');
  const tick = () => { if (clock) clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); };
  tick(); setInterval(tick, 30000);
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
