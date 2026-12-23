# MESA DE LATA: plano

Uma mesa de jogos de cartas em pixel art, no navegador, com cara de boteco brasileiro. Um baralho só; cada jogo tem a
sua mesa. Começa por **truco** e **paciência**. JS puro, sem build e sem framework. Prévia: `launch.json`
"mesa-de-lata", porta **9313**. Moodboard em `moodboard/`.

O nome é provisório (alternativas: Sete Copas, Zap, Boteco).

## O visual

- **Cartas** de 42 x 60 pixels, um índice só no canto. Figuras em campo de cor cheia por naipe: ♥ rosa, ♠ azul,
  ♣ verde, ♦ amarelo. Vermelho e preto continuam valendo para a cor do naipe.
- **Figuras são bichos** (bustos de 40 x 46): ♥ caramelo, arara, galo; ♠ gato, coruja, jacaré; ♣ tatu, capivara, onça;
  ♦ mico-leão, preguiça, tucano. Os mesmos bichos sentam à mesa.
- **Quatro cartas de respeito** com desenho próprio: 4♣ zap, 7♥ sete copas, A♠ espadilha, 7♦ pica-fumo.
- **28 cores.** Luz de cima e da esquerda, contorno de tinta, sombra por troca de cor (tabela), nunca transparência.
- **Marcas inventadas**, nunca reais: a cerveja é a Sete Copas.
- **Mesas:** lata amarela no piso de caquinho (truco); toalha de chita (paciência). Depois: crochê, praça, engradado.
- Diferente do COLD DECK (noir, preto, papel e sangue): aqui é dia, cor chapada e barulho.

## O que já existe

| arquivo | o que é |
|---|---|
| `js/pix.js` | buffer indexado, paleta, letras 5 x 7 |
| `js/bichos.js`, `js/cartas.js` | os 12 bichos, as 52 cartas, o verso, a tampinha |
| `js/mesas.js` | tampos, objetos e a cena do boteco |
| `js/truco.js` | as cartas do truco paulista: força, manilha, vaza, melhor de três |
| `js/partida.js` | a partida inteira: pedidos, mão de onze, mão de ferro, o que cada lugar pode ver |
| `js/cabeca.js` | como cada bicho decide, blefa e faz sinal; só recebe a `visao()` |
| `tools/arena.mjs` | mede os bichos em milhares de partidas: `node tools/arena.mjs 3000` |
| `tools/partida.mjs` | uma partida narrada no terminal: `npm run partida -- 7` |
| `tools/*.test.mjs` | `npm test` |
| `js/paciencia.js` | regras do Klondike, portadas do COLD DECK |
| `js/falas.js` | o que cada bicho grita |
| `js/resolve.js` | resolvedor: sorteio de mãos com saída, dica, terminar |
| `truco/` | **o jogo**: a partida inteira na mesa de lata |
| `paciencia/` | **o jogo**: a paciência na toalha de chita |
| `index.html`, `js/salao.js` | **o salão**: a entrada, com as duas mesas |
| `js/ajustes.js` | ajustes e placar divididos pelas mesas |
| `css/mesa.css` | estilo das três telas |
| `js/som.js` | sons sintetizados |
| `tools/folha.mjs` | folha do baralho em PNG |

O moodboard joga uma amostra dos dois; o truco de verdade está em `truco/`. A paciência de verdade está em `paciencia/`.

## Fases

0. **Moodboard** e folha do baralho. *Aprovado em 23/12/2026.*
1. **Truco, as regras completas.** *Feita em 23/12/2026.* Ver "As regras adotadas".
2. **Truco, os bichos.** *Feita em 23/12/2026.* Ver "O jeito de cada bicho".
3. **Truco, a mesa.** *Feita em 23/12/2026*, em `truco/`: partida inteira, falas, sinais desenhados, conselho do Caramelo,
   sons, teclado, movimento reduzido, celular, três ritmos, partida salva no navegador, regras no menu.
4. **Paciência, a mesa.** *Feita em 23/12/2026*, em `paciencia/`: arrastar ou tocar, desfazer sem limite, virar 1 ou 3,
   dica, terminar sozinho, mãos numeradas sempre com saída, cartas pulando no fim, teclado, celular, mão salva.
5. **O salão.** *Feito em 23/12/2026*, em `index.html`: as duas mesas para escolher, jogo no meio à mostra na placa,
   caderneta com placar e ajustes, som, teclado. Os ajustes valem nas duas mesas.
6. **Lançamento.** *Feito em 23/12/2026*: README com imagens do jogo, ícones, imagem de compartilhar
   (`node tools/imagens.mjs`), instalável no celular. Falta ligar o Pages no GitHub.

Depois: truco mineiro, inglês, buraco, escopa, pife.

## As regras adotadas

O truco muda de mesa para mesa. Isto é o que `js/partida.js` faz; a base é o [pagat](https://www.pagat.com/put/truco_br.html)
e, onde ele se cala sobre o paulista, o costume do mineiro ou os regulamentos de torneio.

- **Baralho** de 40, 4 5 6 7 Q J K A 2 3, vira e manilha; na manilha, ouros < espadas < copas < paus.
- **Ordem** anti-horária. O pé roda a cada mão e quem está à direita dele sai.
- **Vazas:** melhor de três. Cangou a primeira, vale a segunda; cangou depois, vale a primeira. Cangou a vaza, quem saiu
  sai de novo. Três cangadas: ninguém pontua, mesmo trucada.
- **Pedidos:** 3, 6, 9, 12, só na própria vez e antes de jogar a carta. Responde qualquer um da outra dupla e vale a
  primeira resposta: aceitar, correr ou aumentar. Correr paga o que a mão valia antes do pedido. Quem aceitou fica com
  a palavra para o aumento seguinte.
- **Carta coberta** da segunda vaza em diante; perde de tudo. Quatro cobertas cangam.
- **Mão de onze:** a dupla vê as cartas do parceiro e joga por 3 ou corre e dá 1. Com alguém em 11 não se pede truco
  (há mesas em que pedir perde o jogo; aqui o pedido nem é oferecido).
- **Mão de ferro** (11 a 11): todos no escuro, sem pedido e sem coberta; quem leva ganha. Se cangar toda, joga-se outra.

## O jeito de cada bicho

Todos pensam igual (imaginam as cartas que não veem e contam em quantas vezes levam a mão); muda o temperamento, na
tabela `PERFIL` de `js/cabeca.js`. Medido com 3000 partidas por linha, margem de uns 1,8 ponto:

| | pede (por carta jogada) | desses, blefe | corre de um pedido | cobre carta |
|---|---|---|---|---|
| **Jacaré**, o malandro | 25,7% | 17,9% | 32,5% | 11,6% |
| **Caramelo**, o parceiro | 15,7% | 16,7% | 46,6% | 1,1% |
| **Coruja**, a que presta atenção | 5,4% | 4,8% | 56,9% | 3,4% |

- **Justo:** um jogador neutro com o Caramelo ganha 51,3% de Coruja e Jacaré. Em duplas iguais, Coruja 65,6% x Jacaré,
  Coruja 59,5% x Caramelo, Jacaré 46,3% x Caramelo. A Coruja é a mais forte da mesa.
- **Sem furo fácil:** pedir sempre, ou nunca pedir e nunca correr, perde para todos eles (de 70% a 91%).
- **Partida** de umas 8 mãos. Seis aparece em uma mão a cada dez; nove e doze, quase nunca entre os bichos.
- **Sinais**, um por manilha: zap pisca o olho, copas levanta as orelhas, espadilha incha a bochecha, ouros mostra a
  língua. O parceiro sempre vê; a Coruja pega 60% dos sinais dos outros, o Jacaré 15%. O silêncio também informa: o
  Caramelo sempre avisa, então quieto quer dizer sem manilha.
- Com gente na dupla quem responde ao pedido é a gente; `conselho()` diz o que o Caramelo faria.

## Decisões em aberto

| | proposta |
|---|---|
| Nome | Mesa de Lata |
| Truco | paulista primeiro; mineiro como opção depois |
| Idioma | português primeiro |
| Parceiros | só o computador na versão 1 |
| Repositório | próprio, `mesa-de-lata` |
