(() => {
  const GROW = 0.75;       // telas de rolagem até a demonstração encostar no lugar
  const STEP = 0.95;       // telas de rolagem para cada texto
  const MOVE_FROM = 0.62;  // a cena fica parada até aqui e depois desce para a próxima
  const READ_FROM = 0.2;   // cena mais alta que a janela: começa a descer aqui, para ser lida inteira
  const SWAP_AT = 0.8;     // ponto do passo em que o texto troca
  const FOLLOW = 0.16;     // 1 = cola na rolagem; menor = mais macio
  const isShort = matchMedia('(max-height:539px)');  // celular deitado: não cabe, então fica tudo parado e à vista
  // Quanto da rota o caminhão já fez em cada ponto da rolagem: sai, passa na 1ª, chega na 2ª e termina na 3ª.
  const ROUTE = [[0, 0], [0.8, 0.2], [1.6, 0.5], [2.2, 1]];
  const roll = document.querySelector('.roll');
  if (!roll) return;
  const road = roll.querySelector('[data-road]');

  function routeAt(walked) {
    const i = ROUTE.findIndex(([at]) => at >= walked);
    if (i < 0) return 1;
    if (i === 0) return 0;
    const [[from, start], [to, end]] = [ROUTE[i - 1], ROUTE[i]];
    return start + (end - start) * (walked - from) / (to - from);
  }

  // O caminhão anda pela rota e deixa o caminho aceso.
  function drive(walked) {
    if (!road) return;
    const part = routeAt(walked);
    const length = road.getTotalLength();
    const { x, y } = road.getPointAtLength(length * part);
    road.style.strokeDasharray = `${length * part} ${length}`;
    roll.querySelector('[data-truck]').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  }

  const texts = [...roll.querySelectorAll('.roll-steps li')];
  const scenes = [...roll.querySelectorAll('.scene')];
  function rest() {
    roll.classList.remove('is-rolling');
    roll.dataset.step = texts.length - 1;
    drive(texts.length);
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rest();
    return;
  }

  const stage = roll.querySelector('.roll-stage');
  const view = roll.querySelector('.win-view');
  const body = roll.querySelector('.win-body');
  const isChat = view.hasAttribute('data-chat');
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const soften = (part) => part * part * (3 - 2 * part);
  let growPx = 1;
  let stepPx = 1;
  let stops = [0];
  let extras = [0];        // quanto cada cena passa da altura da janela, em tela baixa
  let shown = 0;           // posição já desenhada, que persegue a da rolagem
  let isRunning = false;

  function measure() {
    const screen = stage.offsetHeight;
    growPx = screen * GROW;
    stepPx = screen * STEP;
    roll.style.setProperty('--run', `${Math.round(growPx + stepPx * texts.length)}px`);
    roll.style.setProperty('--view', isChat ? '0px' : `${view.clientHeight}px`);
    const travel = Math.max(0, body.offsetHeight - view.clientHeight);
    // Na conversa a última mensagem encosta embaixo; nas outras, cada cena começa no topo.
    stops = scenes.map((scene) => Math.min(travel, Math.max(0, isChat
      ? scene.offsetTop + scene.offsetHeight - view.clientHeight
      : scene.offsetTop)));
    extras = scenes.map((scene) => (isChat ? 0 : Math.max(0, scene.offsetHeight - view.clientHeight)));
  }

  function draw(position) {
    const last = texts.length - 1;
    const go = soften(clamp(position / growPx));
    const walked = Math.min(texts.length, Math.max(0, position - growPx) / stepPx);
    const index = Math.min(last, Math.floor(walked));
    const local = walked - index;
    const next = Math.min(last, index + 1);
    const move = soften(clamp((local - MOVE_FROM) / (1 - MOVE_FROM)));
    const hasScenes = scenes.length > 0;  // na página da Ericka, quem muda é o vídeo
    const from = !hasScenes ? 0 : stops[index] + extras[index] * soften(clamp((local - READ_FROM) / (MOVE_FROM - READ_FROM)));
    const now = local > SWAP_AT ? next : index;
    roll.style.setProperty('--go', go.toFixed(4));
    roll.style.setProperty('--drop', (!hasScenes || next === index ? from : from + (stops[next] - from) * move).toFixed(2));
    roll.classList.toggle('is-side', go > 0.72);
    roll.dataset.step = now;
    texts.forEach((text, i) => {
      text.classList.toggle('is-now', i === now);
      text.classList.toggle('is-past', i < now);
    });
    scenes.forEach((scene, i) => scene.classList.toggle('is-on', i <= now || (i === next && move > 0.35)));
    drive(walked);
  }

  function goal() {
    return Math.min(growPx + stepPx * texts.length, Math.max(0, -roll.getBoundingClientRect().top));
  }

  // Ao abrir ou mudar de tamanho, tudo já nasce no lugar, sem esperar a animação.
  function place() {
    shown = goal();
    draw(shown);
  }

  function step() {
    if (isShort.matches) {
      isRunning = false;
      return;
    }
    const target = goal();
    const gap = target - shown;
    shown = Math.abs(gap) < 0.5 ? target : shown + gap * FOLLOW;
    draw(shown);
    isRunning = shown !== target;
    if (isRunning) requestAnimationFrame(step);
  }

  function follow() {
    if (isRunning) return;
    isRunning = true;
    requestAnimationFrame(step);
  }

  function arrange() {
    if (isShort.matches) {
      rest();
      return;
    }
    roll.classList.add('is-rolling');
    measure();
    place();
  }

  // Botões que levam direto a um dos textos.
  roll.querySelectorAll('[data-goto]').forEach((button) => button.addEventListener('click', () => {
    const top = roll.getBoundingClientRect().top + scrollY + growPx + stepPx * (Number(button.dataset.goto) + 0.3);
    scrollTo({ top, behavior: 'smooth' });
  }));

  const sizes = new ResizeObserver(arrange);
  sizes.observe(stage);
  sizes.observe(body);
  isShort.addEventListener('change', arrange);
  addEventListener('scroll', follow, { passive: true });
  arrange();
})();
