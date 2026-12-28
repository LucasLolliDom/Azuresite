// Quanto entra no mês quando cada venda leva um pouco mais.
(() => {
  const panel = document.querySelector('.gain');
  const [people, extra] = panel.querySelectorAll('input');
  const days = Number(panel.dataset.days);
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  function show() {
    const value = money.format(extra.valueAsNumber);
    people.previousElementSibling.textContent = people.value;
    extra.previousElementSibling.textContent = value;
    extra.setAttribute('aria-valuetext', value);
    panel.querySelector('[data-gain]').textContent = money.format(people.valueAsNumber * extra.valueAsNumber * days);
  }

  for (const input of [people, extra]) {
    input.hidden = false;
    input.addEventListener('input', show);
  }
  show();
})();
