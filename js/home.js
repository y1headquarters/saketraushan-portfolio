/* saketraushan.com — homepage motion (timings measured against the reference at 1440×900) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const NS = 'http://www.w3.org/2000/svg';

  /* ------------------------------------------------------------------
     Tunnel tiles: 26 tiles, keyframes per 150px of scroll (0..900).
     [dx, dy, w, h] relative to the viewport centre at 1440×900.
  ------------------------------------------------------------------ */
  const KF = [[[694,159,230,230],[616,181,176,176],[470,213,94,94],[469,214,94,94],[471,217,94,94],[589,273,86,86],[740,344,75,75]],[[452,357,274,154],[425,350,254,143],[262,303,135,76],[260,304,133,75],[264,302,133,75],[298,338,127,71],[410,462,106,60]],[[148,441,230,230],[138,438,224,224],[-8,342,101,101],[-22,330,91,91],[-24,328,91,91],[-30,346,89,89],[-50,508,72,72]],[[-168,438,274,154],[-172,437,274,154],[-244,322,159,89],[-276,278,122,69],[-279,282,122,69],[-286,290,121,68],[-429,438,98,55]],[[-470,348,230,230],[-504,290,187,187],[-594,142,92,92],[-593,140,92,92],[-591,138,92,92],[-706,162,85,85],[-906,204,73,73]],[[-704,142,274,154],[-740,124,258,145],[-1066,-25,128,72],[-1076,-33,124,70],[-1074,-33,124,70],[-1182,-34,119,67],[-1668,-45,99,56]],[[-694,-159,230,230],[-690,-162,227,227],[-607,-116,122,122],[-595,-105,108,108],[-598,-103,108,108],[-628,-107,106,106],[-934,-158,87,87]],[[-452,-357,274,154],[-449,-358,274,154],[-357,-318,160,90],[-307,-294,108,61],[-308,-298,108,61],[-312,-305,107,60],[-468,-464,87,49]],[[-148,-441,230,230],[-122,-418,201,201],[-36,-332,103,103],[-32,-330,102,102],[-28,-328,102,102],[-29,-380,96,96],[-36,-500,82,82]],[[168,-438,274,154],[176,-428,261,147],[244,-302,114,64],[250,-292,107,60],[250,-291,107,60],[269,-315,104,58],[380,-455,85,48]],[[470,-348,230,230],[476,-344,229,229],[576,-172,122,122],[596,-137,102,102],[593,-139,102,102],[610,-146,101,101],[911,-218,82,82]],[[704,-142,274,154],[706,-139,274,154],[904,-46,187,105],[1074,33,124,70],[1075,35,124,70],[1088,38,123,69],[1654,62,100,56]],[[974,420,335,188],[912,414,313,176],[594,366,197,111],[590,366,195,110],[594,365,195,110],[678,412,185,104],[924,558,156,88]],[[592,628,281,281],[574,624,277,277],[318,472,195,195],[294,454,186,186],[292,453,186,186],[308,482,182,182],[442,704,149,149]],[[166,717,335,188],[159,717,334,188],[50,684,237,133],[13,675,206,116],[10,678,206,116],[9,698,204,115],[14,1050,165,93]],[[-270,706,281,281],[-228,625,242,242],[-122,448,159,159],[-121,445,158,158],[-118,443,158,158],[-140,539,146,146],[-172,678,127,127]],[[-690,591,335,188],[-670,570,323,181],[-454,414,221,125],[-443,408,218,122],[-441,408,218,122],[-490,456,209,117],[-685,640,174,98]],[[-1048,346,281,281],[-1053,343,278,278],[-1072,390,185,185],[-1076,400,173,173],[-1078,402,173,173],[-1136,423,170,170],[-1680,621,138,138]],[[-1190,-53,335,188],[-1190,-58,334,188],[-871,124,236,133],[-724,208,192,108],[-726,205,192,108],[-738,206,191,107],[-1113,310,154,87]],[[-972,-420,281,281],[-902,-358,261,261],[-684,-142,187,187],[-681,-140,186,186],[-677,-138,186,186],[-798,-161,174,174],[-1040,-206,149,149]],[[-592,-629,335,188],[-585,-614,324,182],[-560,-420,205,115],[-556,-408,199,112],[-556,-408,199,112],[-607,-446,192,108],[-868,-638,159,89]],[[-166,-716,281,281],[-160,-714,279,279],[-154,-498,199,199],[-156,-462,183,183],[-160,-464,183,183],[-169,-483,180,180],[-254,-719,146,146]],[[270,-705,335,188],[276,-705,335,188],[239,-546,244,137],[210,-435,186,104],[211,-432,186,104],[216,-435,185,104],[331,-655,150,84]],[[690,-590,281,281],[683,-547,266,266],[617,-348,188,188],[618,-345,186,186],[622,-347,186,186],[719,-402,176,176],[970,-546,149,149]],[[1048,-346,335,188],[1054,-334,328,184],[1082,-202,215,121],[1086,-194,206,116],[1085,-195,206,116],[1160,-208,200,113],[1672,-298,165,93]],[[1192,52,281,281],[1187,58,280,280],[810,26,201,201],[704,18,179,179],[702,22,179,179],[720,24,177,177],[1081,37,144,144]]];
  const KY = [0, 150, 300, 450, 600, 750, 900];
  const SQ = ['s-y1-card', 's-raushco-home', 's-y1-fd', 's-gold', 's-raushco-cards', 's-nps', 's-raushco-icon'];
  const WD = ['w-y1-deposit', 'w-raushco-app', 'w-jini', 'w-y1-onboarding', 'w-raushco-flows', 'w-kyc', 'w-raushco-brand', 'w-y1-before-after'];
  const layer = $('.tiles.front');
  let si = 0, wi = 0;
  const tiles = KF.map((k, i) => {
    const sq = k[0][2] === k[0][3];
    const el = document.createElement('div');
    el.className = 'tile';
    const im = new Image();
    im.decoding = 'async'; im.alt = '';
    im.src = '/assets/tiles/' + (sq ? SQ[si++ % SQ.length] : WD[wi++ % WD.length]) + '.webp';
    el.append(im); layer.append(el);
    setTimeout(() => el.classList.add('in'), 120 + i * 35);
    return { el, k, cur: null };
  });
  const sampleKF = (k, s) => {
    if (s <= 0) return k[0];
    if (s >= 900) return k[6];
    const i = Math.min(5, Math.floor(s / 150)), t = (s - KY[i]) / 150;
    return k[i].map((v, j) => lerp(v, k[i + 1][j], t));
  };

  /* ------------------------------------------------------------------
     Hero word roll (letter by letter) + pill width
  ------------------------------------------------------------------ */
  const roll = $('.roll'), txt = $('.h-pill .txt');
  const words = roll ? roll.dataset.words.split('|') : [];
  const build = (w) => {
    roll.innerHTML = '';
    [...w].forEach((c, k) => { const s = document.createElement('span'); s.className = 'ch'; s.innerHTML = `<i style="--k:${k}">${c === ' ' ? '&nbsp;' : c}</i>`; roll.append(s); });
  };
  const measure = (w) => {
    const m = document.createElement('span'); m.className = 'roll'; m.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    m.textContent = w; txt.append(m); const r = m.getBoundingClientRect().width; m.remove(); return r;
  };
  let wk = 0;
  const showWord = (w, first) => {
    const pad = parseFloat(getComputedStyle(txt).paddingLeft) * 2 + 2;
    txt.style.width = measure(w) + pad + 'px';
    build(w);
    requestAnimationFrame(() => requestAnimationFrame(() => roll.classList.add('on')));
  };
  if (roll) {
    showWord(words[0], true);
    if (!reduce) setInterval(() => {
      roll.classList.remove('on'); roll.classList.add('out');
      setTimeout(() => { roll.classList.remove('out'); wk = (wk + 1) % words.length; showWord(words[wk]); }, 520);
    }, 3200);
  }

  /* ------------------------------------------------------------------
     Labelled cursors (wander + swap the highlighted one)
  ------------------------------------------------------------------ */
  const CUR = [[593, 183], [1060, 506], [367, 616]];
  const curs = $$('.cur');
  const jitter = curs.map(() => [0, 0]);
  if (!reduce) setInterval(() => {
    jitter.forEach((j) => { j[0] = (Math.random() - .5) * 90; j[1] = (Math.random() - .5) * 60; });
    const hot = Math.floor(Math.random() * curs.length);
    curs.forEach((c, i) => c.classList.toggle('hot', i === hot));
    dirty = true;
  }, 2600);

  /* tunnel copy: split into words */
  const tun = $('.tun-copy');
  let wn = 0;
  $$('.tun-copy .ws').forEach((s) => {
    const parts = s.textContent.split(/(\s+)/); s.textContent = '';
    parts.forEach((p) => { if (/^\s+$/.test(p) || !p) { s.append(p); return; } const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--k', wn++); w.textContent = p; s.append(w); });
  });
  $$('.tun-copy .tpill').forEach((p) => p.style.setProperty('--k', wn++));

  /* ------------------------------------------------------------------
     Isometric drawings (own artwork)
  ------------------------------------------------------------------ */
  const mk = (tag, a, p) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  // a rounded square mapped onto an isometric rhombus centred at cx,cy with half-width hw and half-height hh
  function plate(parent, cx, cy, hw, hh, o = {}) {
    const g = mk('g', { class: 'layer' }, parent);
    const t = o.t ?? 12;
    const M = (y) => `matrix(${hw / 100},${-hh / 100},${hw / 100},${hh / 100},${cx - hw},${y})`;
    // thickness: bottom outline + edges
    const b = mk('g', { transform: M(cy + t) }, g);
    mk('rect', { x: 0, y: 0, width: 100, height: 100, rx: o.rx ?? 14, fill: o.side ?? '#0c0c0c', stroke: o.edge ?? '#3d3c3c', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, b);
    const top = mk('g', { transform: M(cy) }, g);
    mk('rect', { x: 0, y: 0, width: 100, height: 100, rx: o.rx ?? 14, fill: o.fill ?? '#141414', stroke: o.stroke ?? '#6e6e6a', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, top);
    if (o.inner) mk('rect', { x: 14, y: 14, width: 72, height: 72, rx: 9, fill: 'none', stroke: o.inner, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, top);
    if (o.dots) for (const [px, py] of [[cx, cy - hh], [cx + hw, cy], [cx, cy + hh], [cx - hw, cy]]) mk('circle', { cx: px, cy: py, r: 2.2, fill: '#ecece6' }, g);
    return { g, top };
  }
  function drawMission(svg) {
    const cx = 244, hw = 170, hh = 88, ys = [165, 285, 405];
    const conn = mk('g', {}, svg);
    for (const x of [cx - hw, cx + hw]) mk('line', { x1: x, y1: ys[0], x2: x, y2: ys[2] + 12, stroke: '#4a4a46', 'stroke-dasharray': '3 5' }, conn);
    mk('line', { x1: cx, y1: ys[0] + hh, x2: cx, y2: ys[2] + hh + 12, stroke: '#4a4a46', 'stroke-dasharray': '3 5' }, conn);
    const layers = [];
    for (let i = ys.length - 1; i >= 0; i--) {
      const p = plate(svg, cx, ys[i], hw, hh, { inner: i === 0 ? '#ff5900' : '#2c2c2c', dots: true, fill: i === 0 ? '#181818' : '#131313' });
      if (i === 0) {
        // pixel S on the top plate
        [[1, 3, 0], [0, 0, 1], [1, 2, 2], [3, 3, 3], [0, 2, 4]].forEach(([c0, c1, r]) => mk('rect', { x: 30 + c0 * 10.5, y: 24 + r * 10.5, width: (c1 - c0 + 1) * 10.5 - 2.5, height: 8, rx: 2.5, fill: '#ff5900' }, p.top));
      } else for (const x of [cx - hw, cx + hw]) mk('circle', { cx: x, cy: ys[i] + 6, r: 2, fill: '#ff5900' }, p.g);
      layers.unshift(p.g);
    }
    return layers;
  }
  function drawHiw(svg) {
    const layers = [];
    const g1 = plate(svg, 170, 470, 170, 88, { fill: 'rgba(16,16,16,.8)', inner: '#232323' });
    const g2 = plate(svg, 310, 482, 170, 88, { fill: 'rgba(16,16,16,.8)', inner: '#232323' });
    const mid = plate(svg, 240, 330, 170, 88, { fill: '#121212', inner: '#2c2c2c', dots: true });
    const chip = plate(svg, 240, 190, 80, 42, { fill: '#151515', stroke: '#ffffff', edge: '#8a8a86', rx: 18, t: 16 });
    const tx = mk('text', { x: 50, y: 58, 'text-anchor': 'middle', fill: '#ff5900', 'font-family': 'Geist Mono, monospace', 'font-size': 30, 'font-weight': 300, transform: 'matrix(1,0,0,1,0,0)' }, chip.top);
    tx.textContent = 'AI';
    [[22, 74], [36, 74], [50, 74], [64, 74]].forEach(([x, y], k) => mk('rect', { x, y, width: 10, height: 5, rx: 1.5, fill: k % 2 ? '#ff5900' : '#5c2a12' }, chip.top));
    mk('line', { x1: 240, y1: 232, x2: 240, y2: 330 + 88, stroke: '#4a4a46', 'stroke-dasharray': '3 5' }, svg);
    layers.push(chip.g, mid.g, g1.g, g2.g);
    svg.insertBefore(svg.lastChild, svg.firstChild);
    return layers;
  }
  const isoM = $('[data-iso="mission"]'), isoH = $('[data-iso="hiw"]');
  const mLayers = isoM ? drawMission(isoM) : [];
  const hLayers = isoH ? drawHiw(isoH) : [];

  /* mission words */
  const mWords = [];
  $$('.stmt, .m-closer').forEach((p) => {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; if (/^\s+$/.test(t)) { f.append(t); return; } const w = document.createElement('span'); w.className = 'mw'; w.textContent = t; mWords.push(w); f.append(w); });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && !n.classList.contains('tag')) walk(n);
    });
    walk(p);
  });

  /* ------------------------------------------------------------------
     Grid lines with dots
  ------------------------------------------------------------------ */
  function grid(el) {
    el.innerHTML = '';
    const r = el.getBoundingClientRect(), W = r.width, H = r.height, k = el.dataset.grid;
    let xs, ys;
    if (k === 'mission') { xs = [72, W - 72]; ys = [130, H - 134]; }
    else if (k === 'hiw') { xs = [72, W * 0.336, W * 0.664, W - 72]; ys = [204, 204 + 285, 204 + 569]; }
    else { xs = [72, W * 0.41, W * 0.59, W - 72]; ys = [72, 200, 328]; }
    xs.forEach((x) => { const i = document.createElement('i'); i.className = 'v'; i.style.left = x + 'px'; el.append(i); });
    ys.forEach((y) => { const i = document.createElement('i'); i.className = 'h'; i.style.top = y + 'px'; el.append(i); });
    xs.forEach((x) => ys.forEach((y) => { const i = document.createElement('i'); i.className = 'dt'; i.style.left = x + 'px'; i.style.top = y + 'px'; el.append(i); }));
  }
  const grids = $$('[data-grid]');
  const regrid = () => grids.forEach(grid);

  /* ------------------------------------------------------------------
     Reveals, counters
  ------------------------------------------------------------------ */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 });
  $$('.rv').forEach((el) => io.observe(el));
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to; if (reduce) return;
    const t0 = performance.now();
    const st = (t) => { const p = clamp((t - t0) / 1400); el.textContent = Math.round(to * ease(p)); if (p < 1) requestAnimationFrame(st); };
    requestAnimationFrame(st);
  }), { threshold: .6 });
  $$('[data-to]').forEach((el) => cio.observe(el));

  /* how-i-work hover */
  const hcards = $$('.hcard');
  hcards.forEach((c) => c.addEventListener('mouseenter', () => hcards.forEach((o) => o.classList.toggle('on', o === c))));

  /* ------------------------------------------------------------------
     Nav
  ------------------------------------------------------------------ */
  const ticks = $('.nav-meta .ticks'); const NT = 48;
  for (let i = 0; i < NT; i++) ticks.append(document.createElement('i'));
  const tickEls = [...ticks.children];
  const navLinks = $$('.nav a.l'), ind = $('.nav-ind');
  const secIds = ['hey', 'mission', 'projects', 'how-i-work', 'services', 'about', 'contact'];
  const secs = secIds.map((id) => document.getElementById(id));
  const pctEl = $('[data-pct]'), numEl = $('[data-secnum]');
  let lastActive = -1;
  const setActive = (i) => {
    if (i === lastActive) return; lastActive = i;
    const li = Math.min(i, navLinks.length - 1);
    navLinks.forEach((a, k) => a.classList.toggle('on', k === li && i < navLinks.length));
    setTimeout(() => { const a = navLinks[li]; if (a && i < navLinks.length) { ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.style.opacity = 1; } else ind.style.opacity = 0; }, 0);
    setTimeout(() => { const a = navLinks[li]; if (a && i < navLinks.length) { ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; } }, 480);
  };

  /* ------------------------------------------------------------------
     Main loop (smoothed scroll value, like an inertial scroller)
  ------------------------------------------------------------------ */
  const hero = $('.hero'), pin = $('.hero-pin'), copy = $('.hero-copy'), veil = $('.dark-veil');
  const mission = $('.mission'), hiw = $('.hiw-panel');
  let dirty = true, sm = scrollY;
  function frame() {
    const target = scrollY;
    const d = target - sm;
    sm = Math.abs(d) < .5 || reduce ? target : sm + d * .14;
    const moving = Math.abs(target - sm) > .4;
    if (dirty || moving) {
      dirty = false;
      const vw = innerWidth, vh = innerHeight, sx = vw / 1440, sy = vh / 900;
      const desk = vw > 760;
      // hero progress in px (0..945), from the smoothed scroll
      const heroTop = hero.offsetTop;
      const s = clamp(sm - heroTop, 0, 945);
      // tiles
      tiles.forEach((t) => {
        const [dx, dy, w, h] = sampleKF(t.k, s);
        const sc = desk ? sx : sx * 1.6;
        t.el.style.width = (w * sc).toFixed(1) + 'px';
        t.el.style.height = (h * sc).toFixed(1) + 'px';
        t.el.style.transform = `translate(calc(-50% + ${(dx * (desk ? sx : sx * 1.15)).toFixed(1)}px), calc(-50% + ${(dy * sy).toFixed(1)}px))`;
        t.el.style.borderRadius = Math.max(8, Math.min(18, 12 * (230 / Math.max(w, 60)) * .55)).toFixed(1) + 'px';
      });
      // dark veil 75..225
      const v = clamp((s - 75) / 150);
      veil.style.opacity = v.toFixed(3);
      pin.classList.toggle('is-dark', v > .5);
      // hero copy: title top 320 → 250 over the first 150px
      const lift = -70 * ease(clamp(s / 150));
      copy.style.transform = `translateY(${(320 * sy + lift).toFixed(1)}px)`;
      curs.forEach((c, i) => { const [x, y] = CUR[i]; c.style.transform = `translate(${(x * sx + jitter[i][0]).toFixed(1)}px, ${(y * sy + lift + jitter[i][1]).toFixed(1)}px)`; });
      // tunnel copy
      tun.classList.toggle('on', s > 290);

      // mission: words + exploded plates
      const mr = mission.getBoundingClientRect();
      const mp = clamp(-mr.top / Math.max(1, mission.offsetHeight - vh));
      const enter = clamp((vh - mr.top) / vh);
      const lit = Math.floor((enter * .45 + mp * .75) * mWords.length * 1.05);
      mWords.forEach((w, i) => w.classList.toggle('on', i < lit));
      mLayers.forEach((g, i) => { g.style.transform = `translateY(${((i - 1) * lerp(-34, 18, clamp(enter * .6 + mp * .6))).toFixed(1)}px)`; });
      if (hiw) {
        const hr = hiw.getBoundingClientRect();
        const hp = clamp((vh - hr.top) / (vh + hr.height * .5));
        hLayers.forEach((g, i) => { g.style.transform = `translateY(${((1 - hp) * (i === 0 ? -60 : i === 1 ? -26 : 0)).toFixed(1)}px)`; });
      }

      // nav
      const max = document.documentElement.scrollHeight - vh;
      const pct = clamp(target / Math.max(1, max));
      pctEl.textContent = Math.round(pct * 100) + '%';
      const on = Math.round(pct * NT);
      tickEls.forEach((t, i) => t.classList.toggle('on', i < on));
      let cur = 0; secs.forEach((el, i) => { if (el && el.getBoundingClientRect().top < vh * .5) cur = i; });
      numEl.textContent = String(cur + 1).padStart(2, '0');
      setActive(cur);
    }
    requestAnimationFrame(frame);
  }
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; regrid(); lastActive = -1; });
  regrid();
  requestAnimationFrame(frame);

  /* magnetic buttons */
  if (!reduce && matchMedia('(hover: hover)').matches) $$('.btn').forEach((b) => {
    b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });

  /* clock + year */
  const clock = $('[data-clock]');
  const tick = () => { if (clock) clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); };
  tick(); setInterval(tick, 30000);
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
