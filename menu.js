// Painéis do menu: mouse abre ao passar, toque e teclado abrem no clique. Um aberto por vez.
(() => {
  const CLOSE_MS = 180;       // folga para o mouse sair um instante sem o painel fechar
  const SWITCH_MS = 140;      // quem só passa por cima do outro nome, a caminho do painel, não troca de painel
  const nav = document.querySelector('#topbar .nav');
  const menu = nav.querySelector('nav');
  const groups = [...nav.querySelectorAll('.menu-group')];
  const wide = matchMedia('(min-width: 881px)');
  let timer = 0;
  let isFromHover = false;

  const triggerOf = (group) => group.querySelector('.menu-trigger');
  const openGroup = () => groups.find((group) => group.classList.contains('is-open'));

  function show(current) {
    clearTimeout(timer);
    groups.forEach((group) => {
      const isOpen = group === current;
      group.classList.toggle('is-open', isOpen);
      triggerOf(group).setAttribute('aria-expanded', String(isOpen));
    });
    nav.classList.toggle('is-mega', Boolean(current));
    if (!current) isFromHover = false;
    // No celular, fechar a lista de cima puxa a de baixo: o nome aberto precisa continuar à vista.
    if (current && !wide.matches) menu.scrollTop = Math.min(menu.scrollTop, current.offsetTop);
  }

  function showLater(group, delay) {
    clearTimeout(timer);
    timer = setTimeout(() => show(group), delay);
  }

  groups.forEach((group) => {
    group.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType !== 'mouse' || !wide.matches) return;
      const current = openGroup();
      if (current !== group) isFromHover = true;
      if (current && current !== group) showLater(group, SWITCH_MS);
      else show(group);
    });
    group.addEventListener('pointerleave', ({ pointerType }) => {
      if (pointerType === 'mouse' && wide.matches) showLater(null, CLOSE_MS);
    });
    // O mouse já abriu ao passar: o primeiro clique mantém aberto em vez de fechar na cara da pessoa.
    triggerOf(group).addEventListener('click', () => {
      const isKept = isFromHover || !group.classList.contains('is-open');
      isFromHover = false;
      show(isKept ? group : null);
    });
    group.addEventListener('focusout', ({ relatedTarget }) => {
      if (wide.matches && relatedTarget && !group.contains(relatedTarget)) show(null);
    });
    group.querySelector('.mega').addEventListener('click', ({ target }) => { if (target.closest('a')) show(null); });
  });

  document.addEventListener('pointerdown', ({ target }) => {
    if (openGroup() && !nav.contains(target)) show(null);
  });
  document.addEventListener('keydown', ({ key }) => {
    const current = openGroup();
    if (key !== 'Escape' || !current) return;
    show(null);
    if (wide.matches && current.contains(document.activeElement)) triggerOf(current).focus();
  });
  // Fechar o menu do celular também recolhe a lista aberta dentro dele.
  nav.querySelector('.burger').addEventListener('click', () => show(null));
  wide.addEventListener('change', () => show(null));
})();
