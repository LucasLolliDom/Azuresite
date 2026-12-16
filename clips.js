// A foto vira o vídeo ali mesmo, um por vez. Com Ctrl ou sem JavaScript, abre no YouTube.
(() => {
  function stop() {
    document.querySelectorAll('.clip iframe').forEach((frame) => {
      frame.previousElementSibling.hidden = false;
      frame.remove();
    });
  }

  document.querySelectorAll('.clip a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      stop();
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&rel=0&playsinline=1`;
      frame.title = link.getAttribute('aria-label').replace('Assistir: ', '');
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      link.after(frame);
      link.hidden = true;
      frame.focus({ preventScroll: true });
    });
  });

  // Trocar o assunto pode esconder o vídeo que está tocando.
  document.getElementById('talks-topic')?.addEventListener('change', stop);
})();
