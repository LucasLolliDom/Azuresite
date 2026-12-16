// Do clique ao primeiro pedido: uma tela por vez.
(() => {
  const section = document.querySelector('.places');
  if (!section) return;
  const tabs = [...section.querySelectorAll('[role=tab]')];
  const panels = [...section.querySelectorAll('[role=tabpanel]')];

  function choose(chosen) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === chosen));
      tab.tabIndex = i === chosen ? 0 : -1;
      panels[i].hidden = i !== chosen;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => choose(i));
    tab.addEventListener('keydown', (event) => {
      const way = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!way) return;
      event.preventDefault();
      const next = (i + way + tabs.length) % tabs.length;
      choose(next);
      tabs[next].focus();
    });
  });
  section.classList.add('is-tabs');
  choose(0);
})();
