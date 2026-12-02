---
title: "Cálculo 3: somar o que não termina"
---

# Cálculo 3: somar o que não termina

No Cálculo 1, toda integral tinha duas pontas, e toda soma tinha um último
termo. Mas várias situações do curso pediram mais do que isso, e quatro delas
ficaram pela metade:

- Na lição de primitivas e substituição, o chute $\frac{x^2}{2}\,e^x$ para
  $\int x\,e^x\,dx$ falhou: a derivada dele é $x\,e^x + \frac{x^2}{2}\,e^x$,
  e não $x\,e^x$. A lição mostrou que a primitiva certa é $(x - 1)\,e^x$ e
  disse que ela se obtém por **integração por partes**, “num curso de
  Cálculo 3”. Faltou a técnica.
- Na lição de coordenadas polares, a área embaixo de $e^{-x^2}$ na reta
  inteira deu $\sqrt{\pi}$, a integral de Gauss. Mas a conta foi feita com um
  aviso: uma integral numa região sem fim se chama **imprópria**, e a
  definição geral “fica para o Cálculo 3”. Faltou a definição, e faltou saber
  quando uma área sem fim é um número.
- Na lição de decaimento, o analgésico de meia-vida de 6 horas nunca sai
  inteiro do corpo: a curva da concentração se aproxima do eixo sem tocá-lo.
  Duas perguntas ficaram sem ferramenta: quanto remédio o corpo recebe,
  somando o tempo todo, e se o remédio se acumula para sempre quando a pessoa
  toma uma dose nova a cada 6 horas.
- Na lição de segunda ordem e hessiana, a reta tangente da 9.7 ganhou um
  degrau: a parábola que copia o valor, a inclinação e a segunda derivada da
  função num ponto. Faltou saber se a escada continua com polinômios de grau
  3, 4, 5, e até onde ela chega.

Este curso paga essas quatro promessas. A pergunta que organiza as sete
lições a seguir é:

> Como somar infinitas coisas, seja uma área que não termina, seja uma lista
> de números que não acaba, e como saber quando o resultado é um número?

## O que vem antes

O Cálculo 3 usa o Cálculo 1 quase inteiro e duas lições do Cálculo 2. Estas
lições voltam o tempo todo:

- Do [Cálculo 1](../calculo-1/): os limites no infinito
  ([9.4 Limites infinitos e no infinito](../calculo-1/limites-infinitos-e-no-infinito))
  e a [9.22 Regra de L'Hôpital](../calculo-1/regra-de-lhopital); a reta
  tangente de [9.7 A derivada](../calculo-1/a-derivada); a
  [9.10 Produto e quociente](../calculo-1/regras-do-produto-e-do-quociente);
  e a Parte IV, da notação $\sum$ da
  [9.23 A integral como área](../calculo-1/a-integral-como-area) à
  [9.24 A integral definida](../calculo-1/a-integral-definida), ao
  [9.25 Teorema fundamental](../calculo-1/teorema-fundamental-do-calculo) e
  às [9.26 Primitivas e substituição](../calculo-1/primitivas-e-substituicao).
  Toda integral imprópria começa como uma integral do Cálculo 1, e os
  limites de sequência usam as técnicas de limite de lá.
- Do [Cálculo 2](../calculo-2/): a aproximação de segunda ordem da
  [9.39 Segunda ordem e hessiana](../calculo-2/derivadas-de-segunda-ordem-e-hessiana)
  e a integral de Gauss da
  [9.46 Coordenadas polares](../calculo-2/coordenadas-polares). Outras
  lições do Cálculo 2 aparecem só em exemplos, usos e exercícios, como as
  integrais iteradas da
  [9.44](../calculo-2/integrais-iteradas) num exemplo da 9.49.
- Dos outros capítulos: os juros compostos da
  [6.2 Função exponencial](../../exponenciais-e-logaritmos/funcao-exponencial),
  o decaimento e o número $e$ da
  [6.3 Decaimento e o número e](../../exponenciais-e-logaritmos/decaimento-e-o-numero-e),
  e o fatorial da
  [10.4 Fatorial e permutações](../../analise-combinatoria/fatorial-e-permutacoes).

O que falta dessas bases é ensinado dentro do próprio curso. A progressão
aritmética e a geométrica, por exemplo, não aparecem em nenhuma lição
anterior: os juros compostos da 6.2 e o decaimento da 6.3 já eram
progressões geométricas sem o nome, e a 9.53 dá o nome e a soma.

Para testar agora se a base está pronta, resolva as quatro perguntas rápidas
abaixo no papel antes de abrir cada resposta.

**1.** Calcule os três limites: $\lim_{b \to +\infty} \left(1 - \frac{1}{b}\right)$,
$\lim_{b \to +\infty} \ln b$ e $\lim_{b \to +\infty} e^{-b}$.

<details>
<summary>Conferir</summary>

Quando $b$ cresce sem parar, $\frac{1}{b}$ fica tão perto de 0 quanto se
queira. Então $1 - \frac{1}{b}$ encosta em 1, e o limite é 1.

O logaritmo cresce devagar, mas sem teto: $\ln b$ passa de 10 assim que $b$
passa de $e^{10} \approx 22\,026$, e passa de qualquer número $K$ assim que
$b$ passa de $e^K$. Então $\lim_{b \to +\infty} \ln b = +\infty$.

E $e^{-b} = \frac{1}{e^b}$ tem um denominador que cresce sem limite, então
$\lim_{b \to +\infty} e^{-b} = 0$.

Na [9.50 Integrais impróprias](./integrais-improprias), as áreas embaixo de
$\frac{1}{x^2}$ e de $\frac{1}{x}$, de 1 até $b$, são exatamente
$1 - \frac{1}{b}$ e $\ln b$. As duas curvas vão a zero. Mesmo assim, uma área
encosta em 1, e a outra cresce sem limite.

</details>

**2.** Calcule $\int_0^b e^{-t}\,dt$ para um $b > 0$ qualquer. O que acontece
com o resultado quando $b$ cresce?

<details>
<summary>Conferir</summary>

Uma primitiva de $e^{-t}$ é $-e^{-t}$: pela regra da cadeia, a derivada de
$-e^{-t}$ é $-e^{-t} \times (-1) = e^{-t}$. Pelo teorema fundamental,

$$
\int_0^b e^{-t}\,dt = \left(-e^{-b}\right) - \left(-e^{0}\right) = 1 - e^{-b}.
$$

Com $b = 1$, a área é cerca de $0{,}632$; com $b = 5$, cerca de $0{,}9933$;
com $b = 10$, cerca de $0{,}99995$. Ela cresce sempre, porque a função é
positiva, mas nunca passa de 1. E pelo último limite da pergunta 1,
$1 - e^{-b}$ encosta em 1 quando $b$ cresce.

Esses dois passos, a integral comum até $b$ e depois o limite, são a
definição de integral imprópria da 9.50. É com eles que ela calcula a
exposição total do corpo ao remédio.

</details>

**3.** Derive $F(x) = (x - 1)\,e^x$. O que o resultado diz sobre
$\int x\,e^x\,dx$?

<details>
<summary>Conferir</summary>

Pela regra do produto, derive um fator de cada vez e some:

$$
F'(x) = 1 \times e^x + (x - 1) \times e^x = e^x + x\,e^x - e^x = x\,e^x.
$$

A derivada de $(x - 1)\,e^x$ é $x\,e^x$. Lida ao contrário, essa conta diz
que $(x - 1)\,e^x$ é uma primitiva de $x\,e^x$:
$\int x\,e^x\,dx = (x - 1)\,e^x + C$.

Aqui a primitiva foi dada, e você só conferiu. A
[9.49 Integração por partes](./integracao-por-partes) mostra como achá-la
sem adivinhar: integrando a própria regra do produto.

</details>

**4.** Calcule $\sum_{k=1}^{4} \frac{1}{k}$.

<details>
<summary>Conferir</summary>

O símbolo manda trocar o $k$ por 1, 2, 3 e 4 e somar as quatro parcelas (na
9.23 a letra era $i$; a letra do índice não muda a soma):

$$
\sum_{k=1}^{4} \frac{1}{k} = 1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} = \frac{12 + 6 + 4 + 3}{12} = \frac{25}{12} \approx 2{,}083.
$$

Na [9.54 Convergência de séries](./convergencia-de-series), uma pilha de
livros na beira da mesa avança
$\frac{1}{2} + \frac{1}{4} + \frac{1}{6} + \frac{1}{8}$ comprimentos de
livro, que é a metade desta soma: $\frac{25}{24}$, mais que um livro inteiro.
E a lição mostra que, continuando a soma para sempre, ela cresce sem limite,
embora as parcelas vão a zero.

</details>

Se alguma dessas quatro respostas travou, releia a lição indicada antes de
avançar. O curso usa essas contas o tempo todo.

## Problemas que atravessam o curso

**O remédio.** O analgésico da 6.3 tem meia-vida de 6 horas. Logo depois de
uma dose, a concentração no sangue é de 10 mg/L, e depois de $t$ horas ela é

$$
c(t) = 10\,e^{-kt}, \qquad k = \frac{\ln 2}{6} \approx 0{,}1155 \text{ por hora}.
$$

A área embaixo dessa curva mede a **exposição total** do corpo ao remédio.
Como a curva nunca chega a zero, a área vai até o infinito. A 9.50 mostra que
ela é um número, $\frac{60}{\ln 2} \approx 86{,}56$ mg·h/L, com metade dele
nas primeiras 6 horas. A 9.51 calcula quanto tempo, em média, o remédio fica
no corpo: $\frac{1}{k} \approx 8{,}66$ horas, mais que a meia-vida.

Depois a pessoa passa a tomar **200 mg a cada 6 horas**. Logo depois de cada
dose, o corpo tem 200, 300, 350, 375 mg, e assim por diante: uma lista que não
acaba. A 9.52 mostra que essa lista se aproxima de 400 mg e nunca passa disso.
A 9.53 explica de onde sai o 400: a quantidade é uma soma de doses que vão
encolhendo pela metade, $200 + 100 + 50 + \ldots$, e essa soma infinita vale
400.

**As vendas.** Um produto novo vende à taxa de $v(t) = t\,e^{-t/2}$ mil
unidades por mês, com $t$ em meses. A taxa sobe até o mês 2 e depois cai. A
substituição não acha uma primitiva de um produto assim, e a 9.49 acha: nos 6
primeiros meses, saem $4 - 16\,e^{-3} \approx 3{,}2034$ mil unidades. Um
exercício da 9.50 soma as vendas para sempre: 4 mil unidades, das quais cerca
de 80% saem nos 6 primeiros meses.

**A pilha de livros.** Livros iguais são empilhados na beira de uma mesa,
cada um avançando um pouco sobre o de baixo, sem a pilha cair. Na arrumação
que a 9.54 estuda, os avanços são
$\frac{1}{2}, \frac{1}{4}, \frac{1}{6}, \ldots$ comprimentos de livro, e com 4
livros o avanço total já passa de um comprimento de livro. A 9.54 pergunta
até onde a pilha pode chegar.

**A calculadora.** Uma calculadora só sabe somar, subtrair, multiplicar e
dividir. Mesmo assim, ela mostra $e^{0{,}3} \approx 1{,}349859$. Somar os
quatro primeiros termos de uma lista que a 9.55 constrói,
$1 + 0{,}3 + 0{,}045 + 0{,}0045 = 1{,}3495$, já erra por menos de
$0{,}0004$. A 9.55 diz que lista é essa e quantos termos garantem a precisão
que se quer.

Ao longo do curso, cada lição responde a uma pergunta concreta:

| Pergunta | Lição que responde |
|---|---|
| Quantas unidades de um produto novo se vendem nos 6 primeiros meses, se a taxa de vendas é $t\,e^{-t/2}$? | Integração por partes |
| Quanto remédio o corpo recebe no total, somando a concentração até o fim do tempo? | Integrais impróprias |
| Dá para saber se uma área sem fim é finita sem calculá-la? E quanto tempo, em média, o remédio fica no corpo? | Comparação e função gama |
| Com 200 mg a cada 6 horas, a quantidade de remédio no corpo cresce para sempre? | Sequências |
| De onde sai o nível de 400 mg, e quanto vale hoje um título que paga R\$ 100 por ano para sempre? | Progressões e série geométrica |
| Até onde uma pilha de livros pode avançar além da beira da mesa? | Convergência de séries |
| Como a calculadora acha $e^{0{,}3}$ usando só as quatro operações? | Polinômio e série de Taylor |

Antes de escolher uma ferramenta, diga em palavras o que a pergunta quer. Se
ela pede a primitiva de um produto em que um fator fica mais simples ao ser
derivado, use a **integração por partes**. Se pede uma área até o infinito,
ou até uma ponta onde a função dispara, use a **integral imprópria**; e se a
conta não sai, a **comparação** ainda pode dizer se a área é finita. Se a
pergunta é sobre uma lista de números, use o **limite de sequência**. Se é
sobre a soma de uma lista infinita, veja primeiro se ela é **geométrica**,
porque aí há fórmula; senão, use os **testes de convergência**. E se pede o
valor de uma função que não se calcula com as quatro operações, use o
**polinômio de Taylor**.

## A mesma armadilha nas duas partes

A frase mais tentadora deste curso aparece duas vezes, uma em cada parte:
“se a curva vai a zero, a área é finita” e “se os termos vão a zero, a soma é
finita”. As duas são falsas. A tabela abaixo mostra por quê, com duas curvas
e as duas listas que elas formam nos inteiros:

| $b$ ou $n$ | $\int_1^b \frac{1}{x}\,dx$ | $\sum_{k=1}^{n} \frac{1}{k}$ | $\int_1^b \frac{1}{x^2}\,dx$ | $\sum_{k=1}^{n} \frac{1}{k^2}$ |
|---|---|---|---|---|
| 10 | $2{,}3026$ | $2{,}9290$ | $0{,}9$ | $1{,}5498$ |
| 100 | $4{,}6052$ | $5{,}1874$ | $0{,}99$ | $1{,}6350$ |
| 1 000 | $6{,}9078$ | $7{,}4855$ | $0{,}999$ | $1{,}6439$ |

Nas quatro colunas, o que se soma vai a zero. Nas duas primeiras, o total
cresce sem limite, devagar: a área é $\ln b$ (pergunta 1), e a 9.54 mostra
que a soma também passa de qualquer número. Nas duas últimas, o total encosta
num número. A semelhança entre as colunas não é coincidência: a 9.54 usa as
integrais da 9.50 para decidir as somas. Mas ela também avisa que a área e a
soma da mesma linha não são iguais: $0{,}999$ e $1{,}6439$ são números
diferentes, e os limites também: a área até o infinito é 1, e a soma
infinita é cerca de $1{,}6449$.

Repare também que a tabela engana. Na coluna de $\sum \frac{1}{k}$, de 100
para 1 000 termos, a soma andou só $2{,}3$. Com um milhão de termos, ela não
chega a 15. Olhando os números, parece que ela vai parar. Ela não para, e
quem prova isso é um argumento, não a tabela.

## Para que isso serve?

- **Farmacologia.** O nível de equilíbrio de um tratamento com dose repetida é
  a soma de uma série geométrica: com 200 mg a cada 6 horas e metade do
  remédio eliminada entre duas doses, os picos encostam em
  $\frac{200}{1 - 1/2} = 400$ mg. E a exposição total a uma dose,
  $86{,}56$ mg·h/L, é uma integral imprópria.
- **Finanças.** Um título que paga R\$ 100 por ano para sempre, com juros de
  5% ao ano e o primeiro pagamento daqui a um ano, vale hoje
  $\frac{100}{0{,}05} = 2\,000$ reais: infinitos pagamentos, preço finito
  (9.53). E uma receita que entra à taxa de $120\,t$ mil reais por ano vale
  hoje cerca de $1\,082$ mil reais nos 5 primeiros anos, com desconto
  contínuo de 10% ao ano: uma integral por partes (9.49).
- **Física.** Levar um quilo da superfície da Terra “até o infinito” custa
  uma energia finita, cerca de $62{,}6$ milhões de joules, que corresponde à
  velocidade de escape de cerca de $11{,}2$ km/s (9.50). E o pêndulo usa
  $\sen\theta \approx \theta$ para ângulos pequenos, o primeiro degrau da
  série de Taylor do seno: $\sen(0{,}2) \approx 0{,}19867$, a menos de
  $0{,}0014$ de $0{,}2$ (9.55).
- **A calculadora.** As funções $e^x$, $\sen x$ e $\cos x$ viram somas
  infinitas de potências. Cortar a soma num termo avançado o suficiente dá o
  valor com a precisão que se quer, e uma fórmula para o erro, o **resto**,
  diz quantos termos são suficientes (9.55).
- **Probabilidade.** Três contas deste curso são as que o curso de
  [Probabilidade](../../probabilidade-e-estatistica/probabilidade/) usa logo no começo:
  $\int_0^{+\infty} \lambda e^{-\lambda x}\,dx = 1$ para todo $\lambda > 0$
  (9.50); $\sum_{k=1}^{+\infty} k\left(\frac{1}{2}\right)^{k} = 2$, o número
  médio de lançamentos de uma moeda até sair a primeira cara (9.53); e
  $\sum_{k=0}^{+\infty} \frac{\lambda^k}{k!} = e^{\lambda}$ (9.55). A função
  gama da 9.51, com $\Gamma\left(\frac{1}{2}\right) = \sqrt{\pi}$, e a
  integral $\int_{-\infty}^{+\infty} x^2 e^{-x^2/2}\,dx = \sqrt{2\pi}$, também
  da 9.51, voltam nas distribuições contínuas. As lições fazem essas contas
  como contas de cálculo; quem as interpreta é a Probabilidade, na
  [12.10](../../probabilidade-e-estatistica/probabilidade/geometrica-e-poisson),
  na [12.11](../../probabilidade-e-estatistica/probabilidade/densidade-de-probabilidade)
  e na [12.12](../../probabilidade-e-estatistica/probabilidade/distribuicao-normal).

O deep learning também usa estas ideias. No aprendizado por reforço, um
programa que aprende jogando soma as recompensas futuras com um fator de
desconto $\gamma$: com recompensa 1 em cada passo e $\gamma = 0{,}9$, a soma
infinita é a série geométrica $1 + 0{,}9 + 0{,}81 + \ldots = 10$ (9.53).
Dizer que o treino de uma rede **converge** é dizer que a sequência dos pesos
tem limite (9.52). E os métodos de otimização que usam a curvatura partem da
aproximação de segunda ordem, o degrau 2 da escada de Taylor (9.55). Mas o
deep learning é um dos usos, ao lado da farmacologia, das finanças e da
física: a matemática deste curso vale por si.

## Roteiro das páginas

O curso tem duas partes. A primeira trata das integrais: uma técnica nova,
para integrar produtos, e uma extensão, para integrar até o infinito. A
segunda trata das listas que não acabam: para onde elas vão, quando a soma
delas é um número, e como uma função vira uma soma infinita de potências.

### Parte I: Integrais

- [9.49 Integração por partes](./integracao-por-partes): a regra do produto
  lida ao contrário troca a integral de $u\,v'$ pela de $u'\,v$; a escolha
  certa do $u$ deixa a integral nova mais simples.
- [9.50 Integrais impróprias](./integrais-improprias): calcule a integral
  comum até um $b$ e deixe o $b$ ir ao infinito, ou deixe o corte encostar na
  ponta onde a função dispara; a integral converge quando esse limite é um
  número real.
- [9.51 Comparação e função gama](./comparacao-e-funcao-gama): uma curva
  que não desce abaixo do eixo e fica embaixo de outra de área finita também
  tem área finita; e
  partes repetidas numa integral até o infinito dão
  $\int_0^{+\infty} x^n e^{-x}\,dx = n!$ e a função gama.

### Parte II: Sequências e séries

- [9.52 Sequências](./sequencias): uma lista que não acaba é uma função do
  número de ordem $n$, e o limite dela é o número de que os termos ficam tão
  perto quanto se queira, a partir de certa ordem; o limite $\left(1 + \frac{1}{n}\right)^n \to e$ da
  6.3 ganha prova.
- [9.53 Progressões e série geométrica](./progressoes-e-serie-geometrica):
  uma soma infinita é o limite das somas parciais, e a série geométrica
  $\sum_{k=0}^{+\infty} a\,r^k$ vale $\frac{a}{1 - r}$ quando
  $\lvert r \rvert < 1$.
- [9.54 Convergência de séries](./convergencia-de-series): o termo ir a zero
  é necessário, mas não é suficiente; para decidir, compara-se a série com uma
  integral imprópria ou com outra série conhecida, e o teste da razão decide
  séries com fatorial, como $\sum \frac{x^k}{k!}$.
- [9.55 Polinômio e série de Taylor](./serie-de-taylor): a reta tangente e a
  parábola da 9.39 são os dois primeiros degraus de uma escada de polinômios,
  e o resto de cada degrau diz quando a escada inteira, a série, é a própria
  função.

## Como estudar este curso

Três recomendações ajudam a manter o passo firme:

- **Confira cada primitiva derivando.** Na integração por partes, o erro
  mais comum é um sinal de menos esquecido, e ele some na conferência:
  derive a primitiva encontrada e veja se volta a função de dentro da
  integral, como na pergunta 3.
- **Desconfie das frases que parecem óbvias.** A curva ir a zero não garante
  área finita (9.50), e o termo ir a zero não garante soma finita (9.54). O
  corte simétrico $\int_{-a}^{a}$ não é a definição de
  $\int_{-\infty}^{+\infty}$: com $f(x) = x$, ele dá 0 para todo $a$, e a
  integral diverge (9.50). Tratar uma soma infinita como um número antes de
  saber que ela converge “prova” coisas falsas (9.53). E uma série de Taylor
  pode convergir sem ser igual à função (9.55). Cada lição diz a hipótese de
  cada teorema; leia-a junto com o teorema.
- **Antes de calcular, pergunte se converge.** Uma tabela de somas parciais,
  ou de áreas até $b$, sugere a resposta, mas não prova nada: a seção
  anterior mostrou uma soma que parece parar e não para. Quem decide é o
  limite, ou um teste da 9.51 ou da 9.54.

## O que vem depois

Este curso foi escrito para destravar o próximo bloco do currículo, a
[Probabilidade](../../probabilidade-e-estatistica/probabilidade/) (a
estatística, que vem depois dela, ainda não está escrita):

- **Probabilidade e estatística.** As distribuições contínuas vivem em
  domínios sem fim, e as contas delas são integrais impróprias, muitas vezes
  por partes; as distribuições com infinitos valores possíveis pedem séries.
  As contas da seção “Para que isso serve?” são as primeiras que esse bloco
  usa.
- **Teoria da informação e otimização**, mais adiante, voltam às integrais
  impróprias, às somas infinitas e à aproximação de Taylor.

Ficam de fora deste curso, para um curso futuro: as frações parciais e a
substituição trigonométrica, os volumes de sólidos por integração, as séries
de potências em geral (o raio de convergência de qualquer série, derivar e
integrar termo a termo) e as séries de Fourier.

Para dar o primeiro passo, siga para
[9.49 Integração por partes](./integracao-por-partes).
