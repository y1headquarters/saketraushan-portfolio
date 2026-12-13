/* Horizontal galleries: arrows, drag-to-scroll, wheel support and an end fade. */
(() => {
  document.querySelectorAll('.gallery:not(.wide):not(.grid):not(.grid3)').forEach((g) => {
    const wrap = document.createElement('div'); wrap.className = 'gal-wrap';
    g.parentNode.insertBefore(wrap, g); wrap.append(g);
    const nav = document.createElement('div'); nav.className = 'gal-nav';
    nav.innerHTML = '<button type="button" aria-label="Scroll left"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 3L5 7l4 4"/></svg></button><button type="button" aria-label="Scroll right"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3l4 4-4 4"/></svg></button>';
    wrap.append(nav);
    const [prev, next] = nav.querySelectorAll('button');
    const step = () => Math.max(220, g.clientWidth * 0.8);
    prev.addEventListener('click', () => g.scrollBy({ left: -step() }));
    next.addEventListener('click', () => g.scrollBy({ left: step() }));
    const update = () => {
      const max = g.scrollWidth - g.clientWidth;
      wrap.classList.toggle('no-scroll', max < 4);
      wrap.classList.toggle('at-end', g.scrollLeft >= max - 4);
      prev.disabled = g.scrollLeft <= 4; next.disabled = g.scrollLeft >= max - 4;
    };
    g.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    g.querySelectorAll('img').forEach((im) => im.complete || im.addEventListener('load', update, { once: true }));
    // drag to scroll (mouse); a small move cancels the click so the lightbox doesn't open
    let x0 = 0, s0 = 0, moved = false, down = false;
    g.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = g.scrollLeft; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { moved = true; g.classList.add('dragging'); } g.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; setTimeout(() => g.classList.remove('dragging'), 0); });
    g.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    // vertical wheel scrolls the row only when hovering it with shift, trackpads scroll natively
    update();
  });
})();
