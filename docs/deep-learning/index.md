---
title: Roteiro de estudo de deep learning
---

# Roteiro de estudo de deep learning

Esta trilha ensina redes neurais a partir da matemática da trilha de
matemática. O objetivo é chegar a ler artigos de pesquisa e a reproduzir os
resultados deles, entendendo cada conta que o artigo faz.

## Como as lições desta trilha funcionam

Cada lição segue o mesmo caminho das lições de matemática: um problema
concreto, uma figura, e só depois a fórmula. Aqui entra um passo a mais, o
**código**. Depois da fórmula, você escreve em Python o que ela calcula, linha
por linha, e confere que o programa dá o mesmo número que a conta à mão.

Três regras valem em toda a trilha:

1. **À mão antes do computador.** Toda ideia aparece primeiro com números
   pequenos, que dá para calcular no papel. O código vem para confirmar a conta
   e para repeti-la em escala.
2. **Do zero antes da biblioteca.** Você escreve cada peça com NumPy (uma
   camada, a função de perda, a retropropagação) antes de usar a versão pronta
   de uma biblioteca como o PyTorch. Assim, a versão pronta nunca é uma caixa
   preta.
3. **Preveja antes de rodar.** Antes de rodar um trecho de código, escreva o
   que você espera ver. Depois, compare. Quando a previsão erra, é ali que
   está a coisa a aprender.

## A matemática de que a trilha depende

A trilha usa os capítulos abaixo. Antes de cada lição, a seção “Ideias
anteriores que voltam aqui” diz exatamente qual lição reler.

| Para entender… | Você precisa de… |
|---|---|
| uma camada de rede neural | [11. Álgebra linear](../matematica/algebra-linear/), em especial [11.7 Produto de matrizes](../matematica/algebra-linear/produto-de-matrizes) |
| as funções de ativação | [6.9 Função logística e funções hiperbólicas](../matematica/exponenciais-e-logaritmos/funcao-logistica-e-funcoes-hiperbolicas) |
| como a rede aprende | [9. Cálculo](../matematica/calculo/calculo-1/), em especial [9.7 A derivada](../matematica/calculo/calculo-1/a-derivada) e [9.11 Regra da cadeia](../matematica/calculo/calculo-1/regra-da-cadeia) |
| o gradiente e a descida com muitos parâmetros | [9.35 Derivada direcional e gradiente](../matematica/calculo/calculo-2/derivada-direcional-e-gradiente) e [9.41 Descida do gradiente](../matematica/calculo/calculo-2/descida-do-gradiente) |
| o ajuste de um modelo aos dados | [11.12 Mínimos quadrados](../matematica/algebra-linear/minimos-quadrados) |
| as saídas que são probabilidades | [10.10 Da contagem à probabilidade](../matematica/analise-combinatoria/da-contagem-a-probabilidade), [12.2 Probabilidade com pesos](../matematica/probabilidade-e-estatistica/probabilidade/axiomas-da-probabilidade) e [12.6 Variáveis aleatórias](../matematica/probabilidade-e-estatistica/probabilidade/variaveis-aleatorias) |
| a inicialização dos pesos | [12.14 Covariância e correlação](../matematica/probabilidade-e-estatistica/probabilidade/covariancia-e-correlacao) |
| a descida do gradiente estocástica | [12.16 Lei dos grandes números](../matematica/probabilidade-e-estatistica/probabilidade/lei-dos-grandes-numeros) |
| os modelos generativos | [12.15 Vetores aleatórios e normal multivariada](../matematica/probabilidade-e-estatistica/probabilidade/normal-multivariada) |

O cálculo de várias variáveis (o gradiente) já existe, no
[Cálculo 2](../matematica/calculo/calculo-2/), e a probabilidade também, em
[12. Probabilidade e estatística](../matematica/probabilidade-e-estatistica/probabilidade/).
Três blocos de matemática ainda não foram escritos, e a trilha vai precisar
deles: a estatística (verossimilhança, estimadores, intervalos, testes),
otimização e teoria da informação (a entropia cruzada). Eles entram na trilha
de matemática, e não aqui. Quando uma lição de deep learning precisar de um
deles, ela aponta para a lição de matemática correspondente.

## Os capítulos

1. [Do aprendizado clássico à rede neural](./do-classico-a-rede-neural/): do
   ajuste de um número só, a partir de exemplos, até uma rede de várias
   camadas treinada por derivadas automáticas que você mesmo escreve.

Os capítulos seguintes ainda estão sendo escritos e vão aparecer aqui, na
ordem de estudo, à medida que ficarem prontos.
