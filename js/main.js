/* shared runtime: Lenis smooth scroll + GSAP ScrollTrigger. Section scripts read window.SR. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SR = (window.SR = { reduce, lenis: null });
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    SR.lenis = lenis;
    document.documentElement.classList.add('lenis');
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const el = document.querySelector(a.getAttribute('href'));
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0, duration: 1.4 }); }
    });
  }
  document.documentElement.classList.toggle('motion', !reduce);
})();
