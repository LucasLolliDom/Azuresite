(() => {
  const wall = document.getElementById('stores-wall');
  // Começa apagada e acende uma vez, quando um terço dela aparece na tela.
  const VISIBLE_PART = 0.33;
  wall.classList.add('is-waiting');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    wall.classList.remove('is-waiting');
    observer.disconnect();
  }, { threshold: VISIBLE_PART }).observe(wall);
})();
