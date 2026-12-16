(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const text = document.getElementById('statement');
  // Trecho da tela em que a frase acende (fração da altura, medida no topo da frase) e quantas palavras acendem juntas.
  const START = 0.86;
  const END = 0.45;
  const MIN_TRAVEL = 0.1;
  const OVERLAP = 4;
  const FAINT = 0.16;

  // Cada palavra vira um elemento; os espaços ficam no texto, então a leitura e a quebra de linha não mudam.
  function wrapWords(node) {
    if (node.nodeType !== Node.TEXT_NODE) {
      [...node.childNodes].forEach(wrapWords);
      return;
    }
    const parts = node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
      if (!part.trim()) return part;
      const word = document.createElement('span');
      word.textContent = part;
      return word;
    });
    node.replaceWith(...parts);
  }

  wrapWords(text);
  const words = [...text.querySelectorAll('span')];
  const clamp = (value) => Math.min(1, Math.max(0, value));
  let isQueued = false;

  // Se a página acaba antes de a frase subir até END, ela termina de acender no fim da rolagem.
  function revealRange(top) {
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    const highest = (top - left) / innerHeight;
    const end = Math.max(END, highest + 0.03);
    return { start: Math.max(START, end + MIN_TRAVEL), end };
  }

  function paint() {
    isQueued = false;
    const { top } = text.getBoundingClientRect();
    const { start, end } = revealRange(top);
    const progress = clamp((start - top / innerHeight) / (start - end)) * (words.length + OVERLAP);
    words.forEach((word, index) => {
      word.style.opacity = FAINT + (1 - FAINT) * clamp((progress - index) / OVERLAP);
    });
  }

  function queuePaint() {
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(paint);
  }

  new IntersectionObserver(([entry]) => {
    const toggle = entry.isIntersecting ? addEventListener : removeEventListener;
    toggle('scroll', queuePaint, { passive: true });
    toggle('resize', queuePaint);
    queuePaint();
  }, { rootMargin: '20% 0px' }).observe(text);
})();
