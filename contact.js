(() => {
  const SEND_TIMEOUT = 15000;
  const { contactEndpoint, whatsappUrl } = window.AZURE_SITE;

  // A tela é montada aqui para ser a mesma em todas as páginas.
  const dialog = document.createElement('dialog');
  dialog.className = 'contact';
  dialog.setAttribute('aria-labelledby', 'contact-title');
  dialog.innerHTML = `
    <button class="contact-close" type="button" aria-label="Fechar"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1 1l16 16M17 1 1 17"/></svg></button>
    <form class="contact-form">
      <h2 id="contact-title">Fale com a gente<br>sobre a sua loja.</h2>
      <p class="contact-intro">Conte quem você é e a nossa equipe retorna.</p>
      <div class="contact-fields">
        <label class="is-wide">E-mail de trabalho<input name="email" type="email" autocomplete="email" maxlength="120" placeholder="E-mail de trabalho" required></label>
        <label>Nome<input name="nome" autocomplete="given-name" maxlength="60" placeholder="Nome" required></label>
        <label>Sobrenome<input name="sobrenome" autocomplete="family-name" maxlength="80" placeholder="Sobrenome" required></label>
        <label>Cargo<input name="cargo" autocomplete="organization-title" maxlength="80" placeholder="Cargo" required></label>
        <label>Telefone<input name="telefone" type="tel" autocomplete="tel" maxlength="20" pattern="(\\D*\\d){10,13}\\D*" title="Telefone com DDD" placeholder="Telefone com DDD" required></label>
        <label>Empresa<input name="empresa" autocomplete="organization" maxlength="100" placeholder="Nome da empresa" required></label>
        <label>Tamanho da loja
          <select name="tamanho" required>
            <option value="" disabled selected hidden>Escolha uma faixa</option>
            <option>Até 5 pessoas</option>
            <option>6 a 15 pessoas</option>
            <option>16 a 50 pessoas</option>
            <option>Mais de 50 pessoas</option>
          </select>
        </label>
      </div>
      <button class="btn btn-solid contact-send" type="submit">Enviar</button>
      <p class="contact-status" role="status"></p>
    </form>
    <div class="contact-done" hidden>
      <h2 tabindex="-1">Recebemos<br>o seu contato.</h2>
      <p class="contact-intro">A nossa equipe retorna pelo e-mail ou telefone que você deixou.</p>
    </div>`;
  document.body.append(dialog);

  const form = dialog.querySelector('form');
  const done = dialog.querySelector('.contact-done');
  const send = dialog.querySelector('.contact-send');
  const status = dialog.querySelector('.contact-status');

  // A mesma tela atende loja e indústria. Botão com data-contact="industria" troca o título,
  // a última pergunta (área em vez de tamanho da loja) e manda o assunto junto com o formulário.
  const title = dialog.querySelector('#contact-title');
  const intro = form.querySelector('.contact-intro');
  const sizeField = form.elements.tamanho.closest('label');
  const audiences = {
    loja: {
      title: 'Fale com a gente<br>sobre a sua loja.',
      intro: 'Conte quem você é e a nossa equipe retorna.',
      label: 'Tamanho da loja',
      choose: 'Escolha uma faixa',
      options: ['Até 5 pessoas', '6 a 15 pessoas', '16 a 50 pessoas', 'Mais de 50 pessoas'],
    },
    industria: {
      title: 'Fale com o time de dados<br>sobre a sua indústria.',
      intro: 'Sell-out, participação de mercado e previsão de demanda. Conte quem você é e a nossa equipe retorna.',
      label: 'Área',
      choose: 'Escolha uma área',
      options: ['Trade marketing', 'Planejamento de demanda', 'Comercial e vendas', 'Diretoria', 'Outra'],
    },
  };
  const subject = Object.assign(document.createElement('input'), { type: 'hidden', name: 'assunto' });
  form.append(subject);

  function setAudience(name) {
    const audience = audiences[name] || audiences.loja;
    subject.value = audiences[name] ? name : 'loja';
    title.innerHTML = audience.title;
    intro.textContent = audience.intro;
    sizeField.firstChild.textContent = `${audience.label}\n          `;
    const select = form.elements.tamanho;
    select.replaceChildren(
      Object.assign(document.createElement('option'), { value: '', disabled: true, selected: true, hidden: true, textContent: audience.choose }),
      ...audience.options.map((text) => Object.assign(document.createElement('option'), { textContent: text })),
    );
  }

  function open(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!form.hidden) setAudience(event.currentTarget.dataset.contact);
    const root = document.documentElement;
    root.style.setProperty('--scrollbar', `${window.innerWidth - root.clientWidth}px`);
    dialog.showModal();
    dialog.scrollTop = 0;
    // No celular o foco no campo abriria o teclado por cima da tela.
    if (!form.hidden && matchMedia('(hover: hover)').matches) form.elements.email.focus();
  }

  function showProblem(text) {
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.textContent = 'Falar pelo WhatsApp';
    status.replaceChildren(`${text} `, link);
  }

  async function submit(event) {
    event.preventDefault();
    if (send.getAttribute('aria-disabled') === 'true') return;
    if (!contactEndpoint) {
      showProblem('O envio por e-mail ainda não está ligado neste site.');
      return;
    }
    send.setAttribute('aria-disabled', 'true');
    send.textContent = 'Enviando';
    status.replaceChildren();
    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(SEND_TIMEOUT),
      });
      if (!response.ok) throw new Error(`resposta ${response.status}`);
      form.hidden = true;
      done.hidden = false;
      done.querySelector('h2').focus();
    } catch (error) {
      console.error('Contato não enviado:', error);
      showProblem('Não conseguimos enviar agora. Tente de novo ou fale com a gente direto.');
    } finally {
      send.removeAttribute('aria-disabled');
      send.textContent = 'Enviar';
    }
  }

  form.addEventListener('submit', submit);
  dialog.querySelector('.contact-close').addEventListener('click', () => dialog.close());
  // Tocar na parte embaçada, fora do painel, também fecha.
  dialog.addEventListener('mousedown', (event) => {
    if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  });
  document.querySelectorAll('[data-contact]').forEach((link) => {
    link.href = whatsappUrl;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', open);
  });
})();
