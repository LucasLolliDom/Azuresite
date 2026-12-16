(() => {
  const GROW = 0.8;        // quanto da altura da tela a janela leva para virar tela cheia
  const HOLD = 0.3;        // respiro no fim, antes de a página seguir
  const FOLLOW = 0.16;     // 1 = cola na rolagem; menor = mais macio
  const COUNT_MS = 1200;
  const live = document.getElementById('painel');
  const stage = live.querySelector('.live-stage');
  const view = live.querySelector('.panel-view');
  const body = live.querySelector('.panel-body');
  const cells = [...live.querySelectorAll('.cell')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let growPx = 0;
  let pace = 1;            // px de rolagem para cada px que o painel desce
  let travel = 0;
  let shown = null;        // posição já desenhada, que persegue a da rolagem
  let isRunning = false;

  function measure() {
    const screen = stage.offsetHeight;   // não muda quando a barra do celular some
    pace = innerWidth > 880 ? 1.25 : 1;
    growPx = screen * GROW;
    travel = Math.max(0, body.offsetHeight - view.offsetHeight);
    live.style.setProperty('--run', `${Math.round(growPx + travel * pace + screen * HOLD)}px`);
  }

  function draw(position) {
    const part = Math.min(1, Math.max(0, position / growPx));
    const grow = part * part * (3 - 2 * part);
    const drop = Math.min(travel, Math.max(0, (position - growPx) / pace));
    live.style.setProperty('--grow', grow.toFixed(4));
    live.style.setProperty('--drop', drop.toFixed(2));
    live.classList.toggle('is-full', grow > 0.98);
    live.classList.toggle('is-talking', grow > 0.98 && drop > travel * 0.2);
  }

  function step() {
    const target = -live.getBoundingClientRect().top;
    const isFirst = shown === null;
    const gap = isFirst ? 0 : target - shown;
    shown = isFirst || Math.abs(gap) < 0.5 ? target : shown + gap * FOLLOW;
    draw(shown);
    isRunning = shown !== target;
    if (isRunning) requestAnimationFrame(step);
  }

  function follow() {
    if (isRunning) return;
    isRunning = true;
    requestAnimationFrame(step);
  }

  function countUp(element) {
    const total = Number(element.dataset.count);
    const start = performance.now();
    const tick = (now) => {
      const part = Math.min(1, (now - start) / COUNT_MS);
      element.textContent = `R$ ${Math.round(total * (1 - (1 - part) ** 4)).toLocaleString('pt-BR')}`;
      if (part < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  live.classList.add('is-rolling');
  cells.forEach((cell) => cell.classList.add('is-off'));
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    watcher.unobserve(target);
    target.classList.remove('is-off');
    target.querySelectorAll('[data-count]').forEach(countUp);
  }), { threshold: 0.18 });
  cells.forEach((cell) => watcher.observe(cell));

  measure();
  draw(-live.getBoundingClientRect().top);
  addEventListener('scroll', follow, { passive: true });
  // Mede de novo quando a janela muda ou as letras carregam; a barra do celular sumindo não conta como mudança.
  const resizer = new ResizeObserver(() => { measure(); follow(); });
  [body, view].forEach((element) => resizer.observe(element));
})();
