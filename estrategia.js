// O dia da loja: o relógio e o céu andam com a rolagem.
(() => {
  const FADE = 0.3;        // parte de cada momento em que o céu troca
  const FOLLOW = 0.14;     // 1 = cola na rolagem; menor = mais macio
  const isShort = matchMedia('(max-height:539px)');  // celular deitado: não cabe, então fica tudo parado e à vista
  const day = document.getElementById('dia');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const clock = day.querySelector('.day-clock');
  const skies = [...day.querySelectorAll('.sky')];
  const moments = [...day.querySelectorAll('.day-list li')];
  const minutes = moments.map((moment) => {
    const [hour, minute] = moment.querySelector('time').dateTime.split(':').map(Number);
    return hour * 60 + minute;
  });
  const clamp = (value) => Math.min(1, Math.max(0, value));
  let shown = 0;
  let isRunning = false;

  // Cada momento segura a sua hora e só corre para a próxima no fim do trecho.
  function draw(part) {
    const last = moments.length - 1;
    const walked = clamp(part) * moments.length;
    const index = Math.min(last, Math.floor(walked));
    const next = Math.min(last, index + 1);
    const raw = clamp((walked - index - (1 - FADE)) / FADE);
    const move = raw * raw * (3 - 2 * raw);
    const time = Math.round(minutes[index] + (minutes[next] - minutes[index]) * move);
    clock.textContent = `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`;
    skies.forEach((sky, i) => sky.style.setProperty('--seen', i === index ? 1 : i === next ? move.toFixed(3) : 0));
    const now = move > 0.5 ? next : index;
    moments.forEach((moment, i) => moment.classList.toggle('is-now', i === now));
  }

  function goal() {
    const { top, height } = day.getBoundingClientRect();
    return clamp(-top / (height - innerHeight));
  }

  // Ao abrir ou mudar de tamanho, tudo já nasce no lugar, sem esperar a animação.
  function place() {
    shown = goal();
    draw(shown);
  }

  function step() {
    if (isShort.matches) {
      isRunning = false;
      return;
    }
    const target = goal();
    const gap = target - shown;
    shown = Math.abs(gap) < 0.0005 ? target : shown + gap * FOLLOW;
    draw(shown);
    isRunning = shown !== target;
    if (isRunning) requestAnimationFrame(step);
  }

  function follow() {
    if (isRunning) return;
    isRunning = true;
    requestAnimationFrame(step);
  }

  function arrange() {
    day.classList.toggle('is-rolling', !isShort.matches);
    if (!isShort.matches) place();
  }

  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', arrange);
  arrange();
})();

// O plano: cada problema marcado acende um passo, sempre na ordem sugerida.
(() => {
  const picks = document.querySelector('.plan-picks');
  const buttons = [...picks.querySelectorAll('button')];
  const steps = [...document.querySelectorAll('.plan-route li')];
  const empty = document.querySelector('.plan-empty');
  const chosen = picks.dataset.chosen.split(',');

  function show() {
    const isOn = buttons.map((button) => button.getAttribute('aria-pressed') === 'true');
    steps.forEach((step, index) => { step.hidden = !isOn[index]; });
    empty.hidden = isOn.includes(true);
  }

  buttons.forEach((button) => button.setAttribute('aria-pressed', String(chosen.includes(button.dataset.pick))));
  picks.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    show();
  });
  show();
})();
