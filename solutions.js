(() => {
  const SLIDE = { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' };
  const SWIPE_MIN = 44;       // px de arrasto para trocar de aba no celular
  const KEY_STEPS = { ArrowRight: 1, ArrowLeft: -1 };
  const list = document.querySelector('.sol-tabs');
  const stage = document.querySelector('.sol-stage');
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let running = [];

  function placeThumb() {
    list.style.setProperty('--x', `${tabs[current].offsetLeft}px`);
    list.style.setProperty('--w', `${tabs[current].offsetWidth}px`);
  }

  // A imagem nova entra pelo lado para onde se andou; a antiga recua mais devagar, por baixo.
  function slide(leaving, entering, direction) {
    running.forEach((animation) => animation.finish());
    if (reducedMotion.matches) return;
    leaving.classList.add('is-leaving');
    const out = leaving.animate([{ transform: 'none' }, { transform: `translateX(${direction * -28}%)` }], SLIDE);
    const into = entering.animate([{ transform: `translateX(${direction * 100}%)` }, { transform: 'none' }], SLIDE);
    out.onfinish = () => leaving.classList.remove('is-leaving');
    running = [out, into];
  }

  function select(index, { isFocusing = false } = {}) {
    const next = (index + tabs.length) % tabs.length;
    if (next === current) return;
    const previous = current;
    current = next;
    slide(panels[previous], panels[next], index > previous ? 1 : -1);
    tabs.forEach((tab, position) => {
      tab.setAttribute('aria-selected', String(position === next));
      tab.tabIndex = position === next ? 0 : -1;
      panels[position].classList.toggle('is-current', position === next);
    });
    placeThumb();
    const tab = tabs[next];
    if (isFocusing) tab.focus({ preventScroll: true });
    list.scrollTo({
      left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index)));
  list.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = { Home: 0, End: tabs.length - 1 }[event.key] ?? (KEY_STEPS[event.key] && current + KEY_STEPS[event.key]);
    if (target === undefined) return;
    event.preventDefault();
    select(target, { isFocusing: true });
  });

  let touchStart = null;
  stage.addEventListener('touchstart', ({ touches }) => {
    touchStart = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
  }, { passive: true });
  stage.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const moveX = event.changedTouches[0].clientX - touchStart.x;
    const moveY = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(moveX) < SWIPE_MIN || Math.abs(moveX) < Math.abs(moveY)) return;
    event.preventDefault();   // o arrasto não pode abrir o link da imagem
    select(current + (moveX < 0 ? 1 : -1));
  });

  new ResizeObserver(placeThumb).observe(list);
  placeThumb();
  // Só depois de medir com a fonte certa a marca branca passa a deslizar.
  document.fonts.ready.then(() => {
    placeThumb();
    requestAnimationFrame(() => list.classList.add('is-ready'));
  });

  // As seis fotos carregam antes de a seção chegar, para nenhuma aba abrir vazia.
  const approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    stage.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; });
    approach.disconnect();
  }, { rootMargin: '1600px 0px' });
  approach.observe(stage);
})();
