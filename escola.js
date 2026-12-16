// Abas das trilhas: uma função por vez, com setas do teclado entre as abas.
(() => {
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')];

  function select(tab, isFocused) {
    tabs.forEach((other) => {
      const isOn = other === tab;
      other.setAttribute('aria-selected', String(isOn));
      other.tabIndex = isOn ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !isOn;
    });
    if (isFocused) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', ({ key }) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[key];
      if (step) select(tabs[(index + step + tabs.length) % tabs.length], true);
    });
  });
})();

// A pergunta da aula de exemplo, no celular: quem acerta vê o porquê; quem erra vê a certa e que a pergunta volta em 2 dias.
// A tela do celular rola sozinha até a resposta, como no aplicativo.
(() => {
  const quiz = document.getElementById('quiz');
  if (!quiz) return;
  const buttons = [...quiz.querySelectorAll('[data-answer]')];
  const hint = document.getElementById('quiz-hint');
  const result = document.getElementById('quiz-result');
  const task = document.getElementById('quiz-task');
  const chat = document.getElementById('phone-chat');
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HINT = hint.textContent;

  function show(bubble) {
    bubble.hidden = false;
    bubble.classList.remove('is-in');
    void bubble.offsetWidth;
    bubble.classList.add('is-in');
    chat.scrollTo({ top: chat.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }

  function reset() {
    buttons.forEach((button) => {
      button.classList.remove('is-right', 'is-wrong');
      button.removeAttribute('aria-disabled');
      button.removeAttribute('aria-pressed');
    });
    result.hidden = true;
    task.hidden = true;
    hint.textContent = HINT;
    chat.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    buttons[0].focus();
  }

  function answer(chosen) {
    if (chosen.getAttribute('aria-disabled') === 'true') return;
    const isRight = chosen.hasAttribute('data-right');
    buttons.forEach((button) => {
      button.setAttribute('aria-disabled', 'true');
      if (button.hasAttribute('data-right')) button.classList.add('is-right');
    });
    chosen.setAttribute('aria-pressed', 'true');
    if (!isRight) chosen.classList.add('is-wrong');
    result.classList.toggle('is-miss', !isRight);
    result.textContent = isRight
      ? 'Isso! AC-III aguenta sol, chuva e peça grande. Ofereça junto o rejunte para área externa.'
      : `Quase. ${chosen.dataset.answer} não segura peça grande na área externa: o certo é AC-III. Essa pergunta volta em 2 dias.`;
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'quiz-again';
    again.textContent = 'Responder de novo';
    again.addEventListener('click', reset);
    hint.replaceChildren(again);
    show(result);
    setTimeout(() => show(task), 500);
  }

  buttons.forEach((button) => button.addEventListener('click', () => answer(button)));
})();

// Cadastro na turma piloto. O endereço que recebe é o newsletterEndpoint de content.js; vazio, a tela
// diz que o envio não está ligado e oferece o WhatsApp já com os dados escritos, sem fingir que enviou.
(() => {
  const SEND_TIMEOUT = 15000;
  const { newsletterEndpoint, whatsappUrl } = window.AZURE_SITE;
  const form = document.getElementById('join-form');
  if (!form) return;
  const status = document.getElementById('join-status');
  const send = form.querySelector('[type=submit]');

  function read() {
    const data = Object.fromEntries(['nome', 'loja', 'cidade', 'whatsapp'].map((name) => [name, form.elements[name].value.trim()]));
    data.assunto = 'escola';
    return data;
  }

  function offerWhatsapp(text, data) {
    const message = `Quero a construHUB Escola na minha loja. Sou ${data.nome}, da ${data.loja}, em ${data.cidade}.`;
    const link = document.createElement('a');
    link.href = `${whatsappUrl}&text=${encodeURIComponent(message)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Mandar pelo WhatsApp';
    status.replaceChildren(`${text} `, link);
    status.focus();
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (send.getAttribute('aria-disabled') === 'true') return;
    const missing = [...form.querySelectorAll('[required]')].find((field) => !field.value.trim());
    if (missing) {
      status.textContent = 'Preencha nome, loja, cidade e WhatsApp.';
      missing.focus();
      return;
    }
    const data = read();
    if (!newsletterEndpoint) {
      offerWhatsapp('O cadastro ainda não está ligado neste site.', data);
      return;
    }
    send.setAttribute('aria-disabled', 'true');
    try {
      const response = await fetch(newsletterEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(SEND_TIMEOUT),
      });
      if (!response.ok) throw new Error(`resposta ${response.status}`);
      form.querySelectorAll('label, [type=submit]').forEach((part) => { part.hidden = true; });
      status.textContent = 'Pronto. A gente chama você no WhatsApp para falar da turma piloto.';
      status.focus();
    } catch (error) {
      console.error('Cadastro não enviado:', error);
      offerWhatsapp('Não conseguimos cadastrar agora.', data);
    } finally {
      send.removeAttribute('aria-disabled');
    }
  });
})();
