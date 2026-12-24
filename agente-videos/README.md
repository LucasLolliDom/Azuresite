# Vídeos da Azure feitos em código

Cada vídeo é uma página HTML animada. O navegador fotografa quadro a quadro, e o som entra por cima.

## Gerar um vídeo

```bash
./clipes.sh                                  # extrai os trechos filmados (uma vez)
node render.mjs 01-reajuste-de-precos        # imagem
python3 som.py 01-reajuste-de-precos         # voz, música, legenda e mp4 final
```

O resultado sai em `build/`. Para conferir o visual sem renderizar tudo: `node render.mjs <vídeo> --folha x24`.

A proposta (`04`) usa trechos dos outros três: gere `01`, `02` e `03`, rode `./clipes.sh` de novo e só então gere a `04`.

Os mp4 de `01` a `06` fechados antes de 24/12/2026 ainda têm efeito sonoro. Se for usar um deles, rode `python3 som.py NN-ID` antes: ele fecha o som de novo, só com voz e música, sem gastar crédito.

A integração GS1 tem dois vídeos, com as mesmas informações:

- **05, Integração GS1**: lançamento, 1min36. O plano está em `doc/gs1/plano.md`.
- **06, GS1 passo a passo**: tutorial no formato do vídeo 01, 2min03. Explica o que é a GS1 e depois mostra os quatro passos na tela. Substituído pelo 09.
- **07, GS1 para qualquer loja**: o vídeo 05 sem a pilha de materiais e com embalagens neutras no lugar dos produtos, para não puxar para nenhum ramo, 1min36. Mesma voz e mesma música, sem gasto novo e, desde 24/12/2026, sem efeito sonoro. Aguardando aprovação.

- **08, Novo Contas a Receber**: lançamento, 1min14. Texto no branco, o sistema ocupando a tela inteira, só voz e música, e o fecho padrão novo (a frase vira o nome). Música `receber-jazz-quente`, feita para ele. Plano em `doc/contas-a-receber/plano.md`. Aprovado em 23/12/2026.
- **09, GS1 passo a passo, versão neutra**: o vídeo 06 com embalagens sem ramo, sem falar em lojista, só voz e música, e com o fecho padrão, 2min04. Duas frases regravadas (`n04` e `n10`); o resto da voz e o jazz são os mesmos. Aprovado em 24/12/2026. Substitui o 06, que tem uma falha no campo "Mais detalhes" perto de 1:48.

## Pedir um vídeo novo

O agente está em `.claude/skills/video-modulo/SKILL.md`. No Claude Code, escreva `/video-modulo` e o pedido:

```
Módulo: nome e onde fica no menu
O que mudou: antes era assim, agora é assim
O que o lojista ganha: em uma ou duas frases
Formato: lançamento, passo a passo ou novidade
Parecido com: um vídeo nosso ou do canal
Não falar: o que evitar
Liberado para: todos ou alguns clientes
```

Ele olha a tela sem gravar nada (`olha.mjs`), monta o plano em `planos/ID.json` e gera a página com cenas, tempos, referências, título, descrição e capa (`node plano.mjs ID`). O vídeo só é feito depois da aprovação, em cima dos mesmos quadros.

## Os três formatos

| Formato | Quando usar | Duração | Voz | Modelo |
|---|---|---|---|---|
| Novidade | Ajuste pequeno | Até 30 s | Não | `videos/02-replicar-para-os-visiveis.html` |
| Passo a passo | Ferramenta do dia a dia | 1 a 2 min | Narração | `videos/01-reajuste-de-precos.html` |
| Lançamento | Mudança estrutural | Cerca de 1 min | Só falas pontuais | `videos/03-ericka.html` |

## Onde fica cada coisa

- `roteiros/`: título, descrição e falas de cada vídeo.
- `voz/`: narração gravada na ElevenLabs com vozes brasileiras nativas: **Fernanda** nos tutoriais, **Marcos** na proposta e no filme da Ericka. A voz de cada vídeo fica no campo `voz` do roteiro.
- `voz.py`: grava a narração. `python3 voz.py grava 01` regrava as falas do roteiro 01. Depois rode `python3 palavras.py`: ele mede o instante de cada palavra, e é isso que casa o clique com a voz. Nomes que a voz erra, como Azure, ficam na tabela `PRONUNCIA` do `voz.py`: ela corrige a fala sem mudar a legenda.
- `tomada.py`: o jeito recomendado de gravar. `python3 tomada.py 08` lê o texto corrido, compara as tomadas e corta por frase; a voz fica mais natural do que frase por frase.
- `trilha.py`: ajusta uma música nova ao vídeo. `python3 trilha.py H receber-jazz-quente 14.4 71` acha as batidas, faz a banda entrar em 14,4 s e o último acorde cair perto de 71 s.
- `som.py`: junta só voz e música. `--partes PASTA` grava as duas separadas para o painel, e `--mix` aplica o volume que o Geder escolheu, sem gravar nada de novo.
- `instrumentos.py`: diz que instrumentos um classificador gratuito ouve em cada música, e acusa bip, alarme, campainha e sininho. O `som.py` roda isso sozinho antes de fechar o mp4 (na primeira vez baixa um modelo aberto de 90 MB do huggingface.co). Não pega tudo: tecla, clique, pop e whoosh baixos podem passar. A garantia é que o `som.py` só junta voz e música.
- `trilha/`: uma música por vídeo, composta com `musica.py`. O `guia.py` corta o mesmo jazz no tamanho dos vídeos da GS1: `gs1-jazz` (05 e 07) e `gs1-jazz-guia` (06 e 09), com a banda entrando junto com o passo 1.
- `clipes/`: cenas filmadas e quadros em 3D já prontos (`serra.webm`, com fundo transparente).
- `tresd/`: a pilha de materiais em 3D, feita no Blender, sem crédito. Para mudar: `pip install bpy`, edite e rode `python tresd/materiais.py SAIDA --de 1 --ate 96 --escala 75`. São uns 25 minutos sem placa de vídeo.
- `base/`: marca, telas do sistema, cursor, câmera e movimento. O `assina.js` é a assinatura animada (frase, ponto, símbolo e nome letra por letra) e serve para qualquer vídeo.
- `capas/`: capas do YouTube. `node capa.mjs gs1 cartao nome barras` gera as três opções em `build/`.
- `doc/`: imagem do fluxo, plano da GS1 e o texto do YouTube (`doc/gs1/youtube.md`).

## Regras

- **Som é só voz e música.** Nenhum efeito sonoro, em vídeo, prévia, amostra ou painel. O motor não tem mais esses sons.
- Só dados fictícios. Nunca tela com dados de cliente.
- As telas dos vídeos 01 a 04 foram refeitas a partir dos vídeos públicos do canal. As do 05, 06 e 07 vêm do próprio sistema, na empresa de demonstração. Confira com o sistema atual antes de publicar.
- Nada é publicado sem aprovação.
- Higgsfield só com pedido. O padrão é zero crédito: animação em código, 3D no Blender, voz e música no plano da ElevenLabs.
- Precisa de Node com Playwright, ffmpeg, Python com numpy e faster-whisper.
