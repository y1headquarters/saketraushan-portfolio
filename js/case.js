/* Case-study reading view: section highlight in the sidebar, collapsible sidebar,
   copy-link, image lightbox. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mobile = () => matchMedia('(max-width: 900px)').matches;

  /* sidebar collapse (desktop) / drawer (mobile) */
  const toggle = $('.side-toggle');
  let collapsed = false;
  let saved = null; try { saved = localStorage.getItem('case-side'); } catch (e) {}
  collapsed = saved !== 'open'; // rail by default at every desktop width, like the reference
  const ICON_SIDE = toggle.innerHTML;
  const ICON_MENU = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h14M3 10h14M3 14h14"/></svg>';
  const apply = () => {
    const want = mobile() ? ICON_MENU : ICON_SIDE; if (toggle.innerHTML !== want) toggle.innerHTML = want;
    document.body.classList.toggle('side-collapsed', collapsed && !mobile());
    toggle.setAttribute('aria-label', mobile() ? (document.body.classList.contains('side-open') ? 'Close menu' : 'Open menu') : (collapsed ? 'Expand sidebar' : 'Collapse sidebar'));
    toggle.setAttribute('aria-expanded', String(mobile() ? document.body.classList.contains('side-open') : !collapsed));
  };
  toggle.addEventListener('click', () => {
    if (mobile()) document.body.classList.toggle('side-open');
    else { collapsed = !collapsed; try { localStorage.setItem('case-side', collapsed ? 'collapsed' : 'open'); } catch (e) {} }
    apply();
  });
  const rs = $('.rail-search'); if (rs) rs.addEventListener('click', () => { collapsed = false; try { localStorage.setItem('case-side', 'open'); } catch (e) {} apply(); });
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
