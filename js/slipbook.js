/* 3D deposit-slip book: pages bound at the top, flipped up and over like a cheque book.
   Click / tap the book, swipe up/down, use the arrow buttons or ←/→ ↑/↓ keys. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-slipbook]').forEach((root) => {
    const srcs = JSON.parse(root.dataset.slipbook);
    const book = root.querySelector('.sb-book');
    const count = root.querySelector('.sb-count');
    const prevB = root.querySelector('.sb-prev');
    const nextB = root.querySelector('.sb-next');
    const n = srcs.length;
    let cur = 0; // number of leaves flipped over

    const leaves = srcs.map((src, i) => {
      const leaf = document.createElement('div');
      leaf.className = 'sb-leaf';
      leaf.innerHTML = `<div class="sb-face sb-front"><img src="${src}" alt="Raushco deposit slip ${i + 1}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" draggable="false"></div><div class="sb-face sb-back"><span></span></div>`;
      book.append(leaf);
      return leaf;
    });

    const layout = () => {
      leaves.forEach((leaf, i) => {
        const flipped = i < cur;
        leaf.classList.toggle('is-flipped', flipped);
        leaf.classList.toggle('is-gone', flipped && i < cur - 1);
        // stack depth: unflipped leaves sit under the current one, flipped ones pile up above the binding
        const depth = flipped ? cur - 1 - i : i - cur;
        leaf.style.zIndex = flipped ? 200 + i : 100 + (n - i);
        leaf.style.setProperty('--d', Math.min(depth, 8));
      });
      count.textContent = `${String(Math.min(cur + 1, n)).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      prevB.disabled = cur === 0;
      nextB.disabled = cur >= n - 1;
    };
    const go = (d) => { const c = Math.max(0, Math.min(n - 1, cur + d)); if (c !== cur) { cur = c; layout(); } };

    prevB.addEventListener('click', () => go(-1));
    nextB.addEventListener('click', () => go(1));
    root.addEventListener('keydown', (e) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1); }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
    });
    // tap the book to flip forward; swipe up = next, down = previous
    let y0 = null, t0 = 0;
    book.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); });
    book.addEventListener('pointerup', (e) => {
      if (y0 === null) return;
      const dy = e.clientY - y0; y0 = null;
      if (Math.abs(dy) > 28) go(dy < 0 ? 1 : -1);
      else if (performance.now() - t0 < 400) go(e.clientY < book.getBoundingClientRect().top + 8 ? -1 : 1);
    });
    // subtle tilt follow on hover (desktop)
    if (!reduce && matchMedia('(hover: hover)').matches) {
      root.addEventListener('pointermove', (e) => {
        const r = root.getBoundingClientRect();
        root.style.setProperty('--ry', (((e.clientX - r.left) / r.width) - .5) * 8 + 'deg');
        root.style.setProperty('--rx', 18 - (((e.clientY - r.top) / r.height) - .5) * 6 + 'deg');
      });
      root.addEventListener('pointerleave', () => { root.style.removeProperty('--ry'); root.style.removeProperty('--rx'); });
    }
    layout();
  });
})();
