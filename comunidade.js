// Abas do resumo do dia: um assunto por vez, com setas do teclado entre as abas.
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

// Cadastro na comunidade. O endereço que recebe é o newsletterEndpoint de content.js; vazio, a tela
// diz que o envio não está ligado e oferece o WhatsApp já com os dados escritos, sem fingir que enviou.
(() => {
  const SEND_TIMEOUT = 15000;
  const { newsletterEndpoint, whatsappUrl } = window.AZURE_SITE;
  const form = document.getElementById('join-form');
  const status = document.getElementById('join-status');
  const send = form.querySelector('[type=submit]');

  function read() {
    const data = Object.fromEntries(['nome', 'loja', 'cidade', 'whatsapp'].map((name) => [name, form.elements[name].value.trim()]));
    data.assunto = 'comunidade';
    return data;
  }

  function offerWhatsapp(text, data) {
    const message = `Quero entrar na construHUB Comunidade. Sou ${data.nome}, da ${data.loja}, em ${data.cidade}.`;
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
      status.textContent = 'Pronto. A gente chama você no WhatsApp para confirmar a loja.';
      status.focus();
    } catch (error) {
      console.error('Cadastro não enviado:', error);
      offerWhatsapp('Não conseguimos cadastrar agora.', data);
    } finally {
      send.removeAttribute('aria-disabled');
    }
  });
})();
