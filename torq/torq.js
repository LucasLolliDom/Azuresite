// Torq: as cinco telas abrem uma de cada vez, com as etiquetas em volta do ícone.
// Anda sozinho só com a seção no meio da tela; quem clica num item para a demonstração.
(() => {
  const PACE = 5200;
  const work = document.getElementById('work');
  const skills = [...work.querySelectorAll('.skill')];
  const buttons = skills.map((skill) => skill.querySelector('button'));
  const tags = [...work.querySelectorAll('.tags')];
  const pause = work.querySelector('.scene-pause');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0;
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
    work.style.setProperty('--step', step % 2);
    schedule();
  }
  function setPaused(value) {
    isPaused = value;
    work.classList.toggle('is-paused', isPaused);
    pause.setAttribute('aria-label', isPaused ? 'Continuar a demonstração' : 'Pausar a demonstração');
    schedule();
  }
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
  }, { rootMargin: '-35% 0px' }).observe(work);

  work.style.setProperty('--pace', `${PACE}ms`);
  work.classList.add('is-ready', 'is-away');
  open(0);
  setMotion();

  // Os cartões animam quando aparecem na tela. Sem JavaScript, já aparecem prontos.
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    target.classList.remove('is-waiting');
    watcher.unobserve(target);
  }), { threshold: 0.5 });
  document.querySelectorAll('[data-live]').forEach((card) => {
    card.classList.add('is-waiting');
    watcher.observe(card);
  });
})();

// Voltar: se a pessoa veio de uma página da Azure, volta para ela; senão, vai para o início.
document.querySelector('[data-back]')?.addEventListener('click', e => {
  const veioDaAzure = document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1;
  if (veioDaAzure) { e.preventDefault(); history.back(); }
});
