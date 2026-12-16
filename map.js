(() => {
  const KEY_STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  const board = document.querySelector('.map-board');
  const tabs = [...board.querySelectorAll('[role=tab]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index, isFocusing = false) {
    const next = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, position) => {
      const isCurrent = position === next;
      tab.setAttribute('aria-selected', String(isCurrent));
      tab.tabIndex = isCurrent ? 0 : -1;
      panels[position].classList.toggle('is-current', isCurrent);
    });
    if (isFocusing) tabs[next].focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index)));
  board.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const current = tabs.indexOf(document.activeElement);
    const target = { Home: 0, End: tabs.length - 1 }[event.key] ?? (KEY_STEPS[event.key] && current + KEY_STEPS[event.key]);
    if (target === undefined) return;
    event.preventDefault();
    select(target, true);
  });

  // Os links de outras páginas chegam com a parte já escolhida: sistemas.html#tab-fiscal.
  function openFromAddress() {
    const index = tabs.findIndex((tab) => tab.id === location.hash.slice(1));
    if (index < 0) return;
    select(index);
    document.getElementById('mapa').scrollIntoView();
  }
  addEventListener('hashchange', openFromAddress);
  addEventListener('load', openFromAddress);
  // O mesmo link clicado de novo não muda o endereço, então não gera hashchange.
  document.addEventListener('click', ({ target }) => {
    const link = target.closest('a[href*="#tab-"]');
    if (link && link.href === location.href) setTimeout(openFromAddress);
  });

  // A luz que corre pelas bordas só anda com o mapa na tela.
  new IntersectionObserver(([entry]) => board.classList.toggle('is-live', entry.isIntersecting)).observe(board);
})();
