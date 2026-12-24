---
name: video-modulo
description: Cria o plano e, depois de aprovado, o vídeo de um módulo ou novidade do Azure Sistemas para o lojista, com roteiro, cenas, título, descrição e capa do YouTube. Use quando pedirem um vídeo de abertura, lançamento, passo a passo ou novidade de uma tela do Azure.
---

# Vídeo de um módulo do Azure

Entrada: a tarefa e o que queremos entregar ao lojista. Saída: primeiro o plano; o vídeo só depois do ok. Tudo em `agente-videos/`. Responda em português do Brasil.

## 1. Entender

Tire do pedido: módulo, o que mudou, o ganho do lojista, formato, com o que se parece, o que não falar. O que faltar vira item de `decidir` no plano, com um padrão já escolhido. Só pare para perguntar se não der para começar.

Formatos: **novidade** (até 30 s, sem voz), **passo a passo** (1 a 2 min, modelo `videos/01`), **lançamento** (cerca de 1 min, modelos `videos/07` e `videos/08`).

## 2. Olhar a tela

```bash
AZURE_EMPRESA=.. AZURE_USUARIO=.. AZURE_SENHA=.. node olha.mjs PASTA /Rota foto:menu "clica:Texto" foto:tela
```

- PASTA fica fora do projeto. Leia os `.txt`; abra só as imagens que vai redesenhar.
- Só olhar. Nunca salvar, baixar, cancelar ou enviar nada no sistema.
- A senha vem do pedido ou do ambiente. Não escreva em arquivo do projeto, página, commit ou resposta. Apague as fotos e o que tiver sessão ao terminar.
- Foto real nunca é publicada: a tela é redesenhada em HTML com dados fictícios.
- Só entra na voz o que foi visto na tela. O resto vai para "fica de fora".

## 3. Plano

1. Copie `planos/contas-a-receber.json` para `planos/ID.json` e troque o conteúdo. `prefixo` são as letras das falas (`r` já está em uso: escolha outra que não exista em `voz/`).
2. Desenhe `videos/NN-ID.html` copiando a estrutura do 08: uma `<div class="cena" id="c1">` por cena, **já no quadro final**. Telas com `base/modulo.js`. Nada de linha do tempo ainda.
   Visual: **sem fundo colorido**. Texto em preto no branco; o sistema de borda a borda (`cheia:true`), com a câmera andando dentro dele. As cores vêm do próprio sistema.
3. Copie `capas/contas-a-receber.html` para `capas/ID.html`.
4. `node plano.mjs ID` gera tudo e avisa o que estiver errado (capítulo curto, título longo, cena sem desenho).
5. Confira uma vez, em uma folha só: `montage build/plano-ID/img/c*.jpg -tile 3x -geometry 820x+8+8 folha.jpg`.
6. Publique `build/plano-ID/` como página privada e **pare**. Peça a aprovação do plano.

Roteiro: abre com a dúvida do lojista, vira para o Azure, mostra a tela respondendo, fecha voltando à dúvida e à marca. Uma ideia por cena, frase curta, 900 letras no máximo para um lançamento.

## 4. Vídeo, só depois do ok

1. `python3 tomada.py NN` (leitura corrida, cortada por frase: fica mais natural), depois `python3 palavras.py` (tempo de cada palavra).
   Música: **uma nova por vídeo**, no gosto da casa (jazz e swing quentes, com piano, contrabaixo, sax tenor, trombone; banda de verdade). **Nunca violino, flauta ou clarinete na frente**: melodia aguda atrás da voz já foi recusada. Em `musica.py`, parta da receita H, mude instrumentos, tom e melodia, e rode `python3 musica.py LETRA build/musica/LETRA`. Depois `python3 trilha.py LETRA nome VIRADA FIM` corta no compasso para a banda entrar na virada e o último acorde cair quando o nome chega ao centro. `python3 instrumentos.py trilha/nome.mp3` confirma que não entrou violino.
2. Escreva a linha do tempo no fim do HTML, dentro do `document.fonts.load(…)` como no 08, e termine com `pronto(duração,{fotos:{c1:4.9,…}})`: são os instantes que viram imagem no plano. Marque tudo por `quando(fala, palavra)`, nunca por número solto.
3. `node render.mjs NN-ID --folha 1,5,9 --col 3` para conferir. Depois `node render.mjs NN-ID` em segundo plano, `python3 som.py NN-ID`, que confere o som sozinho e não fecha o mp4 se acusar efeito.
4. Mudança pequena: `python3 remenda.py NN-ID DE ATE` refaz só o trecho; depois `som.py`.
5. `node plano.mjs ID` de novo: troca os tempos previstos pelos reais.
6. Mande o vídeo e pare. YouTube e e-mail só com pedido.

## Peças prontas (não precisa ler os arquivos)

| Peça | Uso |
|---|---|
| `fala(id,t)` | agenda a fala e devolve quando ela acaba; `quando(id,'palavra',n)` dá o instante da palavra |
| `cena('#c1',de,ate)` | liga e desliga a cena |
| `entra(el,t)`, `some(el,t)` | texto palavra por palavra; saída |
| `digita(el,txt,t)`, `conta(el,a,b,t,d)`, `troca(el,txt,t)` | digitação, número que conta, troca de texto |
| `new Camera(el,raiz)` | `.ja(alvo,{z})`, `.vai(alvo,{z,cx,cy},t,d)` |
| `new Cursor(raiz)` | `.em(x,y,t)`, `.vai(alvo,t,d)`, `.clica(t,alvo)` |
| `new Tela('#j5')` | câmera de uma janela `cheia`: `.ja(alvo,z,t)`, `.vai(alvo,z,t,d,{cx,cy})`; z 1 é a tela toda, e a borda nunca aparece |
| `passa('#c7','#c9',t)`, `rola('#c10',t,d)` | troca de tela com empurrão; página que sobe e sai |
| `liga(el,'on',t,ate)`, `acende(anel,t,ate)` | liga uma classe entre dois instantes; contorno azul |
| `new Fecho(raiz,{linha,onde}).toca({linha:[…],no,logo,extra,t})` | fecho padrão: a frase vira o nome; o último acorde da música cai em `t`+1,3 |
| `Md.janela, campo, caixa, faixa, grade, bt, anel` | telas dos módulos novos, em `base/modulo.js` |

## Regras da casa

- Higgsfield: zero crédito, a não ser que peçam. Voz da Fernanda na ElevenLabs.
- Produto neutro: use `tresd/produtos/g-*.webp` e "Produto Exemplo". Nada de tinta, cimento ou outro ramo, e nada de chamar quem assiste de "lojista": diga "você".
- Som: só voz e música. **Nenhum efeito sonoro, nunca** (whoosh, pop, clique, tecla, bip, sininho): nem no vídeo, nem dentro da música, nem em prévia ou amostra. Já foi pedido mais de três vezes. O `som.py` não tem mais esses sons: só junta voz e música. O que pode escapar vem de dentro da música, então confira cada trilha e amostra com `python3 instrumentos.py ARQUIVO`. Ele pega bip e sininho, mas não garante tecla, clique e whoosh baixos.
- Voz bem acima da música. Nada de trilha "techzinha".
- Serve para qualquer loja: nada que puxe para um ramo. Clientes, valores e bancos sempre de exemplo.
- Nada de fundo azul atrás do sistema ou do texto: só branco ou o próprio sistema.
- Fecho: `new Fecho(…)`, com o logo todo preto. A entrada pelas barras (`Assina`) é só dos vídeos da GS1.
- Movimento contínuo: nada para e recomeça. Uma cena de texto parada ganha uma aproximação lenta (`scale` até 1,03, com `will-change:transform`), e a próxima começa antes de a anterior acabar.
- Nada impositivo ("cadastro completo") e nada que não dê para provar (tempo ganho, "automático").
- Dado tributário na tela: aviso simples de contador ou iMendes.
- Capa: cor lisa e um cartão, ou só o nome. Letra grande, sem rosto e sem seta.
- O repositório é público. Vídeo não listado, detalhe interno e dado de cliente ficam em `build/`, que não sobe.

## Gastar pouco

- O plano já desenha os quadros finais: o vídeo só anima.
- Leia texto antes de imagem, e uma folha antes de quadro por quadro.
- Reaproveite peça pronta. Se criar uma que sirva para outros módulos, ponha em `base/modulo.js`.
- Renderize o vídeo inteiro uma vez. O resto é remendo.
