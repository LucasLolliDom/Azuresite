// Conta do crédito sobre o estoque: a pessoa arrasta o valor e vê o crédito e a parcela.
(() => {
  const panel = document.querySelector('.stock');
  const input = panel.querySelector('input');
  const { rate, instalments } = panel.dataset;
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  function show() {
    const credit = input.valueAsNumber * Number(rate);
    const value = money.format(input.valueAsNumber);
    panel.querySelector('.stock-value').textContent = value;
    panel.querySelector('[data-credit]').textContent = money.format(credit);
    panel.querySelector('[data-part]').textContent = money.format(credit / Number(instalments));
    input.setAttribute('aria-valuetext', value);
  }

  input.hidden = false;
  input.addEventListener('input', show);
  show();
})();
