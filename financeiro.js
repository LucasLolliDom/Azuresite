// Painel do financeiro: desenha o gráfico e as barras quando o painel entra na tela.
// Sem JavaScript ou com movimento reduzido, fica tudo desenhado desde o início.
(() => {
  const app = document.querySelector('.fin-app');
  if (!app || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  app.classList.add('is-anim');
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    app.classList.add('is-seen');
    watch.disconnect();
  }, { threshold: 0.25 });
  watch.observe(app);
})();
