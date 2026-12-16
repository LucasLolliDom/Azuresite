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
