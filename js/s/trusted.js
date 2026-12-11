/* Trusted: pause the marquee while it's off-screen; reveal + scramble */
(() => {
  const root = document.getElementById('trusted');
  if (!root) return;
  const m = root.querySelector('.trusted__marquee');
  if (m && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => m.classList.toggle('is-off', !e.isIntersecting), { rootMargin: '120px 0px' }).observe(m);
  }
  const K = window.SRK;
  if (K && K.ok) { K.reveal(root); K.scramble(root); }
})();
