/* 04 · Services: reveal + label scramble (helpers from js/s/projects.js) */
(() => {
  const K = window.SRK, root = document.getElementById('services');
  if (!K || !K.ok || !root) return;
  K.reveal(root); K.scramble(root);
})();
