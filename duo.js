(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const WORD_STEP = 0.07;
  const cards = [...document.querySelectorAll('.duo-card, .end-head')];

  function splitTitle(card) {
    const title = card.querySelector('h2, h3');
    let index = 0;
    const parts = [...title.childNodes].flatMap((node) => {
      if (node.nodeType !== Node.TEXT_NODE) return [node];
      return node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
        if (!part.trim()) return document.createTextNode(part);
        const word = document.createElement('span');
        word.className = 'duo-word';
        word.textContent = part;
        word.style.setProperty('--delay', `${(index * WORD_STEP).toFixed(2)}s`);
        index += 1;
        return word;
      });
    });
    title.replaceChildren(...parts);
    card.classList.add('is-waiting');
  }

  const arrivals = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      target.classList.remove('is-waiting');
      arrivals.unobserve(target);
    });
  }, { threshold: 0.45 });

  cards.forEach((card) => {
    splitTitle(card);
    arrivals.observe(card);
  });
})();
