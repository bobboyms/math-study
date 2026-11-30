# Plano de implementação: Cálculo 2 (funções de várias variáveis)

Este documento planeja o segundo curso do capítulo **9. Cálculo** da trilha
de matemática. Ele não é conteúdo do site: fica fora de `docs/` e não
participa do build. Serve de roteiro para quem escreve as lições, uma a uma,
seguindo **só a skill `tutor-matematica`** (a `tutor-deep-learning` vale apenas
para `docs/deep-learning/`).

Data do plano: 29 de novembro de 2026. Revisado em 30 de novembro de 2026:
entram as lições 9.37 e 9.38 (gradiente em relação a vetores e a matrizes,
o cálculo matricial que o deep learning usa), e as lições seguintes andam
duas casas.

## 1. Por que este curso, e por que agora

O Cálculo 1 do curso é todo de uma variável. Duas coisas pedem o passo
seguinte:

- **a própria matemática.** Quase toda quantidade real depende de várias
  outras: o lucro depende do preço e da propaganda, a temperatura depende da
  posição no mapa, o volume de uma caixa depende de três medidas. O Cálculo 1
  sabe perguntar “quanto muda a saída quando a entrada muda”, mas só para uma
  entrada;
- **a trilha de deep learning.** A perda de uma rede depende de milhões de
  pesos. O capítulo 1 da trilha (`planos/deep-learning-modulo-1.md`) precisa
  de derivada parcial, gradiente e regra da cadeia com vários caminhos antes
  da lição 1.5. O usuário decidiu (29/11/2026) que essa matemática é escrita
  aqui, na trilha de matemática, e não dentro das lições de deep learning.

O deep learning entra nas lições como **um dos usos**, ao lado de economia,
geografia e física, nunca como a razão de ser da matemática (objetivo duplo
do curso).

## 2. O nome “Cálculo 2”, e o que muda no texto existente

Quatro passagens do Cálculo 1 anunciam um “Cálculo 2” com técnicas de
integração (partes, frações parciais), integrais impróprias e séries:
`calculo-1/index.md` (seção O que vem depois), `calculo-1/25-primitivas-e-substituicao.mdx`
(três menções) e `calculo-1/26-area-entre-curvas.mdx` (seção O fim do
capítulo). Esse é o programa do Calculus II americano.

**Decisão deste plano:** o Cálculo 2 do curso é o de **várias variáveis**,
como em vários programas brasileiros, porque é ele que o curso precisa
primeiro. Técnicas de integração, integrais impróprias e séries passam a ser
anunciadas como um curso seguinte (Cálculo 3). As quatro passagens recebem um
ajuste de diff mínimo na fase de costura (seção 8). Se o usuário preferir o
contrário (manter o nome antigo e chamar este curso de Cálculo 3), só a
numeração dos rótulos e as quatro passagens mudam; o conteúdo deste plano
fica igual.

## 3. Escopo e o que fica de fora

Entra: funções de várias variáveis e curvas de nível; derivadas parciais;
limite, continuidade e diferenciabilidade; plano tangente; regra da cadeia com
vários caminhos; derivada direcional e gradiente; jacobiana; gradiente em
relação a vetores e a matrizes; derivadas de
segunda ordem e hessiana; pontos críticos e o teste da segunda derivada;
descida do gradiente em várias variáveis; multiplicadores de Lagrange;
integrais duplas, coordenadas polares e mudança de variáveis.

Fica de fora: integrais triplas (o padrão da dupla generaliza, e o curso diz
isso em uma frase); integrais de linha e de superfície, teoremas de Green,
Stokes e Gauss (cálculo vetorial, um curso à parte); convexidade e teoria de
convergência da descida do gradiente em geral (bloco de otimização, que fica
pendente); demonstrações com $\varepsilon$ e $\delta$ em duas variáveis.

Mesmo critério do Cálculo 1: **profundidade em menos lições vale mais que
cobertura**, uma ideia central por página.

## 4. Estrutura de arquivos

```
docs/matematica/calculo/calculo-2/
  index.md                                         9.28  Roteiro do Cálculo 2
  01-funcoes-de-varias-variaveis.mdx               9.29  Funções de várias variáveis
  02-curvas-de-nivel.mdx                           9.30  Curvas de nível
  03-derivadas-parciais.mdx                        9.31  Derivadas parciais
  04-limite-e-continuidade.mdx                     9.32  Limite e continuidade
  05-plano-tangente-e-diferenciabilidade.mdx       9.33  Plano tangente
  06-regra-da-cadeia-com-varios-caminhos.mdx       9.34  Regra da cadeia com vários caminhos
  07-derivada-direcional-e-gradiente.mdx           9.35  Derivada direcional e gradiente
  08-matriz-jacobiana.mdx                          9.36  Matriz jacobiana
  09-gradiente-em-relacao-a-um-vetor.mdx           9.37  Gradiente em relação a um vetor
  10-gradiente-em-relacao-a-uma-matriz.mdx         9.38  Gradiente em relação a uma matriz
  11-derivadas-de-segunda-ordem-e-hessiana.mdx     9.39  Segunda ordem e hessiana
  12-pontos-criticos.mdx                           9.40  Pontos críticos
  13-descida-do-gradiente.mdx                      9.41  Descida do gradiente
  14-multiplicadores-de-lagrange.mdx               9.42  Multiplicadores de Lagrange
  15-integral-dupla.mdx                            9.43  Integral dupla
  16-integrais-iteradas.mdx                        9.44  Integrais iteradas
  17-regioes-gerais.mdx                            9.45  Integrais em regiões gerais
  18-coordenadas-polares.mdx                       9.46  Coordenadas polares
  19-mudanca-de-variaveis.mdx                      9.47  Mudança de variáveis
```

Ids: `matematica/calculo/calculo-2/derivadas-parciais`, e assim por diante. A
numeração continua a do capítulo 9 (o Cálculo 1 vai de 9.1 a 9.27). Na
barra lateral, “9. Cálculo” ganha a categoria “Cálculo 2”, ao lado da
“Cálculo 1”. Como no Cálculo 1, o índice é o 9.28, e o arquivo `NN-...` é
a lição 9.(NN+28).

## 5. Notação nova

Registrar no `CLAUDE.md`, seção Notação da casa, na fase 0.

| Escreva | Significado | Primeira vez |
|---|---|---|
| `f(x, y)`, `f(x_1, \ldots, x_n)` | função de várias variáveis | 9.29 |
| `\frac{\partial f}{\partial x}` (principal) e `f_x` (abreviada) | derivada parcial | 9.31 |
| `\nabla f(x, y)` | gradiente; é um vetor, e por tradição se escreve **sem seta**: a lição diz isso | 9.35 |
| `D_{\vec{u}} f` | derivada direcional na direção do vetor unitário $\vec{u}$ | 9.35 |
| `J` (ou `J_f`) | matriz jacobiana | 9.36 |
| `\nabla_{\vec{x}} f` | gradiente em relação ao vetor $\vec{x}$, quando a função tem mais de uma entrada vetorial | 9.37 |
| `\vec{u}\,\vec{v}^{\mathsf{T}}` | produto externo: coluna vezes linha, dá uma matriz | 9.38 |
| `\frac{\partial L}{\partial W}` | gradiente em relação à matriz $W$, do mesmo formato de $W$ | 9.38 |
| `H` (ou `H_f`) | matriz hessiana | 9.39 |
| `\frac{\partial^2 f}{\partial x \partial y}` e `f_{xy}` | derivada de segunda ordem mista | 9.39 |
| `\iint_R f(x, y)\,dA` | integral dupla, com `\,` antes de `dA` | 9.43 |
| `(r, \theta)` | coordenadas polares | 9.46 |

Pontos escritos como na casa: `(3,\ 4)` e `(0{,}6;\ 0{,}8)`. O gradiente num
ponto é um vetor de coordenadas, escrito com a mesma convenção.

## 6. O que vem antes

O curso inteiro se apoia em quatro blocos já escritos:

| Bloco | Lições |
|---|---|
| derivada de uma variável, regras, cadeia | 9.7 a 9.14 |
| máximos, mínimos, segunda derivada | 9.16, 9.17, 9.20 |
| integral definida, teorema fundamental, substituição | 9.23 a 9.27 |
| vetores, produto escalar, vetores no espaço | 7.28 a 7.34 |
| produto de matrizes, determinante, autovalores | 11.7, 11.9, 11.11 |
| transposta, camada $W\vec{x} + \vec{b}$, mínimos quadrados | 11.3, 11.12 |

Há três lacunas de pré-requisito e uma retomada, cada uma resolvida dentro da lição que
precisa dela, numa seção própria (não é matemática de outro curso, é parte
deste):

- **equação do plano** no espaço (o curso tem retas com vetores, 7.33, e
  vetores no espaço, 7.34, mas não o plano): ensinada na 9.33;
- **coordenadas polares** (o curso tem a forma $r(\cos\theta, \sen\theta)$ do
  ciclo trigonométrico, mas não o sistema de coordenadas): ensinadas na 9.46;
- **parametrizar uma curva** $t \mapsto (x(t), y(t))$: retomada de retas com
  vetores (7.33) e apresentada como generalização na 9.34;
- **produto externo** $\vec{u}\,\vec{v}^{\mathsf{T}}$ (aparece na 11.13 como
  “camada de posto 1”, mas sem o papel de gradiente): retomado em seção própria
  na 9.38.

## 7. As lições

Cada bloco diz a ideia central, o motivador sugerido, o que reativar, o
conteúdo, os erros comuns e **os pontos de precisão** (seção Precisão
matemática da skill), que são o risco principal deste curso: muitas frases
verdadeiras numa variável ficam falsas em duas.

### 9.28 Roteiro do Cálculo 2 (`index.md`)

A pergunta do curso: como medir a variação de uma quantidade que depende de
várias outras? Reativação do Cálculo 1 (derivada como inclinação, regra da
cadeia, mínimo onde a derivada zera, integral como área) e de vetores
(produto escalar, módulo). Roteiro das quatro partes. Um parágrafo sobre os
usos, um deles o treino de redes neurais, com link para a trilha de deep
learning.

### Parte I: funções de várias variáveis

**9.29 Funções de várias variáveis.** Ideia: a entrada passa a ser um par (ou
uma lista) de números, e a saída continua um número. Motivador: o preço de
uma corrida depende da distância e do tempo. Três representações, cada uma
com figura: tabela de dupla entrada, superfície no espaço (gráfico
$z = f(x, y)$, interativo e girável), e a fórmula. Domínio em duas variáveis
(região do plano, com contraexemplo $\sqrt{1 - x^2 - y^2}$). Fatiar a
superfície com $y$ fixo dá uma função de uma variável: a ponte para a 9.31.
Uso: perda de um modelo com dois parâmetros como superfície.

**9.30 Curvas de nível.** Ideia: o mapa topográfico desenha a superfície no
plano, juntando os pontos de mesma altura. Motivador: mapa de uma trilha com
curvas de altitude. Curvas próximas significam subida íngreme. Exemplos:
círculos ($x^2 + y^2$), retas ($2x + 3y$), elipses (perda de mínimos
quadrados), hipérboles ($xy$, a sela vista de cima). Precisão: duas curvas de
nível de valores diferentes nunca se cruzam (cada ponto tem uma altura só).

### Parte II: derivadas

**9.31 Derivadas parciais.** Ideia: congele todas as entradas menos uma e
derive como no Cálculo 1. Motivador: o preço da corrida, quanto sobe por
minuto a mais com a distância fixa. Animação do corte da superfície por um
plano vertical, com a tangente da fatia. Definição por limite (um $h$ numa
coordenada só), cálculo com as regras do Cálculo 1 tratando a outra letra
como constante, conferência numérica com $h$ pequeno. Erros comuns:
derivar a “constante” $y$ como se fosse variável; esquecer que
$\frac{\partial}{\partial x}(x^2 y) = 2xy$ e não $2x$. Precisão: as parciais
existirem num ponto **não** garante continuidade ali (contraexemplo
$f(x, y) = \frac{xy}{x^2 + y^2}$ fora da origem, $f(0, 0) = 0$: as duas
parciais na origem valem 0, e a função não é contínua). Anunciar que isso é
resolvido na 9.33.

**9.32 Limite e continuidade.** Ideia: em duas variáveis, há infinitos
caminhos para chegar a um ponto, e o limite precisa dar o mesmo valor por
todos. Motivador: chegar à origem pelas retas $y = mx$ no exemplo
$\frac{xy}{x^2 + y^2}$ dá $\frac{m}{1 + m^2}$, um valor por reta. Ferramentas
práticas: continuidade de somas, produtos e composições (como no Cálculo 1);
dois caminhos com limites diferentes provam que o limite não existe.
Precisão: testar muitos caminhos e achar o mesmo valor **não** prova que o
limite existe (contraexemplo $\frac{x^2 y}{x^4 + y^2}$: dá 0 por toda reta e
$\frac{1}{2}$ pela parábola $y = x^2$). Para provar que existe, a lição usa o
confronto (9.6) com uma desigualdade, num exemplo.

**9.33 Plano tangente e diferenciabilidade.** Ideia: perto de um ponto, uma
superfície suave parece um plano, como uma curva suave parece uma reta.
Seção própria para a equação do plano (lacuna da seção 6). As duas tangentes
das fatias (9.31) determinam o plano
$z = f(a, b) + f_x(a, b)(x - a) + f_y(a, b)(y - b)$. Aproximação linear com
exemplo numérico. Diferenciável: o erro da aproximação some mais rápido que a
distância ao ponto (definição completa, com a tradução). Teorema: parciais
contínuas numa vizinhança implicam diferenciável (com a hipótese; a recíproca
é falsa, e a lição não a afirma). Diferenciável implica contínua. O
contraexemplo da 9.31 mostra que parciais existentes não bastam.

**9.34 Regra da cadeia com vários caminhos.** Ideia: quando a saída depende
da entrada por vários caminhos, some a contribuição de cada caminho, e cada
contribuição é um produto de derivadas, como no Cálculo 1. Motivador: a
temperatura que um drone mede depende da posição, e a posição depende do
tempo. Árvore de dependências desenhada e animada (o sinal percorrendo cada
caminho). Primeiro $z = f(x(t), y(t))$, depois $z = f(x(s, t), y(s, t))$.
Conferência numérica com a função composta derivada direto. Esta é a lição de
que a retropropagação depende: o “Uso” mostra uma conta com dois caminhos que
se somam. Hipótese: $f$ diferenciável (9.33) e as funções internas
deriváveis; contraexemplo de por que a hipótese importa, se couber em poucas
linhas.

**9.35 Derivada direcional e gradiente.** Ideia: o gradiente junta as parciais
num vetor, e esse vetor aponta para onde a função sobe mais depressa.
Motivador: no mapa topográfico (9.30), que direção sobe mais rápido a partir
de onde você está? Derivada direcional como inclinação andando na direção
$\vec{u}$ unitário. Com $f$ diferenciável, $D_{\vec{u}} f = \nabla f \cdot \vec{u}$
(produto escalar, 7.31), e pela fórmula do cosseno o máximo é na direção de
$\nabla f$, com valor $\lVert \nabla f \rVert$. O gradiente é perpendicular à
curva de nível (figura interativa: arrastar o ponto no mapa). Precisão: a
fórmula do produto escalar exige diferenciabilidade (contraexemplo em que
todas as derivadas direcionais existem e a fórmula falha, se couber; senão,
a hipótese escrita e a referência à 9.33); gradiente nulo não quer dizer
mínimo. Notação: $\nabla f$ é vetor e se escreve sem seta.

**9.36 Matriz jacobiana.** Ideia: quando a saída também é uma lista, as
derivadas parciais formam uma tabela, e a regra da cadeia vira produto de
matrizes. Motivador: converter coordenadas, ou uma camada que transforma dois
números em dois números. A jacobiana como a melhor aproximação linear (a
transformação linear da 11.6). Cadeia: $J_{g \circ f} = J_g J_f$, ligada ao
produto de matrizes da 11.7, com conferência numérica. Uso: a retropropagação
multiplica jacobianas da saída para a entrada.

**9.37 Gradiente em relação a um vetor.** Ideia: quando a entrada é um vetor
$\vec{x}$ de $\mathbb{R}^n$ e a saída é um número, o gradiente é um vetor do
mesmo formato de $\vec{x}$, e quatro regras cobrem quase todas as contas.
Motivador: o total de uma compra é $\vec{p} \cdot \vec{q}$ (preços e
quantidades, 7.31); uma unidade a mais do item $i$ soma $p_i$ ao total, então
o gradiente em relação a $\vec{q}$ é $\vec{p}$. Reativar: 9.31, 9.35, 11.3
(transposta), 11.7, 11.12. Cada regra é deduzida primeiro coordenada por
coordenada, com $n = 2$ escrito por extenso, depois com somatório para $n$
qualquer, e só então enunciada na forma de vetor:
$\nabla(\vec{a} \cdot \vec{x}) = \vec{a}$;
$\nabla \lVert \vec{x} \rVert^2 = 2\vec{x}$;
$\nabla(\vec{x}^{\mathsf{T}} A \vec{x}) = (A + A^{\mathsf{T}})\vec{x}$, que vira
$2A\vec{x}$ quando $A$ é simétrica;
$\nabla \lVert \vec{b} - A\vec{x} \rVert^2 = 2A^{\mathsf{T}}(A\vec{x} - \vec{b})$.
A última, igualada a zero, dá as equações normais
$A^{\mathsf{T}}A\vec{x} = A^{\mathsf{T}}\vec{b}$: o resultado da 11.12 pelo
outro caminho (lá a projeção, aqui a derivada), como a lição 1.2 do deep
learning faz com um parâmetro só. Ligação com a 9.36: a jacobiana de uma
função de saída numérica é uma linha $1 \times n$, e o gradiente é a
transposta dela. Os livros usam as duas arrumações (gradiente em coluna ou em
linha); a lição fixa a coluna e avisa que a outra existe, porque o aluno vai
encontrá-la nos artigos. Conferência numérica de cada regra por diferença
central em cada coordenada. Erros comuns: esquecer o fator 2 ou o sinal;
escrever $2A\vec{x}$ para $A$ não simétrica; tratar o gradiente como linha
num lugar e como coluna no outro e chegar a um produto de formatos
incompatíveis. Precisão: “o gradiente tem o formato da entrada” é uma
convenção, não um teorema, e só faz sentido quando a saída é um número.

**9.38 Gradiente em relação a uma matriz.** Ideia: quando o parâmetro é uma
matriz $W$ e a saída é um número $L$, o gradiente
$\frac{\partial L}{\partial W}$ é uma matriz do mesmo formato de $W$, com a
derivada parcial em relação à entrada $w_{ij}$ na casa $(i, j)$. Motivador: a
camada $\vec{z} = W\vec{x} + \vec{b}$ da 11.3, com $W$ de $2 \times 3$, e uma
perda $L$ calculada a partir de $\vec{z}$: quanto muda $L$ se só o peso
$w_{12}$ mudar? Seção própria para o **produto externo**
$\vec{u}\,\vec{v}^{\mathsf{T}}$ (lacuna da seção 6): coluna vezes linha, pelo
produto de matrizes da 11.7, dá uma tabela com $u_i v_j$ na casa $(i, j)$;
contraste com $\vec{u}^{\mathsf{T}}\vec{v}$, linha vezes coluna, que dá um
número (o produto escalar). Conteúdo: chamando de $\vec{g}$ o gradiente de
$L$ em relação a $\vec{z}$, as três regras da camada, cada uma deduzida
entrada por entrada com a regra da cadeia (9.34):
$\frac{\partial L}{\partial W} = \vec{g}\,\vec{x}^{\mathsf{T}}$,
$\frac{\partial L}{\partial \vec{b}} = \vec{g}$ e
$\frac{\partial L}{\partial \vec{x}} = W^{\mathsf{T}}\vec{g}$. Por que a
transposta aparece: $w_{ij}$ liga a entrada $j$ à saída $i$, e voltar da
saída para a entrada percorre essas ligações no sentido contrário. Exemplo
central, com números pequenos feitos à mão: o gradiente de
$\lVert \vec{y} - W\vec{x} \rVert^2$ em relação a $W$, que é
$2(W\vec{x} - \vec{y})\,\vec{x}^{\mathsf{T}}$; é o critério de “pronto” do
Módulo 0 do documento de referência do deep learning. Regra de bolso para
conferir: o formato. $\frac{\partial L}{\partial W}$ tem de ser $2 \times 3$,
$\vec{g}$ é $2 \times 1$, $\vec{x}^{\mathsf{T}}$ é $1 \times 3$, e só uma
ordem dá $2 \times 3$. Conferência numérica por diferença central em cada uma
das seis entradas. Com vários exemplos nas colunas de uma matriz $X$, a soma
dos produtos externos vira um produto de matrizes, $G X^{\mathsf{T}}$, em uma
frase e um exemplo. Erros comuns: $\vec{x}\,\vec{g}^{\mathsf{T}}$ no lugar de
$\vec{g}\,\vec{x}^{\mathsf{T}}$; $W\vec{g}$ no lugar de $W^{\mathsf{T}}\vec{g}$.
Precisão: conferir o formato acha muitos erros, mas não prova que a conta
está certa (um fator ou um sinal errado passa), e a lição manda conferir com
a diferença central; a derivada de uma saída **vetorial** em relação a uma
matriz seria uma tabela de três índices, e a lição diz que nunca precisa dela
porque a perda é um número: é por isso que a retropropagação só multiplica
vetor por jacobiana. Uso: uma camada inteira, para a frente e para trás, com
números; a lição 1.14 do deep learning (a rede com arrays do NumPy) usa
exatamente estas três regras.

**9.39 Derivadas de segunda ordem e hessiana.** Ideia: derivar duas vezes dá
quatro derivadas em duas variáveis, e elas descrevem a curvatura. Teorema de
Schwarz (Clairaut): com as segundas derivadas contínuas, $f_{xy} = f_{yx}$
(hipótese escrita; a lição não mostra o contraexemplo patológico, só diz que
existe). A hessiana como tabela simétrica; aproximação de segunda ordem
(retomando a segunda derivada da 9.20).

### Parte III: otimização

**9.40 Pontos críticos.** Ideia: onde o gradiente é nulo, a função pode ter
mínimo, máximo ou sela, e a hessiana decide. Motivador: o fundo de um vale, o
topo de um morro e uma sela de cavalo no mesmo mapa. Teste da segunda
derivada com $D = f_{xx} f_{yy} - f_{xy}^2$ (o determinante da hessiana,
11.9): $D > 0$ e $f_{xx} > 0$ é mínimo local; $D > 0$ e $f_{xx} < 0$, máximo
local; $D < 0$, sela; $D = 0$, o teste não decide (exemplos $x^4 + y^4$ e
$x^4 - y^4$, os dois com $D = 0$ na origem, um mínimo e outro sela). Ligação
com os autovalores da hessiana (11.11). Precisão: local não é global;
gradiente nulo é necessário (para diferenciável, no interior do domínio), não
suficiente.

**9.41 Descida do gradiente.** Ideia: dê um passo contra o gradiente, porque
ele é a direção de maior subida (9.35). Motivador e exemplo trabalhado: o
ajuste de reta com dois parâmetros, os dados da tomada inteligente do plano
de deep learning (horas 1 a 5; consumo 1,7; 2,8; 4,6; 6,1; 7,4), com a perda
média quadrática $L(w, b) = \frac{1}{5}\sum_{i=1}^{5}(wx_i + b - y_i)^2$.
Números conferidos com Python:

- $L(w, b) = 11w^2 + 6wb + b^2 - 33w - 9{,}04b + 24{,}772$;
- mínimo em $w = 1{,}47$, $b = 0{,}11$, com $L = 0{,}0198$ (o mesmo resultado
  da 11.12 por projeção);
- gradiente na origem: $(-33;\ -9{,}04)$;
- hessiana $\begin{bmatrix} 22 & 6 \\ 6 & 2 \end{bmatrix}$, autovalores
  $\approx 0{,}3381$ e $\approx 23{,}6619$ (razão $\approx 70$: curvas de nível
  muito alongadas);
- com 200 passos a partir de $(0,\ 0)$: $\eta = 0{,}02$ chega a
  $(1{,}4503;\ 0{,}1811)$; $\eta = 0{,}05$ a $(1{,}4675;\ 0{,}1191)$;
  $\eta = 0{,}08$ a $(1{,}4697;\ 0{,}1111)$; $\eta = 0{,}085$ diverge;
- para esta perda (quadrática), a descida converge se e somente se
  $0 < \eta < \frac{2}{\lambda_{\max}} \approx 0{,}0845$.

Animação do zigue-zague nas curvas de nível alongadas, com deslizante de
$\eta$. Precisão: a condição exata vale para perda quadrática; em geral, a
descida pode parar num mínimo local ou perto de uma sela; e a direção do
gradiente não aponta para o mínimo (as figuras mostram isso: ela é
perpendicular à curva de nível, não mirada no centro).

**9.42 Multiplicadores de Lagrange.** Ideia: no ótimo com restrição, a curva
de nível da função encosta na curva da restrição, e os gradientes ficam
paralelos. Motivador: a caixa de maior volume com área de material fixa,
retomando os problemas de otimização da 9.19. Condição
$\nabla f = \lambda \nabla g$ com $\nabla g \neq \vec{0}$ (hipótese escrita),
figura interativa das curvas de nível tocando a restrição. Precisão: a
condição é necessária, não suficiente; o $\lambda$ daqui não é o autovalor da
11.11 (separar de frente, porque a letra é a mesma).

### Parte IV: integrais duplas

**9.43 Integral dupla.** Ideia: a integral dupla soma alturas sobre uma
região, e dá o volume embaixo da superfície, como a integral simples dá a
área embaixo da curva. Motivador: quanto de chuva caiu num terreno, com a
chuva variando no mapa. Somas de Riemann com caixinhas (animação refinando a
grade). Precisão: como na 9.23, o “volume” é uma primeira imagem; com $f$
negativa a integral desconta.

**9.44 Integrais iteradas.** Ideia: some fatia por fatia: primeiro em $y$ com
$x$ fixo, depois em $x$. Teorema de Fubini com a hipótese ($f$ contínua no
retângulo); a ordem não importa nesse caso. Animação da fatia varrendo o
sólido. Conferência numérica com a soma de Riemann da 9.43.

**9.45 Integrais em regiões gerais.** Ideia: quando a região não é um
retângulo, os limites da integral de dentro dependem da variável de fora.
Regiões entre duas curvas (retoma 9.27). Trocar a ordem de integração com o
desenho da região. Erro comum: limites numéricos numa região curva.

**9.46 Coordenadas polares.** Seção própria para o sistema de coordenadas
(lacuna da seção 6), a partir de $r(\cos\theta, \sen\theta)$. Ideia: em
regiões redondas, a fatia natural é um anel, e a área de um pedacinho é
$r\,dr\,d\theta$, não $dr\,d\theta$ (figura do retângulo polar com os lados
$dr$ e $r\,d\theta$). Fecho: a integral de Gauss,
$\int_{-\infty}^{+\infty} e^{-x^2}\,dx = \sqrt{\pi}$, pelo truque de
elevar ao quadrado e passar para polares. Ela anuncia a distribuição normal
do bloco de probabilidade. Precisão: a integral imprópria é tratada como
limite com uma frase de aviso, porque integrais impróprias são do Cálculo 3.

**9.47 Mudança de variáveis.** Ideia: ao trocar de coordenadas, cada
pedacinho de área estica pelo fator $\lvert \det J \rvert$, o determinante da
jacobiana. Retoma o determinante como fator de área (11.9) e a jacobiana
(9.36); as polares da 9.46 viram um caso particular ($\lvert \det J \rvert = r$).
Hipóteses: a mudança é injetiva e com jacobiana contínua e determinante não
nulo na região (exceto num conjunto de área zero, dito em uma frase). Uso: a
mudança de variável em densidades de probabilidade, que reaparece nos fluxos
normalizantes do deep learning.

## 8. Barra lateral, páginas a ajustar e ordem de entrega

**Barra lateral** (`sidebars/matematica.js`): dentro da categoria
“9. Cálculo”, depois de “Cálculo 1”, a categoria “Cálculo 2” com link para o
índice e as entradas 9.28 a 9.47.

**Páginas existentes a ajustar (diff mínimo), na fase de costura:**

- as quatro passagens da seção 2, que passam a dizer que técnicas de
  integração e séries vêm num curso seguinte, e que o Cálculo 2 é o de várias
  variáveis;
- `calculo-1/index.md`, O que vem depois: link para o Cálculo 2;
- `algebra-linear/11-minimos-quadrados.mdx`, perto da linha 972 (“assunto que
  este curso ainda não cobre”): link para a 9.35 e a 9.41;
- `docs/matematica/index.md`, item 9 do roteiro: o Cálculo 2;
- `CLAUDE.md`, seção Estrutura: o Cálculo 2 existe; seção Notação: a tabela
  da seção 5;
- `planos/deep-learning-modulo-1.md`, seção 2: as lições de que a 1.5 depende.

**Ordem de entrega.** Cada fase termina com o build passando.

| Fase | Entrega | Destrava |
|---|---|---|
| 0 | índice 9.28, categoria na barra lateral, notação no `CLAUDE.md` | |
| 1 | 9.29 a 9.35 | as lições 1.5 e 1.6 do deep learning (dois parâmetros, gradiente) e a 1.10 (retropropagação) |
| 2 | 9.36 a 9.42 | a 1.11 (modo direto e reverso, jacobianas), a 1.14 (a rede com arrays, 9.38), o critério de “pronto” do Módulo 0 e o bloco de otimização |
| 3 | 9.43 a 9.47 | o bloco de probabilidade contínua (densidade, normal) |
| 4 | costura | |

A fase 1 é a prioridade. Pelas lições anteriores do curso, cada lição custa
900 a 1200 linhas com a skill aplicada inteira; escrever em fila de no máximo
4 agentes, com um revisor novo por lição (contas, afirmações e linguagem) e a
conferência das figuras por quem as fez (memória
`escrever-capitulo-longo-com-agentes`).

## 9. Componentes visuais previstos

Antes de criar, procurar no `src/components/README.md`: o curso já tem
`FitProjection3D` (11.12) e figuras em 3D no módulo de vetores (7.34).

- **superfície girável** $z = f(x, y)$ com malha e, opcionalmente, um plano de
  corte (9.29, 9.31, 9.33, 9.43): o componente mais reutilizado do curso;
  vale construí-lo bem na fase 1;
- **mapa de curvas de nível** com ponto arrastável e vetor gradiente (9.30,
  9.35, 9.40, 9.41, 9.42);
- **árvore de dependências** animada (9.34, 9.36);
- **formatos lado a lado**: a coluna vezes a linha preenchendo a tabela do
  produto externo, e as ligações de uma camada percorridas para a frente e
  para trás (9.38);
- **trajetória da descida** sobre as curvas de nível, com deslizante de
  $\eta$ (9.41);
- **grade de Riemann em 3D** e **fatia varrendo o sólido** (9.43, 9.44);
- **retângulo polar** e **grade deformada** pela mudança de variáveis (9.46,
  9.47), aproveitando a grade deformada do determinante (11.9) se servir.

A superfície em 3D precisa ser legível também no celular e no tema escuro;
conferir com `scripts/capturar-figuras.js` em `WIDTH=390` e `THEME=dark`.

## 10. Riscos e decisões pendentes

- **O nome do curso** (seção 2): decisão tomada neste plano, reversível sem
  mudar o conteúdo.
- **Figuras em 3D.** São as mais caras e as mais fáceis de ficarem ilegíveis.
  Preferir, sempre que a ideia permitir, a vista de cima (curvas de nível),
  que é plana; reservar a superfície para quando a altura for a ideia.
- **Contraexemplos patológicos.** Este curso tem muitos (parciais sem
  continuidade, limites que dependem do caminho, Schwarz sem continuidade). A
  regra do contraexemplo exótico da skill decide: entram os de poucas linhas
  que delimitam um teorema do curso ($\frac{xy}{x^2 + y^2}$,
  $\frac{x^2 y}{x^4 + y^2}$); o de Schwarz fica só mencionado.
- **Rigor.** Como no Cálculo 1, a definição formal de limite em duas
  variáveis aparece em uma seção, sem exercícios de demonstração.
- **Integrais impróprias** aparecem só na 9.46, como limite, com aviso. Se o
  bloco de probabilidade precisar de mais (esperança da exponencial, da
  normal), elas ganham uma lição própria, no Cálculo 3 ou numa lição de
  ligação.
