# Plano de implementação: Probabilidade (capítulo 12, primeiro curso)

Este documento planeja o curso **Probabilidade**, o primeiro dos dois cursos
do novo capítulo **12. Probabilidade e estatística** da trilha de matemática.
Ele não é conteúdo do site: fica fora de `docs/` e não participa do build.
Serve de roteiro para quem escreve as lições, seguindo **só a skill
`tutor-matematica`**, e para o orquestrador
(`.claude/skills/tutor-matematica/agentes/orquestrar.md`).

Data do plano: 2 de dezembro de 2026.

## 1. Por que este curso, e por que agora

A probabilidade é o segundo dos quatro blocos pendentes do curso (a memória
de pendências). O Cálculo 3 foi escrito para destravá-la e já fez, como
contas de cálculo, as integrais e as séries de que ela precisa. O deep
learning depende dela em quase tudo o que vem depois do capítulo 1: saídas
que são probabilidades, perda por verossimilhança, inicialização dos pesos
(variância de uma soma), descida do gradiente estocástica (média de amostras),
dropout, modelos generativos (normal multivariada, mudança de variáveis).

Decisões do usuário (02/12/2026):

- **só a probabilidade agora**, uns 14 a 16 lições; a estatística vira o
  segundo curso do mesmo capítulo, com plano próprio, depois;
- **um capítulo, dois cursos**, como o cálculo: “12. Probabilidade e
  estatística” com as categorias “Probabilidade” e “Estatística”, uma pasta
  cada, numeração 12.x contínua;
- no curso de estatística (futuro), inferência **clássica e bayesiana**.

Como nos cursos anteriores, o deep learning entra nas lições como **uso**, ao
lado de seguros, controle de qualidade, medicina, finanças e física, nunca
como razão de ser da matemática (objetivo duplo do curso).

## 2. Escopo e o que fica de fora

Entra: probabilidade com pesos diferentes (axiomas); probabilidade
condicional; independência; probabilidade total e Bayes; variável aleatória
discreta, distribuição e função de distribuição acumulada; esperança e
linearidade; variância, padronização e desigualdade de Chebyshev; Bernoulli,
binomial, geométrica e Poisson; variável contínua e densidade; uniforme,
exponencial e normal; distribuição conjunta, marginal e independência de
variáveis; covariância e correlação; vetor aleatório, matriz de covariância e
normal multivariada; lei dos grandes números e Monte Carlo; teorema central
do limite.

Fica para o curso de **Estatística** (12.18 em diante, plano próprio):
estatística descritiva e histograma de dados; amostra e população;
estimadores, viés e a variância com $n - 1$; máxima verossimilhança (que
justifica a perda logarítmica da 1.5 do deep learning); intervalos de
confiança; testes de hipótese e p-valor; inferência bayesiana (priori,
posteriori, MAP e a regularização).

Fica de fora do capítulo, e o roteiro diz isso em uma frase: teoria da
medida; função geradora de momentos e função característica (a prova do
teorema central do limite); esperança condicional como variável aleatória;
cadeias de Markov e processos estocásticos; entropia e divergência (bloco de
teoria da informação, depois).

Mesmo critério dos cursos anteriores: **profundidade em menos lições vale mais
que cobertura**, uma ideia central por página.

## 3. Estrutura de arquivos

```
docs/matematica/probabilidade-e-estatistica/probabilidade/
  index.md                                  12.1   Roteiro da Probabilidade
  01-axiomas-da-probabilidade.mdx           12.2   Probabilidade com pesos
  02-probabilidade-condicional.mdx          12.3   Probabilidade condicional
  03-independencia.mdx                      12.4   Independência
  04-probabilidade-total-e-bayes.mdx        12.5   Probabilidade total e Bayes
  05-variaveis-aleatorias.mdx               12.6   Variáveis aleatórias
  06-esperanca.mdx                          12.7   Esperança
  07-variancia.mdx                          12.8   Variância e desvio-padrão
  08-distribuicao-binomial.mdx              12.9   Distribuição binomial
  09-geometrica-e-poisson.mdx               12.10  Geométrica e Poisson
  10-densidade-de-probabilidade.mdx         12.11  Densidade de probabilidade
  11-distribuicao-normal.mdx                12.12  Distribuição normal
  12-distribuicao-conjunta.mdx              12.13  Distribuição conjunta
  13-covariancia-e-correlacao.mdx           12.14  Covariância e correlação
  14-normal-multivariada.mdx                12.15  Vetores aleatórios e normal multivariada
  15-lei-dos-grandes-numeros.mdx            12.16  Lei dos grandes números
  16-teorema-central-do-limite.mdx          12.17  Teorema central do limite
```

Ids: `matematica/probabilidade-e-estatistica/probabilidade/axiomas-da-probabilidade`,
e assim por diante. O índice é o 12.1, e o arquivo `NN-...` é a lição
12.(NN+1). O curso de estatística vai morar em
`probabilidade-e-estatistica/estatistica/` e continuar a numeração (12.18).

Dezesseis lições e o índice: duas acima das 14 estimadas na conversa. As duas
que poderiam ser fundidas, se o usuário preferir 14, são a 12.3 com a 12.4
(condicional e independência) e a 12.14 com a 12.15 (covariância e vetores).
A recomendação é não fundir: cada uma tem armadilhas próprias suficientes
para uma página (seção 6).

## 4. Notação nova

Registrar no `CLAUDE.md` e no `AGENTS.md`, seção Notação da casa, na fase 0.

| Escreva | Significado | Primeira vez |
|---|---|---|
| `\Omega`, `n(E)` | espaço amostral e contagem (já existem na 10.10) | 10.10 |
| `P(A)`, `A^{c}` | probabilidade; complementar (o $E^c$ já está na 10.8) | 12.2 |
| `A \cap B`, `A \cup B`, `\varnothing` | “A e B”, “A ou B”, evento impossível | 12.2 |
| `P(A \mid B)` | probabilidade de $A$ dado $B$; **nunca** a barra crua `\|` (regra do valor absoluto) | 12.3 |
| $X$ maiúscula, $x$ minúscula | a variável aleatória e um valor que ela pode assumir | 12.6 |
| `p(x) = P(X = x)`, e `p_X(x)` quando há mais de uma variável | função de probabilidade (discreta), na escrita dos artigos | 12.6 |
| `x \sim p` | “$x$ sorteado de $p$”; a 12.6 avisa que os artigos de aprendizado de máquina costumam usar a minúscula também para a variável | 12.6 |
| `F_X(x) = P(X \le x)` | função de distribuição acumulada | 12.6 |
| `\mathbf{1}_A` | variável indicadora do evento $A$ | 12.7 |
| `\mathbb{E}[X]`, `\mu` | esperança (colchetes, como nos artigos); a 12.7 avisa que os livros escrevem $E(X)$ | 12.7 |
| `\mathbb{E}_{x \sim p}[g(x)]` | esperança de $g$ com $x$ sorteado de $p$, a forma mais comum nos artigos (12.7 no discreto, 12.11 no contínuo, 12.16 no Monte Carlo) | 12.7 |
| `\operatorname{Var}(X)`, `\sigma^2`, `\sigma` | variância e desvio-padrão | 12.8 |
| `X \sim \operatorname{Bin}(n, p)` | “$X$ tem distribuição binomial”; também `\operatorname{Bernoulli}(p)` | 12.9 |
| `\operatorname{Geom}(p)`, `\operatorname{Poisson}(\lambda)` | geométrica (número de **tentativas** até o primeiro sucesso) e Poisson | 12.10 |
| `p(x)` | densidade: a mesma letra da função de probabilidade, como nos artigos e na 9.43; a 12.11 avisa que os livros de estatística escrevem $f_X(x)$ | 12.11 |
| `\mathcal{U}(a, b)`, `\operatorname{Exp}(\lambda)` | uniforme e exponencial ($\lambda$ é a taxa) | 12.11 |
| `\mathcal{N}(\mu, \sigma^2)` | normal; o **segundo parâmetro é a variância** | 12.12 |
| $Z$, `\varphi(z)`, `\Phi(z)` | normal padrão, a densidade dela e a acumulada | 12.12 |
| `p(x, y)`, `p(x \mid y)` | conjunta (discreta ou densidade) e condicional $\frac{p(x, y)}{p(y)}$ | 12.13 |
| `\operatorname{Cov}(X, Y)`, `\rho(X, Y)` | covariância e correlação | 12.14 |
| `\mathbf{x}`, `\boldsymbol{\mu}`, `\Sigma` | vetor aleatório em negrito, como nos artigos (e como na trilha de deep learning), vetor das médias, matriz de covariância; a 12.15 traduz para a seta $\vec{x}$ da trilha de matemática e avisa que $\Sigma$ aqui não é somatório | 12.15 |
| `\mathcal{N}(\boldsymbol{\mu}, \Sigma)`, `\mathcal{N}(\mathbf{x}; \boldsymbol{\mu}, \Sigma)` | normal multivariada e a densidade dela no ponto $\mathbf{x}$ (a forma com ponto e vírgula também na 12.12) | 12.15 |
| i.i.d. | “independentes e identicamente distribuídas” | 12.16 |
| `\overline{X}_n` | média das $n$ primeiras observações | 12.16 |

Decisões deste plano:

- **Notação dos artigos de pesquisa** (pedido do usuário, 02/12/2026), para
  facilitar a leitura de artigos depois: $p(x)$ para função de probabilidade
  e densidade, $\mathbb{E}_{x \sim p}$, $P(A \mid B)$ (a 12.2 avisa que
  alguns artigos escrevem $\Pr$), vetores em negrito. Onde os livros usam
  outra escrita, a lição diz qual em uma frase. A variável aleatória
  continua em maiúscula nas lições de uma variável, porque separar $X$ de
  $x$ é o que ensina a ideia; a 12.6 avisa da minúscula dos artigos.

- **Geométrica conta tentativas**, com valores $1, 2, 3, \ldots$: é a
  convenção da 9.53 (“número médio de lançamentos até a primeira cara” $= 2$)
  e a do NumPy. A 12.10 avisa que alguns livros contam os fracassos.
- **Exponencial pela taxa** $\lambda$, com média $\frac{1}{\lambda}$. A 12.11
  avisa que o NumPy pede a média (`scale`).
- **Normal pela variância**, $\mathcal{N}(\mu, \sigma^2)$. A 12.12 avisa que
  o NumPy e o PyTorch pedem o desvio-padrão.
- O infinito continua com sinal nas somas e integrais (regra da casa).

## 5. O que vem antes

| Bloco | Lições |
|---|---|
| frações, porcentagem | 2.5, 2.6 |
| exponencial, o número $e$ e $(1 + \frac{1}{n})^n$ | 6.2, 6.3 |
| logaritmo | 6.5 a 6.7 |
| produto escalar, Cauchy-Schwarz | 7.31 |
| derivada, regra da cadeia | 9.7, 9.11 |
| teorema fundamental, substituição | 9.25, 9.26 |
| gradiente em relação a um vetor, forma quadrática $\vec{x}^{\mathsf{T}}A\vec{x}$ | 9.37 |
| produto externo $\vec{u}\,\vec{v}^{\mathsf{T}}$ | 9.38 |
| integral dupla, iteradas, regiões gerais | 9.43 a 9.45 (dois servidores uniformes: $P(X + Y \le 0{,}5) = \frac{1}{8}$, na 9.45) |
| coordenadas polares e a integral de Gauss $\int_{-\infty}^{+\infty} e^{-x^2/2}\,dx = \sqrt{2\pi}$ | 9.46 |
| mudança de variáveis e a densidade dividida por $\lvert \det J \rvert$ | 9.47 |
| partes, impróprias, $\int_0^{+\infty} \lambda e^{-\lambda x}\,dx = 1$ | 9.49, 9.50 (peça de vida média 1 000 h, $e^{-2} \approx 0{,}135$) |
| comparação, $\int_0^{+\infty} x^n e^{-x}\,dx = n!$, gama, $\int x^2 e^{-x^2/2}\,dx = \sqrt{2\pi}$ | 9.51 |
| sequências, $(1 - \frac{\lambda}{n})^n$ | 9.52 |
| série geométrica, $\sum k\,r^{k-1} = \frac{1}{(1 - r)^2}$ | 9.53 |
| teste da razão | 9.54 |
| $\sum \frac{\lambda^k}{k!} = e^{\lambda}$, $\sum k\frac{\lambda^k}{k!} = \lambda e^{\lambda}$, $\int_0^1 e^{-x^2}\,dx \approx 0{,}746824$ | 9.55 |
| conjuntos, complemento, inclusão e exclusão em contagem | 10.8 |
| binômio de Newton | 10.9 |
| espaço amostral, evento, equiprováveis | 10.10 |
| matriz, transposta, produto, inversa, determinante | 11.3, 11.7, 11.8, 11.9 |
| autovalores e autovetores, matriz simétrica | 11.11 |

Numeração conferida na barra lateral em 02/12/2026. Nenhuma lacuna de
pré-requisito: o Cálculo 3 fechou as três que existiam.

## 6. As lições

Cada bloco diz a ideia central, o motivador sugerido, o que reativar, o
conteúdo, os erros comuns e **os pontos de precisão**. Na probabilidade, o
risco principal é a hipótese omitida: “independentes”, “com $P(B) > 0$”,
“com variância finita”. Toda fórmula deste curso tem uma condição, e a lição
diz qual, com um contraexemplo curto quando ele existe.

Números dos motivadores conferidos em `python3` ao escrever o plano. O autor
confere de novo os que usar.

### 12.1 Roteiro da Probabilidade (`index.md`)

A pergunta do curso: como raciocinar com números quando o resultado ainda não
aconteceu, e dizer quanto se espera, quanto se varia e o que acontece quando
se repete muitas vezes. Quatro partes:

- Parte I, eventos (12.2 a 12.5);
- Parte II, variáveis discretas (12.6 a 12.10);
- Parte III, variáveis contínuas (12.11, 12.12);
- Parte IV, várias variáveis e os teoremas de limite (12.13 a 12.17).

Reativação: a 10.10 (equiprováveis e o contraexemplo da máquina 90/10), as
integrais impróprias (9.50) e a série geométrica (9.53). Um parágrafo sobre os
usos: seguros, controle de qualidade, diagnóstico médico, filas de
atendimento, carteira de investimentos, e no deep learning as saídas que são
probabilidades, a inicialização, a descida estocástica e os modelos
generativos. Uma frase sobre o curso seguinte (Estatística) e o que fica de
fora (seção 2).

### Parte I: eventos

**12.2 Probabilidade com pesos (axiomas).** Ideia: quando os resultados não
têm a mesma chance, a probabilidade é um peso dado a cada resultado, e três
regras (os axiomas) dizem o que qualquer atribuição de pesos precisa
cumprir. Motivador: o contraexemplo da 10.10 (a máquina que escolhe X em 90%
das vezes) e um site com 10 000 visitas: 6 200 pelo celular, 3 100 pelo
computador e 700 pelo tablet; que chance dar à próxima visita? Reativar:
10.10, complemento e inclusão e exclusão na contagem (10.8), série geométrica
(9.53). Figura principal: o quadrado de área 1 repartido em regiões, a
probabilidade como área (componente-base); segunda figura, a frequência
relativa de um sorteio repetido oscilando e se acomodando (componente-base,
com semente fixa). Conteúdo: modelo de probabilidade num espaço finito ou
enumerável (pesos não negativos que somam 1); os três axiomas de Kolmogorov,
com a aditividade para uma **sequência** de eventos disjuntos (a 12.10 vai
precisar dela, e a 9.53 dá a soma); consequências provadas a partir deles:
$P(\varnothing) = 0$, $P(A^c) = 1 - P(A)$, $A \subset B \Rightarrow P(A) \le P(B)$,
$P(A \cup B) = P(A) + P(B) - P(A \cap B)$ e a versão com três eventos; o caso
equiprovável da 10.10 como caso particular. Interpretações em um parágrafo:
frequência a longo prazo e grau de crença (prepara a estatística bayesiana).
Exemplo de erros de servidor: 12% das requisições dão erro de tempo, 5% de
memória, 2% os dois; algum erro: 15%. Erros comuns: somar probabilidades de
eventos que se sobrepõem; achar que pesos podem passar de 1 “por segurança”.
Precisão: a frequência observada é uma **estimativa**, não a definição; a
ligação das duas é a lei dos grandes números (12.16), prometida aqui sem
prova; $P(A \cup B) = P(A) + P(B)$ só para disjuntos; probabilidade 0 contra
evento impossível fica para a 12.11 (aqui, todo resultado tem peso
positivo).

**12.3 Probabilidade condicional.** Ideia: saber que $B$ aconteceu encolhe o
espaço amostral para $B$, e as chances se redividem dentro dele. Motivador:
uma tabela de 1 000 clientes de um serviço por plano (básico, premium) e
situação (cancelou, ficou): qual a chance de cancelar, sabendo que o cliente
é do plano básico? Reativar: frações (2.5), 12.2. Figura principal: o
quadrado de área 1 com $B$ destacado, que cresce até ocupar o quadrado todo,
levando $A \cap B$ junto (animado); segunda figura, a árvore com as
probabilidades nos ramos e os produtos nas folhas (componente-base).
Conteúdo: $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ para $P(B) > 0$; a
condicional é uma probabilidade (cumpre os três axiomas, mostrado); regra do
produto $P(A \cap B) = P(B)\,P(A \mid B)$ e a versão em cadeia para três
eventos; retiradas sem reposição (peças de um lote) pela árvore. Erros
comuns: confundir $P(A \mid B)$ com $P(B \mid A)$ (prepara a 12.5);
dividir pelo total em vez de por $P(B)$. Precisão: a definição exige
$P(B) > 0$; os ramos da árvore depois do primeiro nível são
**condicionais**; “condicional” não quer dizer causa (o cliente do plano
básico não cancela “por causa” do plano).

**12.4 Independência.** Ideia: dois eventos são independentes quando saber
de um não muda a chance do outro, e aí a chance dos dois é o produto.
Motivador: dois servidores redundantes, cada um fora do ar 1% do tempo; com
que chance os dois caem juntos? $0{,}01\%$ se forem independentes, e muito
mais se dividirem a mesma energia. Reativar: 12.3. Figura principal: o
quadrado de área 1 com $A$ em faixa vertical e $B$ em faixa horizontal (a
interseção é o retângulo do produto), contra um $B$ torto que muda a fração
de $A$ dentro dele (interativo). Conteúdo: definição
$P(A \cap B) = P(A)\,P(B)$; equivalência com $P(A \mid B) = P(A)$ quando
$P(B) > 0$; complementares de independentes são independentes (provado);
independência de três eventos (par a par e o produto triplo); ensaios
repetidos independentes ($P(\text{nenhuma falha em } n) = (1 - p)^n$); a
falácia do jogador (depois de 5 caras, a sexta continua $\frac{1}{2}$).
Erros comuns: achar que disjuntos são independentes; multiplicar chances de
eventos dependentes. Precisão: eventos disjuntos com probabilidades
positivas **nunca** são independentes; par a par não implica independência
dos três (duas moedas, $A$ = primeira cara, $B$ = segunda cara, $C$ = as duas
iguais: cada par é independente, os três não); independência é hipótese do
modelo, não fato físico, e a lição mostra um caso em que ela falha (os
servidores com a mesma energia).

**12.5 Probabilidade total e Bayes.** Ideia: quando o resultado depende de
uma causa escondida, soma-se a chance por cada causa (probabilidade total), e
o teorema de Bayes inverte a pergunta: dado o resultado, qual a causa?
Motivador: um teste para uma doença com prevalência de 1%, sensibilidade de
99% e especificidade de 95%; um resultado positivo: qual a chance de a pessoa
estar doente? Resposta: $\frac{0{,}0099}{0{,}0099 + 0{,}0495} = \frac{1}{6} \approx 16{,}7\%$,
contra a intuição de 99%. Reativar: 12.3, 12.4. Figura principal: 10 000
pessoas como quadradinhos (doentes e saudáveis, positivos e negativos),
mostrando que os falsos positivos são cinco vezes os verdadeiros
(componente de área ou grade); segunda figura, a árvore com as duas
leituras. Conteúdo: partição de $\Omega$; probabilidade total; teorema de
Bayes deduzido da regra do produto dos dois lados; priori e posteriori como
nomes (prepara a estatística bayesiana); segundo teste positivo, com a
posteriori virando priori: $\frac{1}{6} \to 0{,}798$; filtro de spam com
duas palavras como uso. Erros comuns: ignorar a taxa de base; somar as
condicionais em vez das conjuntas. Precisão: a partição precisa de eventos
disjuntos, que cobrem $\Omega$ e com probabilidade positiva; a atualização
pelo segundo teste exige que os dois resultados sejam **independentes dada a
condição da pessoa** (independência condicional, definida aqui em uma
frase), e a lição diz que isso é hipótese, não garantia; sensibilidade e
especificidade são condicionais em sentidos diferentes.

### Parte II: variáveis discretas

**12.6 Variáveis aleatórias.** Ideia: uma variável aleatória é uma função que
dá um número a cada resultado do experimento, e a distribuição dela diz a
chance de cada número. Motivador: a soma de dois dados (Exemplo 3 da 10.10),
e o prêmio de uma rifa em reais. Reativar: função (5.2), 10.10. Figura
principal: os 36 resultados à esquerda, ligados por setas aos valores 2 a 12
à direita, agrupando-se nas barras da distribuição (animado); segunda
figura, as barras e a escada da função acumulada (componente-base).
Conteúdo: variável aleatória como função $X : \Omega \to \mathbb{R}$; valores
possíveis; função de probabilidade $p(x) = P(X = x)$ (com $p_X$ quando há mais de uma variável), não negativa e com soma 1; função
de distribuição acumulada $F_X$, definida para **todo** $x$ real: escada,
não decrescente, de 0 a 1, contínua à direita; $P(a < X \le b) = F_X(b) - F_X(a)$;
função de uma variável, $Y = g(X)$, e a distribuição dela agrupando valores.
Erros comuns: tratar $F_X$ como definida só nos valores possíveis; achar que
$P(X < b) = F_X(b)$ sempre. Precisão: o nome engana (não é variável nem
aleatória: é uma função fixa, e o acaso está no resultado); duas variáveis
diferentes podem ter a mesma distribuição (num dado, $X$ e $7 - X$);
$P(X < b)$ e $P(X \le b)$ diferem exatamente por $P(X = b)$.

**12.7 Esperança.** Ideia: a esperança é a média dos valores pesada pelas
chances, o ponto de equilíbrio da distribuição, e ela é linear sem precisar
de independência. Motivador: garantia estendida de R\$ 150 para um aparelho
de R\$ 1 200 que quebra no período com chance de 8%: o custo esperado sem
garantia é R\$ 96. Reativar: média (2.6), centro de massa como média
ponderada (9.51, a placa do remédio). Figura principal: as barras da
distribuição sobre uma régua, com o apoio na esperança equilibrando a régua
(interativo, com o peso de uma barra ajustável). Conteúdo:
$\mathbb{E}[X] = \sum x\,p(x)$, também escrita $\mathbb{E}_{x \sim p}[x]$; a mesma soma por resultados,
$\sum_\omega X(\omega)\,P(\omega)$; linearidade
$\mathbb{E}[aX + bY + c] = a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] + c$, provada
pela soma por resultados num $\Omega$ finito, **sem** independência; a
indicadora, $\mathbb{E}[\mathbf{1}_A] = P(A)$; o exemplo das cartas devolvidas
ao acaso (número esperado de pessoas que recebem a própria carta é 1, para
todo $n$), pela linearidade das indicadoras; $\mathbb{E}_{x \sim p}[g(x)] = \sum g(x)\,p(x)$,
e $\mathbb{E}[g(X)] \neq g(\mathbb{E}[X])$ em geral ($\mathbb{E}[X^2]$ contra
$\mathbb{E}[X]^2$ num dado); roleta europeia como uso ($-\frac{1}{37}$ por
real apostado). Erros comuns: achar que a esperança é o valor mais provável
ou um valor possível (3,5 num dado); aplicar $g$ dentro da esperança.
Precisão: com infinitos valores, a esperança é uma série e só existe quando
a série converge absolutamente (paradoxo de São Petersburgo em uma frase);
a linearidade vale também nesse caso, citada; a desigualdade de Jensen só em
uma frase ($g$ convexa dá $\mathbb{E}[g(X)] \ge g(\mathbb{E}[X])$), porque a
teoria da informação vai precisar dela.

**12.8 Variância e desvio-padrão.** Ideia: a variância mede quanto a variável
se afasta da esperança, em média, e o desvio-padrão devolve essa medida na
unidade da variável. Motivador: duas aplicações com o mesmo retorno esperado
e riscos diferentes (distribuições dadas em tabela). Reativar: 12.7,
quadrado e raiz (2.8, 2.9). Figura principal: duas distribuições com a mesma
esperança e espalhamentos diferentes, com a faixa $\mu \pm \sigma$ e os
quadrados dos desvios desenhados como quadrados de verdade (interativo).
Conteúdo: $\operatorname{Var}(X) = \mathbb{E}[(X - \mu)^2]$; a fórmula
$\mathbb{E}[X^2] - \mu^2$, deduzida pela linearidade; desvio-padrão;
$\operatorname{Var}(aX + b) = a^2\operatorname{Var}(X)$; padronização
$\frac{X - \mu}{\sigma}$ (esperança 0, variância 1); desigualdade de Markov
(para $X \ge 0$) e, dela, a de Chebyshev,
$P(\lvert X - \mu \rvert \ge k\sigma) \le \frac{1}{k^2}$, com a leitura “no
máximo 25% fica a dois desvios ou mais”. Erros comuns: esquecer o quadrado em
$a^2$; somar desvios-padrão de variáveis somadas; usar
$\mathbb{E}[X]^2 - \mathbb{E}[X^2]$ (sinal trocado: variância negativa
denuncia). Precisão: $\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)$
**não** vale em geral ($X + X$ tem variância $4\operatorname{Var}(X)$), e a
condição certa vem na 12.14; Markov exige $X \ge 0$; Chebyshev vale para
qualquer distribuição com variância finita, e por isso é folgada; a
variância de uma lista de dados com $n - 1$ é assunto da Estatística, não
desta lição (uma frase).

**12.9 Distribuição binomial.** Ideia: o número de sucessos em $n$ ensaios
independentes com a mesma chance $p$ tem uma fórmula, que a combinatória
conta e o binômio de Newton soma. Motivador: um lote de 20 peças de uma
máquina que produz 5% de defeituosas; qual a chance de haver 2 ou mais
defeituosas? $1 - P(0) - P(1) \approx 0{,}2642$, com $P(0) \approx 0{,}3585$.
Reativar: combinações (10.6), binômio de Newton (10.9), 12.4, 12.7.
Figura principal: as barras de $\operatorname{Bin}(n, p)$ com deslizantes em
$n$ e $p$, a esperança e a faixa $\pm\sigma$ (componente-base); segunda
figura, a árvore de três ensaios agrupando os caminhos com o mesmo número de
sucessos. Conteúdo: Bernoulli; as hipóteses da binomial (número fixo de
ensaios, independentes, mesma $p$); $P(X = k) = \binom{n}{k}p^k(1 - p)^{n - k}$,
explicada pela árvore; a soma 1 pelo binômio de Newton; $\mathbb{E}[X] = np$
pela linearidade das indicadoras; $\operatorname{Var}(X) = np(1 - p)$ por
$\mathbb{E}[X(X - 1)] = n(n - 1)p^2$ (identidade
$k(k - 1)\binom{n}{k} = n(n - 1)\binom{n-2}{k-2}$); a moda perto de $np$.
Erros comuns: esquecer o $\binom{n}{k}$; usar a binomial com chances que
mudam. Precisão: retirada **sem reposição** de um lote pequeno não é
binomial (hipergeométrica, em uma frase), e a binomial só aproxima quando o
lote é grande perto da amostra; a notação $\binom{n}{k}$ é a $C_{n,k}$ da
10.6 (dizer, porque os artigos usam a primeira).

**12.10 Geométrica e Poisson.** Ideia: duas distribuições com infinitos
valores possíveis, cujas contas são as séries do Cálculo 3: a espera até o
primeiro sucesso, e a contagem de eventos raros num intervalo. Motivador:
um central de atendimento recebe em média 4 chamadas por hora; qual a chance
de uma hora sem chamada nenhuma ($e^{-4} \approx 0{,}0183$)? E a de 3 ou de 4
chamadas (as duas $\approx 0{,}1954$)? Reativar: série geométrica e
$\sum k\,r^{k-1}$ (9.53), teste da razão (9.54), série de $e^{\lambda}$
(9.55), $(1 - \frac{\lambda}{n})^n \to e^{-\lambda}$ (6.3, 9.52), axioma da
sequência de disjuntos (12.2). Figura principal: as barras de
$\operatorname{Bin}(n, \frac{\lambda}{n})$ se aproximando das de
$\operatorname{Poisson}(\lambda)$ quando $n$ cresce (deslizante em $n$).
Conteúdo: geométrica, $P(X = k) = (1 - p)^{k - 1}p$ para $k \ge 1$; soma 1
pela série geométrica; $\mathbb{E}[X] = \frac{1}{p}$ pela soma da 9.53;
$\operatorname{Var}(X) = \frac{1 - p}{p^2}$ por
$\sum k^2 r^{k-1} = \frac{1 + r}{(1 - r)^3}$, deduzida pelo mesmo $S - rS$
depois de provar a convergência pela razão; falta de memória,
$P(X > m + n \mid X > m) = P(X > n)$; Poisson como limite da binomial com
$np = \lambda$ fixo; soma 1, $\mathbb{E}[X] = \lambda$ e
$\operatorname{Var}(X) = \lambda$ (pela 9.55 e por $\mathbb{E}[X(X - 1)] = \lambda^2$);
$n = 1\,000$ e $p = 0{,}004$ contra $\operatorname{Poisson}(4)$: $0{,}01817$
contra $0{,}01832$ para $k = 0$. Erros comuns: a convenção da geométrica
(tentativas contra fracassos); usar Poisson com uma taxa que muda ao longo
do intervalo. Precisão: as hipóteses do modelo de Poisson (eventos
independentes, um de cada vez, taxa constante) e o que elas excluem (chamadas
que chegam em grupo); $\lambda$ é taxa vezes tamanho do intervalo; a
aproximação vale para $n$ grande e $p$ pequeno, e a lição não promete um
erro.

### Parte III: variáveis contínuas

**12.11 Densidade de probabilidade.** Ideia: quando a variável assume
qualquer valor num intervalo, cada valor isolado tem chance 0, e a chance
passa a ser área sob uma curva, a densidade. Motivador: a peça da 9.50, com
vida média de 1 000 horas: a chance de durar mais de 2 000 horas é
$e^{-2} \approx 0{,}135$, e a de durar exatamente 1 000 horas é 0. Reativar:
integrais impróprias (9.50), partes e gama (9.49, 9.51), teorema fundamental
(9.25). Figura principal: o histograma de muitas medições com faixas cada vez
mais finas, a altura reescalada para área, virando a curva (animado); segunda
figura, a área entre $a$ e $b$ sob a densidade com deslizantes e o valor no
painel (componente-base). Conteúdo: variável contínua; densidade
$p(x) \ge 0$ com $\int_{-\infty}^{+\infty} p(x)\,dx = 1$;
$P(a \le X \le b) = \int_a^b p(x)\,dx$; $P(X = a) = 0$, e por isso $\le$ e
$<$ dão o mesmo; $F$ como integral e $F' = p$ onde $p$ é contínua;
esperança $\mathbb{E}_{x \sim p}[x] = \int x\,p(x)\,dx$ e variância; uniforme $\mathcal{U}(a, b)$
(esperança $\frac{a + b}{2}$, variância $\frac{(b - a)^2}{12}$); exponencial
$\operatorname{Exp}(\lambda)$: $F_X(x) = 1 - e^{-\lambda x}$,
$\mathbb{E}[X] = \frac{1}{\lambda}$ (a conta da 9.51), variância
$\frac{1}{\lambda^2}$ (por $\Gamma(3) = 2$), falta de memória; a ligação com
a Poisson da 12.10: se as chamadas são $\operatorname{Poisson}(\lambda t)$
num intervalo de tamanho $t$, a espera $T$ até a primeira cumpre
$P(T > t) = P(\text{nenhuma chamada}) = e^{-\lambda t}$. Erros comuns: ler
$p(x)$ como probabilidade; achar que a densidade não passa de 1.
Precisão: a densidade $p(x)$ não é probabilidade e pode passar de 1
($\mathcal{U}(0;\ 0{,}5)$ tem densidade 2); probabilidade 0 não é
impossibilidade (o valor 1 000 pode sair); a esperança exige convergência
absoluta da integral (a de Cauchy, $\frac{1}{\pi(1 + x^2)}$, não tem
esperança, em uma frase com a conta da 9.50); variáveis que não são nem
discretas nem contínuas existem (tempo de espera que é 0 com chance
positiva), em uma frase.

**12.12 Distribuição normal.** Ideia: a curva do sino da 9.46, normalizada
para ter área 1, é uma densidade, e toda normal é a padrão esticada e
deslocada. Motivador: uma máquina enche garrafas de 500 ml com desvio de
4 ml; que fração sai com menos de 492 ml? $\Phi(-2) \approx 2{,}28\%$.
Reativar: integral de Gauss (9.46), $\int x^2 e^{-x^2/2}\,dx = \sqrt{2\pi}$
(9.51), comparação (9.51), regra da cadeia (9.11), 12.8 (padronização),
12.11. Figura principal: a densidade $\mathcal{N}(\mu, \sigma^2)$ com
deslizantes em $\mu$ e $\sigma$, a área entre $a$ e $b$ no painel e as faixas
de 1, 2 e 3 desvios (componente-base); segunda figura, a mesma curva
esticada a partir da padrão, mostrando por que a altura cai por $\sigma$
quando a largura cresce por $\sigma$ (animado). Conteúdo:
$\varphi(z) = \frac{1}{\sqrt{2\pi}}e^{-z^2/2}$ com área 1; esperança 0 pela
simetria, **depois** de mostrar que a integral converge; variância 1;
$\Phi$ não tem fórmula com funções elementares, e os valores vêm de tabela
ou do computador; $\Phi(-z) = 1 - \Phi(z)$; $X = \mu + \sigma Z$ e a
densidade de $\mathcal{N}(\mu, \sigma^2)$ deduzida por $F_X(x) = \Phi\left(\frac{x - \mu}{\sigma}\right)$
e a regra da cadeia (o caso de uma variável da 9.47); a regra 68, 95 e
99,7 (valores com duas casas: 68,27%, 95,45%, 99,73%). Erros comuns: usar
$\sigma$ no lugar de $\sigma^2$ no segundo parâmetro; esquecer de padronizar
antes da tabela. Precisão: “normal” não quer dizer comum, e muitos dados não
são normais (caudas pesadas, grandezas positivas: a normal dá chance
positiva a altura negativa, pequena); a razão de ela aparecer tanto é o
teorema central do limite, prometido para a 12.17 e não usado como
justificativa aqui; a esperança pela simetria só vale porque a integral
converge (o contraexemplo de Cauchy da 12.11).

### Parte IV: várias variáveis e os teoremas de limite

**12.13 Distribuição conjunta.** Ideia: duas variáveis do mesmo experimento
têm uma distribuição conjunta, de onde saem as marginais; o caminho inverso
não existe, a não ser com independência. Motivador: os dois servidores da
9.45, com tempos de resposta $X$ e $Y$ uniformes em $[0, 1]$: chance de a
soma ficar abaixo de meio segundo ($\frac{1}{8}$) e de o primeiro demorar
mais ($\frac{1}{2}$). Reativar: integrais duplas e regiões gerais (9.43 a
9.45), polares (9.46), 12.4. Figura principal: a tabela conjunta de duas
variáveis discretas com as somas das linhas e das colunas caindo nas
margens (animado); segunda figura, a densidade conjunta de duas normais
padrão independentes como superfície e curvas de nível circulares
(componentes do Cálculo 2). Conteúdo: conjunta discreta, marginais pelas
somas, condicional $p(x \mid y) = \frac{p(x, y)}{p(y)}$; independência de variáveis
($p(x, y) = p(x)\,p(y)$ em **todos** os pares); densidade conjunta,
$P((X, Y) \in R) = \iint_R p(x, y)\,dA$, marginal integrando a outra
variável; independência pela fatoração; $\mathbb{E}[g(X, Y)]$;
$\mathbb{E}[XY] = \mathbb{E}[X]\,\mathbb{E}[Y]$ para independentes (provado
no caso discreto); a distribuição da soma de dois dados como soma
$\sum_k p_X(k)\,p_Y(s - k)$ (aqui o subscrito é necessário); duas normais padrão independentes:
$f = \frac{1}{2\pi}e^{-(x^2 + y^2)/2}$, simétrica por rotação, a conta de
normalização é a da 9.46, e $P(X^2 + Y^2 \le r^2) = 1 - e^{-r^2/2}$ por
polares. Erros comuns: conferir a fatoração numa célula só; achar que as
marginais determinam a conjunta. Precisão: duas conjuntas diferentes com as
mesmas marginais (exemplo em tabela); a fatoração tem de valer no domínio
inteiro, e uma densidade constante num triângulo **não** é de variáveis
independentes (o domínio não é um retângulo).

**12.14 Covariância e correlação.** Ideia: a covariância mede se duas
variáveis andam juntas, entra na variância da soma, e a correlação é a
mesma medida sem unidade, sempre entre $-1$ e $1$. Motivador: uma carteira
com duas ações, cada uma com desvio de 20% ao ano, meio a meio: o desvio da
carteira é 17,3% com correlação 0,5, 14,1% com correlação 0 e 10% com
correlação $-0{,}5$ (diversificação). Reativar: 12.8, 12.13, produto escalar
e Cauchy-Schwarz (7.31). Figura principal: nuvens de pontos sorteados com
deslizante na correlação, de $-1$ a $1$, e os quadrantes em volta das
médias pintados pelo sinal de $(x - \mu_X)(y - \mu_Y)$ (componente-base).
Conteúdo: $\operatorname{Cov}(X, Y) = \mathbb{E}[(X - \mu_X)(Y - \mu_Y)] = \mathbb{E}[XY] - \mu_X\mu_Y$;
$\operatorname{Cov}(X, X) = \operatorname{Var}(X)$; bilinearidade;
$\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y) + 2\operatorname{Cov}(X, Y)$
(fecha a promessa da 12.8); independentes têm covariância 0, e a variância
da soma de independentes é a soma das variâncias; a variância da binomial
de novo, agora pelas indicadoras (bate com a 12.9); correlação
$\rho = \frac{\operatorname{Cov}}{\sigma_X\sigma_Y}$, entre $-1$ e $1$ pela
desigualdade de Cauchy-Schwarz (a mesma ideia do cosseno da 7.31), com
$\lvert \rho \rvert = 1$ só quando $Y = aX + b$; a inicialização de uma camada
como uso: $z = \sum_{i=1}^{n} w_i x_i$ com pesos e entradas independentes e
de média 0 tem variância $n\operatorname{Var}(w)\operatorname{Var}(x)$, e por
isso as inicializações dividem a variância dos pesos por $n$. Erros comuns:
achar que covariância 0 dá independência; ler a correlação como inclinação
da reta. Precisão: covariância 0 **não** implica independência ($X$ uniforme
em $\{-1, 0, 1\}$ e $Y = X^2$); a correlação só mede associação **linear**;
correlação não é causa (uma frase, a Estatística retoma); as hipóteses da
conta da inicialização (independência e média 0) são de modelo, e a lição
diz o que muda sem elas.

**12.15 Vetores aleatórios e normal multivariada.** Ideia: um vetor de
variáveis tem um vetor de médias e uma matriz de covariância, que é simétrica
e nunca dá variância negativa; esticar e girar normais padrão independentes
produz toda normal multivariada. Motivador: sortear pontos com uma
correlação dada a partir de sorteios independentes (o computador só sabe
sortear normais independentes: como fazer altura e peso que andam juntos?).
Reativar: 12.14, forma quadrática (9.37), produto externo (9.38), mudança de
variáveis (9.47), determinante e inversa (11.8, 11.9), autovetores de
matriz simétrica (11.11). Figura principal: a nuvem circular de $\vec{Z}$
levada por $\mathbf{x} = \boldsymbol{\mu} + A\mathbf{z}$ para uma nuvem elíptica, com os
eixos da elipse nos autovetores de $\Sigma$ (animado, com a matriz
ajustável). Conteúdo: vetor aleatório em negrito, com a tradução para a seta, $\boldsymbol{\mu}$, e
$\Sigma = \mathbb{E}[(\mathbf{x} - \boldsymbol{\mu})(\mathbf{x} - \boldsymbol{\mu})^{\mathsf{T}}]$
com as variâncias na diagonal; $\operatorname{Var}(\mathbf{w}^{\mathsf{T}}\mathbf{x}) = \mathbf{w}^{\mathsf{T}}\Sigma\mathbf{w} \ge 0$,
e por isso $\Sigma$ é semidefinida positiva; $\mathbf{y} = A\mathbf{x} + \mathbf{b}$
tem média $A\boldsymbol{\mu} + \mathbf{b}$ e covariância $A\Sigma A^{\mathsf{T}}$;
normal padrão em $\mathbb{R}^n$ (coordenadas independentes, 12.13);
$\mathbf{x} = \boldsymbol{\mu} + A\mathbf{z}$ tem covariância $AA^{\mathsf{T}}$; a
densidade $\mathcal{N}(\mathbf{x}; \boldsymbol{\mu}, \Sigma)$ com $\Sigma$ invertível, pela
mudança de variáveis da 9.47 (o $\sqrt{\det \Sigma}$ e o $\Sigma^{-1}$
explicados termo a termo); curvas de nível elípticas, com eixos nos
autovetores e semieixos proporcionais a $\sqrt{\lambda}$; combinação linear
de coordenadas de uma normal multivariada é normal, e a soma de normais
independentes é normal (consequência). Usos: o truque de
reparametrização dos modelos generativos ($\mathbf{z} = \boldsymbol{\mu} + \boldsymbol{\sigma} \odot \boldsymbol{\varepsilon}$, com $\odot$ explicado
coordenada a coordenada), o ruído dos modelos de difusão. Erros comuns:
trocar $\Sigma$ por $\Sigma^{-1}$ na densidade; confundir o $\Sigma$ com o
somatório. Precisão: duas normais podem não formar uma normal multivariada
($Y = SX$ com sinal $S$ sorteado: $Y$ é normal, $X + Y$ vale 0 com chance
$\frac{1}{2}$ e não é normal); em geral covariância 0 não implica
independência, mas para um par com distribuição normal **multivariada**
implica (não é o único caso: duas indicadoras também; não escrever “só”); $\Sigma$ não invertível não tem
densidade (a nuvem cai numa reta), e a lição mostra a figura.

**12.16 Lei dos grandes números.** Ideia: a média de muitas repetições
independentes se aproxima da esperança, porque a variância da média encolhe
como $\frac{\sigma^2}{n}$; é isso que liga a frequência observada à
probabilidade. Motivador: estimar $\int_0^1 e^{-x^2}\,dx$ (o valor
$0{,}746824$ da 9.55) sorteando pontos, sem primitiva nenhuma; quantos
sorteios garantem duas casas? Reativar: Chebyshev (12.8), variância da soma
de independentes (12.14), 12.2 (a promessa da frequência). Figura principal:
a média acumulada de sorteios de um dado, várias trajetórias com sementes
diferentes, e a faixa $\mu \pm \frac{k\sigma}{\sqrt{n}}$ se estreitando
(componente-base); segunda figura, pontos sorteados no quadrado para estimar
$\pi$ e a integral (Monte Carlo). Conteúdo: variáveis i.i.d.;
$\overline{X}_n$ tem esperança $\mu$ e variância $\frac{\sigma^2}{n}$;
enunciado da lei fraca, $P(\lvert \overline{X}_n - \mu \rvert \ge \varepsilon) \to 0$
para todo $\varepsilon > 0$, provado por Chebyshev com variância finita; a
frequência de um evento é a média das indicadoras, e a lei dá a ligação
prometida na 12.2; Monte Carlo para integrais; a conta do número de
sorteios por Chebyshev (folgada; a 12.17 dá uma estimativa melhor); a
descida do gradiente com lotes como uso: a média de $B$ gradientes sorteados
tem a esperança do gradiente completo e variância dividida por $B$, sob a
hipótese de sorteio com reposição. Erros comuns: a falácia da compensação;
achar que a soma $S_n - n\mu$ vai a zero. Precisão: a lei fala da
**média**, não da soma ($S_n - n\mu$ cresce, tipicamente, como $\sqrt{n}$);
“converge em probabilidade” é a frase do enunciado, não “toda sequência de
sorteios converge” (a lei forte, que diz algo assim, só citada); a prova usa
variância finita, e a lei vale só com esperança finita (citado); com a média
de Cauchy a lei falha (uma frase).

**12.17 Teorema central do limite.** Ideia: a soma de muitas variáveis
independentes de mesma distribuição, padronizada, tem distribuição perto da
normal padrão, qualquer que seja a distribuição de cada parcela. Motivador:
um servidor atende 100 requisições independentes, cada uma com tempo médio
de 50 ms e desvio de 30 ms; qual a chance de o total passar de 5,5 s?
$1 - \Phi(\frac{5}{3}) \approx 4{,}8\%$. Reativar: 12.12, 12.14, 12.16.
Figura principal: o histograma da soma de $n$ sorteios (dado, uniforme,
exponencial) com a normal por cima e deslizante em $n$, a exponencial mais
lenta por ser assimétrica (componente-base); segunda figura, a distribuição
exata da soma de dados pela soma da 12.13, para 1, 2, 3 e 10 dados.
Conteúdo: enunciado com as hipóteses (i.i.d., variância finita e positiva):
$P\left(\frac{S_n - n\mu}{\sigma\sqrt{n}} \le z\right) \to \Phi(z)$ para todo
$z$; a versão da média, com o desvio $\frac{\sigma}{\sqrt{n}}$ (anuncia o
erro padrão da Estatística); a lei dos grandes números diz para onde a média
vai, o teorema central diz o tamanho e a forma das flutuações; a binomial
como soma de Bernoulli: $\operatorname{Bin}(100;\ 0{,}5)$, $P(X \le 55)$
exato $0{,}8644$, normal sem correção $0{,}8413$, com a correção de meio
ponto $0{,}8643$ (a correção apresentada como costume que funciona, e a
lição mostra por que pela figura das barras); o número de sorteios da 12.16
refeito pela normal. Erros comuns: achar que os dados viram normais; aplicar
com $n$ pequeno a uma distribuição muito assimétrica. Precisão: é um
teorema de **limite**, e para um $n$ fixo a aproximação tem um erro que a
lição não calcula (Berry-Esseen em uma frase); exige variância finita (a
média de Cauchy continua Cauchy, em uma frase); “identicamente distribuídas”
pode ser relaxado, citado; a prova precisa de funções geradoras ou
características, fora do curso, e a lição diz isso sem fingir uma prova.

## 7. Componentes visuais

Antes de criar, procurar no `src/components/README.md`: o Cálculo 2 tem a
superfície e as curvas de nível (`Superficie3D`, `MapaDeNivel`) e a mudança
de variáveis com pontos sorteados (`MudancaVarDensidade`); o Cálculo 3 tem a
área até uma ponta que anda; a 7.31 tem a figura de Cauchy-Schwarz; a
combinatória tem a `ChoiceTree`, que não põe probabilidade nos ramos.

**Componentes-base (fase 0, um agente só),** numa pasta
`src/components/probabilidade/`:

- `sorteio.js`: gerador com semente (mulberry32) e sorteios uniforme,
  discreto, exponencial e normal (Box-Muller). **Toda figura com acaso usa
  semente fixa**, para a figura ser a mesma no build, na captura e no
  celular, com um botão “sortear de novo” que troca a semente;
- `ProbabilidadeArea`: o quadrado de área 1 repartido em eventos, com
  interseção, complemento e o encolhimento para $B$ (12.2 a 12.5);
- `ArvoreProbabilidades`: árvore com as chances nos ramos, os produtos nas
  folhas e destaque de caminhos (12.3 a 12.5, 12.9);
- `DistribuicaoBarras`: barras de uma distribuição discreta (dada ou de uma
  família: binomial, geométrica, Poisson), com acumulada opcional, linha da
  esperança, faixa $\pm\sigma$ e deslizantes nos parâmetros (12.6 a 12.10,
  12.17);
- `DensidadeArea`: densidade (uniforme, exponencial, normal ou função dada),
  área entre $a$ e $b$ com deslizantes e o valor no painel (12.11, 12.12);
- `SimulacaoMedia`: média ou frequência acumulada de sorteios, várias
  trajetórias e a faixa que se estreita, com botões de 1, 10 e 100 sorteios
  (12.2, 12.16);
- `NuvemDePontos`: pontos sorteados de uma normal de duas variáveis com
  correlação ou matriz dada, elipse e marginais opcionais (12.14, 12.15).

**Números vindos de sorteio.** O texto não cita número de uma simulação que
a figura desenha, a não ser que a figura mostre esse número no próprio
painel. O texto cita os valores teóricos, conferidos em `python3`.

Conferir com `scripts/capturar-figuras.js`, também em `WIDTH=390` e
`THEME=dark`, e os estados de deslizante e de botão com `CLIQUES=`.

## 8. Barra lateral, páginas a ajustar e ordem de entrega

**Barra lateral** (`sidebars/matematica.js`): depois de “11. Álgebra
linear”, a categoria “12. Probabilidade e estatística”, que contém a
categoria “Probabilidade” com link para o índice e as entradas 12.1 a 12.17,
como “9. Cálculo” contém “Cálculo 1”.

**Páginas existentes a ajustar (diff mínimo), na fase de costura:**

- `docs/matematica/index.md`: o capítulo 12 no roteiro;
- `analise-combinatoria/index.md` (seção “O que estará pronto para estudar
  depois”) e `analise-combinatoria/09-da-contagem-a-probabilidade.md`
  (“Para que serve” e Revisão curta): link para a 12.1 e a 12.2;
- `calculo-3/index.md` (“Para que isso serve?” e “O que vem depois”) e as
  passagens do Cálculo 3 que dizem “o bloco de probabilidade vai…” (9.50,
  9.51, 9.53, 9.55): link para a lição que usa a conta, sem reescrever;
- `calculo-2/index.md`, 9.43, 9.44, 9.45, 9.46 e 9.47 (as menções a
  densidade e à curva normal): link para a 12.11, 12.12 ou 12.13;
- `algebra-linear/index.md` (lista do que falta) e
  `algebra-linear/12-decomposicao-em-valores-singulares.mdx` (fecho):
  a probabilidade existe, com link; a verossimilhança fica para a
  Estatística;
- `docs/deep-learning/index.md`, tabela da matemática: linhas para as
  saídas que são probabilidades (12.2, 12.6), a inicialização (12.14), a
  descida estocástica (12.16) e os modelos generativos (12.15); o parágrafo
  dos blocos que faltam passa a dizer que a probabilidade existe e a
  estatística ainda não;
- `planos/deep-learning-modulo-1.md`, lição 1.5: a máxima verossimilhança
  continua pendente, agora da Estatística;
- `CLAUDE.md` e `AGENTS.md`, seções Estrutura (o capítulo 12, a pasta, os
  dois cursos) e Notação (a tabela da seção 4);
- a memória de pendências do curso.

**Ordem de entrega.** Dezessete páginas: **duas conversas** de escrita, pela
regra do `orquestrar.md` (bloco muito grande, uma conversa por metade).

| Fase | Conversa | Entrega |
|---|---|---|
| 0 | 1 | componentes-base (um agente), categoria na barra lateral (filtro temporário), notação no `CLAUDE.md` e no `AGENTS.md`, `onBrokenLinks: 'warn'` |
| 1 | 1 | Partes I e II: 12.2 a 12.10, em fila contínua de até 4 agentes, depois dos componentes-base |
| 2 | 2 | Partes III e IV: 12.11 a 12.17 e o índice 12.1 |
| 3 | 2 | costura, build com `'throw'`, conferência das referências cruzadas e das figuras |

Fatos que o orquestrador fixa em `$AG/fatos.md` antes da fase 1:

- as convenções da seção 4 (geométrica por tentativas, exponencial pela
  taxa, normal pela variância, $\mathbb{E}[X]$ com colchetes);
- a 12.2 enuncia a aditividade para sequências de disjuntos; a 12.10 a usa;
- a 12.7 prova a linearidade num $\Omega$ finito e **cita** a extensão para
  infinitos valores e para contínuas, que a 12.11 e a 12.13 usam;
- Markov e Chebyshev ficam na 12.8; a 12.16 os usa por citação;
- a variância da binomial sai por $\mathbb{E}[X(X - 1)]$ na 12.9 e pelas
  indicadoras na 12.14; os dois números batem;
- a 12.8 diz que a variância da soma fica para a 12.14, sem dar a fórmula;
- os exemplos herdados, com os mesmos números em todas as lições que os
  retomam: a soma de dois dados (10.10), a peça de 1 000 horas (9.50,
  9.51), os dois servidores uniformes (9.45), o teste médico da 12.5.

## 9. Riscos e decisões pendentes

- **Tamanho.** Dezesseis lições, contra uma estimativa de 14. A seção 3 diz
  as duas fusões possíveis, se o usuário quiser.
- **Rigor.** Os axiomas entram sem teoria da medida: espaço finito ou
  enumerável na Parte I e II, densidade como função integrável na Parte III,
  com uma frase dizendo que a teoria completa existe. A lei fraca é provada;
  o teorema central é enunciado com hipóteses e mostrado por figura e por
  contas exatas, sem prova.
- **Simulação na trilha de matemática.** As lições de matemática não têm
  código Python. O acaso aparece nas figuras (componentes com semente fixa),
  e as contas do texto são as teóricas. O código fica para o deep learning.
- **Fronteira com a Estatística.** Média e variância **de dados**, o $n - 1$,
  estimador e verossimilhança não entram aqui, nem como exemplo resolvido.
  Toda vez que uma lição chegar perto, ela diz em uma frase que a
  Estatística retoma.
