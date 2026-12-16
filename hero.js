(() => {
  const { logos, logoMs } = window.AZURE_SITE;
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- vídeo: um arquivo só, em repetição ----------
  const film = document.getElementById('film');

  function syncPlayback() {
    if (isReduced || document.hidden) {
      film.pause();
      return;
    }
    // Se o aparelho barrar o vídeo (economia de bateria), fica o primeiro quadro e o próximo toque na página tenta de novo.
    film.play().catch((error) => {
      if (error.name === 'NotAllowedError') document.addEventListener('click', syncPlayback, { once: true });
    });
  }

  document.addEventListener('visibilitychange', syncPlayback);
  syncPlayback();

  // ---------- faixa de marcas: troca coluna por coluna ----------
  const row = document.getElementById('logos');
  const COLUMNS = 7;
  // A faixa inteira é o link para a página Integrações: o nome do link diz as marcas e para onde vai.
  row.closest('a').setAttribute('aria-label', `Integrado com ${logos.map((logo) => logo.name).join(', ')}. Ver todas as integrações`);

  function logoElement({ name, src }) {
    const element = document.createElement(src ? 'img' : 'span');
    if (src) Object.assign(element, { src, alt: '' });
    else element.textContent = name;
    element.className = 'logo';
    element.setAttribute('aria-hidden', 'true');
    return element;
  }

  const slots = Array.from({ length: COLUMNS }, (_, column) => {
    const slot = document.createElement('span');
    slot.className = 'slot';
    slot.style.setProperty('--slot', column);
    slot.append(logoElement(logos[column % logos.length]));
    row.append(slot);
    return slot;
  });

  let offset = 0;
  function swapLogos() {
    if (document.hidden) return;
    const visible = slots.filter((slot) => slot.offsetParent);
    offset = (offset + visible.length) % logos.length;
    visible.forEach((slot, column) => {
      const leaving = slot.lastElementChild;
      leaving.classList.add('is-leaving');
      const entering = logoElement(logos[(offset + column) % logos.length]);
      leaving.addEventListener('animationend', () => leaving.replaceWith(entering), { once: true });
    });
  }
  if (!isReduced && logos.length > COLUMNS) setInterval(swapLogos, logoMs);
})();
