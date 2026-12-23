# Mesa de Lata

![O salão: a mesa de lata com o Jacaré, o Caramelo e a Coruja, e a mesa de chita com a Preguiça](media/salao.png)

Um boteco em pixel art com duas mesas de baralho: **truco paulista** na mesa de
lata e **paciência** na toalha de chita. As figuras do baralho são doze bichos
brasileiros, e três deles jogam truco com você.

**[Jogar](https://saulofilho.github.io/mesa-de-cartas/)**, no computador ou no
celular. Não precisa instalar nada nem criar conta.

## Truco

![Uma mão de truco: pedido, cartas na mesa e os pontos contados em milho](media/truco.gif)

Você e o Caramelo contra a Coruja e o Jacaré. A partida é completa: truco, seis,
nove, doze, carta coberta, mão de onze e mão de ferro. Os pontos são contados com
milho e feijão.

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

## Teclado

| Onde | Teclas |
| --- | --- |
| Salão | `1` truco, `2` paciência, `S` som, `C` caderneta |
| Truco | `1` `2` `3` jogar, `T` pedir, `S` aceitar, `N` correr, `C` cobrir, `M` menu |
| Paciência | setas e `Enter` mover, `V` virar, `Z` desfazer, `D` dica, `T` terminar, `N` nova, `M` menu |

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

roda os testes das regras, dos bichos e da paciência, e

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
| `truco/`, `paciencia/` | as duas mesas |
| `tools/` | testes, narrador, medidor de equilíbrio e as imagens de divulgação |
| `moodboard/` | o estudo visual que deu início ao projeto |

As regras adotadas e as medidas dos bichos estão no [PLAN.md](PLAN.md). O motor da
paciência veio do COLD DECK, do mesmo autor.
