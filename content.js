// Tudo que muda sem mexer no código: para onde vai o formulário de contato e as marcas da faixa.
// O vídeo do topo é video/topo.mp4 (computador) e video/topo-celular.mp4 (celular), montados por azure-video/montar_mistura_site.py (o antigo está em azure-video/antigo).

window.AZURE_SITE = Object.freeze({
  // Endereço que recebe o formulário e dispara o e-mail. Vazio = ainda não configurado:
  // a tela avisa que o envio não está ligado e oferece o WhatsApp, sem fingir que enviou.
  contactEndpoint: '',
  newsletterEndpoint: '', // recebe { email } do cadastro da construHUB
  whatsappUrl: 'https://api.whatsapp.com/send?phone=5511999585000',
  logoMs: 3600,
  // Canais listados em azuresi.com.br/integracoes. Com a logo em mãos: { name, src: 'logos/arquivo.svg' }
  logos: [
    { name: 'Mercado Livre' }, { name: 'Leroy Merlin' }, { name: 'Telhanorte' }, { name: 'Shopee' },
    { name: 'Obramax' }, { name: 'C&C' }, { name: 'ConstruHub' },
    { name: 'MadeiraMadeira' }, { name: 'Amazon' }, { name: 'Magalu' }, { name: 'Balaroti' },
    { name: 'Casas Bahia' }, { name: 'Tray' }, { name: 'Carrefour' },
  ],
});
