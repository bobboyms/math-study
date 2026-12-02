---
title: Roteiro da Probabilidade
---

# Roteiro da Probabilidade

Até aqui, quase toda conta do curso partia de números conhecidos: o preço,
a medida, a taxa. Mas muitas perguntas de adulto são sobre o que ainda não
aconteceu. Por exemplo: o lote vai ser recusado? O exame positivo quer dizer
doença? Quantas chamadas vão chegar na próxima hora? Ao longo do curso,
quatro perguntas desse tipo ficaram pela metade:

- A [10.10 Da contagem à probabilidade](../../analise-combinatoria/da-contagem-a-probabilidade)
  terminou com a fórmula $P(E) = \frac{n(E)}{n(\Omega)}$ e um aviso: ela só
  vale quando os resultados são **equiprováveis**. O contraexemplo foi uma
  máquina que escolhe X em 90% das vezes e Y em 10%. Faltou uma regra para
  resultados que não têm a mesma chance.
- No Cálculo 3, três contas foram feitas como contas de cálculo, sem dizer
  o que medem:
  $\int_0^{+\infty} \lambda e^{-\lambda x}\,dx = 1$,
  $\sum_{k=1}^{+\infty} k\left(\frac{1}{2}\right)^{k} = 2$ e
  $\sum_{k=0}^{+\infty} \frac{\lambda^k}{k!} = e^{\lambda}$. Faltou dizer o
  que cada uma delas mede.
- No Cálculo 2, a integral de Gauss,
  $\int_{-\infty}^{+\infty} e^{-x^2}\,dx = \sqrt{\pi}$, saiu de uma conta em
  coordenadas polares. É dela que nasce a distribuição normal, a curva do
  sino, e faltou estudar essa distribuição.
- Na trilha de deep learning, uma rede que classifica fotos termina com
  números que não são negativos e somam 1, como $0{,}7$, $0{,}2$ e $0{,}1$.
  Até este curso, a única lição de probabilidade era a 10.10, que só sabe
  tratar chances iguais.

Este curso paga essas quatro promessas. A pergunta que organiza as dezesseis
lições a seguir é:

> Como raciocinar com números quando o resultado ainda não aconteceu: dizer
> quanto se espera, quanto se varia, e o que acontece quando o mesmo
> experimento se repete muitas vezes?

## O que vem antes

A probabilidade usa pedaços de quase todos os capítulos anteriores, cada um
numa lição diferente. Estas lições voltam o tempo todo:

- Da [Análise combinatória](../../analise-combinatoria/): o espaço amostral,
  o evento e os resultados equiprováveis da
  [10.10 Da contagem à probabilidade](../../analise-combinatoria/da-contagem-a-probabilidade),
  que é o ponto de partida da 12.2; o complemento e a inclusão e exclusão da
  [10.8 Restrições, casos e complemento](../../analise-combinatoria/restricoes-casos-e-complemento),
  que viram regras da probabilidade na 12.2; e o $\binom{n}{k}$ da
  [10.6 Combinações](../../analise-combinatoria/combinacoes) com a soma do
  [10.9 Binômio de Newton](../../analise-combinatoria/binomio-de-newton),
  que montam a distribuição binomial da 12.9.
- Do [Cálculo 3](../../calculo/calculo-3/), quase inteiro: as
  [9.50 Integrais impróprias](../../calculo/calculo-3/integrais-improprias) e a
  [9.51 Comparação e função gama](../../calculo/calculo-3/comparacao-e-funcao-gama)
  viram as chances e as médias das variáveis contínuas (12.11, 12.12), com a
  [9.49 Integração por partes](../../calculo/calculo-3/integracao-por-partes)
  em várias contas; o limite
  $\left(1 - \frac{\lambda}{n}\right)^n \to e^{-\lambda}$ da
  [9.52 Sequências](../../calculo/calculo-3/sequencias), a
  [9.53 Progressões e série geométrica](../../calculo/calculo-3/progressoes-e-serie-geometrica),
  o teste da razão da
  [9.54 Convergência de séries](../../calculo/calculo-3/convergencia-de-series)
  e a série de $e^{\lambda}$ da
  [9.55 Polinômio e série de Taylor](../../calculo/calculo-3/serie-de-taylor)
  fazem as contas das variáveis com infinitos valores (12.10).
- Do [Cálculo 2](../../calculo/calculo-2/): as integrais duplas da
  [9.43](../../calculo/calculo-2/integral-dupla), da
  [9.44](../../calculo/calculo-2/integrais-iteradas) e da
  [9.45 Integrais em regiões gerais](../../calculo/calculo-2/regioes-gerais),
  que medem a chance de um par de variáveis cair numa região (12.13); a
  integral de Gauss da
  [9.46 Coordenadas polares](../../calculo/calculo-2/coordenadas-polares)
  (12.12, 12.13); e, para a 12.15, a
  [9.47 Mudança de variáveis](../../calculo/calculo-2/mudanca-de-variaveis),
  a forma quadrática da
  [9.37 Gradiente em relação a um vetor](../../calculo/calculo-2/gradiente-em-relacao-a-um-vetor)
  e o produto externo da
  [9.38 Gradiente em relação a uma matriz](../../calculo/calculo-2/gradiente-em-relacao-a-uma-matriz).
- Do [Cálculo 1](../../calculo/calculo-1/): o
  [9.25 Teorema fundamental](../../calculo/calculo-1/teorema-fundamental-do-calculo),
  que liga a acumulada à densidade na 12.11, e a
  [9.11 Regra da cadeia](../../calculo/calculo-1/regra-da-cadeia), que dá a
  densidade de toda normal na 12.12.
- Da geometria e da [Álgebra linear](../../algebra-linear/): o cosseno do
  [7.31 Produto escalar](../../geometria/produto-escalar) e a desigualdade de
  Cauchy-Schwarz da
  [11.2 Vetores com muitas coordenadas](../../algebra-linear/vetores-com-muitas-coordenadas),
  que prendem a correlação entre $-1$ e $1$ (12.14); a
  [11.8 Matriz inversa](../../algebra-linear/matriz-inversa), o
  [11.9 Determinante](../../algebra-linear/determinante) e os
  [11.11 Autovalores e autovetores](../../algebra-linear/autovalores-e-autovetores),
  que desenham a normal de várias variáveis (12.15).
- Dos primeiros capítulos: as
  [2.5 Frações](../../numeros-e-operacoes/fracoes) e a
  [2.6 Decimais e porcentagem](../../numeros-e-operacoes/decimais-e-porcentagem),
  porque toda chance é uma fração; a
  [5.2 Funções](../../funcoes/funcoes), porque uma variável aleatória é uma
  função (12.6); e o número $e$ da
  [6.3 Decaimento e o número e](../../exponenciais-e-logaritmos/decaimento-e-o-numero-e).

O que falta dessas bases é ensinado dentro do próprio curso. A linguagem de
conjuntos (a união para “ou”, a interseção para “e”, o complementar para
“não”) é ensinada na própria 12.2, e a tabela de dupla entrada aparece
pronta na 12.3.

Para testar agora se a base está pronta, resolva as cinco perguntas rápidas
abaixo no papel antes de abrir cada resposta.

**1.** Dois dados honestos são lançados. Qual é a chance de a soma das faces
ser 7? Um colega responde: “as somas possíveis são 11, de 2 a 12, e uma delas
é o 7; então a chance é $\frac{1}{11}$”. Onde está o erro dele?

<details>
<summary>Conferir</summary>

Os resultados equiprováveis são os 36 pares de faces, e não as 11 somas. Os
pares que dão 7 são seis: $(1,\ 6)$, $(2,\ 5)$, $(3,\ 4)$, $(4,\ 3)$,
$(5,\ 2)$ e $(6,\ 1)$. Então a chance é $\frac{6}{36} = \frac{1}{6}$.

O colega usou a fórmula $\frac{n(E)}{n(\Omega)}$ com as 11 somas, e ela só
vale para resultados equiprováveis. As somas não são: o 2 só sai do par
$(1,\ 1)$, e o 7 sai de seis pares. É o mesmo erro da máquina 90/10 da 10.10.

Na [12.2 Probabilidade com pesos](./axiomas-da-probabilidade), cada
resultado ganha o seu peso, e a chance de um evento é a soma dos pesos. Na
[12.6 Variáveis aleatórias](./variaveis-aleatorias), a soma das faces ganha
um nome, e as chances das 11 somas formam a distribuição dela.

</details>

**2.** Calcule $\sum_{k=1}^{+\infty} \left(\frac{1}{2}\right)^{k}$.

<details>
<summary>Conferir</summary>

É uma série geométrica, como na 9.53: cada parcela é a anterior vezes
$\frac{1}{2}$. Com primeiro termo $a = \frac{1}{2}$ e razão
$r = \frac{1}{2}$, que tem $\lvert r \rvert < 1$, a soma é

$$
\frac{a}{1 - r} = \frac{1/2}{1 - 1/2} = 1.
$$

Na 12.2, uma moeda é lançada até sair a primeira cara. A chance de a primeira
cara sair no lançamento $k$ é $\left(\frac{1}{2}\right)^{k}$, e esta conta
mostra que essas chances somam 1. A chance de precisar de mais de três
lançamentos é o que sobra das três primeiras parcelas:
$1 - \frac{1}{2} - \frac{1}{4} - \frac{1}{8} = \frac{1}{8}$. A
[12.10 Geométrica e Poisson](./geometrica-e-poisson) faz a mesma conta para
qualquer chance de acerto. E a soma
$\sum_{k=1}^{+\infty} k\left(\frac{1}{2}\right)^{k} = 2$ da 9.53 vira, na
[12.7 Esperança](./esperanca), o número médio de lançamentos até a primeira
cara.

</details>

**3.** Quanto vale $\sum_{k=0}^{+\infty} \frac{4^k}{k!}$? E quanto vale
$\sum_{k=0}^{+\infty} e^{-4}\,\frac{4^k}{k!}$?

<details>
<summary>Conferir</summary>

Pela série de Taylor da 9.55, $\sum_{k=0}^{+\infty} \frac{x^k}{k!} = e^x$
para todo $x$ real. Com $x = 4$, a primeira soma é $e^4 \approx 54{,}6$.

Na segunda soma, o fator $e^{-4}$ é o mesmo em todas as parcelas. Ele sai da
soma como fator comum, e sobra $e^{-4} \times e^{4} = e^{0} = 1$.

Os números $e^{-4}\,\frac{4^k}{k!}$, com $k = 0, 1, 2, \ldots$, nunca são
negativos e somam 1. Na 12.10, eles são as chances de uma central que recebe
em média 4 chamadas por hora ter $k$ chamadas numa hora. A primeira parcela,
$e^{-4} \approx 0{,}0183$, é a chance de uma hora sem nenhuma chamada.

</details>

**4.** Calcule $\int_{2\,000}^{+\infty} \frac{1}{1\,000}\,e^{-t/1\,000}\,dt$.

<details>
<summary>Conferir</summary>

Uma primitiva de $\frac{1}{1\,000}\,e^{-t/1\,000}$ é $-e^{-t/1\,000}$: pela
regra da cadeia, a derivada de $-e^{-t/1\,000}$ é
$-e^{-t/1\,000} \times \left(-\frac{1}{1\,000}\right)$, que é a função de
dentro da integral. Como na 9.50, calcule a integral comum até um $b$
qualquer e depois deixe o $b$ crescer:

$$
\int_{2\,000}^{b} \frac{1}{1\,000}\,e^{-t/1\,000}\,dt = \left(-e^{-b/1\,000}\right) - \left(-e^{-2}\right) = e^{-2} - e^{-b/1\,000}.
$$

Quando $b$ cresce sem parar, $e^{-b/1\,000}$ vai a 0, e a integral vale
$e^{-2} \approx 0{,}135$.

Essa é a peça da 9.50, com vida média de 1 000 horas. A
[12.11 Densidade de probabilidade](./densidade-de-probabilidade) explica por
que essa área é uma chance: a chance de a peça durar mais de 2 000 horas.

</details>

**5.** Um ponto $(x, y)$ é sorteado no quadrado $[0, 1] \times [0, 1]$ de modo
que a chance de ele cair numa região é a área dessa região. Qual é a chance
de $x + y \le 0{,}5$?

<details>
<summary>Conferir</summary>

Os pontos com $x + y \le 0{,}5$ formam o triângulo de vértices $(0,\ 0)$,
$(0{,}5;\ 0)$ e $(0;\ 0{,}5)$, no canto do quadrado. Os dois lados retos dele
medem $0{,}5$, e a área é $\frac{0{,}5 \times 0{,}5}{2} = \frac{1}{8}$. Como o
quadrado tem área 1, a chance é $\frac{1}{8} = 12{,}5\%$.

É a conta da 9.45, lá feita como integral dupla:
$\int_0^{0{,}5} \int_0^{0{,}5 - x} 1\,dy\,dx = \frac{1}{8}$. Na
[12.13 Distribuição conjunta](./distribuicao-conjunta), o ponto é o par de
tempos de dois servidores, e a lição mostra que o $\frac{1}{8}$ depende de os
dois tempos serem independentes.

</details>

Se alguma dessas cinco respostas travou, releia a lição indicada antes de
avançar. O curso usa essas contas o tempo todo.

## Problemas que atravessam o curso

**Os dois dados.** A 10.10 contou os 36 pares de faces de dois dados, e eles
voltam em quase todas as partes do curso. A 12.6 olha só para a soma: um
número de 2 a 12, que dá 7 com chance $\frac{1}{6}$. A 12.7 calcula a média
de um dado, $3{,}5$, que nem é uma face. A 12.8 mede quanto um dado se
espalha (a variância dele é $\frac{35}{12}$) e encontra três somas com três
variâncias diferentes: dois dados diferentes dão $\frac{35}{6}$; o mesmo
dado contado duas vezes dá $\frac{35}{3}$; e a face de cima somada com a de
baixo dá 0, porque essa soma é sempre 7. A 12.14 explica as três com um termo
só, a covariância. A 12.13 acha a distribuição da soma direto da tabela dos
pares. E as duas últimas lições repetem os lançamentos muitas vezes: a média
de muitos lançamentos fica perto de $3{,}5$ com chance cada vez maior
(12.16), e as barras da soma de 10 dados já desenham um sino (12.17).

**A espera.** A central de atendimento da 12.10 recebe em média 4 chamadas
por hora. A chance de uma hora sem chamada é $e^{-4} \approx 0{,}0183$, e
exatamente 3 chamadas e exatamente 4 chamadas têm a mesma chance,
$\approx 0{,}1954$. A 12.11 pergunta quanto tempo se espera pela primeira
chamada: a espera tem distribuição exponencial, com média de 15 minutos. A
mesma distribuição descreve a peça da 9.50, com vida média de 1 000 horas. A
chance de a peça durar mais de 2 000 horas é $e^{-2} \approx 0{,}135$. E a
chance de ela durar exatamente 1 000 horas é 0, embora isso possa
acontecer: a 12.11 explica como as duas coisas são verdade ao mesmo tempo.
Uma máquina com duas dessas peças, independentes, que para quando a
primeira delas falha, funciona em média 500 horas (12.13).

**Os servidores.** Na 12.4, dois servidores redundantes ficam fora do ar 1%
do tempo cada um. Se as quedas forem independentes, os dois caem juntos em
$0{,}01\%$ do tempo, uns 53 minutos por ano. Se dividirem a mesma energia, no
cenário da lição, caem juntos em $0{,}8\%$ do tempo, 80 vezes mais. Na 12.13,
uma requisição passa por dois servidores, cada um com tempo de resposta
uniforme entre 0 e 1 segundo, e a pergunta é a chance de o total ficar abaixo
de meio segundo. Na 12.17, um servidor atende 100 requisições independentes,
cada uma com tempo médio de 50 ms e desvio de 30 ms. O teorema central do
limite estima a chance de o total passar de $5{,}5$ s, cerca de $4{,}8\%$,
sem conhecer a distribuição de cada tempo.

**O risco de uma aplicação.** Na 12.8, duas aplicações de R\$ 10 000 têm o
mesmo retorno esperado, $6\%$ ao ano, e riscos muito diferentes: o
desvio-padrão de uma é R\$ 100, e o da outra, R\$ 1 000. Na 12.14, uma
carteira com metade do dinheiro em cada uma de duas ações, cada ação com
desvio de $20\%$ ao ano, tem desvio de $17{,}3\%$, $14{,}1\%$ ou $10\%$,
conforme a correlação entre as ações seja $0{,}5$, $0$ ou $-0{,}5$. E a 12.15
ensina a sortear no computador cenários em que duas quantidades andam
juntas, com a correlação que se quer.

Ao longo do curso, cada lição responde a uma pergunta concreta:

| Pergunta | Lição que responde |
|---|---|
| Com que chance a próxima visita a um site vem de um celular ou de um tablet, se os aparelhos não aparecem com a mesma frequência? | Probabilidade com pesos |
| Sabendo que o cliente é do plano básico, qual é a chance de ele ter cancelado a assinatura? | Probabilidade condicional |
| Com que chance dois servidores redundantes estão fora do ar ao mesmo tempo? | Independência |
| O exame deu positivo: qual é a chance de a pessoa estar doente? | Probabilidade total e Bayes |
| Qual é a chance de o peão andar exatamente 7 casas com dois dados? | Variáveis aleatórias |
| Vale a pena pagar R\$ 150 por uma garantia estendida? | Esperança |
| Duas aplicações têm o mesmo retorno esperado: quanto cada uma arrisca? | Variância e desvio-padrão |
| Que fração dos lotes de 20 peças tem 2 ou mais defeituosas? | Distribuição binomial |
| Qual é a chance de uma hora sem nenhuma chamada na central? | Geométrica e Poisson |
| Qual é a chance de uma peça durar exatamente 1 000 horas? E entre 900 e 1 100? | Densidade de probabilidade |
| Que fração das garrafas sai com menos de 492 ml? | Distribuição normal |
| Qual é a chance de uma requisição passar pelos dois servidores em no máximo meio segundo? | Distribuição conjunta |
| Quanto o risco de uma carteira cai quando o dinheiro é dividido entre duas ações? | Covariância e correlação |
| Como sortear altura e peso que andam juntos, se o computador só sorteia números independentes? | Vetores aleatórios e normal multivariada |
| Quantos sorteios estimam $\int_0^1 e^{-x^2}\,dx$ com erro menor que $0{,}01$ e chance de pelo menos 95%, sem primitiva nenhuma? | Lei dos grandes números |
| Com que chance 100 requisições somam mais de $5{,}5$ segundos? | Teorema central do limite |

Antes de escolher uma ferramenta, diga em palavras o que a pergunta quer. Se
ela dá uma informação e pede a chance de outra coisa, a ferramenta é a
**probabilidade condicional**. Se a informação é o resultado e a pergunta é
a causa, é o **teorema de Bayes**. Se a pergunta pede a chance de duas coisas
juntas, decida se elas são **independentes** antes de multiplicar. Se ela
fala de um número que depende do acaso, dê nome à **variável aleatória** e
escreva a **distribuição** dela; para resumi-la, use a **esperança** e o
**desvio-padrão**. Se o número conta sucessos em ensaios repetidos, confira
as hipóteses da **binomial**; se conta eventos raros num intervalo de tempo,
pense na **Poisson**; se mede um tempo de espera ou outra quantidade que
pode ter qualquer valor de um intervalo, use uma **densidade**. E se ela fala
da média ou da soma de muitas repetições, a **lei dos grandes números** diz
para onde a média vai, e o **teorema central do limite** diz quanto ela
oscila em volta desse valor.

## Toda fórmula deste curso tem uma condição

A frase mais tentadora deste curso é “as chances se multiplicam”, e a
segunda é “as variâncias se somam”. As duas são verdadeiras só com uma
hipótese, e o curso inteiro cobra essa hipótese. A tabela junta as fórmulas
que mais se usam sem conferir a condição:

| Fórmula | Quando vale | Onde |
|---|---|---|
| $P(A \cup B) = P(A) + P(B)$ | quando $A$ e $B$ não têm resultado em comum (disjuntos) | 12.2 |
| $P(A \cap B) = P(A)\,P(B)$ | é a definição de $A$ e $B$ independentes | 12.4 |
| $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ | quando $P(B) > 0$ | 12.3 |
| $\mathbb{E}[X + Y] = \mathbb{E}[X] + \mathbb{E}[Y]$ | sempre que as duas esperanças existem, com ou sem independência | 12.7 |
| $\mathbb{E}[XY] = \mathbb{E}[X]\,\mathbb{E}[Y]$ | a independência garante (12.13); vale exatamente quando a covariância é 0 (12.14) | 12.13 |
| $\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$ | exatamente quando a covariância é 0 (as duas variâncias finitas), por exemplo com $X$ e $Y$ independentes | 12.14 |

Um dado mostra a diferença entre as linhas. Chame de $X$ a face de cima.
A face de baixo é $7 - X$, porque as faces opostas de um dado somam 7. As
duas faces dependem totalmente uma da outra, e mesmo assim a esperança da
soma é a soma das esperanças: $3{,}5 + 3{,}5 = 7$, e a soma é mesmo sempre 7.
Já a variância não segue a mesma regra. Somar as variâncias daria
$\frac{35}{12} + \frac{35}{12} = \frac{35}{6}$, e a variância de uma soma que
vale sempre 7 é 0. A covariância da 12.14 é o termo que corrige a conta.

Duas armadilhas da mesma família aparecem no caminho. Eventos disjuntos, com
chances positivas, **nunca** são independentes: se um aconteceu, o outro
certamente não aconteceu (12.4). E covariância 0 não garante independência
(12.14). Há casos em que garante. Dois eventos, vistos como variáveis
indicadoras (que valem 0 ou 1), têm covariância $P(A \cap B) - P(A)\,P(B)$,
e ela só é 0 quando eles são independentes. E a 12.15 mostra o caso mais
importante: o de variáveis que formam juntas uma normal multivariada.

Os dois teoremas do fim também têm hipóteses: repetições independentes e com
a mesma distribuição, e variância finita na prova da 12.16 e no enunciado da
12.17. As duas lições dizem cada hipótese e mostram um caso em que, sem ela,
a conclusão falha.

## Para que isso serve?

- **Seguros e garantias.** Um aparelho de R\$ 1 200 que quebra no período
  com chance de 8% custa, em média, $0{,}08 \times 1\,200 = 96$ reais de
  conserto. A garantia estendida custa R\$ 150. A esperança (12.7) diz quanto
  se paga, em média, a mais pela segurança: R\$ 54.
- **Controle de qualidade.** Uma máquina que produz 5% de peças defeituosas,
  em lotes de 20, faz o cliente recusar cerca de $26{,}4\%$ dos lotes, se a
  regra é recusar com 2 ou mais defeituosas (12.9). Uma envasadora de
  garrafas de 500 ml com desvio de 4 ml deixa cerca de $2{,}28\%$ das garrafas
  abaixo de 492 ml (12.12).
- **Diagnóstico médico.** Num exame com sensibilidade de 99% e
  especificidade de 95%, para uma doença que atinge 1% das pessoas, um
  resultado positivo leva a chance de doença a $\frac{1}{6} \approx 16{,}7\%$,
  e não a 99%. Um segundo exame positivo leva a chance a cerca de $79{,}8\%$,
  se os dois resultados forem independentes dada a condição da pessoa (12.5).
- **Filas e atendimento.** Com 4 chamadas por hora em média, cerca de
  $1{,}8\%$ das horas passam sem nenhuma chamada (12.10), e a espera pela
  primeira chamada é, em média, de 15 minutos (12.11).
- **Finanças.** Dividir o dinheiro entre duas ações com correlação 0, cada uma
  com desvio de $20\%$ ao ano, baixa o desvio da carteira para $14{,}1\%$
  (12.14). É a conta da diversificação.
- **Calcular sorteando.** A integral
  $\int_0^1 e^{-x^2}\,dx \approx 0{,}746824$, que a 9.55 calculou por série,
  também se estima sorteando pontos ao acaso, sem primitiva nenhuma. Esse
  método, o de Monte Carlo, funciona por causa da lei dos grandes números
  (12.16).

O deep learning usa este curso quase inteiro. Uma rede que classifica fotos
em gato, cachorro ou pássaro termina com três números como $0{,}7$, $0{,}2$ e
$0{,}1$: os pesos de um modelo de probabilidade (12.2). O dropout desliga
neurônios ao acaso durante o treino: numa camada de 100 neurônios em que
cada um fica ligado com chance $0{,}8$, o número de ligados é binomial, com
média 80 e desvio-padrão 4 (12.9). Os pesos iniciais de uma camada são
sorteados com variância pequena: com 100 entradas de variância 1, pesos de
variância 1 dão à soma do neurônio variância 100, e pesos de variância
$\frac{1}{100}$ dão variância 1 (12.14, que diz as hipóteses dessa conta). A
descida do gradiente estocástica calcula cada passo com a média do gradiente
num lote de exemplos sorteados com reposição, e a 12.16 mostra que essa média
tem a mesma esperança do gradiente completo e variância menor quanto maior o
lote. E os
modelos generativos sorteiam vetores de uma normal multivariada pela receita
$\boldsymbol{\mu} + \boldsymbol{\sigma} \odot \boldsymbol{\varepsilon}$
(12.15). Mas o deep learning é um dos usos, ao lado dos seguros, da
indústria, da medicina e das finanças: a matemática deste curso vale por si.

## Roteiro das páginas

O curso tem quatro partes. A primeira dá chances a **eventos**: o que acontece
ou não acontece. A segunda troca o evento por um **número** que depende do
acaso, com uma lista de valores possíveis. A terceira deixa esse número
assumir **qualquer valor** de um intervalo. A quarta junta **várias
variáveis** e termina com os dois teoremas sobre o que acontece quando um
experimento se repete muitas vezes.

### Parte I: Eventos

- [12.2 Probabilidade com pesos](./axiomas-da-probabilidade): quando os
  resultados não têm a mesma chance, a chance de um evento é a soma dos pesos
  dos resultados dele; três regras, os axiomas, dizem o que toda atribuição
  de pesos precisa cumprir, e delas saem o complementar e a união.
- [12.3 Probabilidade condicional](./probabilidade-condicional): saber que $B$
  aconteceu deixa só os resultados de $B$ em jogo, e as chances se redividem
  dentro dele, $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$, com $P(B) > 0$; daí
  saem a regra do produto e a árvore de probabilidades.
- [12.4 Independência](./independencia): dois eventos são independentes
  quando saber de um não muda a chance do outro, e aí a chance dos dois é o
  produto; num problema real, a independência é uma hipótese do modelo, que
  pode falhar.
- [12.5 Probabilidade total e Bayes](./probabilidade-total-e-bayes): quando
  um resultado pode vir de várias causas, a chance dele é a soma de um pedaço
  por causa; o teorema de Bayes inverte a pergunta, e a chance antes do exame
  decide a resposta.

### Parte II: Variáveis discretas

- [12.6 Variáveis aleatórias](./variaveis-aleatorias): uma regra fixa que dá
  um número a cada resultado; a distribuição dá a chance de cada valor, e a
  acumulada $F(x) = P(X \le x)$, definida para todo $x$ real, é uma escada.
- [12.7 Esperança](./esperanca): a média dos valores pesada pelas chances, o
  ponto onde as barras se equilibram; a esperança de uma soma é a soma das
  esperanças, mesmo quando as variáveis dependem uma da outra.
- [12.8 Variância e desvio-padrão](./variancia): a média dos quadrados das
  distâncias à esperança, e a raiz dela, de volta à unidade da variável; as
  desigualdades de Markov e de Chebyshev limitam a chance de se afastar da
  esperança, qualquer que seja a distribuição.
- [12.9 Distribuição binomial](./distribuicao-binomial): o número de sucessos
  em $n$ ensaios independentes com a mesma chance $p$; o $\binom{n}{k}$ conta
  os caminhos da árvore, a média é $np$ e a variância, $np(1 - p)$.
- [12.10 Geométrica e Poisson](./geometrica-e-poisson): duas distribuições
  com infinitos valores, cujas contas são as séries do Cálculo 3; as
  tentativas até o primeiro sucesso, sem memória, e a contagem de eventos
  raros num intervalo, como limite da binomial.

### Parte III: Variáveis contínuas

- [12.11 Densidade de probabilidade](./densidade-de-probabilidade): quando a
  variável pode ter qualquer valor de um intervalo, a chance vira área
  embaixo de uma curva; cada valor isolado tem chance 0 sem ser impossível, e
  a esperança vira uma integral.
- [12.12 Distribuição normal](./distribuicao-normal): o sino da integral de
  Gauss, dividido pela área dele, é a normal padrão; toda normal é a padrão
  esticada e deslocada, e as áreas embaixo dela vêm de uma tabela.

### Parte IV: Várias variáveis e os teoremas de limite

- [12.13 Distribuição conjunta](./distribuicao-conjunta): duas variáveis do
  mesmo experimento têm uma tabela ou uma densidade no plano, de onde sai
  cada uma sozinha; o caminho de volta, das duas sozinhas para a tabela, só
  existe com independência.
- [12.14 Covariância e correlação](./covariancia-e-correlacao): a covariância
  mede se duas variáveis andam juntas e é o termo que falta na variância da
  soma; a correlação é a mesma medida sem unidade, sempre entre $-1$ e $1$.
- [12.15 Vetores aleatórios e normal multivariada](./normal-multivariada):
  um vetor de variáveis tem um vetor de médias e uma matriz de covariância;
  esticar e girar normais padrão independentes com uma matriz produz toda
  normal multivariada, com curvas de nível em forma de elipse.
- [12.16 Lei dos grandes números](./lei-dos-grandes-numeros): a média de $n$
  repetições independentes tem variância $\frac{\sigma^2}{n}$, e por isso a
  chance de ela ficar longe da esperança vai a zero; é a ligação entre a
  frequência observada e a probabilidade, prometida na 12.2, e a base do
  método de Monte Carlo.
- [12.17 Teorema central do limite](./teorema-central-do-limite): a soma de
  muitas variáveis independentes de mesma distribuição, com variância finita,
  tem distribuição perto da normal depois de padronizada, qualquer que seja a
  distribuição de cada parcela; a lição enuncia o teorema com as hipóteses e
  o mostra por figuras e contas exatas, e a prova fica fora do curso.

## Como estudar este curso

Três recomendações ajudam a manter o passo firme:

- **Escreva o evento antes da conta.** Diga em palavras qual é o experimento,
  quais são os resultados e quais deles estão no evento. Na pergunta 1, o
  erro do colega estava na escolha dos resultados, e não na conta. Depois,
  confira que as chances de todos os resultados somam 1.
- **Pergunte qual é a hipótese antes de usar a fórmula.** Multiplicar chances
  pede independência; dividir por $P(B)$ pede $P(B) > 0$; somar variâncias
  pede covariância 0; a desigualdade de Chebyshev e os teoremas do fim pedem
  variância finita. A seção “Toda fórmula deste curso tem uma condição” junta
  as mais usadas. E cuidado com a ordem da condicional: $P(A \mid B)$ e
  $P(B \mid A)$ são números diferentes, e trocar um pelo outro é o erro dos
  99% no exame da 12.5.
- **A simulação sugere, a conta decide.** Várias figuras do curso sorteiam
  resultados no computador, com um botão para sortear de novo. A frequência
  que aparece no painel muda a cada sorteio: ela é uma estimativa da chance, e
  não a chance. O texto das lições cita sempre o valor calculado, e a 12.16
  explica por que a frequência se aproxima dele.

## O que vem depois

O próximo curso do capítulo 12 é a **Estatística**, que ainda não está
escrito. Ele faz o caminho inverso deste. Aqui, o modelo é conhecido, e a
pergunta é o que as observações vão mostrar. Lá, as observações já estão na
mão, e a pergunta é que modelo as produziu. Ficam para ele: a estatística descritiva e o histograma
de dados medidos; a amostra e a população; os estimadores, o viés e a
variância de uma lista de dados com $n - 1$ no denominador; a máxima
verossimilhança, que justifica a perda logarítmica da regressão logística
(lição 1.5 da trilha de deep learning, ainda não escrita); os intervalos de
confiança; os testes de hipótese e o p-valor; e a inferência bayesiana, com
a priori, a posteriori e a ligação com a regularização dos modelos.

Ficam de fora deste capítulo: a teoria da medida (a base rigorosa da
probabilidade), as funções geradoras e características (com elas se prova o
teorema central do limite), a esperança condicional tratada como variável
aleatória, as cadeias de Markov e os processos estocásticos, e a entropia e
as divergências, que pertencem ao bloco de teoria da informação, mais
adiante.

Para dar o primeiro passo, siga para
[12.2 Probabilidade com pesos](./axiomas-da-probabilidade).
