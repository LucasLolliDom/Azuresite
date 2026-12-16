// Filtro por assunto e "Mostrar mais". Sem JavaScript, todos os episódios aparecem.
(() => {
  const grid = document.getElementById('talks-grid');
  const topic = document.getElementById('talks-topic');
  const more = document.getElementById('talks-more');
  const cards = [...grid.children];
  const first = Number(grid.dataset.first);
  let isOpen = false;

  function draw() {
    const chosen = cards.filter((card) => !topic.value || card.dataset.topic === topic.value);
    const limit = isOpen ? chosen.length : first;
    cards.forEach((card) => { card.hidden = !chosen.slice(0, limit).includes(card); });
    more.hidden = chosen.length <= limit;
  }

  topic.addEventListener('change', draw);
  more.addEventListener('click', () => {
    isOpen = true;
    draw();
    cards.filter((card) => !card.hidden)[first].querySelector('a').focus({ preventScroll: true });
  });
  topic.hidden = false;
  draw();
})();

// Cadastro só com o e-mail, numa janela que abre nos botões da página. O endereço que recebe fica em content.js.
(() => {
  const SEND_TIMEOUT = 15000;
  const { newsletterEndpoint, whatsappUrl } = window.AZURE_SITE;
  const dialog = document.getElementById('join');
  const form = document.getElementById('join-form');
  const status = document.getElementById('join-status');
  const send = form.querySelector('.contact-send');
  const label = send.textContent;

  function open(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const root = document.documentElement;
    root.style.setProperty('--scrollbar', `${window.innerWidth - root.clientWidth}px`);
    dialog.showModal();
    // No celular o foco no campo abriria o teclado por cima da tela.
    if (!form.hidden && matchMedia('(hover: hover)').matches) form.elements.email.focus();
  }

  document.querySelectorAll('[data-join]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', open);
  });
  dialog.querySelector('.contact-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('mousedown', (event) => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });

  function showProblem(text) {
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.textContent = 'Falar pelo WhatsApp';
    status.replaceChildren(`${text} `, link);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.getAttribute('aria-disabled') === 'true') return;
    if (!newsletterEndpoint) {
      showProblem('O cadastro por e-mail ainda não está ligado neste site.');
      return;
    }
    send.setAttribute('aria-disabled', 'true');
    send.textContent = 'Enviando';
    try {
      const response = await fetch(newsletterEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.elements.email.value.trim() }),
        signal: AbortSignal.timeout(SEND_TIMEOUT),
      });
      if (!response.ok) throw new Error(`resposta ${response.status}`);
      form.hidden = true;
      status.textContent = 'Pronto. As novidades chegam no seu e-mail.';
      status.focus();
    } catch (error) {
      console.error('Cadastro não enviado:', error);
      showProblem('Não conseguimos cadastrar agora. Tente de novo ou fale com a gente.');
    } finally {
      send.removeAttribute('aria-disabled');
      send.textContent = label;
    }
  });
})();
