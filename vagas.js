(() => {
  const form = document.getElementById('entry-form');
  const name = document.getElementById('entry-name');
  const role = document.getElementById('entry-role');
  const link = document.getElementById('entry-link');

  // "Quero esta vaga" já deixa a vaga escolhida na inscrição.
  document.querySelectorAll('[data-role]').forEach((button) => {
    button.addEventListener('click', () => { role.value = button.dataset.role; });
  });

  function message() {
    const resume = link.value.trim();
    return [
      `Oi! Meu nome é ${name.value.trim()} e quero fazer parte da equipe da Azure.`,
      `Vaga: ${role.value}`,
      ...(resume ? [`LinkedIn ou currículo: ${resume}`] : []),
    ].join('\n');
  }

  name.addEventListener('input', () => name.setCustomValidity(''));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!name.value.trim()) {
      name.setCustomValidity('Escreva o seu nome.');
      name.reportValidity();
      return;
    }
    const address = new URL(form.action);
    address.searchParams.set('phone', form.elements.phone.value);
    address.searchParams.set('text', message());
    const anchor = Object.assign(document.createElement('a'), { href: address.href, target: '_blank', rel: 'noopener' });
    anchor.click();
  });
})();
