/* 05 · Me: reveal, label scramble, stat count-up, viewfinder corners snap in */
(() => {
  const K = window.SRK, root = document.getElementById('about');
  if (!K || !K.ok || !root) return;
  K.reveal(root); K.scramble(root); K.countUp(root);
  const corners = gsap.utils.toArray(root.querySelectorAll('.about__corner'));
  if (!corners.length) return;
  gsap.set(corners, { '--focus': '10px', opacity: 0 });
  ScrollTrigger.batch(corners, { start: 'top 92%', once: true,
    onEnter: (b) => gsap.to(b, { '--focus': '0px', opacity: 1, duration: .9, ease: K.ease.expo, stagger: .04 }) });
})();
