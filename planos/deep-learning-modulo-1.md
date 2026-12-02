# Plano de implementação: deep learning, capítulo 1 (Do aprendizado clássico à rede neural)

Este documento planeja o primeiro capítulo da trilha de deep learning. Ele
não é conteúdo do site: fica fora de `docs/` e não participa do build.

Data do plano: 29 de novembro de 2026.

## 1. De onde vem o capítulo

O usuário mantém um documento de referência, “Curso Completo de Deep
Learning, Fundamentos ao Estado da Arte” (claude.ai, artefato
`W2dX41RC8DfhyRMKcaC3ig`), com 15 módulos. Este capítulo implementa o
**Módulo 1, Do ML clássico à rede neural**. O documento é **só referência**:
ele diz o que ensinar; como ensinar é decidido pelas skills
`tutor-matematica` e `tutor-deep-learning`.

O que o Módulo 1 pede:

1. aprendizado supervisionado: minimização do risco empírico, treino,
   validação e teste, viés e variância, regressão logística e softmax;
2. perceptron e MLP: por que uma camada linear sozinha não resolve o XOR,
   funções de ativação (ReLU, GELU), o teorema da aproximação universal e o
   que ele não garante;
3. retropropagação: grafo computacional, passagem para a frente e para trás,
   regra da cadeia nó a nó, modo reverso e modo direto;
4. autograd do zero e PyTorch: um mini-framework, e depois o mesmo MLP no
   PyTorch, comparando os gradientes.

Papers de referência: Rumelhart, Hinton e Williams (1986), *Learning
representations by back-propagating errors*; Cybenko (1989), *Approximation
by superpositions of a sigmoidal function*; Baydin e outros (2018),
*Automatic Differentiation in Machine Learning: a Survey*.

Projeto do documento: mini-autograd que treina um MLP no MNIST com mais de
97% de acurácia, com teste de gradiente numérico. **Ajuste:** o documento diz
“em Python puro”. Um autograd escalar em Python puro (um objeto por número)
levaria horas por época no MNIST. O projeto do capítulo usa um autograd sobre
arrays do NumPy, que é o mesmo algoritmo com uma operação por matriz.

## 2. A matemática que falta, e onde ela entra

O capítulo usa, da trilha de matemática:

| Ideia | Lição |
|---|---|
| derivada, máximos e mínimos | 9.7 A derivada, 9.17 Máximos e mínimos |
| regra da cadeia de uma variável | 9.11 Regra da cadeia |
| exponencial, logaritmo, função logística | 6.5 O logaritmo, 6.9 Função logística e funções hiperbólicas |
| função quadrática (a parábola da perda) | capítulo 5, função quadrática |
| vetores, produto escalar, produto de matrizes | 7.31 Produto escalar, 11.7 Produto de matrizes |
| ajuste de reta por mínimos quadrados | 11.12 Mínimos quadrados |
| probabilidade como fração de casos | 10.10 Da contagem à probabilidade |

**Falta, e o usuário decidiu (29/11/2026) escrever antes, na trilha de
matemática:** funções de várias variáveis, derivadas parciais, gradiente e
descida do gradiente em várias variáveis, regra da cadeia com vários caminhos.
É o começo do Cálculo 2, com plano próprio. Essas lições precisam existir
antes da lição 1.5 (regressão logística), a primeira com dois parâmetros.

As lições 1.2 a 1.4 usam um parâmetro só e dependem apenas do Cálculo 1. Por
isso o piloto (seção 5) pode ser escrito agora.

## 3. Estrutura de arquivos

```
docs/deep-learning/do-classico-a-rede-neural/
  index.md                                   1.1  Roteiro do capítulo
  01-aprender-com-exemplos.mdx               1.2  Aprender com exemplos
  02-descida-do-gradiente.mdx                1.3  Descida do gradiente
  03-treino-validacao-e-teste.mdx            1.4  Treino, validação e teste
  04-regressao-logistica.mdx                 1.5  Regressão logística
  05-softmax-e-entropia-cruzada.mdx          1.6  Softmax e entropia cruzada
  06-o-perceptron-e-o-xor.mdx                1.7  O perceptron e o XOR
  07-camadas-e-ativacoes.mdx                 1.8  Camadas e ativações
  08-aproximacao-universal.mdx               1.9  Aproximação universal
  09-grafo-computacional-e-retropropagacao.mdx  1.10 Retropropagação
  10-modo-direto-e-modo-reverso.mdx          1.11 Modo direto e modo reverso
  11-autograd-do-zero.mdx                    1.12 Autograd do zero
  12-do-autograd-ao-pytorch.mdx              1.13 Do autograd ao PyTorch
  13-projeto-mnist.mdx                       1.14 Projeto: reconhecer dígitos
```

Os ids seguem a regra do repositório: `deep-learning/do-classico-a-rede-neural/aprender-com-exemplos`.

## 4. As lições

Cada lição segue as duas skills. Abaixo, a ideia central de cada uma, o que
ela usa e o que entrega à seguinte.

**1.2 Aprender com exemplos.** Aprender é escolher, numa família de modelos,
o que erra menos nos exemplos que você tem. Quatro peças: dados (pares
$(x_i, y_i)$), modelo com parâmetro ($\hat{y} = wx$), perda de um exemplo
(erro ao quadrado), risco empírico (a média das perdas). O melhor $w$ sai
pela derivada igual a zero (9.17). Retoma o problema da 11.12 pelo outro
caminho: lá a projeção, aqui a derivada, com o mesmo resultado.

**1.3 Descida do gradiente.** Quando não dá para resolver a derivada igual a
zero (o caso das redes), anda-se morro abaixo: $w_{k+1} = w_k - \eta\,L'(w_k)$.
Taxa de aprendizado pequena demais (lento), boa, grande demais (oscila e
diverge). Para uma perda que é parábola, a condição de convergência sai
exata. É o algoritmo de treino de todo o resto do capítulo.

**1.4 Treino, validação e teste.** O risco empírico mede o erro nos exemplos
usados para escolher o modelo, e por isso é otimista. Separar os dados em
três partes. Sobreajuste e subajuste com polinômios de graus diferentes; viés
e variância como linguagem para os dois erros.

**1.5 Regressão logística.** Classificar em duas classes: $\sigma(wx + b)$ dá
um número entre 0 e 1 (6.9). Perda logarítmica (entropia cruzada binária),
apresentada como regra de penalidade e justificada pelo que ela faz com as
previsões confiantes e erradas. A justificativa pela máxima verossimilhança
fica marcada como pendente da Estatística (a probabilidade já existe, em
12.2 a 12.17). Gradiente em $w$ e $b$
(depende do Cálculo 2).

**1.6 Softmax e entropia cruzada.** Várias classes: a softmax transforma
pontuações em números positivos que somam 1; a perda é $-\ln$ da
probabilidade da classe certa. A softmax não é probabilidade calibrada (skill
de deep learning, Precisão).

**1.7 O perceptron e o XOR.** Um neurônio separa o plano com uma reta. O XOR
não tem reta que separe: demonstração pelas quatro desigualdades
contraditórias.

**1.8 Camadas e ativações.** Duas camadas lineares em sequência são uma camada
linear só (produto de matrizes, 11.7). A não-linearidade no meio é o que dá
poder à rede. ReLU e GELU. Resolver o XOR com duas camadas.

**1.9 Aproximação universal.** O enunciado com hipóteses (Cybenko, 1989), o
que ele garante (existência) e o que não garante (que o treino ache os pesos,
quantos neurônios). Figura: soma de degraus aproximando uma curva.

**1.10 Grafo computacional e retropropagação.** A conta da rede desenhada
como grafo, nó a nó. Para a frente: os valores. Para trás: a derivada de cada
nó, multiplicando derivadas locais (regra da cadeia) e somando os caminhos
(Cálculo 2). Rumelhart, Hinton e Williams (1986).

**1.11 Modo direto e modo reverso.** As duas ordens de aplicar a regra da
cadeia, e por que o reverso vence quando há muitas entradas e uma saída (a
perda). Baydin e outros (2018).

**1.12 Autograd do zero.** Um objeto `Valor` que guarda o número, a derivada
e de onde veio; `backward()` percorre o grafo em ordem topológica. Teste de
gradiente numérico com diferença central.

**1.13 Do autograd ao PyTorch.** O mesmo MLP no PyTorch, conferindo que os
gradientes batem com os do autograd da 1.12.

**1.14 Projeto: reconhecer dígitos.** MLP no MNIST com o autograd sobre arrays
do NumPy, acima de 97% no teste, com teste de gradiente numérico de cada
operação.

## 5. O piloto

O usuário pediu (29/11/2026) um piloto antes do capítulo inteiro: este
plano, o roteiro 1.1 e as lições **1.2 e 1.3** completas. Depois de ler o
piloto, ele decide se a skill `tutor-deep-learning` muda antes das outras
lições.

### Dados do piloto (conferidos com Python)

Uma tomada inteligente mediu o consumo de um aquecedor em cinco usos. O
modelo é $\hat{y} = wx$: consumo em kWh igual a $w$ vezes as horas de uso.
O parâmetro $w$ tem significado físico: é a potência que o modelo supõe, em
kW. Não é a média simples das potências dos cinco usos (1,528): o $w$
treinado pesa mais os usos longos (lição 1.2).

| Uso | Horas ($x$) | Consumo em kWh ($y$) |
|---|---|---|
| 1 | 1 | 1,7 |
| 2 | 2 | 2,8 |
| 3 | 3 | 4,6 |
| 4 | 4 | 6,1 |
| 5 | 5 | 7,4 |

- $\sum x_i^2 = 55$, $\sum x_i y_i = 82{,}5$, $\sum y_i^2 = 123{,}86$.
- Risco empírico: $L(w) = \frac{1}{5}\sum_{i=1}^{5}(wx_i - y_i)^2 = 11w^2 - 33w + 24{,}772$.
- $L'(w) = 22w - 33$, que zera em $w = 1{,}5$. $L(1{,}5) = 0{,}022$.
- Valores para tabela: $L(0) = 24{,}772$; $L(1) = 2{,}772$; $L(1{,}2) = L(1{,}8) = 1{,}012$; $L(2) = 2{,}772$.
- Previsão para 6 horas: $1{,}5 \times 6 = 9$ kWh.

Descida do gradiente a partir de $w_0 = 0$:
$w_{k+1} - 1{,}5 = (1 - 22\eta)(w_k - 1{,}5)$. Converge se e somente se
$0 < \eta < \frac{1}{11} \approx 0{,}0909$.

| $\eta$ | fator $1 - 22\eta$ | $w_1$ a $w_5$ | comportamento |
|---|---|---|---|
| 0,01 | 0,78 | 0,33; 0,5874; 0,7882; 0,9448; 1,0669 | lento ($w_{10} \approx 1{,}375$) |
| 0,04 | 0,12 | 1,32; 1,4784; 1,4974; 1,4997; 1,5 | rápido |
| 1/22 | 0 | 1,5 em um passo | caso especial desta parábola |
| 0,05 | −0,1 | 1,65; 1,485; 1,5015; 1,4998; 1,5 | oscila e converge |
| 0,08 | −0,76 | 2,64; 0,6336; 2,1585; 0,9996; 1,8803 | oscila devagar |
| 0,1 | −1,2 | 3,3; −0,66; 4,092; −1,6104; 5,2325 | diverge |

O passo que acerta em um só passo vale só para perda que é parábola; numa
rede, a perda não é parábola e não existe esse $\eta$ mágico.

## 6. Notação do capítulo

Fixada aqui e registrada no `CLAUDE.md`, como pede a skill de deep learning.

| Símbolo | Significado |
|---|---|
| $(x_i, y_i)$, $i = 1, \ldots, n$ | o exemplo $i$: entrada e resposta certa |
| $\hat{y}_i$ | a previsão do modelo para o exemplo $i$ (lê-se “y chapéu”) |
| $e_i = y_i - \hat{y}_i$ e $\ell_i = e_i^2$ | o erro (medido menos previsto) e a perda de um exemplo (“ele” cursivo, de *loss*) |
| $w$, $b$ | peso e viés (o viés entra na 1.5) |
| $L(w)$ | o risco empírico, a média das perdas, como função do parâmetro |
| $\eta$ | a taxa de aprendizado (lê-se “eta”) |
| $w_k$ | o valor do parâmetro depois de $k$ passos |
| $\mathbf{x}$, $W$ | vetor e matriz, a partir da 1.5, com tabela de tradução para $\vec{x}$ na primeira vez |

No código: `x`, `y`, `y_chapeu`, `w`, `eta`, `perda`.
