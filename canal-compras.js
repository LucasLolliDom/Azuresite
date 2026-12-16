// construHUB Canal de Compras: a rodada de exemplo e os cartões que animam ao aparecer.
const brl = (value) => `R$ ${Math.round(value).toLocaleString('pt-BR')}`;

// Rodada de exemplo: 780 sacos das outras lojas, mais o que o visitante escolhe. O preço cai por degrau.
(() => {
  const form = document.getElementById('tier');
  if (!form) return;
  const OTHERS = 780;
  const BAG_PRICE = 35;
  const MAX = 1500;
  const TIERS = [{ min: 1500, off: 15 }, { min: 1000, off: 12 }, { min: 500, off: 8 }];
  const mine = document.getElementById('tier-mine');
  const mineOut = document.getElementById('tier-mine-out');
  const total = document.getElementById('tier-total');
  const fill = document.getElementById('tier-fill');
  const result = document.getElementById('tier-result');
  const steps = [...form.querySelectorAll('.tier-steps li')];

  function update() {
    const bags = Number(mine.value);
    const sum = OTHERS + bags;
    const tier = TIERS.find((t) => sum >= t.min);
    mineOut.textContent = bags.toLocaleString('pt-BR');
    total.textContent = sum.toLocaleString('pt-BR');
    fill.style.width = `${Math.min(sum / MAX, 1) * 100}%`;
    steps.forEach((step) => step.classList.toggle('is-on', tier && Number(step.dataset.min) === tier.min));
    if (!tier) {
      result.textContent = `Faltam ${(500 - sum).toLocaleString('pt-BR')} sacos para o primeiro degrau. Sem degrau, a rodada não fecha e ninguém é cobrado.`;
    } else if (bags === 0) {
      result.textContent = `O grupo está no degrau de ${tier.off}%. Entre com a sua quantidade para ver quanto a sua loja economiza.`;
    } else {
      result.textContent = `O grupo está no degrau de ${tier.off}%. A sua loja economiza ${brl(bags * BAG_PRICE * tier.off / 100)} nesta rodada.`;
    }
  }
  mine.addEventListener('input', update);
  update();
})();

// Os cartões da rodada esperam aparecer na tela para animar. Sem JavaScript, já aparecem prontos.
(() => {
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    target.classList.remove('is-waiting');
    watcher.unobserve(target);
  }), { threshold: 0.5 });
  document.querySelectorAll('[data-live]').forEach((card) => {
    card.classList.add('is-waiting');
    watcher.observe(card);
  });
})();
