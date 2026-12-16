(() => {
  const section = document.getElementById('ericka');
  const stage = document.getElementById('ericka-stage');
  const field = document.getElementById('ericka-field');
  const core = section.querySelector('.ericka-core');
  const narrow = matchMedia('(max-width: 880px)');
  // Outra página pode trazer as próprias palavras, na ordem das duplas: data-words="Compras|Estoque|...".
  // Sem #ericka-field a abertura fica só com o fundo, sem a malha e as etiquetas.
  const words = field?.dataset.words?.split('|');

  // Posições medidas na referência, a partir do centro da tela: meias colunas para os lados e linhas para cima ou para baixo.
  // Cada linha da malha diz em quais colunas há quadrado; o meio fica livre para o texto.
  const WIDE = {
    halfColumn: 7.45,
    row: 9.28,
    wave: { column: 0.3, row: 0.075 },
    dim: { columns: [-5, -3, -1, 1, 3, 5], full: [4, 3], open: { 2: [-5, -3, 3, 5], 1: [-5, 5], 0: [-5, 5] } },
    bright: { columns: [-4, -2, 0, 2, 4], full: [3.5, 2.5], open: { 1.5: [-4, 4], 0.5: [-4, 4] } },
    // Uma dupla por vez, sempre em cantos opostos: [meia coluna, linha, palavra].
    pairs: [
      [[-1, -3, 'Vendas'], [2, 3.5, 'Estoque']],
      [[-3, 2, 'Contas a receber'], [1, -4, 'Entregas']],
      [[-2, -3.5, 'Faturamento'], [3, 3, 'Clientes']],
      [[-1, 4, 'Fluxo de caixa'], [3, -2, 'Margem']],
      [[-3, -4, 'Compras'], [1, 3, 'Pedidos']],
    ],
  };
  const NARROW = {
    halfColumn: 7.87,
    row: 15.35,
    wave: { column: 0.225, row: 0.09 },
    dim: { columns: [-5.5, -3.5, -1.5, 0.5, 2.5, 4.5], full: [2.5, 1.5], open: { 0.5: [-5.5, 4.5] } },
    bright: { columns: [-4.5, -2.5, -0.5, 1.5, 3.5, 5.5], full: [2], open: { 1: [-4.5, 5.5], 0: [-4.5, 5.5] } },
    pairs: [
      [[-0.5, -2, 'Vendas'], [1.5, 2, 'Estoque']],
      [[0.5, 2.5, 'Contas a receber'], [1.5, -2, 'Entregas']],
      [[-1.5, -2.5, 'Compras'], [2.5, 1.5, 'Pedidos']],
      [[-0.5, 2, 'Faturamento'], [0.5, -2.5, 'Clientes']],
      [[-1.5, -1.5, 'Margem'], [-1.5, 2.5, 'Caixa']],
    ],
  };
  const FIRST_WAVE = 0.03;
  // Folga mínima, em px, entre o texto e qualquer quadrado ou etiqueta.
  const CLEARANCE = { dot: { wide: 48, narrow: 26 }, tag: 16 };
  // Segundos até cada dupla abrir, dentro do ciclo de 17,05 s definido em ericka.css.
  const PAIR_STARTS = [1.125, 3.683, 6.385, 9.2, 11.757];
  const PAIR_OFFSET = 0.3;

  function place(element, layout, column, row, delay) {
    element.style.left = `${50 + column * layout.halfColumn}%`;
    element.style.top = `${50 + row * layout.row}%`;
    element.style.setProperty('--delay', `${delay.toFixed(3)}s`);
    return element;
  }

  function latticePoints({ columns, full, open }) {
    const rows = [...full.map((row) => [row, columns]), ...Object.entries(open).map(([row, cols]) => [Number(row), cols])];
    return rows.flatMap(([row, cols]) => {
      const mirrored = row === 0 ? [0] : [-row, row];
      return mirrored.flatMap((y) => cols.map((column) => [column, y]));
    });
  }

  // A onda sai do centro: quanto mais longe, mais tarde o quadrado acende e apaga.
  function createDot(layout, [column, row], isDim) {
    const dot = document.createElement('i');
    dot.className = isDim ? 'ericka-dot is-dim' : 'ericka-dot';
    const delay = FIRST_WAVE + Math.abs(column) * layout.wave.column + Math.abs(row) * layout.wave.row;
    return place(dot, layout, column, row, delay);
  }

  function createTag(layout, [column, row, word], delay, isFirst) {
    const tag = document.createElement('div');
    tag.className = `ericka-tag ${column < 0 ? 'opens-left' : 'opens-right'}${isFirst ? ' is-first' : ''}`;
    const panel = document.createElement('span');
    panel.className = 'ericka-panel';
    const key = document.createElement('span');
    key.className = 'ericka-key';
    const label = document.createElement('span');
    label.className = 'ericka-word';
    label.textContent = word;
    label.style.setProperty('--letters', word.length);
    tag.append(panel, key, label);
    return place(tag, layout, column, row, delay);
  }

  function build() {
    const layout = narrow.matches ? NARROW : WIDE;
    const dots = [
      ...latticePoints(layout.dim).map((point) => createDot(layout, point, true)),
      ...latticePoints(layout.bright).map((point) => createDot(layout, point, false)),
    ];
    const tags = layout.pairs.flatMap((pair, index) => pair.map(([column, row, word], side) => (
      createTag(layout, [column, row, words?.[index * 2 + side] ?? word], PAIR_STARTS[index] + side * PAIR_OFFSET, index === 0)
    )));
    field.replaceChildren(...dots, ...tags);
    clearText();
  }

  // Onde o texto realmente está: cada linha do título e a caixa inteira do logo e do botão.
  function textBoxes() {
    return [...core.children].flatMap((element) => {
      if (!/^H\d$/.test(element.tagName)) return [element.getBoundingClientRect()];
      const range = document.createRange();
      range.selectNodeContents(element);
      return [...range.getClientRects()];
    });
  }

  function distance(a, b) {
    const x = Math.max(b.left - a.right, a.left - b.right, 0);
    const y = Math.max(b.top - a.bottom, a.top - b.bottom, 0);
    return Math.hypot(x, y);
  }

  // A malha abre espaço em volta do texto: o que ficaria perto dele não aparece.
  function clearText() {
    const boxes = textBoxes();
    const dotRoom = narrow.matches ? CLEARANCE.dot.narrow : CLEARANCE.dot.wide;
    const marks = [...field.children].map((mark) => {
      const room = mark.classList.contains('ericka-tag') ? CLEARANCE.tag : dotRoom;
      const box = mark.getBoundingClientRect();
      return [mark, boxes.some((text) => distance(box, text) < room)];
    });
    marks.forEach(([mark, isNear]) => { mark.style.visibility = isNear ? 'hidden' : ''; });
  }

  let isVisible = false;
  function sync() {
    stage.classList.toggle('is-paused', !isVisible || document.hidden);
    if (isVisible) stage.classList.add('is-live');
  }

  if (field) {
    build();
    narrow.addEventListener('change', build);
    new ResizeObserver(clearText).observe(core);
    new ResizeObserver(clearText).observe(field);
  }
  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    sync();
  }, { threshold: 0.15 }).observe(section);
  document.addEventListener('visibilitychange', sync);
})();
