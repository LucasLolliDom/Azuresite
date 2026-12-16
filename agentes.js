(() => {
  const PACE = 5200; // ms que cada item da lista fica aberto antes de passar sozinho
  const work = document.getElementById('work');
  const skills = [...work.querySelectorAll('.skill')];
  const buttons = skills.map((skill) => skill.querySelector('button'));
  const tags = [...work.querySelectorAll('.tags')];
  const pause = work.querySelector('.scene-pause');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0; // só cresce: a esfera gira sempre para o mesmo lado
  let isPaused = false;
  let isSeen = false;
  let timer = 0;

  function schedule() {
    clearTimeout(timer);
    if (isSeen && !isPaused && !calm.matches) timer = setTimeout(() => open(step + 1), PACE);
  }

  function open(next) {
    step = next;
    const current = step % skills.length;
    skills.forEach((skill, position) => {
      const isCurrent = position === current;
      skill.classList.toggle('is-current', isCurrent);
      tags[position].classList.toggle('is-current', isCurrent);
      buttons[position].setAttribute('aria-expanded', String(isCurrent));
    });
    work.style.setProperty('--step', step);
    schedule();
  }

  function setPaused(value) {
    isPaused = value;
    work.classList.toggle('is-paused', isPaused);
    pause.setAttribute('aria-label', isPaused ? 'Continuar a demonstração' : 'Pausar a demonstração');
    schedule();
  }

  // Quem escolhe um item quer ler: a lista para de andar sozinha.
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    setPaused(true);
    open(step + ((index - (step % skills.length) + skills.length) % skills.length));
  }));
  pause.addEventListener('click', () => setPaused(!isPaused));

  function setMotion() {
    pause.hidden = calm.matches;
    schedule();
  }
  calm.addEventListener('change', setMotion);

  new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    work.classList.toggle('is-away', !isSeen);
    schedule();
  }, { rootMargin: '-35% 0px' }).observe(work); // anda só quando passa pelo meio da tela

  work.style.setProperty('--pace', `${PACE}ms`);
  work.classList.add('is-ready', 'is-away');
  open(0);
  setMotion();

  // O fluxo e a conversa dos cartões esperam aparecer na tela. Sem JavaScript, já aparecem prontos.
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    target.classList.remove('is-waiting');
    watcher.unobserve(target);
  }), { threshold: 0.5 });
  document.querySelectorAll('[data-live]').forEach((card) => {
    card.classList.add('is-waiting');
    watcher.observe(card);
  });
})();
