# Mesa de Lata

![O salão com as cinco mesas e os bichos esperando em cada uma](media/salao.png)

Um boteco em pixel art com cinco mesas de baralho: **truco**, **paciência**,
**escopa**, **pife** e **buraco**. As figuras do baralho são doze bichos
brasileiros, e são eles que jogam com você.

**[Jogar](https://saulofilho.github.io/mesa-de-cartas/)**, no computador ou no
celular. Não precisa instalar nada nem criar conta.

## Truco

![Uma mão de truco: pedido, cartas na mesa e os pontos contados em milho](media/truco.gif)

Você e o Caramelo contra a Coruja e o Jacaré. A partida é completa: truco, seis,
nove, doze, carta coberta, mão de onze e mão de ferro. Os pontos são contados com
milho e feijão. No menu dá para trocar o truco paulista pelo **mineiro**, de manilhas
fixas e pontos de dois em dois.

| Bicho | Lugar | Jeito de jogar |
| --- | --- | --- |
| Caramelo | seu parceiro | Pede quando sente firmeza e avisa quando tem manilha |
| Jacaré | adversário | O malandro: pede muito e blefa |
| Coruja | adversária | Pede pouco, quase nunca blefa e presta atenção nos seus sinais |

Nenhum deles vê carta que não poderia ver sentado ali.

No começo da mão, quem tem manilha pode fazer sinal para o parceiro:

| Sinal do Caramelo | Manilha |
| --- | --- |
| Pisca o olho | paus, o zap |
| Levanta as orelhas | copas |
| Incha a bochecha | espadas |
| Mostra a língua | ouros |

Se ele ficou quieto, não tem nenhuma.

## Paciência

![O fim de uma mão: as cartas pulam das casas e carimbam a toalha](media/paciencia.gif)

A clássica, virando 1 ou 3 cartas. Arraste a carta ou só toque nela. Dá para
desfazer sem limite, pedir dica e repetir uma mão pelo número. As mãos sorteadas
sempre têm saída: o jogo resolve cada uma antes de dar as cartas.

## Escopa

![Escopa: três cartas somando quinze, marcadas com tampinhas](media/escopa.png)

Contra a Capivara, na mesa de concreto da praça, com 40 cartas. Leve da mesa o que
soma 15 com a sua carta; limpar a mesa é escopa. Ganha quem chega a 21.

## Pife

![Pife: a mão com os jogos prontos separados](media/pife.png)

Cada um por si contra o Gato, a Onça e o Mico, nos fundos do bar. Bate quem arruma
as nove cartas em trincas e sequências, até com a carta que outro largou. Ganha quem
bater três vezes.

## Buraco

![Buraco: os jogos das duas duplas baixados na toalha de crochê](media/buraco.png)

Você e a Arara contra o Galo e o Tucano, na sala da avó. É o buraco aberto, só de
sequências, com o dois de curinga, dois mortos e canastra limpa para bater. Vai até
2000 pontos.

## Teclado

| Onde | Teclas |
| --- | --- |
| Salão | `1` a `5` escolhem a mesa, `S` som, `C` caderneta |
| Truco | `1` `2` `3` jogar, `T` pedir, `S` aceitar, `N` correr, `C` cobrir, `M` menu |
| Paciência | setas e `Enter` mover, `V` virar, `Z` desfazer, `D` dica, `T` terminar, `N` nova, `M` menu |
| Escopa | setas e `Enter` jogar, `P` pegar, `O` outra soma, `M` menu |
| Pife | `C` monte, `X` lixo, `L` largar, `B` bater, `N` deixar passar, `A` arrumar, `M` menu |
| Buraco | `C` monte, `X` lixo, `B` baixar, `J` juntar, `L` largar, `Esc` desmarcar, `M` menu |

As partidas, o placar e os ajustes ficam guardados só no seu navegador.

## Rodar no seu computador

Não tem compilação nem dependências, só um servidor de arquivos:

```bash
python3 -m http.server 9313
```

Depois abra `http://localhost:9313/`. Com o Node instalado:

```bash
npm test
```

roda os testes das regras e dos bichos dos cinco jogos, e

```bash
npm run partida -- 5
```

narra uma partida de truco inteira no terminal. Troque o número para ver outra.

## Como é feito

Os desenhos são pixels postos por código, com uma paleta de 28 cores, e os sons são
feitos na hora pelo navegador. As regras não sabem que existe tela: dá para jogar
partidas inteiras no terminal, e é assim que os testes conferem tudo.

| Pasta | O que tem |
| --- | --- |
| `js/` | regras, bichos, desenhos, sons e o salão |
| `truco/`, `paciencia/`, `escopa/`, `pife/`, `buraco/` | as cinco mesas |
| `tools/` | testes, narrador, medidor de equilíbrio e as imagens de divulgação |
| `moodboard/` | o estudo visual que deu início ao projeto |

As regras adotadas em cada jogo e as medidas dos bichos estão no [PLAN.md](PLAN.md). O motor da
paciência veio do COLD DECK, do mesmo autor.
