// Abas das redes sociais: um tipo de conteúdo por vez, com setas do teclado entre as abas.
(() => {
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')];

  function select(tab, isFocused) {
    tabs.forEach((other) => {
      const isOn = other === tab;
      other.setAttribute('aria-selected', String(isOn));
      other.tabIndex = isOn ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !isOn;
    });
    if (isFocused) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab, false));
    tab.addEventListener('keydown', ({ key }) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[key];
      if (step) select(tabs[(index + step + tabs.length) % tabs.length], true);
    });
  });
})();
