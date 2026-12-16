(() => {
  const MIN_MOVE = 6;         // px de rolagem para valer como mudança de direção
  const bar = document.getElementById('topbar');
  const nav = bar.querySelector('.nav');
  const notice = bar.querySelector('.notice');
  const items = [...nav.querySelectorAll('.brand, nav > a, .menu-trigger, .btn-nav, .burger')];
  let lastY = window.scrollY;
  let isQueued = false;

  // Cada parte da página diz no CSS se é clara ou escura (--tone); aqui só se lê o que está embaixo do item.
  function isLightAt(x, y) {
    const below = document.elementsFromPoint(x, y).find((element) => !bar.contains(element));
    return Boolean(below) && getComputedStyle(below).getPropertyValue('--tone').trim() === 'light';
  }

  // Três pontos por item: vale a maioria, para o vão entre dois cartões não piscar a letra.
  // No botão basta um ponto claro, senão metade dele some no branco.
  function isOverLight(item, line) {
    const { left, width } = item.getBoundingClientRect();
    if (!width) return false;
    const needed = item.matches('.btn-nav') ? 1 : 2;
    return [0.02, 0.5, 0.98].filter((part) => isLightAt(left + width * part, line)).length >= needed;
  }

  function update() {
    isQueued = false;
    const y = Math.max(0, window.scrollY);
    if (y <= notice.offsetHeight) {
      bar.classList.remove('is-tucked');
      lastY = y;
    } else if (Math.abs(y - lastY) >= MIN_MOVE) {
      bar.classList.toggle('is-tucked', y > lastY);
      lastY = y;
    }

    // Com a tela de contato aberta o resto da página não responde à leitura; a cor volta a ser lida quando ela fecha.
    if (document.querySelector('dialog[open]')) return;
    const line = nav.offsetHeight / 2 + (bar.classList.contains('is-tucked') ? 0 : notice.offsetHeight);
    const tones = items.map((item) => isOverLight(item, line));
    items.forEach((item, index) => item.classList.toggle('on-light', tones[index]));
  }

  function queueUpdate() {
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(update);
  }

  // Na captura entram também o carrossel e os cartões que mudam de cor sem a página rolar.
  document.addEventListener('scroll', queueUpdate, { passive: true, capture: true });
  document.addEventListener('transitionend', ({ target }) => { if (!bar.contains(target)) queueUpdate(); });
  document.addEventListener('close', queueUpdate, true);
  addEventListener('resize', queueUpdate);
  // Quem navega pelo teclado precisa ver a notícia quando o foco chega nela.
  notice.addEventListener('focus', () => bar.classList.remove('is-tucked'));
  update();

  // Menu do celular.
  const burger = nav.querySelector('.burger');
  function setMenu(isOpen) {
    nav.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  // Link para outra parte da mesma página: o menu sai da frente.
  nav.querySelector('nav').addEventListener('click', ({ target }) => { if (target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav.classList.contains('is-open')) return;
    setMenu(false);
    burger.focus();
  });
  // Se a tela crescer com o menu aberto, ele fecha: ali o botão de fechar não existe.
  matchMedia('(min-width: 881px)').addEventListener('change', ({ matches }) => { if (matches) setMenu(false); });
})();
