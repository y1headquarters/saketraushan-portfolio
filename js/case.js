/* Case-study reading view: section highlight in the sidebar, collapsible sidebar,
   copy-link, image lightbox. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mobile = () => matchMedia('(max-width: 900px)').matches;

  /* sidebar collapse (desktop) / drawer (mobile) */
  const toggle = $('.side-toggle');
  let collapsed = false;
  collapsed = true; // rail by default at every desktop width; hovering it expands (see peek below)
  const ICON_SIDE = toggle.innerHTML;
  const ICON_MENU = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h14M3 10h14M3 14h14"/></svg>';
  const apply = () => {
    const want = mobile() ? ICON_MENU : ICON_SIDE; if (toggle.innerHTML !== want) toggle.innerHTML = want;
    document.body.classList.toggle('side-collapsed', collapsed && !mobile());
    // desktop: a plain link back to saketraushan.com; mobile: the drawer's menu button
    toggle.setAttribute('aria-label', mobile() ? (document.body.classList.contains('side-open') ? 'Close menu' : 'Open menu') : 'Back to saketraushan.com');
    if (mobile()) toggle.setAttribute('aria-expanded', String(document.body.classList.contains('side-open'))); else toggle.removeAttribute('aria-expanded');
  };
  toggle.addEventListener('click', (ev) => {
    if (!mobile()) return; // follow the link home
    ev.preventDefault();
    document.body.classList.toggle('side-open');
    apply();
  });
  $$('.side-full a').forEach((a) => a.addEventListener('click', () => { if (mobile()) { document.body.classList.remove('side-open'); apply(); } }));
  addEventListener('resize', apply);
  apply();

  /* hover (or keyboard focus) on the rail expands the sidebar and pushes the article; leaving collapses it */
  const side = $('.side'); let peekT;
  const peek = (on) => {
    if (mobile() || !collapsed) return;
    clearTimeout(peekT);
    peekT = setTimeout(() => document.body.classList.toggle('side-collapsed', !on), on ? 60 : 200);
  };
  side.addEventListener('mouseenter', () => peek(true));
  side.addEventListener('mouseleave', () => peek(false));
  side.addEventListener('focusin', () => peek(true));
  side.addEventListener('focusout', (e) => { if (!side.contains(e.relatedTarget)) peek(false); });

  /* highlight the section being read */
  const links = $$('.nav-link[data-spy]');
  const rail = $$('.rail-lines i');
  const secs = links.map((a) => document.getElementById(a.dataset.spy)).filter(Boolean);
  let last = -1;
  const spy = () => {
    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
    if (cur === last) return; last = cur;
    links.forEach((a, i) => a.classList.toggle('is-on', i === cur));
    rail.forEach((r, i) => r.classList.toggle('is-on', i === Math.min(cur, rail.length - 1)));
    const on = links[cur];
    if (on && !mobile()) { const box = $('.side-full'); const r = on.getBoundingClientRect(); if (r.top < 80 || r.bottom > innerHeight - 120) box.scrollBy({ top: r.top - innerHeight / 2, behavior: 'smooth' }); }
  };
  const cta = () => document.body.classList.toggle('cta-on', scrollY > 280);
  addEventListener('scroll', () => { spy(); cta(); }, { passive: true });
  cta();
  spy();

  /* search across every case study (index: /work/search.json, built by tools/build_case_studies.py) */
  const sx = $('.search'), sIn = $('.search input'), sRes = $('.search-results');
  let idx = null, hits = [], sel = 0;
  const load = () => idx || (idx = fetch('/work/search.json').then((r) => r.json()).catch(() => []));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mark = (t, terms) => terms.length ? esc(t).replace(new RegExp('(' + terms.map((w) => reEsc(esc(w))).join('|') + ')', 'gi'), '<mark>$1</mark>') : esc(t);
  const snippet = (t, terms) => {
    if (!terms.length) return t.slice(0, 160);
    const i = t.toLowerCase().indexOf(terms[0]);
    if (i < 0) return t.slice(0, 160);
    const a = Math.max(0, t.lastIndexOf(' ', Math.max(0, i - 50)));
    return (a > 0 ? '… ' : '') + t.slice(a, a + 180).trim();
  };
  const paint = () => $$('a', sRes).forEach((a, i) => { a.classList.toggle('is-sel', i === sel); a.setAttribute('aria-selected', String(i === sel)); });
  const render = async () => {
    const data = await load();
    const q = sIn.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    hits = data.map((d) => {
      const T = d.title.toLowerCase(), X = (d.project + ' ' + d.text).toLowerCase();
      if (!terms.every((w) => T.includes(w) || X.includes(w))) return null;
      return { d, score: terms.reduce((n, w) => n + (T.includes(w) ? 3 : 0) + (X.split(w).length - 1), 0) };
    }).filter(Boolean);
    if (terms.length) hits.sort((a, b) => b.score - a.score);
    hits = hits.slice(0, terms.length ? 30 : 60).map((h) => h.d);
    sel = 0;
    sRes.innerHTML = hits.length
      ? hits.map((d, i) => `<a href="${esc(d.href)}" role="option" id="sr-${i}"><small>${esc(d.project)}</small><b>${mark(d.title, terms)}</b><span>${mark(snippet(d.text, terms), terms)}</span></a>`).join('')
      : `<p class="search-empty">No results for “${esc(sIn.value.trim())}”</p>`;
    paint();
  };
  const openS = () => {
    if (!sx.hidden) return;
    sx.hidden = false; document.body.classList.add('search-on');
    sIn.value = ''; sIn.focus(); render();
  };
  const closeS = () => { sx.hidden = true; document.body.classList.remove('search-on'); };
  $$('.rail-search').forEach((b) => b.addEventListener('click', openS));
  sIn.addEventListener('input', render);
  sx.addEventListener('click', (ev) => { if (ev.target === sx) closeS(); });
  sRes.addEventListener('click', (ev) => { if (ev.target.closest('a')) closeS(); });
  sRes.addEventListener('mousemove', (ev) => { const a = ev.target.closest('a'); if (!a) return; const i = $$('a', sRes).indexOf(a); if (i !== sel) { sel = i; paint(); } });
  addEventListener('keydown', (ev) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
    if ((ev.key === 'k' && (ev.metaKey || ev.ctrlKey)) || (ev.key === '/' && !typing && sx.hidden)) { ev.preventDefault(); openS(); return; }
    if (sx.hidden) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closeS(); }
    else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (!hits.length) return;
      sel = (sel + (ev.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; paint();
      $$('a', sRes)[sel].scrollIntoView({ block: 'nearest' });
    } else if (ev.key === 'Enter') {
      const a = $$('a', sRes)[sel]; if (a) { ev.preventDefault(); closeS(); location.href = a.href; }
    }
  });

  /* copy link */
  const toast = $('.toast');
  $$('.copy-link').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.url); toast.textContent = 'Link copied'; }
    catch (e) { toast.textContent = b.dataset.url; }
    toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 1800);
  }));

  /* lightbox */
  const lb = $('.lightbox'), lbImg = $('.lightbox img');
  $$('.gallery img, .cover img').forEach((img) => img.addEventListener('click', () => { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.classList.add('open'); }));
  lb.addEventListener('click', () => lb.classList.remove('open'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open'); });

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
