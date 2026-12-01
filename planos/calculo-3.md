# Plano de implementação: Cálculo 3 (integração por partes, integrais impróprias, séries)

Este documento planeja o terceiro curso do capítulo **9. Cálculo** da trilha
de matemática. Ele não é conteúdo do site: fica fora de `docs/` e não
participa do build. Serve de roteiro para quem escreve as lições, seguindo
**só a skill `tutor-matematica`**, e para o orquestrador
(`.claude/skills/tutor-matematica/agentes/orquestrar.md`).

Data do plano: 1º de dezembro de 2026.

## 1. Por que este curso, e por que agora

O próximo bloco do curso é probabilidade e estatística. A conferência dos
pré-requisitos (conversa de 01/12/2026) achou três lacunas de cálculo, e
nenhuma outra:

| Lacuna | O que trava na probabilidade e na estatística |
|---|---|
| **integral imprópria** (hoje só um aviso na 9.46 e na 9.47) | toda distribuição contínua num domínio sem fim: área total 1, esperança e variância da exponencial, da normal, da gama, da t e da qui-quadrado |
| **integração por partes** (não existe) | esperança da exponencial ($\int x e^{-\lambda x}\,dx$), variância da normal, função gama |
| **progressões e séries** (não existem) | distribuição geométrica, esperança de variável discreta com infinitos valores, Poisson ($\sum \frac{\lambda^k}{k!} = e^{\lambda}$) |

O usuário pediu (01/12/2026) um Cálculo 3 **curto** com essas três frentes.
Elas voltam depois na teoria da informação (entropia de distribuições
contínuas, somas infinitas) e na otimização. A probabilidade e o deep learning
entram nas lições como **usos**, ao lado de farmacologia, finanças e física,
nunca como razão de ser da matemática (objetivo duplo do curso). As lições não
ensinam probabilidade: o bloco seguinte é que vai retomar estes resultados.

## 2. Escopo e o que fica de fora

Entra: integração por partes; integrais impróprias dos dois tipos; critério
de comparação; as integrais $\int_0^{+\infty} x^n e^{-x}\,dx$ e a função gama;
sequências e limite de sequência; progressão aritmética e geométrica; série
geométrica; critérios de convergência (termo geral, comparação, integral,
razão); polinômio e série de Taylor.

Fica de fora, e o roteiro diz isso: frações parciais e substituição
trigonométrica; volumes de sólidos por integração; séries de potências em
geral (raio de convergência de qualquer série, derivar e integrar termo a
termo); séries de Fourier. Quatro passagens do Cálculo 1 anunciam frações
parciais e volumes como parte do Cálculo 3: a costura (seção 8) ajusta o
texto para dizer que eles ficam para depois.

Mesmo critério dos cursos anteriores: **profundidade em menos lições vale
mais que cobertura**, uma ideia central por página.

## 3. Estrutura de arquivos

```
docs/matematica/calculo/calculo-3/
  index.md                                  9.48  Roteiro do Cálculo 3
  01-integracao-por-partes.mdx              9.49  Integração por partes
  02-integrais-improprias.mdx               9.50  Integrais impróprias
  03-comparacao-e-funcao-gama.mdx           9.51  Comparação e função gama
  04-sequencias.mdx                         9.52  Sequências
  05-progressoes-e-serie-geometrica.mdx     9.53  Progressões e série geométrica
  06-convergencia-de-series.mdx             9.54  Convergência de séries
  07-serie-de-taylor.mdx                    9.55  Polinômio e série de Taylor
```

Ids: `matematica/calculo/calculo-3/integracao-por-partes`, e assim por
diante. A numeração continua a do capítulo 9 (o Cálculo 2 vai até 9.47). O
índice é o 9.48, e o arquivo `NN-...` é a lição 9.(NN+48). Na barra lateral,
“9. Cálculo” ganha a categoria “Cálculo 3”, depois da “Cálculo 2”.

## 4. Notação nova

Registrar no `CLAUDE.md` e no `AGENTS.md`, seção Notação da casa, na fase 0.

| Escreva | Significado | Primeira vez |
|---|---|---|
| `\Big[u\,v\Big]_a^b` | $u(b)v(b) - u(a)v(a)$, como a avaliação do teorema fundamental no Cálculo 1 | 9.49 |
| `\int_a^{+\infty} f(x)\,dx`, `\int_{-\infty}^{+\infty} f(x)\,dx` | integral imprópria; infinito sempre com sinal, como nos limites | 9.50 |
| `\Gamma(s)` | função gama | 9.51 |
| `(a_n)`, `a_n` | sequência e seu termo de índice $n$ | 9.52 |
| `\lim_{n \to +\infty} a_n` | limite de sequência | 9.52 |
| `S_n` | soma parcial: a soma dos $n$ primeiros termos | 9.53 |
| `\sum_{k=0}^{+\infty} a_k` | série; o índice da soma é $k$, e o limite de cima leva o sinal, pela regra do infinito com sinal | 9.53 |
| `f^{(n)}(a)` | derivada de ordem $n$ | 9.55 |
| `T_n(x)` e `R_n(x)` | polinômio de Taylor de ordem $n$ e o resto (erro) | 9.55 |

Decisão deste plano: o `+\infty` também no limite de cima do somatório,
pela regra da casa. A lição 9.53 avisa que fora do curso o aluno vai ver
$\sum_{k=0}^{\infty}$, sem o sinal, e que é a mesma coisa.

## 5. O que vem antes

| Bloco | Lições |
|---|---|
| limites no infinito, L'Hôpital | 9.4, 9.22 |
| aproximação linear (reta tangente) | 9.7 |
| regra do produto, regra da cadeia | 9.10, 9.11 |
| exponencial e logaritmo, derivadas | 6.2 a 6.7, 9.13 |
| o número $e$ como limite de $(1 + \frac{1}{n})^n$ | 6.3 |
| integral definida, teorema fundamental, substituição | 9.24 a 9.26 |
| notação de somatório | 9.23 |
| Taylor de ordem 2 numa variável | 9.39 (seção “Aproximação de segunda ordem”) |
| integral de Gauss, primeira integral imprópria | 9.46 |
| fatorial | 10.4 |

Lacuna de pré-requisito resolvida dentro do curso: **progressão aritmética e
geométrica** não existem no curso. Juros compostos (6.2) e decaimento (6.3)
são PGs sem o nome; a 9.53 dá o nome e a soma.

Numeração conferida na barra lateral em 01/12/2026: 9.22 é a regra de
L'Hôpital (o rótulo usa aspas duplas por causa do apóstrofo).

## 6. As lições

Cada bloco diz a ideia central, o motivador sugerido, o que reativar, o
conteúdo, os erros comuns e **os pontos de precisão**, que são o risco
principal deste curso: “a área de uma curva que vai a zero é finita” e “uma
série cujo termo vai a zero converge” são as frases falsas mais tentadoras de
todo o cálculo.

### 9.48 Roteiro do Cálculo 3 (`index.md`)

A pergunta do curso: como somar infinitas coisas, seja uma área que não
termina, seja uma lista de números que não acaba, e saber quando o resultado
é um número? Três partes:

- Parte I, integrais (9.49 a 9.51): uma técnica nova (partes) e uma extensão
  (impróprias);
- Parte II, sequências e séries (9.52 a 9.55).

Reativação: limite no infinito (9.4), integral definida (9.24), regra do
produto (9.10). Um parágrafo sobre os usos: dose de remédio repetida,
perpetuidade em finanças, como a calculadora acha $e^{0{,}3}$, e o bloco de
probabilidade que vem depois. O que fica de fora (seção 2), dito em uma
frase.

### Parte I: integrais

**9.49 Integração por partes.** Ideia: a regra do produto lida ao contrário.
Motivador: as vendas de um produto lançado sobem e caem com taxa
$v(t) = t\,e^{-t/2}$ (mil unidades por mês); quanto se vende nos 6 primeiros
meses? A substituição não resolve, e a lição diz por quê, retomando o
contraexemplo prometido na 9.26 ($\int x\,e^x\,dx$ não é
$\frac{x^2}{2}e^x$, e a primitiva certa é $(x - 1)e^x$). Reativar: regra do
produto (9.10), teorema fundamental (9.25), substituição (9.26). Figura
principal: o retângulo $u\,v$ dividido em duas áreas, a de $\int u\,dv$ e a de
$\int v\,du$ (versão geométrica da fórmula, com a curva parametrizada e os
dois retângulos dos extremos). Conteúdo: a fórmula
$\int u\,v'\,dx = u\,v - \int u'\,v\,dx$, deduzida integrando a regra do
produto; a versão definida com $\Big[u\,v\Big]_a^b$; como escolher $u$
(o que fica mais simples ao derivar) com um exemplo de escolha ruim que piora
a integral; $\int \ln x\,dx$ com $v' = 1$; partes repetidas
($\int x^2 e^{x}\,dx$); um exemplo que volta à integral inicial
($\int e^x \sen x\,dx$) resolvido como equação. Usos: o momento de uma
distribuição de massa, a conta de vendas. Erros comuns: esquecer o sinal de
menos; trocar $u$ e $v'$ e obter uma integral mais difícil; achar que
$\int u\,v'\,dx = u\,v$. Precisão: a fórmula exige $u$ e $v$ com derivadas
contínuas no intervalo; a regra de escolha (logaritmo, potência,
exponencial) é um costume, não um teorema, e a lição mostra um caso em que
ela não decide sozinha. Fechar a promessa do exercício da 9.44 (primitiva de
$y\cos(xy)$ em $y$).

**9.50 Integrais impróprias.** Ideia: integrar até o infinito, ou até onde a
função dispara, é calcular uma integral comum e passar ao limite. Motivador:
a área sob a curva da concentração de um remédio no sangue,
$c(t) = c_0\,e^{-kt}$ (retoma o problema da 6.3), mede a exposição total do
corpo ao remédio; o tempo não tem fim. Reativar: limites no infinito (9.4),
o aviso da 9.46 e da 9.47 (que agora vira definição). Figura principal: a área
de $0$ a $b$ com deslizante em $b$ e o valor no painel, para $1/x^2$ (o valor
encosta em 1) e para $1/x$ (o valor cresce sem parar), lado a lado.
Conteúdo: tipo 1 (intervalo sem fim) e tipo 2 (integrando ilimitado numa
ponta), definidos como limite; converge e diverge; as integrais-padrão
$\int_1^{+\infty} \frac{1}{x^p}\,dx$ (converge se e só se $p > 1$) e
$\int_0^1 \frac{1}{x^p}\,dx$ (converge se e só se $p < 1$), com a fronteira
$p = 1$ divergindo nos dois tipos; $\int_0^{+\infty} \lambda e^{-\lambda x}\,dx = 1$
para $\lambda > 0$; as duas pontas infinitas, divididas num ponto, com cada
metade convergindo **separadamente**. Usos: exposição total ao remédio
($\frac{c_0}{k}$), energia para levar um corpo ao infinito, a área 1 que o
bloco de probabilidade vai exigir. Erros comuns: aplicar o teorema
fundamental por cima de um ponto onde a função dispara
($\int_{-1}^{1} \frac{1}{x^2}\,dx$ “dá” $-2$, uma área negativa de função
positiva: a contradição denuncia o erro); calcular
$\int_{-\infty}^{+\infty} x\,dx$ com o corte simétrico e achar 0.
Precisão: a função ir a zero **não** garante área finita ($1/x$); o corte
simétrico $\lim_{a \to +\infty} \int_{-a}^{a}$ não é a definição, e ele
coincide com a integral só quando ela converge (a 9.46 usou o corte simétrico
para uma função em que isso vale, e a lição diz isso); “diverge” inclui o
caso sem limite nenhum ($\int_0^{+\infty} \cos x\,dx$), não só o que vai a
$+\infty$.

**9.51 Comparação e função gama.** Ideia: dá para saber se uma integral
imprópria converge sem calculá-la, comparando com outra que já se conhece; e
partes mais impróprias calculam a família $\int_0^{+\infty} x^n e^{-x}\,dx$.
Motivador: o tempo médio que o remédio da 9.50 fica no corpo,
$\frac{\int_0^{+\infty} t\,c(t)\,dt}{\int_0^{+\infty} c(t)\,dt}$, que dá
$\frac{1}{k}$ (usa partes, 9.49, e imprópria, 9.50). Reativar: L'Hôpital
(9.22) para $x^n e^{-x} \to 0$; fatorial (10.4); integral de Gauss (9.46).
Figura principal: duas curvas positivas, uma por cima da outra, com as áreas
até $b$ crescendo juntas (deslizante). Conteúdo: critério de comparação
(para $0 \le f(x) \le g(x)$: se $\int g$ converge, $\int f$ converge; se
$\int f$ diverge, $\int g$ diverge); $\int_1^{+\infty} e^{-x^2}\,dx$ converge
por comparação com $e^{-x}$; $\int_0^{+\infty} x^n e^{-x}\,dx = n!$ por
partes repetidas (valores $1, 1, 2, 6, 24$ para $n = 0$ a $4$); a função gama
$\Gamma(s) = \int_0^{+\infty} x^{s-1} e^{-x}\,dx$ para $s > 0$, com
$\Gamma(n + 1) = n!$ e $\Gamma(\frac{1}{2}) = \sqrt{\pi}$ (substituição
$x = u^2$ e a integral de Gauss); $\int_{-\infty}^{+\infty} x^2 e^{-x^2/2}\,dx = \sqrt{2\pi}$
por partes (anuncia a variância da normal). Erros comuns: usar a comparação
no sentido errado (estar abaixo de uma que diverge não diz nada); comparar
com função negativa. Precisão: o critério vale para funções **não
negativas**; a integral da gama não converge para $s \le 0$ (a fronteira é o
$p < 1$ da 9.50), e a lição diz que a função gama se estende a outros valores
por outro caminho, sem tratar disso; $\Gamma(n + 1) = n!$, não
$\Gamma(n) = n!$ (o deslocamento de 1 é o erro mais comum).

### Parte II: sequências e séries

**9.52 Sequências.** Ideia: uma sequência é uma função cuja entrada é o número
de ordem $n$, e o limite dela pergunta para onde os termos vão quando $n$
cresce. Motivador: uma pessoa toma a mesma dose de remédio a cada 8 horas, e
entre doses o corpo elimina uma fração fixa: a quantidade logo depois da dose
$n$ segue $a_{n+1} = r\,a_n + d$. Ela cresce para sempre? (Tende a
$\frac{d}{1 - r}$, o “nível de equilíbrio”; a 9.53 deduz o valor.) Reativar:
função (5.2), limite no infinito (9.4), $(1 + \frac{1}{n})^n$ (6.3). Figura
principal: os pontos $(n, a_n)$ e a faixa de largura $\varepsilon$ em volta do
limite, com deslizante de $\varepsilon$ e o $N$ a partir do qual todos os
pontos ficam dentro. Conteúdo: notação $(a_n)$, termo geral e recorrência;
limite de sequência, primeiro pela tabela e pela figura, depois pela
definição com $\varepsilon$ e $N$ e a tradução de cada símbolo; se
$f(x) \to L$ quando $x \to +\infty$, então $f(n) \to L$ (e assim L'Hôpital
passa a servir para sequências); o comportamento de $r^n$ conforme $r$
($\lvert r \rvert < 1$, $r = 1$, $r = -1$, $\lvert r \rvert > 1$); o limite
$\frac{x^n}{n!} \to 0$ para todo $x$, porque o fatorial vence a potência (que
a 9.55 usa); sequência crescente e limitada converge (enunciado, sem prova,
com a figura). Retomar a 6.3: lá o limite de $(1 + \frac{1}{n})^n$ foi visto
pela tabela; aqui ele ganha a prova com logaritmo e L'Hôpital. Erros comuns:
achar que uma sequência que oscila “tende aos dois valores”; confundir a
sequência com a soma dos termos. Precisão: a volta é falsa: $f(n) \to L$ não
implica $f(x) \to L$ ($\sen(\pi x)$ vale 0 em todo inteiro e não tem limite);
crescente sem ser limitada pode divergir ($a_n = n$); o limite não depende dos
primeiros termos.

**9.53 Progressões e série geométrica.** Ideia: somar uma lista infinita é
olhar para as somas parciais e perguntar se elas têm limite. Motivador: a dose
repetida da 9.52, escrita como soma ($d + d r + d r^2 + \ldots$), e a
perpetuidade em finanças (um título que paga R\$ 100 por ano para sempre: quanto
vale hoje, com juros de 5% ao ano?). Reativar: juros compostos (6.2),
somatório (9.23), sequências (9.52). Figura principal: o quadrado de lado 1
preenchido por metade, um quarto, um oitavo, animado, com a soma parcial no
painel; segunda figura, o gráfico em “serra” da dose repetida encostando no
nível de equilíbrio. Conteúdo: progressão aritmética e a soma de Gauss
($1 + 2 + \ldots + n = \frac{n(n + 1)}{2}$, pela figura da escada dobrada);
progressão geométrica e a soma finita
$S_n = a\,\frac{1 - r^n}{1 - r}$ ($r \neq 1$), pela conta $S_n - r\,S_n$;
série como limite das somas parciais; a série geométrica
$\sum_{k=0}^{+\infty} a\,r^k = \frac{a}{1 - r}$ quando $\lvert r \rvert < 1$,
e diverge quando $\lvert r \rvert \ge 1$ (com $a \neq 0$); a dízima
$0{,}999\ldots = 1$; a soma
$\sum_{k=1}^{+\infty} k\,r^{k-1} = \frac{1}{(1 - r)^2}$ para
$\lvert r \rvert < 1$, também por $S - rS$, depois de mostrar que ela
converge (com $r = \frac{1}{2}$, $\sum k\,(\frac{1}{2})^{k} = 2$: anuncia a
esperança da distribuição geométrica). Usos: nível de equilíbrio do remédio,
perpetuidade (R\$ 2.000), o desconto $\gamma$ das recompensas futuras no
aprendizado por reforço. Erros comuns: usar $\frac{a}{1 - r}$ com
$r \ge 1$ ($1 + 2 + 4 + \ldots$ “igual a” $-1$); errar o primeiro termo
quando a soma começa em $k = 1$. Precisão: a manipulação $S - rS$ só vale
depois que se sabe que $S$ é um número (com $1 - 1 + 1 - \ldots$, a mesma
manipulação “prova” coisas falsas); a série $\sum a\,r^k$ é a soma dos termos,
não o termo $a\,r^k$, que é uma sequência.

**9.54 Convergência de séries.** Ideia: o termo ir a zero é necessário, mas
não basta; para decidir, compara-se a série com uma integral ou com outra
série conhecida. Motivador: empilhar livros iguais na beira da mesa, cada um
avançando sobre o de baixo: o avanço total pode passar do tamanho de um livro?
Os avanços são $\frac{1}{2}, \frac{1}{4}, \frac{1}{6}, \ldots$ (em
comprimentos de livro), metade da série harmônica, e a soma cresce sem limite,
devagar (com 4 livros o avanço já passa de um livro). Reativar: integrais
impróprias (9.50), comparação (9.51), série geométrica (9.53). Figura
principal: os retângulos de altura $\frac{1}{k}$ por cima e por baixo da curva
$\frac{1}{x}$ (teste da integral), com deslizante no número de termos;
segunda figura, a pilha de livros. Conteúdo: teste do termo geral (se
$a_k \not\to 0$, diverge); a série harmônica diverge (pelo agrupamento e
pela integral); teste da integral (para $f$ positiva, contínua e decrescente
em $[1, +\infty[$); as séries $\sum \frac{1}{k^p}$ convergem se e só se
$p > 1$ (com $\sum \frac{1}{k^2} = \frac{\pi^2}{6}$ só citado); comparação
para séries de termos não negativos; teste da razão (limite menor que 1
converge, maior que 1 diverge, igual a 1 não decide, mostrado com
$\sum \frac{1}{k}$ e $\sum \frac{1}{k^2}$, que dão razão 1 as duas);
$\sum \frac{x^k}{k!}$ converge para todo $x$ pela razão; convergência
absoluta, e a série harmônica alternada, que converge (para $\ln 2$, só
citado) sem convergir absolutamente. Erros comuns: concluir convergência
porque o termo vai a zero; concluir que o teste da razão com limite 1 prova
divergência. Precisão: os testes de comparação e da integral exigem termos
não negativos (e a integral, função decrescente); o teste da integral diz se
converge, mas a soma da série não é o valor da integral; reordenar os termos
de uma série que não converge absolutamente pode mudar a soma (uma frase,
sem prova).

**9.55 Polinômio e série de Taylor.** Ideia: a reta tangente (9.7) e a
parábola de segunda ordem (9.39) são os dois primeiros degraus de uma escada:
o polinômio de grau $n$ que copia o valor e as $n$ primeiras derivadas da
função num ponto. Motivador: a calculadora só sabe somar e multiplicar; como
ela acha $e^{0{,}3}$ ou $\sen(0{,}2)$? Reativar: aproximação linear (9.7),
Taylor de ordem 2 (9.39), derivada de $e^x$, $\sen x$, $\cos x$ (9.12,
9.13), $\frac{x^n}{n!} \to 0$ (9.52), teste da razão (9.54). Figura
principal: $e^x$ (e depois $\sen x$) com $T_n$ por cima e deslizante em $n$,
mostrando a faixa em que a aproximação é boa crescer; para $\ln(1 + x)$, a
mesma figura mostrando que fora de $]-1, 1]$ a aproximação piora com $n$.
Conteúdo: coeficiente $\frac{f^{(k)}(a)}{k!}$, deduzido como na 9.39
(derivar $k$ vezes o polinômio); o polinômio de Taylor $T_n$; o resto de
Lagrange $R_n(x) = \frac{f^{(n+1)}(c)}{(n+1)!}(x - a)^{n+1}$ para algum $c$
entre $a$ e $x$, enunciado com as hipóteses (derivadas até a ordem $n + 1$
num intervalo que contém $a$ e $x$; a lição liga ao teorema do valor médio,
9.18, que é o caso $n = 0$); série de Taylor; $e^x = \sum_{k=0}^{+\infty} \frac{x^k}{k!}$
**para todo $x$**, provado com o resto e $\frac{x^n}{n!} \to 0$; as séries
de $\sen x$ e $\cos x$; a de $\ln(1 + x)$, que só vale em $]-1, 1]$; a
consequência $\sum_{k=0}^{+\infty} \frac{\lambda^k}{k!} = e^{\lambda}$
(anuncia a distribuição de Poisson). Usos: a calculadora (quantos termos para
6 casas de $e^{0{,}3}$, pelo resto), física (pêndulo com $\sen\theta \approx \theta$),
a aproximação de segunda ordem dos métodos de otimização. Erros comuns:
esquecer o fatorial; usar a série de $\ln(1 + x)$ com $x = 2$. Precisão:
$T_n$ é aproximação **perto de $a$**, não em todo lugar; a série de Taylor
pode convergir só num intervalo; e convergir não basta para ser igual à
função (o contraexemplo $e^{-1/x^2}$, que tem todas as derivadas nulas em 0,
entra em uma frase, pela regra do contraexemplo exótico da skill); a prova de
que a série é a função passa pelo resto, não pela convergência da série.

## 7. Componentes visuais previstos

Antes de criar, procurar no `src/components/README.md`: o Cálculo 1 já tem
figuras de área sob curva, soma de Riemann com deslizante e reta tangente, e o
Cálculo 2 tem `HessianaTaylor` (9.39).

- **área até $b$ com deslizante e valor no painel** (9.50, 9.51), com duas
  curvas lado a lado ou uma por cima da outra: o componente mais reutilizado;
- **retângulo $u\,v$ dividido** pela curva (9.49);
- **pontos $(n, a_n)$ com faixa $\varepsilon$ e o $N$** (9.52);
- **quadrado preenchido por metades** e **serra da dose repetida** (9.53);
- **retângulos por cima e por baixo de $\frac{1}{x}$** e **pilha de livros**
  (9.54);
- **$T_n$ sobre a função, com deslizante em $n$** (9.55).

Conferir com `scripts/capturar-figuras.js`, também em `WIDTH=390` e
`THEME=dark`, e os estados de deslizante com `CLIQUES=`.

## 8. Barra lateral, páginas a ajustar e ordem de entrega

**Barra lateral** (`sidebars/matematica.js`): dentro de “9. Cálculo”, depois
de “Cálculo 2”, a categoria “Cálculo 3” com link para o índice e as entradas
9.48 a 9.55.

**Páginas existentes a ajustar (diff mínimo), na fase de costura:**

- `calculo-1/index.md`, seção O que vem depois (linha ~342), e
  `calculo-1/26-area-entre-curvas.mdx` (linha ~975): o Cálculo 3 existe, com
  link; frações parciais, volumes e séries de potências em geral ficam para
  depois;
- `calculo-1/25-primitivas-e-substituicao.mdx`, três menções (linhas ~299,
  ~673, ~988): link para a 9.49;
- `calculo-2/index.md` (linha ~396): o Cálculo 3 existe, com link;
- `calculo-2/18-coordenadas-polares.mdx` (aviso da linha ~729 e linha ~768)
  e `calculo-2/19-mudanca-de-variaveis.mdx` (aviso da linha ~851): link para a
  9.50, sem reescrever o aviso;
- `calculo-2/16-integrais-iteradas.mdx` (linha ~1145): link para a 9.49;
- `exponenciais-e-logaritmos/02-decaimento-e-o-numero-e.mdx`: uma linha
  apontando para a prova do limite de $e$ na 9.52;
- `docs/matematica/index.md`, item 9 do roteiro: o Cálculo 3;
- `CLAUDE.md` e `AGENTS.md`, seção Estrutura (o Cálculo 3 existe, 9.48 a
  9.55) e Notação (a tabela da seção 4);
- a memória de pendências do curso: o Cálculo 3 pronto, a probabilidade
  destravada.

**Ordem de entrega.** Oito páginas cabem numa conversa, em duas ondas de 4
autores.

| Fase | Entrega |
|---|---|
| 0 | categoria na barra lateral (filtro temporário), notação no `CLAUDE.md` e no `AGENTS.md`, `onBrokenLinks: 'warn'` |
| 1 | 9.49, 9.50, 9.52, 9.53 (sem dependência de texto entre si além dos fatos fixados) |
| 2 | 9.51, 9.54, 9.55 e o índice 9.48 |
| 3 | costura, build com `'throw'`, conferência das referências cruzadas e das figuras |

Fatos que o orquestrador fixa antes da fase 1, para as lições escritas ao
mesmo tempo: o motivador do remédio ($c(t) = c_0 e^{-kt}$, retomado da 6.3)
atravessa 9.50, 9.51, 9.52 e 9.53, com os mesmos números em todas; a 9.52
deixa o nível de equilíbrio $\frac{d}{1 - r}$ para a 9.53 deduzir; a 9.53
usa $\frac{x^n}{n!} \to 0$ só por citação da 9.52; o motivador de vendas da
9.49 é o mesmo número na lição inteira.

## 9. Riscos e decisões pendentes

- **Curso curto.** Sete lições e o índice. Se a probabilidade precisar de
  séries de potências em geral (função geradora de momentos, para provar o
  teorema central do limite), ela ganha uma lição própria depois; o plano do
  bloco de probabilidade decide.
- **Rigor.** A definição com $\varepsilon$ e $N$ aparece numa seção da 9.52,
  sem exercícios de demonstração, como o limite com $\varepsilon$ e $\delta$
  no Cálculo 1. O resto de Lagrange é enunciado, com a ligação ao teorema do
  valor médio, e provado só no caso $n = 0$.
- **Contraexemplos exóticos.** Entram os curtos que delimitam um teorema do
  curso ($\sen(\pi x)$ nos inteiros, $1 - 1 + 1 - \ldots$, $\int_{-1}^1
  \frac{1}{x^2}\,dx$); $e^{-1/x^2}$ e o teorema de reordenação de Riemann
  ficam em uma frase cada.
- **Sobreposição com a probabilidade.** As lições calculam
  $\int_0^{+\infty} \lambda e^{-\lambda x}\,dx = 1$,
  $\sum k\,r^{k-1} = \frac{1}{(1 - r)^2}$ e
  $\sum \frac{\lambda^k}{k!} = e^{\lambda}$ como contas de cálculo, com uma
  frase dizendo que o bloco de probabilidade vai usá-las. Não definem
  distribuição, esperança nem densidade.
