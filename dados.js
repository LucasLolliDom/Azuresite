(() => {
  const future = document.getElementById('future');
  const pause = future.querySelector('.future-pause');

  // Fora da tela, os avisos param de correr.
  new IntersectionObserver(([entry]) => future.classList.toggle('is-away', !entry.isIntersecting)).observe(future);

  // Com menos movimento pedido no aparelho nada corre, então o botão não tem o que pausar.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion() {
    future.classList.toggle('is-moving', !calm.matches);
    pause.hidden = calm.matches;
  }
  calm.addEventListener('change', setMotion);
  setMotion();
  pause.addEventListener('click', () => {
    const isPaused = future.classList.toggle('is-paused');
    pause.setAttribute('aria-label', isPaused ? 'Continuar os avisos' : 'Pausar os avisos');
  });

  // Os gráficos esperam aparecer na tela para se desenhar. Sem JavaScript, já aparecem prontos.
  const charts = [...document.querySelectorAll('.glass, .sheet, .offers')];
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    target.classList.remove('is-waiting');
    watcher.unobserve(target);
  }), { threshold: 0.4 });
  charts.forEach((chart) => {
    chart.classList.add('is-waiting');
    watcher.observe(chart);
  });
})();
