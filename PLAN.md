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
| `js/truco.js` | as cartas do truco, paulista e mineiro: força, manilha, vaza, melhor de três |
| `js/partida.js` | a partida inteira: pedidos, mão de onze, mão de ferro, o que cada lugar pode ver |
| `js/cabeca.js` | como cada bicho decide, blefa e faz sinal; só recebe a `visao()` |
| `tools/arena.mjs` | mede os bichos em milhares de partidas: `node tools/arena.mjs 3000` |
| `tools/partida.mjs` | uma partida narrada no terminal: `npm run partida -- 7` |
| `tools/*.test.mjs` | `npm test` |
| `js/paciencia.js` | regras do Klondike, portadas do COLD DECK |
| `js/baralho.js` | cartas por número, para os jogos de um ou dois baralhos |
| `js/escopa.js`, `js/pife.js`, `js/buraco.js` | regras e bichos de cada jogo; quem decide só recebe a `visao()` |
| `js/carteado.js` | a tela que os três dividem: cartas voando, botões, menu, partida salva, teclado |
| `js/salas.js` | os três cenários: praça, fundos do bar, sala da avó |
| `escopa/`, `pife/`, `buraco/` | **os jogos**: onde ficam as cartas, o que se toca, o que se conta |
| `tools/joga-sozinho.js`, `tools/situacao.js` | no console: joga clicando nos botões; monta uma situação |
| `js/falas.js` | o que cada bicho grita |
| `js/resolve.js` | resolvedor: sorteio de mãos com saída, dica, terminar |
| `truco/` | **o jogo**: a partida inteira na mesa de lata |
| `paciencia/` | **o jogo**: a paciência na toalha de chita |
| `index.html`, `js/salao.js` | **o salão**: a entrada, com as cinco mesas |
| `js/ajustes.js` | ajustes e placar divididos pelas mesas |
| `css/mesa.css` | estilo de todas as telas |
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

7. **Os outros jogos.** *Feitos em 23/12/2026*: truco mineiro (opção no menu), `escopa/` na praça contra a Capivara,
   `pife/` nos fundos do bar contra Gato, Onça e Mico, `buraco/` na sala da avó com a Arara contra Galo e Tucano. Salão
   com as cinco mesas.

Depois: inglês.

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

### Truco mineiro

O paulista com outra conta (`MODOS` em `js/truco.js`). Sem vira; manilhas fixas: zap, sete copas, espadilha, pica-fumo.
A mão vale 2, e os pedidos vão a 4, 8, 10 e 12. **Mão de dez:** joga por 4 ou corre e dá 2. 10 a 10 é de ferro. As
fontes discordam da escada (há 4, 6... e 4, 8, 12, e mesa que começa em 1 com mão de onze).

### Escopa (`js/escopa.js`)

Escopa de 15, dois jogadores, 40 cartas; dama 8, valete 9, rei 10. Quem pode levar com a carta jogada leva. Mesa que
abre em 15 ou 30 é de quem deu, com uma ou duas escopas. A sobra é de quem levou por último e não é escopa. Um ponto
cada: cartas, ouros, sete belo, setenta e cada escopa; empate não dá ponto. Até 21, e 21 a 21 continua.

### Pife (`js/pife.js`)

Quatro, cada um por si, dois baralhos sem coringa, nove cartas. Trinca é de naipes diferentes (as fontes não são claras
nisso; há mesa que aceita repetir). Ás embaixo do dois ou em cima do rei. A carta largada pode ser pega fora da vez só
para bater. Não se larga a carta que acabou de sair do lixo. Três batidas ganham a partida.

### Buraco (`js/buraco.js`)

Buraco aberto, em duplas, só sequências, sem curingão. O dois é curinga, um por jogo, e carta comum no próprio lugar.
Lixo inteiro, sem condição. Limpa 200, suja 100, ás a rei 500, ás a ás 1000. Bate quem já pegou o morto e tem canastra
limpa: +100. Morto não pego ou não usado: -100. Monte acabou, um morto vira monte. Até 2000, sem vulnerabilidade.

Fontes: [buraco](https://www.pagat.com/rummy/buraco.html), [escoba](https://www.pagat.com/fishing/escoba.html) e
[mineiro](https://www.pagat.com/put/truco_br.html) no pagat; [pif-paf](https://www.denexa.com/blog/pif-paf/) no Denexa.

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
| Truco | paulista de saída; mineiro é opção no menu |
| Idioma | português primeiro |
| Parceiros | só o computador na versão 1 |
| Repositório | próprio, `mesa-de-lata` |
