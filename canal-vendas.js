// Canal de Vendas: o carrinho da loja de exemplo e o vídeo das redes, que só toca quando aparece na tela.
(() => {
  // Loja de exemplo: Adicionar coloca no carrinho, e tocar de novo tira.
  const count = document.getElementById('shop-count');
  document.querySelectorAll('.shop-shelf .add').forEach((button) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const isAdded = !button.classList.contains('is-added');
      button.classList.toggle('is-added', isAdded);
      button.setAttribute('aria-pressed', String(isAdded));
      button.textContent = isAdded ? 'No carrinho' : 'Adicionar';
      count.textContent = String(Number(count.textContent) + (isAdded ? 1 : -1));
      count.classList.add('is-bump');
      setTimeout(() => count.classList.remove('is-bump'), 250);
    });
  });

  // Vídeo das redes: toca, os números sobem e a conversa com o agente aparece uma mensagem por vez.
  const wrap = document.getElementById('reel');
  if (!wrap) return;
  const reel = wrap.querySelector('.reel');
  const video = wrap.querySelector('video');
  const chat = document.getElementById('reel-chat');
  const lines = [...chat.children];
  const counters = [document.getElementById('reel-views'), document.getElementById('reel-likes')];
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = 0;
  let hasCounted = false;

  function format(value) {
    if (value >= 1e6) return (value / 1e6).toFixed(1).replace('.', ',') + ' mi';
    if (value >= 1e3) return (value / 1e3).toFixed(1).replace('.', ',') + ' mil';
    return String(Math.round(value));
  }

  function countUp() {
    if (hasCounted) return;
    hasCounted = true;
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 2400);
      const eased = 1 - Math.pow(1 - t, 3);
      counters.forEach((el) => { el.textContent = format(Number(el.dataset.to) * eased); });
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Duas mensagens por vez: a pergunta do cliente e, logo depois, a resposta do agente.
  function talk(step) {
    if (step >= lines.length) step = 0;
    if (step % 2 === 0) lines.forEach((line) => line.classList.remove('is-on'));
    lines[step].classList.add('is-on');
    timer = setTimeout(() => talk(step + 1), step % 2 === 0 ? 1500 : 4200);
  }

  function start() {
    reel.classList.add('is-playing');
    video.play().catch(() => {});
    countUp();
    if (!timer) talk(0);
  }

  function stop() {
    reel.classList.remove('is-playing');
    video.pause();
    clearTimeout(timer);
    timer = 0;
  }

  // Quem pediu menos movimento vê a foto do vídeo, os números finais e a conversa inteira.
  if (isCalm || !('IntersectionObserver' in window)) return;
  counters.forEach((el) => { el.textContent = '0'; });
  chat.classList.add('is-live');
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.35 }).observe(wrap);
})();
