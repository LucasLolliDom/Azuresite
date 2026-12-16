(() => {
  const future = document.getElementById('future');
  const pause = future.querySelector('.future-pause');

  // Fora da tela, os avisos param de correr.
  new IntersectionObserver(([entry]) => future.classList.toggle('is-away', !entry.isIntersecting)).observe(future);

  // Com menos movimento pedido no aparelho nada corre, então o botão não tem o que pausar.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion() {
    future.classList.toggle('is-moving', !calm.matches);
    pause.hidden = calm.matches;
  }
  calm.addEventListener('change', setMotion);
  setMotion();
  pause.addEventListener('click', () => {
    const isPaused = future.classList.toggle('is-paused');
    pause.setAttribute('aria-label', isPaused ? 'Continuar os avisos' : 'Pausar os avisos');
  });

  // Os gráficos esperam aparecer na tela para se desenhar. Sem JavaScript, já aparecem prontos.
  const charts = [...document.querySelectorAll('.glass, .sheet, .offers')];
  const watcher = new IntersectionObserver((entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
    target.classList.remove('is-waiting');
    watcher.unobserve(target);
  }), { threshold: 0.4 });
  charts.forEach((chart) => {
    chart.classList.add('is-waiting');
    watcher.observe(chart);
  });
})();

// Mapa de preços: escolher o produto recolore as regiões, clicar numa região mostra a mediana e a faixa dela.
// O painel já vem pronto para Campinas e cimento no HTML, então sem JavaScript a página continua legível.
(() => {
  const board = document.getElementById('pricemap');
  const source = document.getElementById('pricemap-data');
  if (!board || !source) return;
  const data = JSON.parse(source.textContent);
  const products = { cimento: 'Cimento CP II, 50 kg', argamassa: 'Argamassa AC-III, 20 kg', porcelanato: 'Porcelanato 60x60, m²' };
  const order = Object.keys(products);
  const regions = [...board.querySelectorAll('.region')];
  const chips = [...board.querySelectorAll('.chip')];
  const $ = (id) => document.getElementById(id);
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = (v) => `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}%`;
  let product = 'cimento';
  let picked = data.home;

  // Verde abaixo da mediana do estado, vermelho acima. Mesma régua da legenda.
  function color(dev) {
    const x = Math.max(-1, Math.min(1, dev / 5.5));
    const mid = [74, 52, 54];
    const end = x < 0 ? [46, 166, 104] : [229, 50, 45];
    return `rgb(${mid.map((m, i) => Math.round(m + (end[i] - m) * Math.abs(x))).join(',')})`;
  }

  function paint() {
    const k = order.indexOf(product);
    regions.forEach((g) => {
      const r = data.regions[g.dataset.region];
      const name = r.name;
      if (!r.dev) { g.setAttribute('aria-label', `${name}: amostra insuficiente`); return; }
      g.style.setProperty('--fill', color(r.dev[k]));
      g.setAttribute('aria-label', `${name}: ${pct(r.dev[k])} contra a mediana do estado`);
    });
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.product === product)));
  }

  function show() {
    const r = data.regions[picked];
    const k = order.indexOf(product);
    const isHome = picked === data.home;
    regions.forEach((g) => {
      const on = g.dataset.region === picked;
      g.classList.toggle('is-picked', on);
      g.setAttribute('aria-pressed', String(on));
    });
    $('panel-region').textContent = r.name;
    $('panel-home').hidden = !isHome;
    $('panel-sample').textContent = `${r.dev ? `${r.n} lojas` : 'Menos de 5 lojas'} na amostra · ${products[product]}`;
    const thin = !r.dev;
    $('panel-body').hidden = thin;
    $('panel-thin').hidden = !thin;
    if (thin) return;
    const dev = r.dev[k];
    const median = data.state[product] * (1 + dev / 100);
    const lo = median * 0.966;
    const hi = median * 1.031;
    const you = isHome ? data.yours[product] : null;
    $('panel-median').textContent = brl(median);
    $('panel-faixa').textContent = `${brl(lo)} a ${brl(hi)}`;
    $('panel-state').textContent = `${pct(dev)} contra a mediana`;
    $('panel-you-row').hidden = !isHome;
    $('panel-mix').hidden = !isHome;
    if (isHome) {
      const diff = (you / median - 1) * 100;
      $('panel-you').textContent = `${brl(you)}, ${Math.abs(diff).toFixed(1).replace('.', ',')}% ${diff >= 0 ? 'acima' : 'abaixo'}`;
    }
    // A régua vai de um pouco abaixo da faixa a um pouco acima, e o ponto vermelho é a sua loja.
    const min = Math.min(lo, you ?? lo) * 0.985;
    const max = Math.max(hi, you ?? hi) * 1.015;
    const at = (v) => `${((v - min) / (max - min)) * 100}%`;
    const range = $('panel-range');
    range.style.setProperty('--lo', at(lo));
    range.style.setProperty('--hi', at(hi));
    range.style.setProperty('--mid', at(median));
    range.querySelector('.range-you').hidden = !isHome;
    if (isHome) range.style.setProperty('--you', at(you));
  }

  regions.forEach((g) => {
    const pick = () => { picked = g.dataset.region; show(); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
    });
  });
  chips.forEach((c) => c.addEventListener('click', () => { product = c.dataset.product; paint(); show(); }));
  paint();
  show();
})();
