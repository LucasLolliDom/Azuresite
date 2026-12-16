// O vídeo da Ericka acompanha a rolagem: cada texto leva à fala dela sobre aquele assunto.
// Começa sem som (o navegador exige); o vídeo já traz as legendas na imagem. Se o YouTube não abrir, fica a capa com o link.
(() => {
  const TICK = 200;        // ms entre as conferências do tempo do vídeo
  const STEADY = 450;      // ms no mesmo texto antes de mudar de ponto: rolagem rápida não faz o vídeo saltar várias vezes
  const SETTLE = 900;      // ms que o YouTube leva para mudar de ponto
  const tv = document.getElementById('tv');
  const roll = tv.closest('.roll');
  const cover = tv.querySelector('.tv-cover');
  const sound = roll.querySelector('.tv-sound');
  const soundLabel = sound.querySelector('span');
  const pause = roll.querySelector('.tv-pause');
  const bars = [...roll.querySelectorAll('.tv-parts i')];
  const parts = tv.dataset.parts.split(' ').map(Number);
  const finish = parts[parts.length - 1];
  let player = null;       // só depois que o YouTube responde
  let isLoose = false;     // sem a rolagem, o vídeo tem os controles do próprio YouTube
  let isVisible = false;
  let isHeld = false;      // a própria pessoa pausou
  let wanted = 0;          // fala que combina com o texto à vista
  let seen = 0;            // último texto visto, e desde quando
  let seenAt = 0;
  let busyUntil = 0;

  // 0 = apresentação; 1 a 4 = os textos. Sem a rolagem (celular deitado, menos movimento), o vídeo corre solto.
  function partInView() {
    if (!roll.classList.contains('is-rolling')) return null;
    return roll.classList.contains('is-side') ? Number(roll.dataset.step) + 1 : 0;
  }

  function jump(part) {
    busyUntil = performance.now() + SETTLE;
    player.seekTo(parts[part], true);
  }

  function showSound(isOn) {
    sound.classList.toggle('is-on', isOn);
    soundLabel.textContent = isOn ? 'Tirar o som' : 'Ouvir a Ericka';
  }

  function drawBars(time) {
    bars.forEach((bar, i) => {
      const done = (time - parts[i + 1]) / (parts[i + 2] - parts[i + 1]);
      bar.style.setProperty('--done', Math.min(1, Math.max(0, done)).toFixed(3));
    });
  }

  function hold(isPaused) {
    isHeld = isPaused;
    pause.classList.toggle('is-held', isPaused);
    pause.setAttribute('aria-label', isPaused ? 'Continuar o vídeo' : 'Pausar o vídeo');
    if (isPaused) player?.pauseVideo();
    else follow();
  }

  function tick() {
    const part = partInView();
    // O celular girou: a página ganhou ou perdeu a rolagem, e o vídeo precisa dos controles certos.
    if (player && (part === null) !== isLoose) {
      rebuild();
      return;
    }
    if (!player || !isVisible || isHeld || part === null || performance.now() < busyUntil) return;
    if (part !== seen) {
      seen = part;
      seenAt = performance.now();
    }
    const time = player.getCurrentTime();
    if (part !== wanted) {
      if (performance.now() - seenAt < STEADY) return;
      wanted = part;
      // Se ela já chegou sozinha nesse assunto, não interrompe.
      if (time < parts[part] - 0.3 || time >= parts[part + 1] - 0.5) jump(part);
      return;
    }
    // Parado no mesmo texto, ela segue a explicação até o fim e então volta para este assunto.
    if (time >= finish - 0.2 || time < parts[0] - 1) jump(part);
    drawBars(time);
  }

  function follow() {
    if (!player || partInView() === null) return;
    if (!isVisible) player.pauseVideo();
    else if (!isHeld) player.playVideo();
  }

  function onState({ data }) {
    if (data !== window.YT.PlayerState.PLAYING) return;
    // O vídeo já tem legenda na imagem; a automática do YouTube ficaria por cima dela.
    player?.unloadModule?.('captions');
    tv.classList.add('is-live');
    sound.disabled = false;
    pause.disabled = false;
  }

  function shut() {
    player = null;
    tv.classList.remove('is-live');
    sound.disabled = true;
    pause.disabled = true;
  }

  function rebuild() {
    player.destroy();
    shut();
    wanted = 0;
    seen = 0;
    showSound(false);
    hold(false);
    build();
  }

  function build() {
    const slot = document.createElement('div');
    tv.prepend(slot);
    isLoose = partInView() === null;
    new window.YT.Player(slot, {
      host: 'https://www.youtube-nocookie.com',
      videoId: tv.dataset.video,
      playerVars: { controls: isLoose ? 1 : 0, playsinline: 1, rel: 0, iv_load_policy: 3, start: isLoose ? 0 : Math.floor(parts[0]) },
      events: {
        onReady: ({ target }) => {
          player = target;
          player.getIframe().title = 'Ericka, a assistente de IA do Azure';
          if (!isLoose) player.mute();
          follow();
        },
        onStateChange: onState,
        onError: shut,
      },
    });
  }

  cover.addEventListener('click', (event) => {
    if (!player) return;
    event.preventDefault();
    player.playVideo();
  });

  // Na rolagem, o clique no vídeo pausa e continua.
  tv.addEventListener('click', ({ target }) => {
    if (!player || partInView() === null || cover.contains(target)) return;
    hold(!isHeld);
  });
  pause.addEventListener('click', () => hold(!isHeld));

  sound.addEventListener('click', () => {
    if (!player) return;
    const isOn = player.isMuted();
    hold(false);
    if (isOn) {
      player.unMute();
      player.setVolume(100);
      jump(wanted);
    } else {
      player.mute();
    }
    showSound(isOn);
  });

  roll.querySelector('.tv-parts').addEventListener('click', () => hold(false));

  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    follow();
  }, { threshold: 0.15 }).observe(tv);

  function load() {
    window.onYouTubeIframeAPIReady = () => {
      build();
      setInterval(tick, TICK);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.append(script);
  }

  if (document.readyState === 'complete') load();
  else addEventListener('load', load, { once: true });
})();

// As partes da loja: uma resposta por vez.
(() => {
  const section = document.querySelector('.places');
  const tabs = [...section.querySelectorAll('[role=tab]')];
  const panels = [...section.querySelectorAll('[role=tabpanel]')];

  function choose(chosen) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === chosen));
      tab.tabIndex = i === chosen ? 0 : -1;
      panels[i].hidden = i !== chosen;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => choose(i));
    tab.addEventListener('keydown', (event) => {
      const way = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!way) return;
      event.preventDefault();
      const next = (i + way + tabs.length) % tabs.length;
      choose(next);
      tabs[next].focus();
    });
  });
  section.classList.add('is-tabs');
  choose(0);
})();
