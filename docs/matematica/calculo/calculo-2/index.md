---
title: "Cálculo 2: medir o que depende de várias quantidades"
---

# Cálculo 2: medir o que depende de várias quantidades

No Cálculo 1, toda função tinha **uma** entrada: o tempo, o lado da caixa, a
medida do ângulo. Mas quase toda quantidade real depende de várias outras ao
mesmo tempo. O preço de uma corrida depende da distância e do tempo; a altura
de um terreno, das duas coordenadas do mapa; a perda de um modelo, de todos os
parâmetros dele. Ao longo do curso, quatro perguntas desse tipo ficaram pela
metade:

- Na lição de mínimos quadrados, a corretora achou a melhor reta para o preço
  de cinco apartamentos, $y = 5x + 50$, com soma dos quadrados dos erros igual
  a 1 400, por **projeção**. A lição avisou que uma rede neural não tem essa
  projeção pronta e precisa andar aos poucos na direção em que o erro
  diminui, uma direção que “se calcula com derivadas de funções de várias
  variáveis (o gradiente)”. Faltou essa derivada.
- Na lição de descida do gradiente do deep learning, o modelo do aquecedor
  tinha um parâmetro só, e cinco passos levaram a potência de 0 a
  $1{,}49996$ kW, quase no fundo $1{,}5$. A lição deixou para o Cálculo 2 o
  caso com muitos parâmetros e o **ponto de sela**, o parente do patamar de
  $x^3$ quando há várias direções.
- Na lição de matrizes, a camada $W\vec{x} + \vec{b}$ transformou a entrada
  $(2,\ 1,\ 3)$ na saída $(9,\ 2)$, e o texto disse que os pesos de $W$ não se
  escolhem à mão: são ajustados num treinamento “que usa cálculo de várias
  variáveis”. Faltou saber quanto o erro muda quando um peso só muda.
- Na lição de determinante, um retângulo de $0{,}1$ por $0{,}1$ no plano da
  distância e do ângulo, perto da distância 2, virou um pedaço do plano com
  área perto de $0{,}02$, e o fator de correção $r$ foi anunciado para “um
  curso de cálculo de várias variáveis”. Faltou mostrar de onde ele vem.

Este curso paga essas quatro promessas. A pergunta que organiza as dezenove
lições a seguir é:

> Como medir a variação de uma quantidade que **depende de várias outras**,
> como achar o ponto em que ela é a menor possível, e como somá-la sobre uma
> região do plano?

## O que vem antes

O Cálculo 2 refaz as ideias do Cálculo 1 com várias entradas, e usa os
vetores e as matrizes para arrumar as contas. Estas lições voltam o tempo
todo:

- Do [Cálculo 1](../calculo-1/): a derivada como inclinação e como taxa
  ([9.7 A derivada](../calculo-1/a-derivada)), as regras de derivação e a
  [9.11 Regra da cadeia](../calculo-1/regra-da-cadeia); o mínimo onde a
  derivada zera e o teste que decide
  ([9.17 Máximos e mínimos](../calculo-1/maximos-e-minimos),
  [9.20 Segunda derivada e concavidade](../calculo-1/segunda-derivada-e-concavidade));
  a integral como área e o teorema fundamental
  ([9.24 A integral definida](../calculo-1/a-integral-definida),
  [9.25 Teorema fundamental](../calculo-1/teorema-fundamental-do-calculo)).
  Toda derivada parcial é uma derivada do Cálculo 1, e toda integral dupla
  se calcula com duas integrais do Cálculo 1.
- Dos vetores, no fim da [Geometria](../../geometria/) (7.28 a 7.34): o
  [7.30 Módulo, direção e componentes](../../geometria/modulo-direcao-e-componentes),
  o [7.31 Produto escalar](../../geometria/produto-escalar), as
  [7.33 Retas com vetores](../../geometria/retas-com-vetores) e os
  [7.34 Vetores no espaço](../../geometria/vetores-no-espaco). O gradiente é
  um vetor, a inclinação numa direção é um produto escalar, e a rota de um
  drone é uma reta escrita com vetores.
- Da [Álgebra linear](../../algebra-linear/): a transposta e a camada
  $W\vec{x} + \vec{b}$ de [11.3 Matrizes](../../algebra-linear/matrizes), as
  [11.6 Transformações lineares](../../algebra-linear/transformacoes-lineares),
  o [11.7 Produto de matrizes](../../algebra-linear/produto-de-matrizes), o
  [11.9 Determinante](../../algebra-linear/determinante), os
  [11.11 Autovalores e autovetores](../../algebra-linear/autovalores-e-autovetores)
  e os [11.12 Mínimos quadrados](../../algebra-linear/minimos-quadrados). Na
  Parte II, a regra da cadeia vira um produto de matrizes; na Parte III, os
  autovalores dizem a curvatura de uma superfície; na Parte IV, o
  determinante diz quanto uma troca de coordenadas estica a área.

O que falta dessas bases é ensinado dentro do próprio curso, numa seção
própria da lição que precisa: a equação do plano no espaço (9.33), a curva
escrita como $(x(t),\ y(t))$ (9.34), o produto externo (9.38) e as
coordenadas polares (9.46; a 9.36 só usa $x = r\cos\theta$ e
$y = r\sen\theta$ para o radar, e a 9.46 ensina o sistema inteiro).

Para testar agora se a base está pronta, resolva as cinco perguntas rápidas
abaixo no papel antes de abrir cada resposta.

**1.** Derive $C(t) = 25 + 0{,}5t + 0{,}01t^2$ e calcule $C'(15)$.

<details>
<summary>Conferir</summary>

A derivada de uma constante é zero, a de $0{,}5t$ é $0{,}5$, e a de
$0{,}01t^2$ é $0{,}01 \times 2t = 0{,}02t$. Então

$$
C'(t) = 0{,}5 + 0{,}02t, \qquad C'(15) = 0{,}5 + 0{,}3 = 0{,}8.
$$

Essa função é o preço de uma corrida de 10 km que leva $t$ minutos, numa
tarifa com adicional de trânsito: $C(15) = 34{,}75$ reais. Na
[9.31 Derivadas parciais](./derivadas-parciais), a distância deixa de ser
fixa, e o $0{,}8$ vira a derivada do preço em relação ao tempo com a distância
parada: R\$ 0,80 por minuto a mais.

</details>

**2.** Se $u = 3t + 1$ e $y = u^2$, quanto vale $\frac{dy}{dt}$ em $t = 1$?

<details>
<summary>Conferir</summary>

Pela regra da cadeia, a taxa da composição é o produto das taxas das duas
etapas: $\frac{dy}{dt} = \frac{dy}{du} \times \frac{du}{dt} = 2u \times 3$.
Em $t = 1$, $u = 4$, e a taxa é $2 \times 4 \times 3 = 24$. Para conferir,
expanda: $y = (3t + 1)^2 = 9t^2 + 6t + 1$, cuja derivada $18t + 6$ vale 24 em
$t = 1$.

Aqui o $t$ chega ao $y$ por um caminho só, passando pelo $u$. Na
[9.34 Regra da cadeia com vários caminhos](./regra-da-cadeia-com-varios-caminhos),
ele chega por dois ao mesmo tempo, e as contribuições dos dois caminhos se
somam.

</details>

**3.** Ache o ponto em que $L(w) = 11w^2 - 33w + 24{,}772$ tem derivada zero,
o valor de $L$ nesse ponto, e diga se ele é mínimo ou máximo.

<details>
<summary>Conferir</summary>

A derivada é $L'(w) = 22w - 33$, que zera em $w = 1{,}5$. Nesse ponto,

$$
L(1{,}5) = 11 \times 2{,}25 - 33 \times 1{,}5 + 24{,}772 = 24{,}75 - 49{,}5 + 24{,}772 = 0{,}022.
$$

A segunda derivada é $L''(w) = 22 > 0$: a parábola tem a boca para cima, e
$w = 1{,}5$ é o mínimo. É a perda do modelo do aquecedor da lição
[1.2 Aprender com exemplos](../../../deep-learning/do-classico-a-rede-neural/aprender-com-exemplos),
com um parâmetro só. Com o segundo parâmetro $b$, ela vira uma superfície, e
esta parábola é a fatia $b = 0$ dela.

</details>

**4.** Para $\vec{u} = (3,\ 4)$ e $\vec{v} = (2,\ -1)$, calcule
$\lVert \vec{u} \rVert$, $\vec{u} \cdot \vec{v}$ e o vetor unitário na direção
de $\vec{u}$. Depois, calcule $W\vec{x} + \vec{b}$ para

$$
W = \begin{bmatrix} 1 & 0 & 2 \\ -1 & 3 & 1 \end{bmatrix}, \qquad
\vec{x} = \begin{bmatrix} 2 \\ 1 \\ 3 \end{bmatrix}, \qquad
\vec{b} = \begin{bmatrix} 1 \\ -2 \end{bmatrix}.
$$

<details>
<summary>Conferir</summary>

O módulo é $\lVert \vec{u} \rVert = \sqrt{3^2 + 4^2} = \sqrt{25} = 5$. O
produto escalar multiplica coordenada por coordenada e soma:
$\vec{u} \cdot \vec{v} = 3 \times 2 + 4 \times (-1) = 6 - 4 = 2$. O unitário
divide pelo módulo: $\frac{1}{5}(3,\ 4) = (0{,}6;\ 0{,}8)$, de módulo 1. Na
[9.35 Derivada direcional e gradiente](./derivada-direcional-e-gradiente), a
inclinação de uma superfície numa direção é o produto escalar do gradiente
com o unitário dessa direção.

No produto de matriz por vetor, cada linha de $W$ faz um produto escalar com
$\vec{x}$: a primeira dá $1 \times 2 + 0 \times 1 + 2 \times 3 = 8$, a
segunda dá $-1 \times 2 + 3 \times 1 + 1 \times 3 = 4$. Somando o viés,
$W\vec{x} + \vec{b} = (8 + 1,\ 4 - 2) = (9,\ 2)$. Na
[9.38 Gradiente em relação a uma matriz](./gradiente-em-relacao-a-uma-matriz),
essa camada erra o alvo, e a lição calcula quanto o erro muda com cada um dos
seis pesos.

</details>

**5.** Calcule $\int_0^3 (30 - x^2)\,dx$.

<details>
<summary>Conferir</summary>

Uma primitiva de $30 - x^2$ é $30x - \frac{x^3}{3}$. Pelo teorema
fundamental,

$$
\int_0^3 (30 - x^2)\,dx = \left(90 - \frac{27}{3}\right) - 0 = 90 - 9 = 81.
$$

Na [9.43 Integral dupla](./integral-dupla), a chuva numa fazenda é
$30 - x^2 - y^2$ milímetros, e esta integral é a área da fatia $y = 0$ da
superfície da chuva. Somar fatias como esta é o método da
[9.44 Integrais iteradas](./integrais-iteradas).

</details>

Se alguma dessas cinco respostas travou, releia a lição indicada antes de
avançar. O curso usa essas cinco contas o tempo todo.

## Três problemas que atravessam o curso

**A corrida.** Um aplicativo cobra $P(d, t) = 5 + 2d + 0{,}5t$ reais por uma
corrida de $d$ km que leva $t$ minutos. Duas corridas de 10 km custaram
R\$ 32,50 (15 minutos, rua livre) e R\$ 45,00 (40 minutos, trânsito parado):
a mesma distância, dois preços. O preço não é função da distância; é função
do **par** $(d,\ t)$. A Parte I escreve, desenha e lê essa função. A Parte II
pergunta quanto o preço sobe por minuto a mais, numa tarifa com adicional de
trânsito $0{,}01t^2$: R\$ 0,80 na corrida de 15 minutos e R\$ 1,30 na de 40.
E mostra por que somar as contribuições de cada entrada estima bem uma
corrida que mudou nas duas: de 10 km e 15 minutos para 11 km e 16 minutos, a
estimativa é R\$ 2,80 a mais, e a conta exata dá R\$ 2,81.

**O aquecedor.** O modelo do aquecedor ganha um segundo parâmetro, e a perda
vira uma função de duas variáveis:

$$
L(w, b) = 11w^2 + 6wb + b^2 - 33w - 9{,}04b + 24{,}772.
$$

Ela aparece primeiro como superfície (9.29), e o mapa de curvas de nível de
uma perda assim é feito de elipses (9.30). O gradiente igual a zero acha o fundo $(1{,}47;\ 0{,}11)$, com perda $0{,}0198$
(9.37); a hessiana mede a curvatura em cada direção (9.39) e garante que esse
fundo é o mínimo (9.40). A descida do gradiente parte da origem, onde
$L = 24{,}772$, e chega ao mesmo fundo sem resolver nenhum sistema, desde que
a taxa respeite a direção mais curva da superfície (9.41).

**A chuva.** Uma tempestade deixou $f(x, y) = 30 - x^2 - y^2$ milímetros de
chuva numa fazenda de 3 km por 2 km. Multiplicar uma chuva “típica” pela
área dá 141 com a média dos quatro cantos e $160{,}5$ com o pluviômetro do
centro. A Parte IV soma todas as alturas sobre o retângulo e chega ao valor
exato, 154 (cada unidade de milímetro vezes km² são 1 000 m³ de água), e
depois troca o retângulo por regiões curvas e redondas.

Ao longo do curso, cada lição responde a uma pergunta concreta:

| Pergunta | Lição que responde |
|---|---|
| Se o preço depende da distância e do tempo, como se escreve, se desenha e se lê essa função? | Funções de várias variáveis; Curvas de nível |
| Com a distância parada, quanto o preço sobe por minuto a mais? | Derivadas parciais |
| Que número combina com os vizinhos na célula da origem de uma planilha? | Limite e continuidade |
| Por que somar a contribuição de cada entrada estima bem uma mudança nas duas? | Plano tangente |
| A leitura do termômetro de um drone em voo está subindo ou descendo, e a que ritmo? | Regra da cadeia com vários caminhos |
| Na neblina, para que lado o morro sobe mais depressa? | Derivada direcional e gradiente |
| Quando um radar erra um pouco na distância e no ângulo, para onde vai o ponto na tela? | Matriz jacobiana |
| Qual é o vetor das derivadas da soma dos quadrados dos erros, e onde ele zera? | Gradiente em relação a um vetor |
| Quanto muda a perda de uma camada quando só um dos seis pesos muda? | Gradiente em relação a uma matriz |
| Um erro de 0,1 em qual parâmetro custa mais caro? | Segunda ordem e hessiana |
| Num terreno dado por uma fórmula, onde ficam os cumes, os vales e as passagens? | Pontos críticos |
| Que taxas levam a descida do gradiente até o mínimo de uma perda com dois parâmetros? | Descida do gradiente |
| Qual caixa sem tampa feita com 1 200 cm² de papelão tem o maior volume? | Multiplicadores de Lagrange |
| Quanta água caiu numa fazenda com a chuva variando de ponto para ponto? | Integral dupla; Integrais iteradas |
| Quantos litros cabem num lago de borda curva? | Integrais em regiões gerais |
| Quanta chuva um radar, que mede distância e ângulo, registrou num disco de 4 km, e qual é a área de cada célula dele? | Coordenadas polares |
| Quantas pessoas moram num bairro cercado de avenidas diagonais, e quanto uma troca de variáveis estica cada pedacinho de área? | Mudança de variáveis |

Antes de escolher uma ferramenta, diga em palavras o que a pergunta quer. Se
ela quer saber quanto a saída muda quando as entradas mudam um pouco, use as
**derivadas** da Parte II. Se quer o melhor ponto, livre ou preso a uma
restrição, use a **otimização** da Parte III. Se quer o total acumulado sobre
uma região do plano, use a **integral dupla** da Parte IV.

## Para que isso serve?

- **Preços e custos com várias entradas.** Na tarifa com adicional de
  trânsito, o minuto a mais custa R\$ 0,80 numa corrida de 15 minutos e
  R\$ 1,30 numa de 40: a derivada parcial dá o custo marginal de cada
  entrada, com as outras paradas.
- **Mapas e terrenos.** Num mapa de curvas de nível, o gradiente aponta para
  onde o terreno sobe mais depressa e é perpendicular à curva. A hessiana
  separa cume, fundo de vale e passagem. E o cume não é necessariamente o
  ponto mais alto: no parque da 9.40, o cume fica a 40 m acima da sede, e o
  ponto mais alto, a uns 81 m, está num canto da borda.
- **Projeto com restrição.** Entre as caixas sem tampa de base quadrada
  feitas com $1\,200\text{ cm}^2$ de papelão, a de maior volume tem base de
  20 cm por 20 cm e 10 cm de altura, com $4\,000\text{ cm}^3$. Os
  multiplicadores de Lagrange acham esse ponto sem isolar nenhuma letra, e o
  multiplicador $\lambda = 5$ diz que cada centímetro quadrado a mais de
  papelão rende cerca de $5\text{ cm}^3$ a mais no melhor volume.
- **Volumes e totais.** A água que caiu na fazenda, a areia numa baia, a
  água num lago de borda curva: alturas que variam sobre o chão, somadas pela
  integral dupla.
- **Probabilidade.** A integral de Gauss,
  $\int_{-\infty}^{+\infty} e^{-x^2}\,dx = \sqrt{\pi}$, em que a primitiva
  de $e^{-x^2}$ não se escreve com as funções conhecidas, sai de elevar a integral ao quadrado e passar para
  coordenadas polares (9.46). Ela é a base da
  [distribuição normal](../../probabilidade-e-estatistica/probabilidade/distribuicao-normal).

O uso que motivou este curso é o **treino de redes neurais**. A perda de uma
rede depende de milhões de pesos, e treinar é andar contra o gradiente dela,
um passo de cada vez. A trilha de
[deep learning](../../../deep-learning/) faz isso com um parâmetro só na
lição [1.3 Descida do gradiente](../../../deep-learning/do-classico-a-rede-neural/descida-do-gradiente).
Com dois parâmetros, a mesma receita (partir da origem e dar cinco passos com
taxa $0{,}04$) para em $(1{,}3986;\ 0{,}3678)$, com perda $0{,}0319$, a uns
$0{,}27$ do fundo; a 9.41 explica por quê, com a curvatura da hessiana. E a conta que
calcula o gradiente de uma rede, a retropropagação, é a regra da cadeia com
vários caminhos (9.34), arrumada em produtos de matrizes (9.36) e aplicada
aos pesos de cada camada (9.38). O deep learning é um dos usos, ao lado da
economia, da geografia e da física: a matemática deste curso vale por si.

## Roteiro das páginas

O curso tem quatro partes. A primeira mostra o que é uma função de várias
variáveis e como desenhá-la. A segunda mede a variação: as derivadas
parciais, o gradiente, a jacobiana e as derivadas em relação a vetores e
matrizes. A terceira usa as derivadas para achar o melhor ponto. A quarta
soma sobre regiões e chega à integral dupla.

### Parte I: Funções de várias variáveis

- [9.29 Funções de várias variáveis](./funcoes-de-varias-variaveis): a
  entrada vira um par de números, e a mesma função aparece como fórmula,
  tabela de dupla entrada e superfície no espaço.
- [9.30 Curvas de nível](./curvas-de-nivel): o mapa topográfico guarda a
  superfície num papel plano, juntando os pontos de mesma altura.

### Parte II: Derivadas

- [9.31 Derivadas parciais](./derivadas-parciais): congele todas as entradas
  menos uma e derive como no Cálculo 1.
- [9.32 Limite e continuidade](./limite-e-continuidade): com duas entradas,
  há infinitos caminhos até um ponto, e o limite precisa dar o mesmo valor
  por todos.
- [9.33 Plano tangente](./plano-tangente-e-diferenciabilidade): de perto, uma
  superfície lisa parece um plano, e “diferenciável” diz quando isso vale.
- [9.34 Regra da cadeia com vários caminhos](./regra-da-cadeia-com-varios-caminhos):
  um produto de derivadas por caminho, e os caminhos somados.
- [9.35 Derivada direcional e gradiente](./derivada-direcional-e-gradiente):
  as parciais formam um vetor, que aponta para onde a função sobe mais
  depressa.
- [9.36 Matriz jacobiana](./matriz-jacobiana): com várias saídas, as
  parciais formam uma tabela, e a regra da cadeia vira produto de matrizes.
- [9.37 Gradiente em relação a um vetor](./gradiente-em-relacao-a-um-vetor):
  quatro regras que cobrem quase todas as contas com vetores, e as equações
  normais dos mínimos quadrados pela derivada.
- [9.38 Gradiente em relação a uma matriz](./gradiente-em-relacao-a-uma-matriz):
  a derivada da perda em relação aos pesos de uma camada, uma tabela do
  formato da matriz de pesos.
- [9.39 Segunda ordem e hessiana](./derivadas-de-segunda-ordem-e-hessiana):
  derivar duas vezes dá a tabela das curvaturas, e com ela a aproximação de
  segunda ordem.

### Parte III: Otimização

- [9.40 Pontos críticos](./pontos-criticos): onde o gradiente é nulo, a
  hessiana separa mínimo, máximo e sela.
- [9.41 Descida do gradiente](./descida-do-gradiente): passos contra o
  gradiente, e a taxa que a curvatura permite.
- [9.42 Multiplicadores de Lagrange](./multiplicadores-de-lagrange): com uma
  restrição, o melhor ponto está onde a curva de nível encosta na restrição.

### Parte IV: Integrais duplas

- [9.43 Integral dupla](./integral-dupla): somar alturas sobre um retângulo
  dá o volume embaixo da superfície, como a integral simples dá a área
  embaixo da curva.
- [9.44 Integrais iteradas](./integrais-iteradas): somar fatia por fatia,
  com duas integrais do Cálculo 1, e o teorema de Fubini, que garante que,
  com a função contínua no retângulo, a ordem não muda o resultado.
- [9.45 Integrais em regiões gerais](./regioes-gerais): quando a região não
  é um retângulo, os limites de dentro dependem da variável de fora.
- [9.46 Coordenadas polares](./coordenadas-polares): em regiões redondas, a
  fatia natural é um anel, e o pedacinho de área é $r\,dr\,d\theta$.
- [9.47 Mudança de variáveis](./mudanca-de-variaveis): numa troca de
  coordenadas, cada pedacinho de área estica pelo fator
  $\lvert \det J \rvert$, e as polares são um caso particular.

## Como estudar este curso

Três recomendações ajudam a manter o passo firme:

- **Confira cada derivada com um número.** A 9.31 ensina a conferir uma
  parcial somando um $h$ pequeno numa entrada só. Na tarifa com adicional de
  trânsito, $\frac{Q(10;\ 15{,}001) - Q(10, 15)}{0{,}001} \approx 0{,}80001$,
  bem perto do $0{,}8$ da conta à mão. A 9.37 refina essa conferência com a
  diferença central, coordenada por coordenada, que passa a conferir as
  contas com vetores e matrizes.
- **Desconfie das frases que valiam com uma entrada.** Muitas ficam falsas
  com duas. As parciais existirem num ponto não garante que a função seja
  contínua ali (9.31). Muitos caminhos com o mesmo limite não provam que o
  limite existe (9.32). Gradiente nulo não quer dizer mínimo (9.35 e 9.40).
  Cada lição diz a hipótese de cada teorema; leia-a junto com o teorema.
- **Nas contas com matrizes, confira o formato antes dos números.** Um
  gradiente em relação a uma matriz de $2 \times 3$ tem de ser $2 \times 3$,
  e só uma ordem dos fatores dá esse formato (9.38). Mas o formato não acha
  um sinal trocado nem um 2 esquecido: para isso, a diferença central.

## O que vem depois

Este curso termina onde três blocos do currículo começam. O primeiro já foi
escrito; os outros ainda não:

- **Probabilidade e estatística.** Uma densidade de duas variáveis é uma
  superfície, e a chance de cair numa região é a integral dupla sobre ela
  ([12.13](../../probabilidade-e-estatistica/probabilidade/distribuicao-conjunta)).
  A integral de Gauss da 9.46 abre a
  [distribuição normal](../../probabilidade-e-estatistica/probabilidade/distribuicao-normal),
  e a mudança de variáveis da 9.47 diz como uma densidade muda quando se
  trocam as coordenadas
  ([12.15](../../probabilidade-e-estatistica/probabilidade/normal-multivariada)).
  A estatística, que usa os dados, ainda não existe.
- **Otimização.** A 9.41 só garante a convergência da descida numa perda
  quadrática. O estudo geral (funções convexas, quando a descida converge e
  com que velocidade, as variantes que os treinos usam) é um bloco próprio.
- **Cálculo 3.** Já existe: a [integração por partes](../calculo-3/integracao-por-partes),
  as [integrais impróprias](../calculo-3/integrais-improprias), que a 9.46 usa
  só com um aviso, as sequências e as séries, até a série de Taylor. Ficam
  para depois as frações parciais e as séries de potências em geral.

As integrais triplas seguem o mesmo padrão da integral dupla, com uma fatia a
mais. As integrais ao longo de curvas e de superfícies, com os teoremas de
Green, Stokes e Gauss, formam o cálculo vetorial, um curso à parte.

Na trilha de deep learning, a partir da lição 1.5, Regressão logística, as
lições usam o gradiente de funções de várias variáveis, e a lição 1.10,
Retropropagação, encadeia as regras da 9.34 e da 9.38 camada por camada.

Para dar o primeiro passo, siga para
[9.29 Funções de várias variáveis](./funcoes-de-varias-variaveis).
