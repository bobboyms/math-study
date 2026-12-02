---
title: Cálculo 1
---

# Cálculo 1: medir o que muda a cada instante

Nos capítulos anteriores, você aprendeu a descrever uma relação inteira por meio
de uma função e a enxergá-la num gráfico. Mas quatro perguntas sobre **ritmo** e
**melhor valor** ficaram pela metade ao longo do caminho:

- Na lição de taxa média, um veículo com posição $s(t) = t^2$ metros percorreu,
  em média, 4 m/s entre 1 s e 3 s. Faltou dizer o que o velocímetro marca **no
  instante** $t = 2$ s.
- Na lição de polinômios, cortar quadrados nos cantos de uma chapa de 30 cm por
  20 cm deu um volume máximo perto do corte de 4 cm, maior que o de 5 cm. Faltou
  uma ferramenta capaz de calcular o corte exato.
- Na lição do número $e$, ficou anunciado que $e^x$ é a única exponencial cuja
  taxa de variação em cada ponto coincide com o próprio valor da função. Faltou
  demonstrar por quê.
- Na lição de radianos, uma tabela mostrou que $\frac{\sen x}{x}$ se aproxima de
  1 quando o ângulo encolhe. Faltou provar que esse valor final é mesmo 1.

Este capítulo paga todas essas promessas. A pergunta que organiza as vinte e seis
lições a seguir é:

> Como medir o ritmo de uma quantidade que **muda a cada instante**, e como
> recuperar o total acumulado a partir desse ritmo?

## O que vem antes

O Cálculo 1 reúne quase todas as ferramentas construídas nos oito primeiros
capítulos do curso:

- De [Taxa média de variação](../../funcoes/taxa-media-de-variacao): o quociente
  de diferenças $\frac{f(a+h)-f(a)}{h}$ e o desenho das retas secantes girando
  até encostar na tangente. Aquela lição parou no último passo: definir com
  precisão o que significa “$h$ se aproxima de zero”. Essa é a primeira página
  deste capítulo.
- De [Álgebra](../../algebra/): fatoração, produto pelo conjugado e soma de
  frações algébricas. Essas técnicas voltam na segunda página, porque calcular
  um limite exige, na maioria das vezes, reescrever uma fração sem alterar o
  valor dela.
- De [Funções](../../funcoes/): domínio, sinal, crescimento, composição e função
  inversa. A regra da cadeia deriva uma composição de funções. A derivada do
  logaritmo nasce da relação com a função inversa. E o quadro de sinais volta
  para mostrar onde um gráfico sobe ou desce.
- De [Exponenciais e logaritmos](../../exponenciais-e-logaritmos/) e de
  [Geometria e trigonometria](../../geometria/): as famílias de funções que este
  capítulo aprende a derivar e a integrar, as áreas de polígonos e a medida de
  ângulos em radianos. Sem os radianos, a derivada do seno carregaria um fator
  numérico extra em toda conta.

Se algum desses blocos estiver distante na memória, passe antes pela
[Revisão geral](../../revisao-geral). Para testar agora se a base está pronta,
resolva as quatro perguntas rápidas abaixo no papel antes de abrir cada
resposta.

**1.** Para a posição $s(t) = t^2$, monte e simplifique o quociente de
diferenças entre os instantes $2$ e $2 + h$, com $h \neq 0$. Por que a condição
$h \neq 0$ precisa aparecer?

<details>
<summary>Conferir</summary>

Primeiro calculamos a posição em cada instante: $s(2 + h) = (2 + h)^2 = 4 + 4h + h^2$
(pelo quadrado da soma, incluindo o dobro do produto $2 \times 2 \times h = 4h$)
e $s(2) = 2^2 = 4$. A variação da posição é $(4 + 4h + h^2) - 4 = 4h + h^2$.
Colocando o fator comum $h$ em evidência no numerador, o quociente fica:

$$
\frac{s(2 + h) - s(2)}{h} = \frac{4h + h^2}{h} = \frac{h(4 + h)}{h} = 4 + h,
\qquad h \neq 0.
$$

A restrição $h \neq 0$ é necessária por dois motivos. Primeiro, com $h = 0$ o
denominador zera, e a divisão $\frac{0}{0}$ não existe. Segundo, dividir
numerador e denominador por $h$ só preserva o valor da fração quando $h$ é
diferente de zero. Essa expressão $4 + h$ abre a primeira lição do capítulo.

</details>

**2.** Simplifique a fração $\dfrac{x^2 - 4}{x - 2}$ para $x \neq 2$. Quanto
vale a expressão simplificada em $x = 1{,}99$ e em $x = 2{,}01$?

<details>
<summary>Conferir</summary>

Numa fração, só podemos cancelar fatores que multiplicam a linha inteira, nunca
parcelas soltas. O numerador $x^2 - 4$ é uma diferença de quadrados e se fatora
como $(x - 2)(x + 2)$. Para $x \neq 2$, o fator $(x - 2)$ não é zero. Por isso,
podemos dividir numerador e denominador por $(x - 2)$:

$$
\frac{x^2 - 4}{x - 2} = \frac{(x - 2)(x + 2)}{x - 2} = x + 2, \qquad x \neq 2.
$$

Em $x = 1{,}99$, o resultado é $1{,}99 + 2 = 3{,}99$. Em $x = 2{,}01$, o
resultado é $2{,}01 + 2 = 4{,}01$. A fração original não existe em $x = 2$, onde
o gráfico tem um buraco, mas os valores ao redor cercam o número $4$. Reescrever
uma expressão para sair de $\frac{0}{0}$ é o método central da segunda lição.

</details>

**3.** Se $f(u) = u^3$ e $g(x) = 2x + 1$, escreva as compostas $f(g(x))$ e
$g(f(x))$ e compare os valores delas em $x = 1$. Em seguida, diga qual função
desfaz $h(x) = e^x$.

<details>
<summary>Conferir</summary>

Em $f(g(x))$, a regra interna calcula $2x + 1$ e a regra externa eleva esse
resultado inteiro ao cubo: $f(g(x)) = (2x + 1)^3$. Em $g(f(x))$, a ordem se
inverte: primeiro calculamos $x^3$ e depois multiplicamos por $2$ e somamos $1$,
obtendo $g(f(x)) = 2x^3 + 1$. Para $x = 1$, a primeira dá $(2 + 1)^3 = 27$ e a
segunda dá $2 \times 1^3 + 1 = 3$: trocar a ordem muda a função. Saber separar a
função de dentro e a função de fora é o que faz a regra da cadeia funcionar.

Já a função que desfaz $h(x) = e^x$ é o logaritmo natural, $h^{-1}(x) = \ln x$,
definida para $x > 0$. Valem $\ln(e^x) = x$ para todo $x$ real e $e^{\ln x} = x$
para todo $x > 0$. Na Parte II, essa inversão entrega a derivada de $\ln x$ a
partir da derivada de $e^x$.

</details>

**4.** Num círculo de raio $r = 5$ cm, qual é o comprimento do arco enxergado
por um ângulo central de $\theta = 0{,}4$ rad? E, na função $f(x) = e^x$, quanto
vale $e^0$ e qual é o sinal de $e^x$ para qualquer $x$ real?

<details>
<summary>Conferir</summary>

O ângulo em radianos conta quantos raios cabem no arco. Por isso, o comprimento
do arco é $s = r \times \theta = 5 \times 0{,}4 = 2$ cm. Em particular, no
círculo de raio $1$, o arco e o ângulo em radianos têm o mesmo valor numérico
($s = \theta$). Essa igualdade sustenta o limite de $\frac{\sen x}{x}$ na
Parte I.

Para a exponencial de base $e \approx 2{,}718$, vale $e^0 = 1$, como em toda
potência de base positiva e expoente zero. Além disso, como a base $e$ é
positiva, $e^x$ é **sempre positiva** para qualquer $x$ real. Um expoente
negativo como $-2$ produz $e^{-2} = \frac{1}{e^2} \approx 0{,}135 > 0$, uma
fração pequena, nunca um número negativo. Na Parte III, saber que $e^x > 0$
poupa trabalho no quadro de sinais, porque esse fator nunca troca de sinal.

</details>

Se alguma dessas quatro respostas travou, releia a página indicada antes de
avançar. O capítulo usa essas quatro ideias o tempo todo.

## Os dois problemas que abrem e fecham o capítulo

**O velocímetro.** Um veículo está na posição $s(t) = t^2$ metros após $t$
segundos. Entre 1 s e 3 s ele avança 8 m em 2 s, com velocidade média de 4 m/s.
Mas o ponteiro do painel não mostra a média de um intervalo passado: ele mostra
a velocidade **no instante** $t = 2$ s. Medir a taxa média entre $2$ e $2 + h$
dá $4 + h$ metros por segundo, e fazer $h$ se aproximar de zero fixa essa taxa
instantânea em 4 m/s. Dada a posição em cada instante, achar a velocidade num
ponto é o problema da **derivada**, que ocupa as Partes I, II e III. Para
$s(t) = t^2$, a velocidade em qualquer instante $t$ será $v(t) = 2t$.

**O velocímetro ao contrário.** Na Parte IV, invertemos os dados: ninguém anotou
os marcos da pista, só a leitura do velocímetro nos primeiros 3 segundos. Se o
carro mantivesse 6 m/s constantes, percorreria $6 \times 3 = 18$ m, que é a área
de um retângulo de base $3$ e altura $6$ no gráfico da velocidade pelo tempo.
Quando o painel marca $v(t) = 2t$ m/s, o gráfico sobe em linha reta de $0$ até
$6$ e forma um triângulo de base $3$ e altura $6$. A área desse triângulo é
$\frac{3 \times 6}{2} = 9$ m, o que confere com $s(3) - s(0) = 3^2 - 0^2 = 9$ m.
Mas e se outro veículo tiver velocidade $v(t) = t^2$ m/s nos mesmos 3 s? Agora o
topo da região é curvo, e nenhuma fórmula de polígono mede essa área de uma vez.
Fatiando os 3 segundos em retângulos verticais cada vez mais estreitos, as somas
das áreas por baixo e por cima cercam um único número, que também vale 9 m. Para
uma função não negativa como $v(t) = t^2$, essa área acumulada sob a curva é a
**integral**, escrita $\int_0^3 t^2\,dt = 9$. Quando a função fica negativa, a
integral passa a medir a área com sinal, assunto da Parte IV.

Os dois problemas são inversos um do outro. O resultado central do capítulo, o
**Teorema Fundamental do Cálculo**, demonstra que, para funções contínuas,
derivar e integrar se desfazem. Para calcular $\int_0^3 t^2\,dt$ sem somar
retângulos, procuramos uma função cuja derivada seja $t^2$, como $\frac{t^3}{3}$,
e calculamos quanto ela
variou entre $0$ e $3$: $\frac{3^3}{3} - \frac{0^3}{3} = 9$, numa única
subtração.

Ao longo do capítulo, cada bloco de lições responde a um tipo específico de
pergunta concreta:

| Pergunta | Lição que responde |
|---|---|
| Para que número uma conta aponta quando a substituição direta falha em $\frac{0}{0}$? | Limite de uma função; Calculando limites |
| O que acontece com uma função longe da origem ou perto de uma divisão por zero sem cancelamento? | Limites infinitos e no infinito; Continuidade |
| O que o velocímetro marca exatamente aos 2 s quando a posição é $s(t) = t^2$? | A derivada |
| Como derivar potências, produtos, funções compostas, senos e exponenciais sem refazer o limite do zero? | Regras de derivação; Produto e quociente; Regra da cadeia; Seno e cosseno; Exponencial e logaritmo |
| A que velocidade sobe o nível da água num tanque cônico quando a torneira despeja uma vazão constante? | Derivação implícita; Taxas relacionadas |
| Qual corte nos cantos da chapa maximiza o volume da caixa, e qual lata de 1 litro gasta menos metal? | O sinal da derivada; Máximos e mínimos; Problemas de otimização |
| Onde um gráfico curva para cima ou para baixo, e como desenhá-lo inteiro sem testar dezenas de pontos? | Segunda derivada e concavidade; Esboço de gráficos |
| Quanto o carro andou em 3 s quando conhecemos a velocidade $v(t) = t^2$ a cada instante? | A integral como área; A integral definida; O teorema fundamental do cálculo |
| Qual é a diferença acumulada entre a produção de duas máquinas ao longo de um turno? | Primitivas e substituição; Área entre curvas |

Antes de escolher uma técnica, diga em palavras a direção da pergunta. Se você
conhece a quantidade acumulada e quer o ritmo num instante (ou quer achar onde
esse ritmo zera num ponto de máximo ou mínimo), use a **derivada**. Se você
conhece o ritmo a cada instante e quer somar o total acumulado num período, use
a **integral**.

## Para que isso serve?

- **Velocidade e aceleração instantâneas.** Uma pedra lançada para cima tem
  altura $h(t) = 20t - 5t^2$ metros após $t$ segundos. A derivada
  $h'(t) = 20 - 10t$ dá a velocidade em cada instante: em $t = 1$ s a pedra sobe
  a 10 m/s, e em $t = 2$ s a velocidade zera no ponto mais alto, a 20 m do chão.
  Derivando uma segunda vez, $h''(t) = -10$ m/s² recupera a aceleração constante
  da gravidade.
- **Ritmo instantâneo de crescimento ou decaimento.** Uma aplicação de R\$ 1.000
  com capitalização contínua de 5% ao ano tem saldo
  $M(t) = 1\,000\,e^{0{,}05t}$ reais. Aos 10 anos, o saldo chega a cerca de
  R\$ 1.648,72. Nesse instante, a derivada $M'(10) = 50\,e^{0{,}5} \approx 82{,}44$
  mostra que o dinheiro está crescendo ao ritmo de R\$ 82,44 por ano.
- **Otimização de formatos e medidas.** Na caixa dobrada a partir da chapa de
  30 cm por 20 cm, zerar a derivada do volume entrega o corte ótimo
  $x \approx 3{,}924$ cm, que produz 1.056,31 cm³ de capacidade (contra
  1.000 cm³ no corte de 5 cm). Pelo mesmo método, uma lata cilíndrica fechada de
  1 litro (1.000 cm³) gasta a menor área possível de folha metálica, cerca de
  553,58 cm², quando tem raio de 5,42 cm e altura de 10,84 cm (altura igual ao
  diâmetro).
- **Custo marginal e receita marginal.** Se fabricar $x$ peças numa oficina
  custa $C(x) = 500 + 12x + 0{,}1x^2$ reais, a derivada $C'(x) = 12 + 0{,}2x$ é
  o custo marginal. Na marca de 50 peças (custo total de R\$ 1.350,00), tem-se
  $C'(50) = 22{,}00$ reais por peça. Esse número aproxima muito de perto o custo
  real de fabricar a 51ª peça, que é
  $C(51) - C(50) = 1\,372{,}10 - 1\,350{,}00 = 22{,}10$, ou seja, R\$ 22,10.
- **Distância e consumo acumulados por área.** Se a vazão de água num cano varia
  segundo $q(t) = 100 + 12t - 3t^2$ litros por hora, não há uma vazão única para
  multiplicar pelo tempo. A integral soma as contribuições de cada instante ao
  longo das primeiras 4 horas e entrega o volume total exato:
  $\int_0^4 (100 + 12t - 3t^2)\,dt = 400 + 96 - 64 = 432$ litros.
- **Dentro da matemática: o esboço exato de gráficos.** Para desenhar
  $f(x) = x^3 - 3x$, marcar alguns pontos isolados não garante onde a curva muda
  de direção. A primeira derivada $f'(x) = 3x^2 - 3$ crava o máximo local em
  $(-1,\ 2)$ e o mínimo local em $(1,\ -2)$. A segunda derivada $f''(x) = 6x$
  mostra que a concavidade muda de voltada para baixo para voltada para cima na
  origem $(0,\ 0)$.

## Roteiro das páginas

O capítulo tem quatro partes. A primeira constrói a ferramenta que faltava: o
limite. A segunda define a derivada e desenvolve as regras para calculá-la nas
principais famílias de funções. A terceira usa a derivada para responder a
perguntas sobre gráficos, taxas acopladas e valores ótimos. A quarta inverte o
problema e chega à integral.

### Parte I: Limites e continuidade

1. [Limite de uma função](./limite-de-uma-funcao): o valor de que $f(x)$ se
   aproxima perto de $a$, e por que ele não depende de $f(a)$ existir.
2. [Calculando limites](./calculo-de-limites): quando a substituição direta dá
   $\frac{0}{0}$, reescrever a fração sem mudar o valor dela.
3. [Limites infinitos e no infinito](./limites-infinitos-e-no-infinito): as
   assíntotas verticais e horizontais das funções racionais com nome e definição
   exatos.
4. [Continuidade](./continuidade): quando o limite coincide com o valor da
   função, e o que isso garante sobre raízes num intervalo.
5. [Teorema do confronto](./teorema-do-confronto): a demonstração que a lição de
   radianos deixou pendente, provando que $\frac{\sen x}{x}$ tende a $1$.

### Parte II: A derivada

6. [A derivada](./a-derivada): o limite do quociente de diferenças, que mede a
   inclinação da tangente e a taxa instantânea ao mesmo tempo.
7. [Quando a derivada não existe](./quando-a-derivada-nao-existe): bico no
   gráfico, tangente vertical e salto de descontinuidade.
8. [Regras de derivação](./regras-de-derivacao): potência, constante e soma,
   deduzidas a partir do limite e dos produtos notáveis.
9. [Regras do produto e do quociente](./regras-do-produto-e-do-quociente): o
   desenho de área que mostra por que a derivada do produto não é o produto das
   derivadas.
10. [Regra da cadeia](./regra-da-cadeia): a taxa de variação de uma composição é
    o produto das taxas das duas etapas.
11. [Derivadas de seno e cosseno](./derivadas-de-seno-e-cosseno): a dedução com
    a soma de arcos e os limites trigonométricos da Parte I.
12. [Derivadas de exponencial e logaritmo](./derivadas-de-exponencial-e-logaritmo):
    por que $e$ é a base cuja exponencial coincide com a própria derivada.
13. [Derivação implícita](./derivacao-implicita): derivar uma equação que liga
    $x$ e $y$ sem precisar isolar $y$ antes.

### Parte III: Aplicações da derivada

14. [Taxas relacionadas](./taxas-relacionadas): duas grandezas ligadas por uma
    equação têm suas velocidades ligadas pela regra da cadeia.
15. [O sinal da derivada](./sinal-da-derivada): onde a função sobe e onde desce,
    lidos pelo quadro de sinais de $f'(x)$.
16. [Máximos e mínimos](./maximos-e-minimos): os candidatos a extremo e o teste
    que decide; a caixa de 30 cm por 20 cm resolvida com exatidão.
17. [O teorema do valor médio](./teorema-do-valor-medio): a justificativa de que
    o sinal da derivada governa o crescimento da função.
18. [Problemas de otimização](./problemas-de-otimizacao): modelar a função
    objetivo, usar a restrição para ficar com uma variável, derivar e comparar
    os candidatos.
19. [Segunda derivada e concavidade](./segunda-derivada-e-concavidade): a
    derivada da derivada, a curvatura do gráfico e os pontos de inflexão.
20. [Esboço de gráficos](./esboco-de-graficos): o roteiro que desenha o formato
    completo de uma função sem depender de tabelas de pontos.
21. [Regra de L'Hôpital](./regra-de-lhopital): limites indeterminados dos tipos
    $\frac{0}{0}$ e $\frac{+\infty}{+\infty}$ (ou com $-\infty$) calculados pelo
    quociente das derivadas.

### Parte IV: A integral

22. [A integral como área](./a-integral-como-area): a distância como área sob a
    velocidade, e áreas curvas medidas com retângulos cada vez mais finos.
23. [A integral definida](./a-integral-definida): área com sinal e as
    propriedades lidas diretamente no gráfico.
24. [O teorema fundamental do cálculo](./teorema-fundamental-do-calculo): a
    demonstração de que derivar e integrar se desfazem.
25. [Primitivas e substituição](./primitivas-e-substituicao): a tabela de
    derivadas lida ao contrário, e a regra da cadeia lida ao contrário.
26. [Área entre curvas](./area-entre-curvas): a região entre dois gráficos
    calculada pela integral da diferença, encerrando o curso de Cálculo 1.

## Como estudar este capítulo

As lições são mais longas que as dos capítulos anteriores, e cada página usa
diretamente os resultados das páginas anteriores. Três recomendações ajudam a
manter o passo firme:

- **Não pule a Parte I.** É tentador ir direto para as regras de derivação da
  Parte II, porque elas funcionam rápido nas contas. Mas, sem o limite, as
  regras viram receita decorada: você chega ao resultado sem saber o que ele
  mede nem por que falha num bico do gráfico.
- **Confira cada derivada com um número.** Na primeira lição de derivada, você
  aprende a estimar a taxa instantânea na calculadora com um $h$ pequeno, como
  $h = 0{,}0001$. Use essa conta como um gabarito portátil: para $f(x) = x^3$ em
  $x = 2$, se a sua fórmula deu $f'(2) = 12$ e o quociente
  $\frac{2{,}0001^3 - 2^3}{0{,}0001}$ deu cerca de $12{,}0006$, a derivação está
  no caminho certo.
- **Confira cada primitiva derivando de volta.** Na Parte IV, toda integral pode
  ser testada na hora: derive a primitiva encontrada e veja se o resultado
  reproduz exatamente a função que estava dentro da integral.

## O que vem depois

O [Cálculo 2](../calculo-2/) continua daqui com funções de várias variáveis:
derivadas parciais, gradiente e integrais duplas. O [Cálculo 3](../calculo-3/)
volta a uma variável com a integração por partes, as integrais impróprias em
intervalos infinitos, as sequências e as séries, até a série de Taylor. Ficam
para depois as frações parciais, os volumes de sólidos por integração e as
séries de potências em geral. A [última lição](./area-entre-curvas) mostra, em poucas
linhas, o que cada um desses temas faz com as ferramentas construídas aqui.

Dentro deste próprio curso, outros dois capítulos conversam com o cálculo,
embora você possa iniciá-los de forma independente:

- [Análise combinatória](../../analise-combinatoria/), que prepara a contagem
  para probabilidade; na [probabilidade contínua](../../probabilidade-e-estatistica/probabilidade/densidade-de-probabilidade), o cálculo de
  chances passa a ser uma integral de área como as da Parte IV.
- [Álgebra linear](../../algebra-linear/), que trabalha com vetores de muitas
  coordenadas e matrizes; quando as derivadas deste capítulo se juntam aos
  vetores da álgebra linear no cálculo de várias variáveis, surge o gradiente,
  que é a base do treinamento de redes neurais e modelos de dados.

Para dar o primeiro passo, siga para [Limite de uma função](./limite-de-uma-funcao).
