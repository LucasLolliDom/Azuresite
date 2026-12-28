// A loja do exemplo: cada disjuntor liga um ajuste e a conta do mês é refeita.
(() => {
  const board = document.querySelector('.board');
  const switches = [...board.querySelectorAll('input')];
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  // Números da palestra: [antes, depois]. Orçamentos em reais; os outros são parte da venda.
  const store = { quotes: [1600000, 1760000], wins: [0.625, 0.6875], cost: [0.65, 0.62], fixed: [0.185, 0.165] };
  const variable = 0.14;   // imposto e despesa sobre a venda
  const owner = 15000;     // pró-labore
  const before = 'Hoje: R$\u00a023 mil de prejuízo depois do banco e do imposto de renda.';
  const after = 'Tudo ligado: R$\u00a047 mil de lucro, sem banco e com o imposto de renda pago.';

  const left = ['', 'Faltam três.', 'Faltam dois.', 'Falta ligar um.'];

  function show() {
    const now = {};
    for (const { dataset, checked } of switches) now[dataset.key] = store[dataset.key][Number(checked)];
    const sales = now.quotes * now.wins;
    const result = sales * (1 - now.cost - variable - now.fixed) - owner;
    const on = switches.filter((input) => input.checked).length;
    board.querySelector('[data-sales]').textContent = money.format(sales);
    board.querySelector('[data-result]').textContent = money.format(result);
    board.querySelector('[data-end]').textContent = on === 0 ? before
      : on === switches.length ? after
        : `Resultado da operação: ${money.format(result)}. ${left[on]}`;
  }

  for (const input of switches) {
    input.disabled = false;
    input.addEventListener('change', show);
  }
  show();
})();
