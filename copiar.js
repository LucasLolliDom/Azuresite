// Botões que copiam um pedido pronto. Sem permissão para copiar, o texto fica marcado para a pessoa copiar.
(() => {
  const BACK = 2200;
  const notice = document.createElement('p');   // lido em voz alta por quem usa leitor de tela
  notice.className = 'sr-only';
  notice.setAttribute('role', 'status');
  document.body.append(notice);

  function select(text) {
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    const label = button.textContent;
    const name = button.getAttribute('aria-label');
    const text = button.previousElementSibling;
    let timer = 0;
    button.hidden = false;
    button.addEventListener('click', async () => {
      let answer = 'Copiado';
      try {
        await navigator.clipboard.writeText(text.textContent);
      } catch {
        select(text);
        answer = 'Texto marcado';
      }
      button.textContent = answer;
      button.setAttribute('aria-label', answer);
      notice.textContent = answer;
      button.classList.add('is-done');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
        button.setAttribute('aria-label', name);
        notice.textContent = '';
        button.classList.remove('is-done');
      }, BACK);
    });
  });
})();
