// Os desenhos dos cartões só rodam enquanto aparecem na tela, sempre do começo.
(() => {
  const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle('is-live', isIntersecting);
  }), { threshold: 0.2 });
  document.querySelectorAll('.shape-card').forEach((card) => watcher.observe(card));
})();
