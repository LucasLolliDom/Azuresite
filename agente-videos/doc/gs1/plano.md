# Vídeo 05: Integração GS1

Situação: **aguardando aprovação**. Nada foi gravado nem publicado.

Duração 1:32, voz Fernanda, custo previsto de 21,3 créditos do Higgsfield (0 na versão econômica).

## Roteiro e referências

### O que é a GS1

Fundo branco, uma ideia por tela, letra grande. O jeito da Apple de explicar.

**0:00 a 0:09, A pergunta** (`img/cena1.jpg`)

> Esse bip se repete mais de dez bilhões de vezes por dia, no mundo inteiro.
> Por trás dele está a GS1.

Abre com o bip do caixa e a mão passando o produto. Corta seco para a pergunta entre dois ícones.

- [Apple Support, What is two-factor authentication, em 0:00](https://www.youtube.com/watch?v=TI7cNT5aSbE&t=0s): Dois ícones e uma pergunta no centro, respondida em uma frase.
- [OpenAI, ChatGPT Work, em 0:46](https://www.youtube.com/watch?v=yRc5HcGJ-Cs&t=46s): Cena filmada dentro de um cartão arredondado, sem quebrar o fundo branco.

**0:09 a 0:19, Um número só dele** (`img/cena2.jpg`)

> A GS1 é a organização, sem fins lucrativos, que cuida do código de barras. É por ela que cada produto tem um número só dele.

As barras se desenham da esquerda para a direita e os treze números caem no lugar, um a um.

- [Apple Support, What is two-factor authentication, em 0:04](https://www.youtube.com/watch?v=TI7cNT5aSbE&t=4s): Branco puro e uma informação por vez.

**0:19 a 0:28, Quem preenche é o fabricante** (`img/cena3.jpg`)

> E quem preenche a ficha desse número é o próprio fabricante: nome, marca, foto, peso e classificação fiscal.

As informações saem da lata e entram na ficha, cada uma na hora em que a voz fala dela.

- [Notion, Database Syncs, em 0:49](https://www.youtube.com/watch?v=h0nbsLqruF8&t=49s): Dados que voam da origem e se encaixam nas linhas da tabela.

### Como funciona no Azure

Aqui o branco dá lugar ao azul do site. A tela é a do sistema, com um produto fictício.

**0:28 a 0:34, A virada** (`img/cena4.jpg`)

> Agora, essa ficha chega até o Azure.

As barras se abrem e o azul do site aparece por dentro delas até tomar a tela. É o vídeo do topo desta página.

- [Claude, Introducing Whiteboards, Sheets, and Data, em 0:00](https://www.youtube.com/watch?v=YewAJPawE7I&t=0s): O nome se transforma e a malha aparece atrás, em um movimento só.

**0:34 a 0:40, Buscar na GS1** (`img/cena5.jpg`)

> No cadastro do produto, digite o código de barras e clique em Buscar na GS1.

A janela flutua sobre o azul e a câmera desce até o código de barras. O cursor clica no tempo da voz.

- [Claude, Getting started with connectors, em 0:16](https://www.youtube.com/watch?v=_jjSS0qGFbI&t=16s): Janela solta sobre a cor da marca.
- [Claude, Getting started with connectors, em 0:51](https://www.youtube.com/watch?v=_jjSS0qGFbI&t=51s): Aproximação até o campo, com cursor natural.

**0:40 a 0:54, Lado a lado** (`img/cena6.jpg`)

> O sistema mostra, lado a lado, o que está no seu cadastro e o que o fabricante registrou.
> Você marca o que quer levar, confere e salva. Produto novo? O botão é o mesmo.

As linhas entram uma a uma. Clique em Aplicar, o aviso verde aparece e os campos se preenchem. No fim, o mesmo botão em um produto em branco.

- [Notion, Notetaker, em 0:00](https://www.youtube.com/watch?v=cpGUz4a8W1A&t=0s): Cursor grande e aproximações curtas em cada clique.
- [Notion, Database Syncs, em 0:31](https://www.youtube.com/watch?v=h0nbsLqruF8&t=31s): O estado muda na tela: de "buscando" para "pronto".

**0:54 a 1:11, Confira antes de usar** (`img/cena7.jpg`)

> Só um cuidado: quem informa esses dados é o fabricante, não a Azure. Por isso, confira com o seu contador antes de usar. Ou use a nossa integração com o iMendes, na mesma tela, que pesquisa a tributação do produto.

A música baixa. A câmera desce do botão da GS1 para o bloco do iMendes, que fica logo abaixo no cadastro novo, e os dois viram cartões.

- [Claude, Getting started with connectors, em 1:21](https://www.youtube.com/watch?v=_jjSS0qGFbI&t=81s): Cartão que apresenta as duas partes e o que cada uma faz.

### Por que importa

Ainda no azul, só com letra grande. Fecha na marca.

**1:11 a 1:25, Direto de quem fabrica** (`img/cena8.jpg`)

> E por que isso importa? Porque o cadastro começa em quem fez o produto. Menos digitação, menos erro. E, se o código de barras for de outro produto, você percebe antes da nota.

A palavra marcada troca no ritmo da música: Marca, Peso, NCM, Foto.

- [Claude, Introducing Whiteboards, Sheets, and Data, em 0:47](https://www.youtube.com/watch?v=YewAJPawE7I&t=47s): Uma frase fixa em que só a palavra em destaque muda.

**1:25 a 1:32, Fecho** (`img/cena9.jpg`)

> Integração GS1, no Azure Sistemas. O dado de quem fabrica, no cadastro da sua loja.

As etiquetas e os pontos correm para o centro e formam a marca.

- [Apple Support, What is two-factor authentication, em 0:44](https://www.youtube.com/watch?v=TI7cNT5aSbE&t=44s): Tudo converge para a marca no último compasso.

## Tela real (empresa de demonstração, 23/12/2026)

Estoque > Cadastro de Produtos > Cadastro de Produtos. O botão **Buscar na GS1** fica dentro do campo Código de Barras, em produto novo e em produto existente.

- Janela "Dados oficiais da GS1": compara "No produto agora" com "Na GS1"; os campos vazios já vêm marcados.
- Campos: descrição, marca, NCM, CEST, peso bruto e líquido, altura, largura, profundidade e foto. O que falta aparece como "não informado na GS1".
- "Aplicar N campos" só leva para a tela. O Salvar é que grava.
- O botão depende da liberação no Painel GS1 e da permissão de cadastrar produto. Há limite diário de consultas.
- No produto novo, o bloco do iMendes fica logo abaixo ("Pesquisar Tributação", atualização semanal). O contrato é por filial, com mínimo de 12 meses.

## Texto fixo na tela

> Dados informados pelo fabricante à GS1. A Azure não altera e não se responsabiliza pelo conteúdo. Na dúvida, fale com o seu contador.

## O que pode ser dito

| Confirmado | Fica de fora | Fonte |
|---|---|---|
| A GS1 é sem fins lucrativos e, no Brasil, só ela distribui os números de código de barras | “Todo produto tem código de barras”: há item sem código | [GS1 Brasil](https://www.gs1br.org/), [Sobre a GS1](https://www.gs1br.org/sobre-a-gs1) |
| O código é lido mais de 10 bilhões de vezes por dia no mundo | Número sem fonte sobre erro de cadastro ou multa | [GS1](https://www.gs1.org/about) |
| Quem preenche e decide compartilhar a ficha é o dono da marca | “Dados garantidos” ou “validados pela Receita” | [manual da API da GS1](https://portalapi.gs1br.org/), [Cadastro Nacional de Produtos](https://www.gs1br.org/cadastro-nacional-de-produtos) |
| O código de barras inválido pode barrar a nota da loja (rejeições 611 e 882) | “Sua nota será rejeitada se o NCM for diferente”: na revenda, essa conferência não se aplica | [Nota Técnica 2021.003, versão 1.50](https://inventti.com.br/wp-content/uploads/2026/10/NT2021.003_v1_50-Validacao-GTIN-Grupo-V.pdf), [Tax360](https://www.tax360.com.br/conteudo/nt-nfe-2021-003-v150-gtin-construcao) |

Materiais de construção entram na conferência do código de barras em 01/04/2027 (testes) e 01/09/2027 (produção), na nota de quem fabrica. Fora da narração: a data pode mudar.

## Decisões em aberto

- **Roteiro e cenas** São 208 palavras, em 11 falas. Pode mudar qualquer frase agora, sem custo. Depois de gravar também dá, mas gasta créditos de voz.
- **Aviso de responsabilidade** Texto que fica na tela na cena “Confira antes de usar”: “Dados informados pelo fabricante à GS1. A Azure não altera e não se responsabiliza pelo conteúdo. Na dúvida, fale com o seu contador.” Vale passar pelo jurídico ou pelo contador de vocês.
- **A busca já está liberada para todos os clientes?** No sistema, o botão depende de uma liberação no Painel GS1 e da permissão de cadastrar produto. Na empresa de demonstração ele aparece. Se nem todos tiverem, eu incluo “fale com o suporte para liberar”.
- **O iMendes é contratado à parte?** A tela de configurações fala em contrato por filial, com mínimo de 12 meses. Se for isso, coloco “contratação à parte” no cartão, para ninguém achar que já está incluso.
- **Cena filmada na abertura** Recomendo: 5 segundos de uma mão passando o produto no leitor. Custa 7,5 créditos. Sem ela, a abertura sai só em animação.

## Custo

| O quê | Com o quê | Observação | Custo |
|---|---|---|---|
| Voz da Fernanda | ElevenLabs, sotaque brasileiro | até 2.000 créditos, já dentro do seu plano | R$ 0 a mais |
| Animação, telas, legenda e montagem | Código | sem custo por vídeo | 0 |
| Fundo azul do site | Código, com a imagem que o site já usa | sem custo | 0 |
| Cena filmada, 5 segundos | Higgsfield, Cinema Studio | opcional | 7,5 créditos |
| Música nova, 95 segundos | Higgsfield, ElevenLabs Music | ou uma das trilhas que já temos, por 0 | 13,8 créditos |

## Arquivos

- `videos/05-integracao-gs1.html`: quadros de estilo e a virada animada
- `base/azul.js` e `base/azul.css`: o fundo azul do site para vídeo
- `roteiros/05-integracao-gs1.json`: falas
