# Componentes visuais das lições

Diagramas em SVG para a etapa "modelo visual" das lições. Os diagramas
**estáticos** renderizam no build, não têm estado, não têm interação. Custam
quase o mesmo que um bloco ` ```text ` e ficam com a mesma cara do resto da
página, porque os rótulos são KaTeX — o mesmo motor das fórmulas do corpo do
texto.

Além deles há dois tipos de figura com movimento, e o critério de escolha está
na seção "Recursos visuais" da skill `tutor-matematica`:

- **interativo** (controle deslizante) — quando a ideia é uma **relação**
  entre quantidades que variam juntas;
- **animado** — quando a ideia é um **processo**: algo gira, enrola, se
  remonta. Toda animação usa o hook `useAnimation` (abaixo), que começa quando
  a figura entra na tela, oferece “ver de novo” e mostra direto o quadro final
  para quem pediu menos movimento ao sistema.

As lições-modelo com os dois tipos são `geometria/radianos`, uma ideia que se
move, e `algebra/fator-comum-em-evidencia`, uma ideia simbólica.

## 3D em WebGL, 2D em SVG

Decisão de 02/12/2026, depois de dois pilotos numa página de teste (já
apagada), com as versões SVG e WebGL da mesma figura lado a lado:

- **3D de verdade usa WebGL**, pelo Three.js (`three`, versão fixa no
  `package.json`). No terreno da 9.40, o WebGL deu superfície lisa, oclusão
  sempre certa (o SVG ordena as células pelo algoritmo do pintor) e curvas
  de nível sobre a própria superfície; o usuário achou o giro mais fluido e
  a profundidade mais fácil de ler. Componente-modelo: `Superficie3DGL`.
- **2D continua em SVG**, inclusive animado. No histograma da 12.11, as duas
  versões ficaram iguais aos olhos (60 quadros por segundo nas duas, barras a
  menos de 1 pixel uma da outra), e o SVG tem duas vantagens: chega desenhado
  no HTML do build e custa um quarto das linhas. O WebGL só ganhou quando um
  quadro mudava **milhares** de elementos num processador lento. Antes de
  pensar em WebGL para um 2D pesado, guarde entre quadros o que não muda
  (rótulos KaTeX, barras paradas) e desenhe muitas barras como um único
  `path`: era aí que estava quase todo o custo do SVG.

Regras de um componente WebGL (o `Superficie3DGL` faz todas):

- carregue o `three` por `import()` dentro de `useEffect`: ele vira um pedaço
  separado (cerca de 140 KB comprimidos) que só as páginas com figura 3D
  baixam, e o HTML do build não depende dele;
- reserve no HTML o espaço exato da figura (sem pulo de layout), com a
  legenda e os rótulos KaTeX, que vão em HTML por cima do canvas
  (componente `Formula`);
- use o módulo `mathviz/webgl.js`: leitura das cores do tema, troca de tema
  por `data-theme` e o **teto de 10 contextos WebGL vivos por página** (o
  Chrome perde os contextos a partir de uns 16; a figura que sai da tela
  libera o lugar, e um canvas novo é criado quando ela volta);
- sem WebGL, caia no componente SVG equivalente, com as mesmas props;
- no toque, `touch-action: pan-y`: o dedo na vertical rola a página e na
  horizontal gira a figura; a roda do mouse rola a página, sem zoom;
- linhas com `LineSegments2` (a linha comum sai com meio pixel na tela
  retina); render sob demanda, sem laço contínuo;
- a captura (`scripts/capturar-figuras.js`) desenha WebGL no Mac sem flag
  nenhuma; em Linux pode precisar de `--use-angle=swiftshader`;
- `npm install` apaga o Playwright instalado com `--no-save`: reinstale-o
  antes de capturar.

## Como usar numa lição

1. A página precisa ser `.mdx`. Se ainda for `.md`, renomeie com `git mv` — o id
   e a URL não mudam, porque o Docusaurus já ignora a extensão e o prefixo
   numérico. `sidebars.js` não precisa de ajuste.
2. Importe logo abaixo do frontmatter:

```mdx
---
title: Operações básicas
---

import AreaModel from '@site/src/components/AreaModel';
```

3. Use no corpo. Atenção ao escape: em `.mdx`, dentro de uma prop string você
   escreve LaTeX com **barra dupla** (`'4 \\times 5'`), porque a string passa
   pelo JavaScript antes de chegar ao KaTeX.

## Qual usar

| Ideia | Componente |
|---|---|
| produto como área, distributiva, produtos notáveis, fatoração | `AreaModel` |
| fatorar como montar um retângulo: peças de $x^2$, $x$ e $1$ | `TileModel` |
| fator comum em evidência: retângulos de mesma altura que se juntam (fatorar) ou se separam (distribuir) | `CommonFactorArea` (animado; interativo com `slider`) |
| parte numérica do fator comum: em quantos montes iguais as peças se dividem (MDC) | `EqualGroups` (interativo) |
| parcela × fator, fator comum, o 1 que sobra: cada parcela como fila de cartões de fatores | `FactorCards` (animado) |
| trocar a letra por um número: conferir equivalência, flagrar o erro que coincide num valor, achar onde zera | `SubstituteExplorer` (interativo) |
| produto como volume, cubo da soma, $(a+b)^3$ | `CubeModel` |
| adição e subtração como deslocamento, múltiplos, intervalos, sinal | `NumberLine` |
| frações, equivalência, denominador comum | `FractionBar` |
| quantidade contável, grupos iguais, quadrado perfeito, comutativa | `DotArray` |
| a unidade em 100 partes: decimal ↔ fração ↔ porcentagem | `PercentGrid` |
| direta, inversa ou nenhuma: qual coluna (quociente ou produto) fica constante | `ProportionTable` (interativo) |
| equação, operação aplicada aos dois lados | `Balance` |
| expressão lida como procedimento, operação inversa | `FunctionMachine` |
| decomposição em fatores primos | `FactorTree` |
| escolhas em etapas, sequências e contagem das possibilidades | `ChoiceTree` |
| ângulo, triângulo, figura plana com medidas, figura composta | `GeoFigure` |
| área constante com mesma base e altura; altura × lado inclinado | `ShearExplorer` (interativo) |
| retângulo coberto fila por fila: $h$ filas de $b$ quadradinhos; lados com vírgula, placas cortadas na parede e a sobra do corte | `AreaGridFill` (animado) |
| 1 m² = 10 000 cm²: a primeira fila de 100 cm² é só uma tira, e são 100 filas; lupa no canto de 10 cm | `AreaUnitSquare` (animado) |
| paralelogramo que vira retângulo: o triângulo cortado pela altura desliza uma base para a direita | `AreaParallelogramCut` (animado) |
| cópia girada meia volta em torno do ponto médio de um lado: triângulo (agudo ou obtuso) ou trapézio viram paralelogramo | `AreaHalfTurnCopy` (animado) |
| três bases, três alturas, a mesma área: o triângulo 5, 5, 8 gira até o lado escolhido ficar embaixo; altura fora com base prolongada | `AreaTriangleBases` (interativo, com giro animado) |
| trapézio com a base menor no deslizante: linha do meio, retângulo da média das bases, b = 0 vira triângulo e b = B vira paralelogramo | `AreaTrapezoidExplorer` (interativo) |
| área do círculo por fatias remontadas, aproximar e refinar | `CircleSlices` (animado e interativo) |
| mesa redonda: a fita na borda (comprimento) e a toalha no tampo (área) | `CircleTableMotivator` (animado) |
| a roda que rola uma volta e deixa o rastro: cabem 3 diâmetros e um pedaço (ou 6 raios); a razão não muda com o tamanho | `CircleRollPi` (animado; interativo com `slider`) |
| a área cresce com r²: o quadrado r × r apoiado no raio, contorno ×k e área ×k² | `CircleSquareGrowth` (interativo) |
| arco e setor como fração θ/360 da volta, em graus, até 360°; borda inteira do setor | `CircleSectorFraction` (interativo) |
| figura composta: soma × diferença, área × perímetro de um entalhe | `CompositeAreaExplorer` (interativo) |
| a área é aditiva: a figura cortada em peças que se afastam e voltam, com a soma das áreas | `CompositePiecesApart` (animado) |
| sobreposição e vão: três cortes da mesma figura, a soma comparada com a área | `CompositeCutCheck` (interativo, botões) |
| a medida que falta: lado do entalhe por diferença de lados dados | `CompositeMissingSide` (animado) |
| somar peças × tirar do retângulo envolvente, lado a lado, com o mesmo resultado | `CompositeTwoWays` (animado) |
| o perímetro não se reparte: a linha de corte aparece nas peças e some ao juntar | `CompositePerimeterCut` (animado) |
| por que o entalhe no canto não muda o perímetro e o do meio aumenta | `CompositeEdgeSlide` (animado, botões) |
| peça curva colada: o diâmetro do semicírculo vira linha interna (área e contorno) | `CompositeArchWindow` (animado) |
| conferir ângulo reto pela trena, recíproca de Pitágoras | `RightAngleExplorer` (interativo) |
| ponto, reta, circunferência e gráfico de função no plano | `CartesianPlane` |
| girar um tambor e ver o cabo enrolar: giro → comprimento | `WinchExplorer` (interativo e animado) |
| a definição de 1 radiano: o raio colado na borda | `RadianString` (animado) |
| quantos raios cabem em ¼, ½ e 1 volta; os mesmos pedaços numa régua | `RadianCount` (animado) |
| o mesmo ângulo em graus e em radianos, conversão por fração de 180° | `DegreeRadianDial` (interativo) |
| roda rolando: distância → ângulo e voltas, $\theta = s/r$ | `RollingWheel` (interativo e animado) |
| a reta numérica enrolada no círculo de raio 1 | `WrapLine` (interativo e animado) |
| seno e cosseno como coordenadas, quadrantes, arcos | `UnitCircle` |
| arrastar o giro e ver cosseno e seno acompanharem o ponto; voltas inteiras e giros negativos | `CycleExplorer` (interativo e animado) |
| roda-gigante: o giro vira altura, $h = 22 + 20\sen\theta$ | `FerrisWheel` (interativo e animado) |
| ângulo de referência: cada ponto do ciclo é o espelho de um ponto do 1º quadrante | `ReferenceAngle` (interativo e animado) |
| a tangente lida na reta $x = 1$: T sobe sem fim perto de 90° e some em 90° | `TangentAxisExplorer` (interativo e animado) |
| laser a 1 m da parede: giros iguais, subidas cada vez maiores; o feixe paralelo em 90° e o prolongamento para trás depois | `LaserWall` (interativo e animado) |
| o gráfico da tangente nascendo da altura de T, na mesma escala; período π com o giro oposto (`pair`) | `TangentGraphTracer` (interativo e animado) |
| chegar perto de π/2 pelos dois lados: a distância cai 10 vezes, a tangente cresce 10 vezes, a escala acompanha | `TangentAsymptoteZoom` (interativo, com zoom animado) |
| a reta y = c corta cada ramo da tangente uma vez, para qualquer c; contraste com o seno | `TangentLevelLine` (interativo) |
| setor circular: ângulo e raio → arco, área e borda; setor de coroa (limpador) | `SectorExplorer` (interativo e animado) |
| o setor que vira triângulo de base $s$ e altura $r$: $A = \frac12 rs$ | `SectorUnroll` (animado) |
| o mesmo triângulo como razões, ponto do ciclo e ponto do gráfico | `TrigBridge` |
| o ciclo desenrolado: o ponto gira e a altura (ou a abscissa) é levada até o gráfico, que vai sendo traçado; roda-gigante com os giros anotados | `WaveTracer` (interativo e animado) |
| período como cópia: o trecho de uma volta copiado 2π para cada lado | `WavePeriodCopies` (animado) |
| reta horizontal y = c sobre o gráfico: quantas soluções tem sen x = c numa janela | `WaveLevelCounter` (interativo) |
| giro θ e giro −θ no círculo e no gráfico: seno ímpar, cosseno par | `WaveSymmetry` (interativo) |
| o seno deslizado h para a esquerda cai sobre o cosseno em h = π/2 | `WaveShift` (interativo e animado) |
| em radianos, arco percorrido e altura na mesma régua: $\sen x \approx x$ perto de zero | `ArcHeightCompare` (interativo) |
| variar o giro e acompanhar uma coordenada no gráfico (hoje sem uso nas lições; a 7.21 usa o `WaveTracer`) | `CycleGraphExplorer` (interativo) |
| um parâmetro de $a\sen(bx+c)+d$ por vez: $d$ sobe, $a$ estica, $b$ muda o ritmo (ondas em $2\pi$), $c$ desliza; o erro de ler a fase sem dividir por $b$ | `WaveParameterExplorer` (interativo e animado) |
| os quatro ajustes da maré, um de cada vez, do seno básico até a curva da tábua | `TideFit` (animado, com botões por ajuste) |
| comparar amplitude, período, fase e deslocamento vertical, os quatro juntos | `TrigParametersExplorer` (interativo) |
| braço robótico: a calculadora recebe só a altura (arcsen) ou y/x (atan) e erra o lado; atan2 acerta | `RobotArmInverse` (interativo e animado) |
| teste da reta horizontal no seno; trechos candidatos para inverter; nome de cada solução (α, π − α, voltas) | `HorizontalLineSine` (interativo) |
| onde cada inversa procura a resposta no ciclo: metade direita (arcsen, arctg) ou de cima (arccos) | `InverseCycle` (interativo e animado) |
| o gráfico da inversa como o trecho guardado dobrado sobre y = x (arcsen, arccos, arctg) | `InverseReflect` (animado) |
| caixote na rampa: o peso se reparte em P sen θ (ao longo) e P cos θ (contra a rampa); `solved` mostra os valores | `RampForces` (animado) |
| relação fundamental como identidade: cos² + sen² termina sempre no 1; cos + sen anda com o giro | `IdentityBars` (interativo e animado) |
| um seno, dois pontos do ciclo: a relação dá o tamanho do cosseno, o quadrante dá o sinal | `SameSinePoints` (interativo) |
| secante e cossecante como 1 dividido por cosseno e seno: nunca no meio da faixa de −1 a 1, no máximo numa ponta | `ReciprocalLine` (interativo) |
| dividir a relação por cos² (ou sen²) é ampliar o triângulo do ciclo até x = 1 (ou y = 1): 1 + tg² = sec², 1 + cotg² = cossec² | `ReciprocalTriangle` (interativo e animado) |
| dois giros seguidos: a subida do segundo depende de onde ele começa; barras "somando" × "de verdade" contra a linha do comprimento do braço | `AngleSumRise` (animado; interativo com `sliders`) |
| de onde vêm as parcelas de $\sen(a \pm b)$ e $\cos(a \pm b)$: o triângulo do ângulo $b$ girado de $a$, cada cateto separado em vertical e horizontal, régua que empilha as parcelas; giro para trás (`backward`), arco duplo (`double`) | `AngleSumRotation` (animado e interativo) |
| as três escritas de $\cos 2a$ como três caminhos na reta numérica que chegam ao mesmo ponto | `DoubleCosineRoutes` (interativo) |
| $A\sen x + B\cos x$ é uma onda só, $R\sen(x+\varphi)$: o ponto $(A, B)$ dá $R$ e $\varphi$, e a soma cai sobre a onda | `SineCosineCombo` (interativo) |
| roda-gigante de $h(t) = 25 - 20\cos(\pi t)$ com o gráfico na mesma escala: instantes numa altura (`showTimes`) e trechos acima dela (`band`) | `TrigEqWheel` (interativo e animado) |
| isolar a função trigonométrica como desfazer a receita, da última conta para a primeira; para na camada do cosseno | `TrigEqLayers` (animado) |
| a reta da equação no ciclo: horizontal (seno), vertical (cosseno) ou de O até T (tangente); dois giros espelhados, um, ou nenhum fora de [−1, 1] | `TrigEqCycleLine` (interativo) |
| os dois encontros da primeira volta copiados uma volta para cada lado, com a tabela de k | `TrigEqCopies` (animado) |
| busca dos k cujas soluções caem num intervalo, com registro das tentativas e contagem | `TrigEqInterval` (interativo, busca) |
| sen(2x) = 1/2: o giro u = 2x anda duas voltas, e cada encontro desce até u/2 | `TrigEqArgument` (animado) |
| equação do 2º grau em sen x: cada raiz u vira uma reta horizontal no ciclo; u fora da faixa não dá ângulo | `TrigEqRoots` (animado, com botões por equação) |
| cilindro, cone, esfera, bloco — volume e superfície | `SolidFigure` |
| volume do cilindro e do cone, efeito do $r^2$ contra o da altura | `CylinderConeExplorer` (interativo) |
| volume e superfície lado a lado: a caixa d'água enchendo (água = volume, fundo e parede = casca) | `VolumeTankFill` (animado) |
| volume como contagem de cubinhos: a base se enche fileira a fileira, depois as camadas se empilham; também 1 m³ = 1 000 L | `VolumeLayerStack` (animado) |
| cilindro como pilha de moedas; a pilha inclinada que mantém o volume (Cavalieri) | `VolumeCoinStack` (animado; `lean` para a inclinada) |
| planificação em movimento: caixa em seis retângulos, parede do cilindro em retângulo 2πr × h, casca do cone em setor | `SolidUnfold` (animado) |
| o cone é um terço do cilindro de mesma base e altura: três despejos enchem o cilindro | `VolumeConeFill` (animado) |
| esfera e o cilindro que a envolve: sobra 1/3 da água (volume); a parede desenrolada tem a área da esfera | `VolumeSphereCylinder` (animado; `mode="surface"` estático) |
| ampliar todas as arestas por k: face × k², volume × k³, contando quadradinhos e cubinhos | `VolumeScaleExplorer` (animado + deslizante) |
| secante girando na direção da tangente, derivada como limite | `TangentExplorer` (interativo) |
| área sob a curva por retângulos, soma de Riemann, integral | `RiemannSum` |
| velocímetro em $s(t) = t^2$: pista, secante e velocidade média $4 + h$ com buraco em $h = 0$ | `LimitSpeedometer` (interativo e animado) |
| o limite olha os vizinhos e ignora $f(a)$: buraco vazio, ponto deslocado e ponto tapado | `LimitHoleExplorer` (interativo e animado) |
| limites laterais chegando juntos: acordo, salto de $\lvert x \rvert / x$ e degrau do frete | `LimitSidesCompare` (interativo e animado) |
| tolerâncias $\varepsilon$ e $\delta$ na máquina $3x - 1$: faixa exigida na saída e folga na entrada | `EpsilonDeltaExplorer` (interativo e animado) |
| três limites que travam em $0/0$: polinômio, raiz e fração composta | `LimitThreeCases` (animado, com botões) |
| funções iguais fora de $a$ têm o mesmo limite: $(x^2 - 4)/(x - 2)$ contra $x + 2$ | `LimitTwinFunctions` (interativo e animado) |
| substituição direta, leis do limite e falha quando o denominador zera | `LimitDirectAndLaws` (interativo e animado) |
| as três reescritas que destravam $0/0$ (fatorar, conjugado, frações internas) com teste numérico | `LimitRewriteAnimator` (interativo e animado) |
| custo médio da fábrica $2400/x + 18$: gráfico e barras com o piso fixo de R\$ 18 | `FactoryCostFloor` (interativo e animado) |
| zoom vertical perto da assíntota: sinais opostos em $1/(x - 2)$ e mesmo sinal em $1/(x - 2)^2$ | `VerticalAsymptoteZoom` (animado, com botões) |
| balanço de graus no infinito e curva que cruza a assíntota horizontal | `RationalInfinityBalance` (interativo e animado) |
| corrida no infinito entre $\ln x$, potência e exponencial em janelas crescentes | `InfinityGrowthRace` (animado, com botões) |
| frete com salto contra forno contínuo, e polinômio mudando de sinal | `ContinuityMotivator` (interativo e animado) |
| placar das 3 condições da continuidade, tipos de descontinuidade, ponta $\sqrt{x}$ e bico $\lvert x \rvert$ | `ContinuityThreeChecks` (animado, com botões) |
| Teorema do Valor Intermediário com reta $y = N$ deslizante e contraexemplo com salto | `IntermediateValueExplorer` (interativo) |
| método da bisseção passo a passo com lupa no corte e tabela do erro | `BisectionExplorer` (animado, passo a passo) |
| $(\sen x)/x$ perto de zero em radianos (vai a 1) contra graus (achata em $\pi/180$) | `SincPromiseMotivator` (interativo e animado) |
| teorema do confronto: zoom em $x^2 \sen(1/x)$ presa entre $\pm x^2$ e contraexemplo | `SqueezeTheoremTrap` (interativo e animado) |
| triângulo interno, setor e triângulo da tangente no ciclo espremendo $(\sen x)/x$ até 1 | `SectorSqueezeGeometry` (interativo e animado) |
| folga $1 - \cos x$ encolhendo mais depressa que o arco $x$: $(1 - \cos x)/x \to 0$ | `OneMinusCosLimit` (interativo e animado) |
| velocímetro instantâneo em $t = 2$: pista, secante e limite do quociente de diferenças | `SpeedometerInstantMotivator` (interativo e animado) |
| a inclinação da tangente em $f(x)$ traçando ponto a ponto o gráfico de $f'(x)$ | `DerivativeFunctionTracer` (interativo e animado) |
| zoom na reta tangente mostrando a curva colar na aproximação linear perto do ponto | `LinearTangentZoom` (animado, com botões) |
| custo de estoque com bico na meta: taxas marginais diferentes à esquerda e à direita | `StockCornerMotivator` (interativo e animado) |
| secantes laterais no bico, na tangente vertical, no salto e na curva suave | `NonDiffThreeCases` (interativo e animado) |
| derivável implica contínua, mas contínua não implica derivável | `DiffContHierarchy` (interativo e animado) |
| volume da caixa dobrada $V(x)$ e sua taxa de variação em cada corte $x$ | `BoxPolynomialMotivator` (interativo e animado) |
| crescimento geométrico de $x^2$, $x^3$ e $(x + h)^n$: só a parcela com um $h$ sobrevive | `PowerGeometryGrowth` (interativo e animado) |
| derivada de constante multiplicativa $c f(x)$ e da soma $f(x) + g(x)$ | `ConstantAndSumRules` (interativo e animado) |
| faturamento $p \times q$ crescendo nos dois lados contra o erro $p' \times q'$ | `SubscriptionRevenueMotivator` (interativo e animado) |
| regra do produto como o L de área $f \Delta g + g \Delta f + \Delta f \Delta g$ | `ProductAreaL` (interativo e animado) |
| derivada de $1/g$ e regra do quociente, com o erro de inverter a subtração no numerador | `QuotientAndReciprocalExplorer` (interativo e animado) |
| balão inflando e consumo por km: taxas encadeadas que se multiplicam | `BalloonChainMotivator` (interativo e animado) |
| três escalas encadeadas $x \to u \to y$ mostrando $\Delta y/\Delta x = (\Delta y/\Delta u)(\Delta u/\Delta x)$ | `ChainThreeScales` (interativo) |
| separar camada de fora e recheio na cadeia: $\sen(x^2)$ contra $(\sen x)^2$ | `OuterInnerLayerPicker` (interativo) |
| maré $h(t)$ no píer e no gráfico: ritmo de subida e parada na maré cheia | `TideRateExplorer` (interativo e animado) |
| inclinação de $\sen x$ desenhando $\cos x$ e de $\cos x$ desenhando $-\sen x$ | `SineCosineSlopeTracer` (interativo e animado) |
| derivada de $\tg x$ como $\sec^2 x \ge 1$ e demais derivadas trigonométricas | `TangentSecantDerivExplorer` (interativo e animado) |
| família $a^x$ em $(0, 1)$: a base $e$ como a única de inclinação 1 e $f'(x) = f(x)$ | `BaseESlopeExplorer` (interativo e animado) |
| espelho $y = x$ trocando os catetos da tangente de $e^x$ para $(\ln x)' = 1/x$ | `LogMirrorSlope` (interativo e animado) |
| crescimento contínuo $M_0 e^{kt}$ e sigmoide logística $\sigma(x)$ com sua derivada | `ContinuousGrowthAndSigmoid` (interativo) |
| carrinho escapando pela tangente na pista circular $x^2 + y^2 = 25$ e par com mesmo $x$ | `CircleEscapeTangent` (interativo e animado) |
| tangente a curva implícita $x^2 + xy + y^2 = 7$ sem isolar $y$ | `ImplicitCurveExplorer` (interativo e animado) |
| derivação implícita de $\arcsen x$, $\arctg x$ e potências racionais $x^{p/q}$ | `InverseTrigImplicit` (interativo e animado) |
| escada de 5 m escorregando: base a velocidade constante e topo acelerando | `SlidingLadderExplorer` (interativo e animado) |
| tanque cônico enchendo a vazão constante: subida rápida no fundo e lenta no topo | `ConicalTankExplorer` (interativo e animado) |
| derivar em $t$ antes de substituir contra o erro de congelar a medida cedo demais | `RelatedRatesStepCheck` (interativo e animado) |
| sinal do lucro marginal $L'(x)$ indicando onde ampliar o lote aumenta ou reduz o lucro | `MarginalProfitSign` (interativo e animado) |
| gráfico de $f(x)$, gráfico de $f'(x)$ e quadro de sinais sincronizados | `DerivativeSignSynchronizer` (interativo e animado) |
| ponto crítico com máximo, mínimo, sela de descanso ($x^3$) e bico sem derivada | `CriticalPointSaddleCheck` (animado, com botões) |
| chapa $30 \times 20$ dobrada em caixa e o corte exato de volume máximo | `BoxCutoutOptimizer` (interativo e animado) |
| torneio entre pontos críticos internos e pontas num intervalo fechado $[a, b]$ | `ClosedIntervalTournament` (interativo) |
| teste da primeira derivada e recuperação do vértice da parábola | `FirstDerivativeSignTest` (interativo e animado) |
| dois radares e perfis de viagem: instante em que o velocímetro iguala a média | `RadarAverageSpeedExplorer` (animado, com botões) |
| reta secante deslizando paralelamente até a tangente (Rolle, TVM e falha no bico) | `RolleAndMvtParallelScan` (animado, com botões) |
| corolários do TVM: sinal positivo garante subida e mesma derivada difere por constante | `ConstantDifferenceCorollaries` (interativo e animado) |
| lata de 1 litro que gasta menos metal: busca com registro e parcelas $2\pi r^2 + 2000/r$ | `CanMetalOptimizer` (interativo e animado, busca) |
| restrição no cercado do rio e mínimo de $\sqrt{D(x)}$ coincidindo com o de $D(x)$ | `OptimizationModelExplorer` (interativo e animado) |
| duas vans (acelerando × freando) e a tangente girando na inflexão | `ConcavitySteeringExplorer` (interativo e animado) |
| os 4 cruzamentos de $f'$ e $f''$, teste da 2ª derivada e armadilha de $x^4$ | `SecondDerivativeMatrix` (interativo e animado) |
| roteiro de esboço de gráficos acendendo etapa por etapa sobre o esqueleto | `CurveSketchStepBuilder` (interativo e animado) |
| simetria par e ímpar e comportamento das caudas no infinito | `SymmetryAndTailExplorer` (interativo e animado) |
| zoom em zeros comuns mostrando $f(x)/g(x)$ virar $f'(a)/g'(a)$ e armadilhas de L'Hôpital | `LHopitalTangentZoom` (interativo e animado) |
| L'Hôpital repetido em $x^2/e^x$ e indeterminação $0^0$ em $x^x$ | `LHopitalHierarchyAndLogs` (interativo e animado) |
| velocímetro ao contrário (constante, rampa e curva $t^2$) e soma sigma de fatias | `ReverseSpeedometerExplorer` (interativo e animado) |
| refinamento das somas de Riemann pela esquerda, direita e ponto médio cercando a área | `RiemannRefiner` (animado, com botões) |
| carro que avança e dá ré (deslocamento × distância) e retângulo do valor médio | `SignedAreaCarExplorer` (interativo e animado) |
| divisão/inversão do intervalo de integração e simetria de funções pares e ímpares | `IntegralPropertiesVisualizer` (interativo e animado) |
| cortina de área $A(x) = \int_0^x f(t)\,dt$ traçando a primitiva e lupa na faixa $f(x)h$ | `AreaAccumulatorSweeper` (interativo e animado) |
| família $F(x) + C$ subindo em bloco sem alterar a variação $F(b) - F(a)$ | `FundamentalEvaluationBar` (interativo e animado) |
| família de primitivas com condição inicial e a exceção $\int (1/x)\,dx = \ln\lvert x \rvert + C$ | `AntiderivativeFamilyExplorer` (interativo e animado) |
| substituição $u = g(x)$ transformando base e altura das fatias com a mesma área | `SubstitutionAreaMorph` (interativo e animado) |
| área entre curvas: lucro acumulado até o cruzamento e invariância abaixo do eixo | `BetweenCurvesExplorer` (interativo e animado) |
| curvas que se cruzam no intervalo e faixas horizontais integradas em $y$ | `CrossingAndHorizontalSlices` (interativo e animado) |
| vetor como seta no plano, soma de vetores, decomposição | `CartesianPlane` com `segments` de `arrow: true` |
| quatro corridas soltas ao mesmo tempo (`mode="routes"`); as setas deslizam até uma saída comum e as iguais caem uma sobre a outra (`mode="compare"`) | `DeliveryVectors` (animado) |
| “ande 5 quarteirões”: setas de comprimento 5 em todas as direções, pontas numa circunferência | `FiveBlocksCircle` (animado) |
| a mesma seta deslizando pelo plano sem girar; ponto × vetor com os mesmos números; chegada = saída + vetor | `VectorSlide` (interativo e animado) |
| dois números guardam a seta: anda $a$ na horizontal, depois $b$ na vertical, e o sinal vira lado | `VectorSteps` (animado, com botões) |
| $\overrightarrow{AB} = B - A$: o caminho de A até B em dois trechos, e o sentido trocado | `VectorBetween` (animado, com botões) |
| módulo pelo Pitágoras com coordenadas negativas; seta × caminho em “L” | `VectorLength` (interativo) |
| vetor nulo: a volta no quarteirão, caminho andado × deslocamento | `ZeroTrip` (animado) |
| vetor oposto: a cópia que gira meia volta; contraexemplo que troca um sinal só | `OppositeVector` (animado) |
| o barco atravessa o rio com motor e correnteza agindo juntos: a trilha inclinada e o ponto “sem correnteza” | `BoatCurrent` (animado) |
| soma por ponta com cauda: u, depois v a partir da ponta de u, e a seta da saída até a chegada | `TipToTail` (animado) |
| por que a soma é coordenada a coordenada: os passos horizontais e verticais deslizam até duas faixas e se encostam | `SumByAxis` (animado, com pares de vetores nos botões) |
| regra do paralelogramo e comutativa: as cópias de v e de u deslizam e fecham no mesmo canto | `SumParallelogram` (animado) |
| subtração: a seta da ponta de v até a ponta de u, a cópia na origem e a leitura u + (−v); com `tips`, AB = B − A | `VectorDifference` (animado) |
| número vezes vetor: k estica, encolhe ou vira a seta na reta de v; com `targets`, a busca por múltiplos (paralelos) | `ScaleVector` (interativo, com passeio inicial do k) |
| combinação linear como receita: voltas de dois motores, malha das receitas inteiras, registro das receitas que acertam o alvo | `RobotRecipe` (interativo e animado) |
| andar uma fração t do caminho: T = A + t·AB, ponto médio em t = 1/2 | `PathFraction` (interativo) |
| distributiva k(u + v) = ku + kv como triângulo ampliado, semelhante ao original | `ScaledSumTriangle` (interativo) |
| comprimento da soma contra a soma dos comprimentos: ângulo entre b (8) e c (6), réguas de 14 e de ‖b + c‖ | `SumLengthAngle` (interativo) |
| o avião e o vento: uma hora de voo em que o vento arrasta o avião para fora da direção do nariz; a resolução por decompor, somar e recompor | `PlaneWind` (animado) |
| a mesma instrução por coordenadas (andar em L) e por tamanho e ângulo (linha reta) | `TwoRoutes` (animado) |
| o ângulo do vetor: o giro a partir do semieixo x positivo, a reta da direção, o ângulo de referência como contraexemplo | `VectorAngleDial` (interativo e animado) |
| todo vetor é um ponto do ciclo esticado: $r(\cos\theta,\ \sen\theta)$ | `StretchedCycle` (interativo e animado) |
| componentes como sombras com sinal nos eixos; o triângulo retângulo que dá só o tamanho (`triangle`) | `ComponentShadows` (interativo) |
| a divisão b/a enxerga a reta e não o lado: o arco tangente e a meia volta; tabela de vetores anotados (`record`) | `ArctanHalfTurn` (interativo e animado) |
| normalizar: a seta encolhe (ou estica) até o ciclo; o erro de dividir pela soma das coordenadas | `NormalizeShrink` (animado, com botões de vetor) |
| carrinho puxado rampa acima: a corda desalinhada da rampa (`mode="question"`); a força dividida em parte útil e parte perpendicular, com o ângulo da corda num controle (`mode="solved"`) | `RampPull` (animado; interativo no modo resolvido) |
| produto escalar como a conta da nota de compra: par com par, depois a soma; trocar as colunas (comutativa) e dobrar uma lista | `DotPairs` (animado, com botões) |
| sinal do produto escalar: u parado, v nos controles, a reta perpendicular a u dividindo o plano; com `readout="angle"`, o ângulo pelo arco cosseno | `DotSignExplorer` (interativo) |
| girar as duas setas juntas não muda o produto; no fim v deita no eixo e sobra sombra × tamanho; controles de tamanhos e ângulos com as duas contas lado a lado | `DotRotateInvariant` (animado e interativo) |
| produto escalar como sombra de u sobre a reta de v vezes o tamanho de v; sombra negativa com ângulo obtuso | `DotShadow` (interativo) |
| produto zero é ângulo reto: uma cópia de (2, 3) gira um quarto de volta e o produto cai de 13 a 0; contraexemplo (−2, 3) | `PerpTurn` (animado) |
| regra $m_1 \times m_2 = -1$ como produto escalar das direções $(1,\ m)$; reta horizontal e vertical | `SlopeDirections` (interativo) |
| tamanho da soma e o dobro do produto: barco de 8 km/h e correnteza de 6 km/h com o ângulo num controle (10 com 90°, 14 com 0°, 2 com 180°) | `DotSumLength` (interativo) |
| a busca do ponto mais perto numa reta: emenda arrastada pela estrada, ramal medido, tabela de tentativas; a resolução com o pé H, o ângulo reto e a comparação por Pitágoras (`mode="solved"`) | `CableSearch` (interativo, com registro) |
| o gesto da projeção: da ponta de v desce a linha em ângulo reto, a sombra cresce até o pé, a linha vira o resto | `ProjectionDrop` (animado) |
| o ângulo entre v e u decide o lado da sombra; o tamanho com sinal da sombra calculado por ‖v‖ cos θ e por (v · u)/‖u‖ (`show="comp"`) | `ProjectionExplorer` (deslizante) |
| a sombra como tamanho vezes direção: u encolhe até o unitário e estica até a sombra; o erro de dividir só uma vez por ‖u‖ (`error`) | `ProjectionBuild` (animado) |
| o número k conta quantos u cabem na sombra: cópias de u encostadas como régua | `ProjectionRuler` (animado, com botões de caso) |
| só o k da fórmula deixa o resto em ângulo reto; Pitágoras só vale para partes perpendiculares (`pythagoras`) | `ResidualSlider` (deslizante) |
| só a direção de u importa: c u estica, encolhe ou vira, e a sombra fica parada; c = 0 sem reta | `ProjectionScale` (deslizante) |
| o ponto da reta mais perto de P: AP, a sombra a partir de A, o pé H e a distância; o erro de projetar o próprio P (`error`); outro ponto Q e Pitágoras (`compare`) | `PointToLine` (animado) |
| duas rotas com tempo: as rotas crescendo (`routes`), um controle por drone para achar o cruzamento (`places`), um controle só para ver se batem (`meeting`) | `DroneRoutes` (animado e interativo) |
| a reta como caminhada A + t·d: passos inteiros, fracionários e negativos; o botão da semirreta | `LineWalker` (animado e interativo) |
| o teste de pertencer: cada coordenada da seta AX pede um número de passos; se combinam, o ponto está na reta | `LineReach` (busca com registro) |
| as paramétricas como duas sombras, uma em cada eixo, cada uma com o seu passo | `ParametricShadows` (animado e interativo) |
| a mesma reta com outra receita (outro ponto de partida, outro diretor) e o contraexemplo | `SameLineRecipes` (interativo) |
| a inclinação vem do diretor: escadinha de a na horizontal e b na vertical; a = 0 é vertical | `SlopeSteps` (interativo) |
| o vetor normal: a seta entre dois pontos da reta faz produto escalar zero com (a, b) | `NormalVector` (interativo) |
| a reta por um ponto e pelo normal; o sinal do produto escalar diz o lado | `NormalSide` (interativo) |
| a distância se mede na direção do normal, qualquer que seja o ponto A da reta | `DistanceAlongNormal` (animado e interativo) |
| a conta ax + by + c como régua: paralelas a cada \|n\| de conta ficam a 1 de distância | `LevelLines` (interativo) |
| o ponto da rota mais perto de um lugar: produto escalar com o diretor negativo, zero, positivo | `ClosestOnRoute` (animado e interativo) |
| cena 3D montada peça a peça (setas, pontos, caixas, polígonos, ângulo reto, arco), girável em torno de z | `SpaceScene` |
| o endereço (x, y, z) percorrido em três movimentos, com zeros e coordenada negativa | `SpaceWalk` |
| dois pontos diferentes que caem no mesmo lugar do papel; caixa e mesa giratória | `DepthTwins` |
| Pitágoras duas vezes: diagonal do chão, depois o triângulo em pé | `FloorThenUp` |
| a vertical perpendicular a toda linha do chão (esquadro girando em volta do poste) | `PoleSquare` |
| diagonal da caixa contra o caminho pelas arestas, com deslizantes | `BoxDiagonalExplorer` |
| o mesmo vetor do espaço desenhado em dois lugares (cópia que desliza) | `SpaceVectorSlide` |
| soma de vetores no espaço, ponta com cauda, e 2u | `SpaceTipToTail` |
| dois vetores do espaço cabem numa folha plana: a folha gira até ficar de frente | `SheetFlatten` |
| ângulo entre arestas e diagonais de um cubo, pelo produto escalar | `CubeAngles` |
| o drone do depósito (motivador da 7.34 e a resolução) | `DroneFlight` |
| matriz 2×2 como transformação: malha antes e depois, colunas = imagens de $\vec{e}_1$ e $\vec{e}_2$ | `LinearMap` |
| ponto e vetor no espaço, eixos $x$, $y$, $z$, a “caixa” das coordenadas | `Space3D` |
| linha de planilha como vetor de 5 coordenadas, em barras: os quatro clientes (`clients`), a linha que vira lista e a ordem trocada (`row`), soma/dobro/média/lista curta (`sum`), diferença gênero por gênero e distância (`diff`), perfis normalizados (`normalize`) | `GenreBars` (animado, com botões) |
| recorte de duas colunas de uma tabela de 5: cada cliente vira uma seta do plano; o múltiplo fica na mesma reta em todo recorte | `GenrePlanePicker` (interativo, botões) |
| módulo como Pitágoras repetido: cada coordenada é uma perna em ângulo reto com a hipotenusa anterior (espiral); pernas em fila contra o módulo | `CoordLengthSpiral` (animado, com botões) |
| a folha plana de dois vetores de $\mathbb{R}^n$ desenhada com os módulos e o ângulo do cosseno; distância entre as pontas medida no desenho igual à conta | `PairSheet` (animado, com botões de par) |
| Cauchy-Schwarz: a parábola $\lVert \vec{u} - t\vec{v} \rVert^2$ nunca desce abaixo do eixo; encosta nele quando um vetor é múltiplo do outro | `CauchyParabola` (deslizante) |
| ângulo entre a diagonal $(1, \ldots, 1)$ e um eixo conforme $n$ cresce: $\cos\theta = 1/\sqrt{n}$ | `DiagonalDims` (deslizante) |
| uma planilha lida por linhas (o total de cada linha) e por uma coluna (o que muda quando um preço muda) | `MatrixStoreQuestions` (animado) |
| matriz como tabela: dimensão $m \times n$ com as linhas na frente, entrada $a_{ij}$ (linha primeiro, coluna depois) | `MatrixTable` (animado; interativo) |
| vetor coluna: o mesmo vetor, deitado e em pé, com as mesmas coordenadas na mesma ordem | `MatrixColumnVector` (animado) |
| matriz vezes vetor pelas duas leituras: por linhas (produto escalar de cada linha) e por colunas (mistura das colunas com os pesos do vetor), lado a lado; mudar um peso move o resultado pela coluna dele | `MatrixVectorReadings` (animado; interativo com `sliders`) |
| leitura por colunas de uma matriz $2 \times 2$ no plano: as colunas como setas encadeadas; $A\vec{e}_j$ é a coluna $j$ | `MatrixColumnsPlane` (animado; interativo) |
| dimensões compatíveis: a linha da matriz posta em pé ao lado do vetor, entrada com coordenada; casa sem par | `MatrixShapeCheck` (interativo, anima a cada mudança) |
| soma de matrizes e número vezes matriz, casa por casa | `MatrixEntrywise` (animado) |
| transposta como reflexo na diagonal, contra o giro de um quarto de volta | `MatrixTranspose` (animado, dois botões) |
| camada de rede neural $W\vec{x} + \vec{b}$: cada linha de $W$ é um neurônio; cada coluna, o efeito de uma entrada | `NeuralLayerMatrix` (animado; interativo) |
| busca com três deslizantes: porções de três alimentos contra três metas ao mesmo tempo, barras por nutriente e registro das tentativas | `SystemSnackPlan` (interativo, busca) |
| cada equação ax + by = c é uma reta; um ponto, paralelas ou a mesma reta; deslizantes de uma equação, botões de sistemas prontos; com `echelon`, a matriz escalonada e a leitura da última linha; com três equações, ponto comum ou triângulo | `SystemLines` (interativo) |
| do sistema com letras para a matriz aumentada: letras e sinais saem, os números deslizam para as colunas; o caminho de volta | `SystemAugmented` (animado) |
| operações elementares com a matriz e as retas lado a lado: trocar, multiplicar por 3, somar múltiplo (a reta gira em volta do cruzamento), multiplicar por 0 (contraexemplo) e desfazer; `mode="slider"` com L2 ← L2 + kL1 | `SystemRowOps` (animado e interativo) |
| escalonamento animado linha a linha: linha que muda pintada, linha que empresta contornada, operação escrita ao lado, troca de linhas com seta; no fim a escada e os pivôs; passo a passo | `SystemElimination` (animado, com botões) |
| está na forma escalonada? primeiro número diferente de zero circulado, a escada tracejada, o degrau que volta ou a linha de zeros no meio em laranja | `SystemEchelon` (estático, com botões) |
| substituição de trás para a frente: o valor sobe por uma seta até a equação de cima | `SystemBackSub` (animado) |
| a variável livre como deslizante: as outras incógnitas calculadas de trás para a frente e conferidas nas equações originais | `SystemFreeVariable` (interativo, com passeio inicial do t) |
| contar pivôs classifica o sistema: matriz e forma escalonada, pivôs em caixas, a linha 0 = c em laranja, posto, desfecho e solução | `SystemPivotCount` (interativo) |
| combinação linear como mistura de tintas: uma barra por pigmento, empilhada por base; busca de receitas com alvos (`targets`) ou despejo animado de uma receita (`pour`) | `PaintMix` (interativo; animado com `pour`) |
| a base que sobra: cada litro de R vira 1 litro de P e 2 de Q, e nenhuma altura muda (p + q + r = 2p + 3q) | `PaintSwap` (animado) |
| a·u + b·v (+ c·w) com um deslizante por vetor, caminho ponta com cauda e rastro; não paralelos enchem o plano, paralelos ficam na reta; alvos com registro; `zeroHunt` procura receita não trivial que volta à origem | `SpanCombo` (interativo, com varredura animada) |
| o alvo é alcançável? a matriz aumentada [u v \| alvo] depois de uma operação, com o alvo nos deslizantes; o canto zera para vetores paralelos | `SpanRowTest` (deslizante) |
| três vetores numa mesma folha do espaço não saem dela: grade de receitas, giro da cena e vista de perfil; troca de R por S | `SpanSheet` (animado e interativo) |
| teste por escalonamento: os vetores como colunas, uma operação por vez, pivôs circulados, coluna sem pivô sombreada, linha sem pivô anotada | `PivotColumns` (animado, com botões por caso) |
| a malha do plano se deformando aos poucos da identidade até a matriz (rotação anima o ângulo; translação escorrega; matriz e translação juntas em duas etapas, camada W x + b; mapas que entortam com `warp`); botões de catálogo, deslizante de ângulo, de cisalhamento ou do progresso; logotipo, pontos com rastro, receita de passos de e1 e e2 | `LinearGridMorph` (animado e interativo) |
| as colunas da matriz são os destinos de e1 e e2: o aluno arrasta as duas pontas, a malha e a matriz acompanham, e a receita de v é refeita na malha nova | `LinearColumnsDrag` (arrastável, com teclado e botões) |
| as duas condições da linearidade no desenho: T(u + v) contra T(u) + T(v) (`mode="sum"`), T(kv) contra kT(v) com deslizante de k (`mode="scale"`); linear, translação e (x², y) nos botões | `LinearityCheck` (animado e interativo) |
| produto de matrizes como comandos em sequência: a malha passa por um comando de cada vez, com pausa e rótulos entre eles; painéis lado a lado comparam AB com BA (o mesmo logotipo indo para lugares diferentes), (AB)C com A(BC), ou dois comandos contra a matriz única; potências C, C², C³ | `ProductComposeGrid` (animado; botões e deslizante de progresso) |
| regra linha por coluna: B em cima, A à esquerda, AB embaixo à direita; cada casa no cruzamento de uma linha de A com uma coluna de B, o par da vez em verde; clique numa casa para ver a conta | `ProductRowColumn` (animado; interativo) |
| dimensões compatíveis como peças de dominó: (m × n)(n × p) encaixa e sobra m × p; números de dentro diferentes não encaixam; cadeia de três peças; transposta como peça virada | `ProductShapeFit` (animado; botões ou deslizantes) |
| duas camadas W x + b valem por uma; a ReLU no meio dobra o gráfico da saída e impede a junção | `TwoLayersCollapse` (animado; deslizante e botão) |
| o código da filial: letras viram números, pares passam por uma matriz (`mode="encode"`, com os pares recebidos e “?” no lugar das letras); os pares recebidos descem pela inversa e viram a palavra (`mode="decode"`); duas palavras chegam ao mesmo par por uma matriz sem inversa (`mode="ambiguous"`) | `InverseCipher` (animado) |
| a malha passando por transformações em sequência: ida e volta (A e depois A⁻¹), as duas ordens, a meia e o sapato com a volta certa e a errada; ponto com rastro e caminho escrito etapa por etapa | `InverseRoundTrip` (animado, com botões) |
| decodificar é resolver um sistema com letras no lado direito: os passos da eliminação e os coeficientes de p e q voando para dentro da matriz inversa; botões com os pares recebidos | `InverseFromSystem` (animado e interativo) |
| a fórmula 2 × 2 como receita: a e d trocam de lugar, b e c trocam de sinal, o fator 1/(ad − bc) vai para a frente; botões − e + nas quatro entradas, o paralelogramo das colunas achatando quando ad − bc = 0 | `InverseFormula2x2` (animado e interativo) |
| sem inversa: a malha achata numa reta (ou num ponto) e dois pontos caem no mesmo lugar, a volta com “?”; com `slider`, o k de [[2, 4], [1, k]] e as imagens se aproximando até coincidir quando ad − bc = 0 | `InverseCollapse` (animado; deslizante com passeio inicial) |
| Gauss-Jordan animado: [A ∣ I] até [I ∣ A⁻¹], caixas de I e de A⁻¹ no fim, ou a linha de zeros em laranja quando não há inversa | `InverseGaussJordan` (animado, com botões de passo) |
| com a inversa, A x = b tem uma única solução: o aluno arrasta b e vê o único x; com a matriz sem inversa, nenhuma solução (b fora da reta alcançada) ou uma reta inteira de soluções | `InverseSolveDrag` (arrastável, com teclado) |
| a malha se deformando com o determinante no painel: terreno de lotes com a área de cada lote (`lots`), região qualquer com a área antes e depois (`region`), achatamento (det zero), duas transformações em sequência com a cadeia de fatores 1 → ×det → ×det (`stages`, com rotação que não encolhe no meio), pontos com rastro; `hideNumbers` para o motivador | `DetGridMorph` (animado, com botões) |
| o recorte que mede o paralelogramo das colunas: o retângulo que o envolve menos seis peças que saem aos pares; com `letters`, a mesma conta em letras até ad − bc | `DetCutout` (animado) |
| o escorregão que não muda a área: o lado v anda na direção de u sobre a paralela tracejada até ficar em pé (0, 5/3), e o deslizante escolhe t em doze avos; o painel faz ad − bc com frações exatas | `DetShearSlide` (animado e interativo) |
| área e sinal juntos: duas colunas arrastáveis, paralelogramo verde (hachurado quando o determinante é negativo), arco do giro da coluna azul para a laranja, reta numérica do determinante; `path` anima a coluna atravessando a reta da outra (det 5 → 0 → −5) | `DetColumnsDrag` (arrastável, animado) |
| o cubo de aresta 1 virando a caixa das três colunas; botões de matrizes, volume no painel, caixa que achata (det zero); `floor` destaca o chão e a altura da matriz triangular; deslizante gira a cena | `DetBox3D` (animado, com botões e deslizante) |
| o efeito de cada operação de linha: a matriz do loteamento passa por E (cisalhamento, troca, esticar por 2, multiplicar por −1), o paralelogramo das colunas vai junto com a malha, o painel compara os determinantes | `DetRowOps` (animado, com botões) |
| escalonamento animado de matriz quadrada com o efeito de cada passo no determinante (não muda, troca de sinal, × k) e, no fim, o produto da diagonal corrigido pelas trocas | `DetElimination` (animado, passo a passo) |
| a regra de Sarrus: as duas primeiras colunas copiadas, as seis diagonais acendendo (três somam, três subtraem), a soma montada no painel; com `letters`, aei + bfg + cdh − ceg − afh − bdi | `SarrusDiagonals` (animado) |
| quantas colunas de uma planilha carregam informação: o aluno apaga colunas, a figura acha a conta que refaz cada uma (ou avisa que se perdeu) e anota as escolhas que não perdem nada | `RankColumnKeeper` (interativo, busca com registro) |
| o mesmo ponto com dois endereços: a viagem pela malha da prefeitura e depois pelas ruas inclinadas de uma base, com o ponto parado | `BasisTwoGrids` (animado, botões de destino) |
| numa base o endereço é único: ir por uma receita e voltar pela outra é uma volta fechada, que só existe quando as direções são dependentes | `BasisAddressLoop` (animado, dois modos) |
| o teste do subespaço: origem, soma e múltiplo de vetores do conjunto, com bolinha cheia (dentro) ou vazada (escapou); reta pela origem, reta deslocada, os dois eixos | `SubspaceClosure` (deslizantes) |
| dimensão como número de deslizantes: só a origem, reta, plano x + z = 2y e espaço, no 3D, com o endereço na base contra as três coordenadas | `DimensionSlots` (animado e interativo) |
| escalonar uma planilha com colunas nomeadas, várias operações por passo, pivôs circulados, colunas "guardada" e "refeita", e as receitas das colunas sem pivô | `RankSheetEchelon` (animado, passo a passo) |
| o escalonamento muda as colunas, mas não as relações: as colunas de [[1, 2], [2, 4]] descem até o eixo x e a reta delas gira | `EchelonColumnsShift` (animado e deslizante) |
| o núcleo é o que a matriz manda para a origem: a malha se achata sobre y = 2x, a reta do núcleo encolhe até a origem e uma reta paralela encolhe até um ponto | `KernelCollapse` (animado e deslizante) |
| teorema do posto como contagem: cada coluna da forma escalonada desce para a caixa "com pivô" (posto) ou "sem pivô" (núcleo) | `RankNullityTally` (animado, botões de matriz) |
| quase toda seta sai da sua reta, e só algumas direções ficam: o aluno gira a seta v e vê Av; gráfico do desvio por ângulo; registro das direções encontradas (com ímã) e botão de varredura | `EigenDirectionSearch` (busca com registro) |
| a malha se deformando da identidade até a matriz com as retas dos autovetores marcadas (as setas sobre elas só esticam); deslizante do autovalor de uma reta (estica, encolhe, vira, achata); pontos de uma reta indo à origem em A − λI; malha quadriculada contra malha dos autovetores (diagonalização) | `EigenGridMorph` (animado e interativo) |
| os autovalores são os λ que fazem A − λI achatar: colunas e paralelogramo de A − λI ao lado da parábola det(A − λI), com registro dos λ que achatam | `EigenCharSlider` (deslizante com registro) |
| rotação sem nenhuma direção que fica (deslizante do ângulo, com o discriminante) e cisalhamento com uma direção só (deslizante de k): doze setas e as suas imagens | `EigenRing` (animado e interativo) |
| aplicar a matriz muitas vezes: a seta se alinha com a reta do maior autovalor, passo a passo, com as duas partes e a tabela dos números | `EigenPowerWalk` (animado e por passos) |
| as potências λ⁰ a λ¹⁰ como barras: some, fica, cresce, alterna | `EigenPowerBars` (deslizante) |
| a população entre cidade e campo, ano a ano (motivador com diagrama de fluxo; resolução com equilíbrio, plano (cidade, campo) e deslizante da população inicial) | `EigenPopulation` (animado e por passos) |
| a primeira tentativa de ajuste: a reta por dois pontos cresce e erra os outros (bolinhas vazias e tracejados com o tamanho do erro) | `FitFirstTry` (animado) |
| a reta y = mx + n pelos apartamentos da 11.12: erros como segmentos verticais com sinal e tabela (`residuals`); quadrados de verdade sobre cada erro e soma no painel (`squares`); busca com a menor soma já vista e tabela de tentativas (`search`); melhor reta e previsão por área, com aviso de extrapolação (`solved`); treino até a solução das equações normais, com a perda descendo (`train`) | `FitLineExplorer` (interativo; `train` animado) |
| somar erros com sinal: as setas dos erros vão para uma coluna, encostadas ponta com ponta, e a fila termina na soma (zero para y = 350) | `FitErrorStack` (animado, com botões de reta) |
| valor absoluto contra quadrado: dois erros que somam 40, um quadrado sobre cada, a barra da soma sem sinal parada e a dos quadrados mudando | `FitAbsVsSquare` (deslizante) |
| a lista de previsões como combinação das colunas: barras m × área mais n, com o preço observado e o erro | `FitPredictionBars` (deslizantes) |
| mínimos quadrados como projeção: o plano das colunas em três dimensões, b fora dele, A c no deslizante e o resto; vista de perfil com ângulo reto de verdade; Pitágoras com o pé H (`pythagoras`) | `FitProjection3D` (interativo e animado) |
| as linhas de A transposta vezes o resto: produto escalar de cada coluna com o resto, coordenada por coordenada (equações normais) | `FitNormalRows` (animado, com botões) |
| o círculo de raio 1 se deformando aos poucos até a imagem pela matriz: elipse, círculo, segmento ou ponto, com o painel dizendo os semieixos; setas singulares v → Av com ângulo reto marcado (`singular`); quarto de disco e arco de orientação, que vira no espelho (`orientation`) | `SvdCircleMorph` (animado, com botões de matriz) |
| a busca da direção que mais e menos estica: seta v de comprimento 1 girada, seta Av, gráfico do comprimento (ou do quadrado, `squared`) contra o ângulo, registro do máximo e do mínimo | `SvdStretchSearch` (deslizante com registro e varredura) |
| A = UΣVᵀ como girar, esticar e girar de novo: círculo, v₁, v₂ e malha passando por Vᵀ, Σ e U, com espelho animado como página virando e reta do espelho tracejada; botões de passo; matrizes escritas (`showMatrices`) | `SvdThreeSteps` (animado, passo a passo) |
| a matriz muda de lado no produto escalar se for transposta: (Av)·w = v·(Aᵀw), e a conta errada sem transpor | `SvdTransposeCheck` (deslizantes) |
| simetria e autovetores perpendiculares: a entrada de baixo, à esquerda, no deslizante; retas de autovetores e o ângulo entre elas, discriminante no painel | `SvdSymmetrySlider` (deslizante) |
| o esticamento ao quadrado como média dos autovalores: v = a v₁ + b v₂, os pesos a² e b² e o ponto λ₁a² + λ₂b² preso entre λ₂ e λ₁ | `SvdWeightedMean` (deslizante) |
| uma coluna vezes uma linha preenchendo a tabela linha a linha (camada de posto 1), em tons de cinza | `SvdOuterProduct` (animado) |
| matriz ou imagem refeita com k camadas σuvᵀ: original, aproximação, erro com sinal e barras do erro por k; comparação com guardar os pixels mais claros (`naive`); foto 32 × 32 embutida (`image="foto"`) | `SvdImageLayers` (deslizante) |
| a melhor camada de posto 1 como a reta pela origem mais perto das linhas da matriz (projeção de cada linha), com registro do menor erro; o mesmo para componentes principais (`mode="pca"`) | `SvdRowsLine` (deslizante com registro e varredura) |
| tabela de padrão (entrada → saída, ciclos, crescimento) | tabela markdown |
| passos alinhados de uma manipulação | `\begin{array}` em KaTeX |
| os dados de aprendizado como pontos: os cinco usos do aquecedor aparecendo um a um e a pergunta em 6 horas (motivador da 1.2) | `ExemplosMedicoes` (animado) |
| um exemplo dos dados como par (x_i, y_i): botões escolhem i, tracejados até os eixos, posição no NumPy (começa em 0) | `ExemplosPares` (botões) |
| o modelo como família de retas pela origem, ŷ = wx, e o parâmetro w como botão que escolhe uma | `ExemplosRetaComBotao` (deslizante) |
| a perda de um exemplo: o erro na reta e, ao lado, o ponto (e, e²) andando sobre a parábola ℓ = e² | `ExemplosPerdaDeUm` (deslizante e botões) |
| o risco empírico L(w): os cinco erros e a curva de L traçada ao varrer w (`tracar`); a tangente e o sinal de L′(w) até o fundo (`tangente`) | `ExemplosRisco` (animado; deslizante) |
| o caminho de um cálculo no NumPy: uma caixa por linha de código, com a forma do array e os valores | `ExemplosFormas` (animado) |
| a média de parábolas é parábola: as cinco perdas como funções de w e a média delas | `ExemplosMediaDeParabolas` (animado) |
| a previsão do modelo treinado, com a faixa dos dados medidos e o aviso de extrapolação | `ExemplosPrevisao` (deslizante) |
| busca do mínimo numa grade de n pontos: o melhor da grade contra o fundo de verdade | `ExemplosGrade` (deslizante) |
| um dado medido errado: escolher o uso e o valor registrado, e ver o w treinado e a previsão mudarem | `ExemplosDadoErrado` (deslizante e botões) |
| descer sem enxergar o fundo: caminhante no nevoeiro sentindo só a inclinação sob os pés, passos que encolhem perto do fundo | `DescidaNevoeiro` (animado; botão tira o nevoeiro) |
| o sinal da derivada diz para que lado a perda desce: tangente com ponta de seta no lado que desce | `DescidaLadoDoPasso` (interativo) |
| a regra w_{k+1} = w_k − η L'(w_k) em escada sobre a parábola da perda, com tabela dos passos; `sinal="mais"` mostra o erro de somar a derivada | `DescidaPassoAnimado` (animado) |
| a taxa de aprendizado: lento, rápido, passa e volta, oscila, diverge; cordas sobre a parábola e w_k por passo | `DescidaTaxa` (interativo, com desenho animado por botão) |
| a distância ao fundo multiplicada pelo mesmo fator 1 − 22η a cada passo, em barras com sinal | `DescidaFator` (interativo) |
| perda com dois vales: o ponto de partida decide em que vale a descida para | `DescidaDoisVales` (interativo) |
| critério de parada: o tamanho da derivada em escala logarítmica e o passo em que cai abaixo da tolerância | `DescidaParada` (interativo) |
| gráfico $z = f(x, y)$ em 3D girável: plano de corte com a fatia e a tangente, plano tangente, curva de nível e a sombra no chão, caminhos, vetores, domínio com buracos (componente-base do Cálculo 2) | `Superficie3D` (interativo e animado) |
| mapa de curvas de nível de $f(x, y)$: níveis rotulados, faixas, ponto arrastável com o gradiente, campo de setas, trajetória da descida com deslizante de η, curva de restrição, região sombreada (componente-base do Cálculo 2) | `MapaDeNivel` (interativo e animado) |
| Problema motivador da lição 9.29 | `FuncVariasCorrida` |
| O domínio de uma função de duas variáveis como região do plano (lição 9.29) | `FuncVariasDominio` |
| Do chão à superfície (lição 9.29) | `FuncVariasLevantar` |
| A máquina de várias entradas (lição 9.29) | `FuncVariasMaquina` |
| O mapa e o perfil de uma trilha (lição 9.30, Curvas de nível) | `NivelPerfil` |
| Derivada parcial pela definição (9.31) | `ParcialSecante` |
| Composição de contínuas (lição 9.32), animado | `LimContCadeia` |
| Dois lados na reta, infinitos caminhos no plano (lição 9.32), animado | `LimContCaminhos` |
| O $\varepsilon$ e o $\delta$ no plano (lição 9.32), interativo | `LimContDisco` |
| Chegar à origem por um caminho e ler o perfil (lição 9.32), interativo | `LimContPerfil` |
| A planilha em volta da origem (lição 9.32) | `LimContPlanilha` |
| Uma volta em torno da origem (lição 9.32), interativo | `LimContVolta` |
| Lição 9.33 | `PlanoTangenteEscada` |
| Lição 9.33 | `PlanoTangenteLupa` |
| Lição 9.33 | `PlanoTangenteMontagem` |
| Lição 9.33 | `PlanoTangenteNormal` |
| Lição 9.33 | `PlanoTangentePasso` |
| Lição 9.33 | `PlanoTangenteRazao` |
| regra da cadeia com vários caminhos: árvore de dependências com a derivada em cada seta; um sinal percorre cada caminho, o painel escreve o produto de cada caminho e a soma; botões para escolher a derivada (∂z/∂s, ∂z/∂t) | `CaminhosArvore` (animado, com botões) |
| curva parametrizada (x(t), y(t)): ponto andando na rota, vetor velocidade (x'(t), y'(t)) com as componentes; reta da 7.33 ou rota curva | `CaminhosCurva` (animado e interativo) |
| por que os caminhos se somam: o passo inclinado do drone trocado por uma escada (só x, depois só y), com a tabela das variações e das razões por Δt | `CaminhosPasso` (animado e interativo) |
| A bússola da derivada direcional (9.35) | `DirecionalBussola` |
| regra da cadeia com jacobianas: árvore x, y → u, v → z, w com a derivada em cada seta, e o produto J_g J_f com a linha e a coluna da casa escolhida; a animação acende o caminho por u, o caminho por v e a soma | `JacobianaCadeia` (animado, com botões) |
| a jacobiana como a melhor aproximação linear: malha pequena em volta do ponto, a imagem dela pela função (curva) contra a imagem pela jacobiana (retas), com lupa que acompanha o tamanho; ou as colunas como os passos de cada entrada, o quadradinho virando quase paralelogramo e a razão das áreas contra o determinante | `JacobianaLupa` (interativo, deslizante) |
| radar que mede distância e ângulo: tela com anéis e o avião, lupa com a mancha de incerteza que alarga de lado com a distância; no modo resposta, as colunas da jacobiana vezes os erros e a previsão da próxima leitura | `JacobianaRadar` (interativo, deslizante) |
| retropropagação como produto de jacobianas: a rede x → Wx + b → ReLU → perda com a jacobiana de cada etapa, e o produto feito a partir da perda (linha vezes matriz, 8 multiplicações) ou a partir da entrada (matriz vezes matriz, 12) | `JacobianaRetro` (animado, com botões) |
| a jacobiana como tabela: diagrama das ligações entrada → saída ao lado da matriz, com uma linha (saída) ou uma coluna (entrada) acesa nos dois; casos de borda (uma saída, uma entrada, uma de cada) | `JacobianaTabela` (interativo, com botões) |
| Curvas de nível e campo de setas do gradiente de uma função de | `GradVetorCampo` |
| A nota da compra como função do vetor de quantidades (lição 9.37, problema | `GradVetorCompra` |
| Diferença de um lado só contra diferença central (lição 9.37) | `GradVetorDiferencaCentral` |
| Os formatos do gradiente de uma função de saída numérica (lição 9.37) | `GradVetorFormato` |
| $\lVert \vec{x} \rVert^2 = x_1^2 + x_2^2$ como a soma das áreas de dois | `GradVetorQuadrados` |
| A derivada parcial de $\lVert \vec{b} - A\vec{c} \rVert^2$ passa por todos os | `GradVetorResiduos` |
| A forma quadrática $\vec{x}^{\mathsf{T}}A\vec{x}$ como tabela de parcelas | `GradVetorTabela` |
| A camada $\vec{z} = W\vec{x} + \vec{b}$ e a perda | `GradMatrizCamada` |
| Coluna vezes linha e linha vezes coluna (lição 9.38), pela regra linha por | `GradMatrizExterno` |
| Mexer num peso só de uma camada e ver a perda mudar (lição 9.38) | `GradMatrizPeso` |
| derivar duas vezes: a árvore f → (f_x, f_y) → quatro derivadas de segunda ordem, com as mistas destacadas | `HessianaArvore` (animado) |
| curvatura numa direção, uᵀHu: elipses de uma perda quadrática, a reta na direção u e a parábola da fatia | `HessianaDirecao` (interativo) |
| tigela, sela e calha: as duas fatias pela origem e as segundas derivadas f_xx e f_yy, em 3D e vista de cima | `HessianaFormas` (interativo, com botões) |
| aproximação de segunda ordem numa variável: curva, reta tangente e parábola que encosta, com o erro de cada uma | `HessianaParabola` (interativo) |
| teorema de Schwarz: as duas ordens da derivada mista juntam os mesmos quatro cantos de um retângulo, com os mesmos sinais | `HessianaQuadradinho` (animado, com botões) |
| aproximação de segunda ordem em duas variáveis: curvas de nível exatas contra as da aproximação, e o erro linear contra o de segunda ordem | `HessianaTaylor` (interativo, com botões) |
| Lição 9.40 | `PontosCriticosPlano` |
| Lição 9.40 | `PontosCriticosDirecoes` |
| Lição 9.40 | `PontosCriticosInconclusivo` |
| ```mdx | `DescidaComponentes` |
| Problema motivador da 9.42 | `LagrangeCaixa` |
| Ponto preso a uma curva de restrição $g(x, y) = c$ sobre o mapa de curvas de | `LagrangeRestricao` |
| O multiplicador como taxa (9.42) | `LagrangeSensibilidade` |
| soma de Riemann dupla em 3D: caixas sobre os quadradinhos de um retângulo, deslizante do número de divisões, escolha do ponto e somas convergindo ao valor exato | `IntegralDuplaPrismas` (interativo e animado) |
| A fatia varrendo o sólido (9.44, integrais iteradas) | `IteradasFatia` |
| A fatia que percorre uma região do plano (9.45) | `RegioesGeraisFatia` |
| A soma de Riemann numa região que não é retângulo (9.45) | `RegioesGeraisGrade` |
| Lição 9.46 | `PolaresCelula` |
| Lição 9.46 | `PolaresGauss` |
| Lição 9.46 | `PolaresPonto` |
| Lição 9.46 | `PolaresRadar` |
| Lição 9.46 | `PolaresRegiao` |
| densidade de probabilidade que muda de variável: pontos sorteados no quadrado levados por T, os de um pedaço A continuam os mesmos em T(A), e a densidade se divide por \|det J\| | `MudancaVarDensidade` (animado, botões) |
| mudança de variáveis numa integral dupla: a grade de S no plano uv e a imagem dela em R = T(S), com a célula destacada, o paralelogramo da jacobiana no centro, a razão das áreas contra \|det J\| e a soma de \|det J\| Δu Δv contra a área de R | `MudancaVarGrade` (interativo, deslizante, clique) |
| a troca de variável na reta: pedaços iguais de u levados por x = g(u), esticando pelo fator g′(u); com g decrescente, o sentido se inverte e o comprimento usa \|g′\| | `MudancaVarReta` (animado, deslizante, botões) |
| conferir um chute de primitiva derivando: o alvo $x e^x$ e a derivada do chute, com a faixa que sobra pintada (o produto das primitivas) ou as curvas coincidindo (a primitiva certa) | `PartesChute` (interativo, botões, deslizante) |
| a integração por partes como área: o retângulo grande menos o pequeno dividido pela curva $(u(x), v(x))$ em $\int u\,dv$ e $\int v\,du$, com o L da regra do produto crescendo ao longo da curva | `PartesRetangulo` (animado, deslizantes) |
| a tabela das partes repetidas: colunas “derive” e “integre”, sinais alternados e setas diagonais, que terminam em zero, numa integral que sobra ou na integral do começo | `PartesTabela` (animado) |
| as vendas de um produto lançado: taxa $t e^{-t/2}$ e a área de 0 a $T$, como barras mensais com a soma da planilha (problema) ou com o valor exato (solução) | `PartesVendas` (animado, deslizante) |
| área de uma ponta fixa até uma ponta que anda (ao infinito ou até onde a função dispara), com o valor da integral no painel e numa régua com o traço do limite; uma ou duas curvas, no mesmo desenho ou lado a lado; parâmetro opcional com deslizante (família $\frac{1}{x^p}$, $\lambda e^{-\lambda x}$) | `ImpropriaArea` (interativo; animado com `animate`) |
| média ponderada como ponto de equilíbrio: a região embaixo da curva do remédio, cortada em $b$, como uma placa, com o triângulo de apoio em $\bar{t}_b = \frac{\int_0^b t\,c}{\int_0^b c}$ andando quando $b$ cresce | `GamaTempoMedio` (interativo; animado) |
| o remédio em doses repetidas: a curva cai pela metade a cada 6 horas e salta 200 mg em cada dose, com os picos $a_n$ destacados e, se pedido, as retas de equilíbrio | `SequenciasDoses` (animado) |
| a definição de limite de sequência com $\varepsilon$ e $N$: pontos $(n, a_n)$, a faixa em volta do candidato $L$ e o menor $N$, para três sequências (uma que converge, uma alternada e uma que oscila e não tem limite) | `SequenciasFaixa` (interativo, botões, deslizante) |
| o fatorial vence a potência: barras de $\frac{x^n}{n!}$, as que crescem e as que encolhem, e a ordem a partir da qual o fator é no máximo $\frac{1}{2}$ | `SequenciasFatorial` (interativo, deslizante) |
| dois ou três gráficos lado a lado (em geral `CartesianPlane`) com uma legenda comum; no celular, um embaixo do outro | `SequenciasPaineis` (estático) |
| o destino de $r^n$: pontos $(n, r^n)$ para vários $r$ de $-1{,}5$ a $1{,}5$ e o comportamento (tende a 0, constante, alterna, cresce) | `SequenciasPotencia` (interativo, deslizante, botões) |
| a conta $S_n - rS_n$ da soma finita da PG: a fila de baixo desliza uma casa, as parcelas iguais se riscam e sobram a primeira de cima e a última de baixo | `SerieGeoDeslocada` (animado) |
| a quantidade logo depois de cada dose, em pilhas separadas pela dose de origem: as camadas caem à metade e entra uma camada nova de 200 mg | `SerieGeoDoseCamadas` (animado) |
| a dose repetida em forma de serra, a cada $T$ horas, com as linhas dos níveis de equilíbrio $\frac{d}{1 - r}$ e $\frac{rd}{1 - r}$ e botões para trocar o intervalo | `SerieGeoDoseSerra` (animado, botões) |
| a soma de Gauss pela escada dobrada: a escada $1 + 2 + \ldots + n$ e a cópia de cabeça para baixo formam um retângulo de $n$ por $n + 1$ | `SerieGeoEscada` (animado, deslizante) |
| o quadrado de área 1 preenchido por metades, com o vazio $(\frac{1}{2})^n$ tracejado e a soma $1 - \frac{1}{2^n}$ | `SerieGeoQuadrado` (animado, deslizante) |
| termos e somas parciais de uma série geométrica: barra do termo, ponto da soma $S_n$ e linha tracejada do limite, com deslizante na razão | `SerieGeoSomas` (animado, deslizante) |
| série harmônica em blocos que dobram de tamanho, cada bloco rebaixado ao menor termo somando 1/2 (prova de Oresme) | `ConvergenciaBlocos` (animado) |
| critério de comparação para séries de termos não negativos: termos lado a lado e somas parciais das duas séries, em três casos (abaixo de uma que converge, acima de uma que diverge, abaixo de uma que diverge) | `ConvergenciaComparacao` (animado, com botões) |
| teste da integral: os termos $\frac{1}{k^p}$ como retângulos de base 1 por cima ou por baixo da curva $\frac{1}{x^p}$, com as duas desigualdades no painel | `ConvergenciaIntegral` (interativo) |
| pilha de livros na beira da mesa (avanço harmônico 1/2 + 1/4 + … + 1/(2n)), montada por baixo, com deslizante no número de livros | `ConvergenciaLivros` (animado e interativo) |
| teste da razão: as divisões $\lvert a_{k+1} \rvert \div \lvert a_k \rvert$ como pontos, com a linha do 1 e a do limite $L$, para cinco séries (e $x$ ajustável em $\frac{x^k}{k!}$) | `ConvergenciaRazao` (interativo) |
| o polinômio de Taylor $T_n$ sobre a função ($e^x$, $\sen x$ ou $\ln(1 + x)$), com a faixa em volta de 0 em que o erro é menor que 0,01 crescendo com $n$ | `TaylorCurva` (interativo, deslizante) |
| de onde vem o $k!$ do coeficiente de Taylor: um polinômio de grau 3 derivado três vezes, cada parcela descendo uma linha, e as constantes em $x = 0$ | `TaylorDerivadas` (animado) |
| o erro de $T_n(x)$ para $e^x$ contra o limitante do resto de Lagrange, em escala logarítmica, para $n$ de 0 a 14 | `TaylorResto` (interativo, deslizante) |
| sorteio com semente para uma figura nova com acaso (mulberry32; uniforme, inteiro, discreto por pesos, Bernoulli, exponencial pela taxa, normal por Box-Muller) e as contas das distribuições (binomial, Poisson, geométrica, erf, $\Phi$, Simpson, números com vírgula) | `probabilidade/sorteio.js` e `probabilidade/distribuicoes.js` (módulos) |
| probabilidade como área: o quadrado de área 1 com até três eventos (retângulos), união, interseção e complementar destacados por expressão; o evento dado crescendo até ocupar o quadrado (condicional); faixas independentes contra um $B$ torto; população em quadradinhos para Bayes (componente-base da Probabilidade) | `ProbabilidadeArea` (estático, animado ou interativo, conforme o `modo`) |
| árvore de probabilidades: chances nos ramos (decimal ou fração), produto de cada caminho na folha, caminhos destacados e a soma deles no painel; 2 ou 3 níveis (componente-base da Probabilidade) | `ArvoreProbabilidades` (estático) |
| barras de uma distribuição discreta (lista ou família: binomial, Bernoulli, geométrica, Poisson, soma de $n$ parcelas): escada da acumulada $F$, esperança, faixa $\mu \pm k\sigma$, barras de um evento com a soma, deslizantes nos parâmetros, segunda distribuição ou a normal por cima (componente-base da Probabilidade) | `DistribuicaoBarras` (interativo com `deslizantes`) |
| curva de densidade (uniforme, exponencial pela taxa, normal pela variância, ou função dada) com a área entre $a$ e $b$ pintada e o valor de $P(a \le X \le b)$ no painel; deslizantes em $a$, $b$ e nos parâmetros, faixas de 1, 2 e 3 desvios, padronização, segunda curva tracejada (componente-base da Probabilidade) | `DensidadeArea` (interativo com `deslizantes`) |
| média acumulada (ou frequência) de sorteios repetidos em função de $n$, várias trajetórias com sementes diferentes, linha de $\mu$ e faixa $\mu \pm \frac{k\sigma}{\sqrt{n}}$; botões de 1, 10 e 100 sorteios, recomeçar e sortear de novo; Monte Carlo (componente-base da Probabilidade) | `SimulacaoMedia` (animado e interativo, botões) |
| nuvem de pontos sorteados de uma normal de duas variáveis, por correlação $\rho$ (deslizante) ou por matriz ($\mathbf{x} = \boldsymbol{\mu} + A\mathbf{z}$): elipses de nível, eixos nos autovetores de $\Sigma$, marginais em histograma, quadrantes pelo sinal de $(x - \mu_X)(y - \mu_Y)$, nuvem circular virando elíptica (componente-base da Probabilidade) | `NuvemDePontos` (interativo e animado) |
| “ou”, “e”, “não” e “disjuntos” como regiões: quatro cópias do espaço amostral com A e B, pintando a união, a interseção, o complementar e dois eventos sem parte comum (12.2) | `OperacoesComEventos` (estático) |
| contar nomes contra dar pesos: duas barras de comprimento 1, uma com faixas iguais e outra com cada faixa do tamanho do seu peso, e a chance de um evento pelas duas contas (12.2) | `PesosDaProbabilidade` (animado) |
| a moeda lançada até a primeira cara: o quadrado de área 1 cortado em pedaços de área $\frac{1}{2^k}$, um por resultado, com os pedaços pares destacados (evento infinito, aditividade para sequências, soma $\frac{1}{3}$) (12.2) | `PrimeiraCaraQuadrado` (animado, deslizante) |
| resultados equiprováveis em grade (dois dados 6 por 6, duas moedas 2 por 2) com até três eventos e a interseção pintada; o painel conta as casas e compara a interseção com o produto das chances, em frações exatas; botões trocam o par ou a interseção (12.4) | `IndependenciaGrade` (botões) |
| dois servidores com 1% de queda cada: linha do tempo de 1 000 horas em 10 linhas, horas fora de cada um e as horas com os dois fora; botões “energias separadas” (0 h juntos) e “mesma energia” (8 h juntos) (motivador da 12.4) | `IndependenciaServidores` (botões) |
| a taxa de base em Bayes: P(D dado +) como função da prevalência, com deslizantes de prevalência, sensibilidade e especificidade, e a barra dos positivos verdadeiros e falsos em 1 000 000 de pessoas | `BayesTaxaDeBase` (interativo) |
| probabilidade total e Bayes como área: faixas da partição com os pedaços de A, que viram faixas de altura 1 encostadas (largura P(A)) e depois se esticam até ocupar o quadrado (larguras P(B_i dado A)) | `ProbabilidadeTotalBayes` (animado) |
| a acumulada $F(x) = P(X \le x)$ de uma distribuição discreta com um deslizante em $x$ real: barras até $x$ (inclusive) destacadas, ponto em $(x, F(x))$ na escada, painel com $F(x)$, $P(X < x)$ e o degrau $P(X = x)$ (lição 12.6) | `AcumuladaDeslizante` (interativo) |
| setas de uma coluna (resultados ou valores de uma variável, com as chances) para os valores de outra variável, com barras que somam as chances que chegam: função de uma variável aleatória, $Y = g(X)$, juntando valores; ou duas regras sobre os mesmos resultados com a mesma distribuição (lição 12.6) | `MapaDeValoresVA` (animado; botões com `alternativas`) |
| a soma de dois dados como variável aleatória: os 36 pares numa grade, uma seta de cada par até o seu valor (2 a 12), e os pares descendo pelas setas até empilhar nas barras da distribuição (lição 12.6) | `SomaDoisDadosSetas` (animado; interativo com `interativo`) |
| cartas devolvidas ao acaso (pontos fixos de uma permutação): grade com uma linha por ordem e uma coluna por pessoa; somar por linhas (distribuição de $X$) e por colunas (indicadoras) dá o mesmo total, $\mathbb{E}[X] = 1$ | `CartasDevolvidas` (botões de $n$) |
| esperança como área: uma faixa por resultado $\omega$, largura $P(\{\omega\})$ e altura $X(\omega)$; as faixas deslizam até se agruparem por valor (soma por resultados = soma por valores), ou duas peças empilhadas $X(\omega)$ e $Y(\omega)$ (linearidade sem independência); indicadora | `EsperancaFaixas` (animado) |
| esperança como ponto de equilíbrio: blocos de altura $p(x)$ em pé sobre uma régua, apoio móvel, a régua pende para o lado de $\mathbb{E}[X] - c$; chance de um valor ajustável; marca extra no chão (como $g(\mathbb{E}[X])$) | `EsperancaRegua` (interativo; animado no botão) |
| duas distribuições com a mesma esperança e espalhamentos diferentes na mesma régua (aplicações A e B da 12.8), com a faixa μ ± σ; ou a régua em desvios-padrão (padronização) | `AplicacoesMesmoRetorno` (interativo no modo `regua`) |
| prova da desigualdade de Markov: as barras a partir de a escorregam até a, as de baixo até 0, e a esperança só desce (12.8) | `MarkovEmpurrar` (animado, deslizante em a) |
| desvios de uma distribuição discreta em relação à esperança: setas com sinal que se cancelam, ou os quadrados dos desvios desenhados como quadrados de verdade e o quadrado médio (área σ², lado σ); com deslizantes, Y = aX + b (12.8) | `QuadradosDosDesvios` (animado; interativo com `escala`) |
| árvore de três ensaios independentes com botões que agrupam os caminhos pelo número de sucessos: o grupo destacado, a soma das folhas e a mesma soma como $\binom{3}{k}p^k(1-p)^{3-k}$ (12.9) | `BinomialCaminhos` (interativo) |
| lotes de $n$ peças sorteadas peça por peça (chance $p$ de defeito): o último lote desenhado e a fração dos lotes com cada número de defeituosas, com os recusados ($\ge$ `limite`) no tom 2; botões para fabricar 1 ou 100 lotes (motivador da 12.9) | `BinomialLote` (interativo) |
| chegadas ao acaso numa central (modelo de Poisson): várias horas com cada chamada no seu minuto e o total da hora, chegadas em grupo (`grupo`), ou uma hora cortada em $n$ pedaços com os pedaços de uma e de duas ou mais chamadas e $(1 - \frac{\lambda}{n})^n$ contra $e^{-\lambda}$ no painel (12.10) | `ChamadasNaHora` (animado; deslizante no modo `pedacos`) |
| a falta de memória da geométrica: as barras de $X > m$ andam $m$ casas e crescem por $\frac{1}{P(X > m)}$ até cair sobre o contorno da $\operatorname{Geom}(p)$ original (12.10) | `GeometricaSemMemoria` (animado, deslizante) |
| a vida da peça de 1 000 h (9.50, 9.51) como variável contínua: histograma de vidas sorteadas com faixas que estreitam (altura fração, ou fração ÷ largura virando a curva), esperança como equilíbrio de faixas exatas, área até x contra a acumulada com tangente, e a falta de memória (cauda deslocada e esticada) | `VidaDaPeca` (animado e interativo, lição 12.11) |
| histograma de valores sorteados de uma normal (faixas de 1 unidade), com as faixas abaixo de um limite destacadas, a contagem no painel e, opcional, a densidade vezes $n$ por cima (12.12) | `GarrafasNormal` |
| a curva do sino da normal: normalizar $e^{-z^2/2}$ até $\varphi$ (animado), esticar $\varphi$ até $\mathcal{N}(x; \mu, \sigma^2)$ com a faixa que guarda a área (animado), as integrais de $z\varphi$ e $z^2\varphi$ de $-b$ a $b$, as duas caudas $\Phi(-z) = 1 - \Phi(z)$ (12.12) | `SinoNormal` (`modo`) |
| duas variáveis contínuas em $[0, 1]$: o quadrado visto de cima com as marginais nas bordas, pontos sorteados em cenários de mesma marginal, regiões de eventos, suporte da densidade, faixa que encolhe (condicionar num valor de chance zero) | `ConjuntaPlano` |
| tabela conjunta de duas variáveis discretas: margens que se somam (animado), coluna condicional reescalada, comparação com o produto das margens (independência), diagonais da soma $X + Y$ | `ConjuntaTabela` |
| saída z = Σ wᵢxᵢ de neurônios sorteados na reta, com a faixa ±σ de σ² = n Var(w) Var(x), deslizante em n e botões Var(w) = 1 ou 1/n (12.14, inicialização) | `CamadaVarianciaSoma` (interativo) |
| carteira meio a meio em duas ações: anos sorteados com os retornos de A, B e da carteira, e o desvio da carteira em função da correlação, com deslizante em ρ (12.14, motivador) | `CarteiraDuasAcoes` (interativo) |
| variância de uma soma de n variáveis como a soma das n² células de uma grade: variâncias na diagonal, covariâncias fora, com botões de cenário (12.14) | `GradeDeCovariancias` (interativo) |
| desigualdade de Cauchy-Schwarz para variáveis aleatórias: a parábola q(t) = E[(U − tV)²] que nunca desce abaixo do eixo, com deslizante em t, discriminante e ρ no painel (12.14) | `ParabolaCovariancia` (interativo) |
| covariância de uma distribuição discreta de duas variáveis como área com sinal: retângulos da cruz das esperanças até cada ponto, saldo pesado pelas chances; com deslizantes, X trocado por aX + b (12.14) | `RetangulosDosDesvios` (animado; interativo com `escala`) |
| matriz de covariância como média pesada de produtos externos: poucos valores de um vetor no plano, a seta do desvio $\mathbf{x} - \boldsymbol{\mu}$ e a tabela $2 \times 2$ de $\mathbf{d}\mathbf{d}^{\mathsf{T}}$ com cada casa desenhada como retângulo de lados $\lvert d_i \rvert$ e $\lvert d_j \rvert$ (sinal pela cor); botão Média dá $\Sigma$; com `matriz`, os pontos andam até $A\mathbf{x} + \mathbf{b}$ e o painel confere $A\Sigma A^{\mathsf{T}}$ (12.15) | `CovarianciaProdutoExterno` (interativo e animado) |
| duas normais que não formam uma normal multivariada: pares $(X, SX)$ com $S = \pm 1$ sorteado, nuvem em X sobre as duas diagonais, marginais normais nas bordas, e o histograma de $X + Y$ com metade dos pontos em 0 (12.15) | `NormaisSemNormalConjunta` |
| variância numa direção: nuvem normal de duas variáveis com $\Sigma$ dada, a reta pela média na direção $\mathbf{u} = (\cos\theta, \sen\theta)$ (deslizante), as sombras dos pontos na reta e o segmento de um desvio; painel com $\mathbf{u}^{\mathsf{T}}\Sigma\mathbf{u}$; opcionais: retas dos autovetores e histograma das sombras com a densidade normal (12.15) | `VarianciaNaDirecao` (interativo) |
| lei fraca dos grandes números com um dado: a chance **exata** $P(\lvert \overline{X}_n - 3{,}5 \rvert \ge \varepsilon)$ para $n$ de 1 a 300 (pela distribuição exata da soma, sem sorteio) e o teto de Chebyshev $\frac{35/12}{n\varepsilon^2}$; deslizantes em $\varepsilon$ e no $n$ marcado | `ChanceDeErrarMedia` (interativo) |
| diluição, e não compensação: as mesmas sequências de lançamentos de moeda em dois gráficos, o excesso de caras $S_n - \frac{n}{2}$ com a faixa $\pm\sqrt{n}$ que alarga, e a frequência $\frac{S_n}{n}$ com a faixa $\frac{1}{2} \pm \frac{1}{\sqrt{n}}$ que estreita | `ExcessoDeCaras` (animado e interativo, botões) |
| Monte Carlo com pontos sorteados no quadrado de lado 1: os de baixo da curva no tom 1, a fração no painel estimando a área ($\int_0^1 e^{-x^2}\,dx$ ou $\frac{\pi}{4}$, com $4 \times$ fração estimando $\pi$); botões +100, +1 000, recomeçar, sortear de novo | `MonteCarloQuadrado` (animado e interativo, botões) |
| histograma de somas sorteadas $S_n$ de $n$ parcelas i.i.d. (dado, uniforme, exponencial, “20 ms + exponencial”, ou o mesmo dado repetido), no eixo da soma, da média ou padronizado, com a normal de mesma esperança e variância por cima; deslizante em $n$, botões de parcela e de eixo, limite com a fração acima dele (teorema central do limite) | `HistogramaDeSomas` (interativo, semente fixa) |
| por que a correção de meio ponto funciona: barras da binomial como retângulos de largura 1, a normal por cima, a área até $k$ e a faixa de $k$ a $k + \frac{1}{2}$ pintadas, com a soma exata e as duas contas da normal no painel | `CorrecaoMeioPonto` (estático) |

`AreaModel` e `DotArray` são a mesma multiplicação vista de dois jeitos: no
primeiro a quantidade é área contínua, no segundo são objetos que dá para
contar um a um. Use `DotArray` quando o argumento depende de **contar**.

## Cores

Três tons, definidos em `src/css/custom.css` como `--mv-tone-1`, `--mv-tone-2` e
`--mv-tone-3`, com valores próprios para tema claro e escuro. Estão validados
para daltonismo e contraste nos dois temas.

**Não acrescente um quarto tom.** Quando um diagrama parece precisar de mais de
três cores, quase sempre duas regiões representam a mesma quantidade e devem
dividir a mesma cor — como os dois retângulos $ab$ em $(a+b)^2$.

Em todos os componentes, `tone` é `1`, `2` ou `3`; `0` é neutro (sem cor).

---

## AreaModel

Retângulo dividido em linhas e colunas. Uma linha × duas colunas é a
distributiva; duas × duas é o quadrado da soma.

```mdx
<AreaModel
  rows={[{size: 4, label: 'a = 4'}]}
  cols={[{size: 5, label: 'b = 5'}, {size: 6, label: 'c = 6'}]}
  cells={[['4 \\times 5 = 20', '4 \\times 6 = 24']]}
  baseLabel="b + c = 11"
  caption="O corte não muda a área total: 20 + 24 = 44."
/>
```

| Prop | O que faz |
|---|---|
| `rows` | `[{size, label}]` — `size` é a proporção visual (em unidades), `label` é LaTeX no colchete da esquerda |
| `cols` | idem, colchete de cima |
| `cells` | matriz `linha × coluna`. Cada item é uma string LaTeX, ou `{math, tone}`, ou `null` para célula vazia |
| `unit` | pixels por unidade de `size` (padrão 30) |
| `baseLabel` | LaTeX num colchete embaixo, cobrindo a largura toda |
| `caption` | **texto simples**, não LaTeX — legenda abaixo da figura |
| `labelWidth` | espaço reservado para o rótulo das linhas (padrão 56). Aumente se ele estiver sendo cortado |

O tom padrão de cada célula é `((linha + coluna) % 3) + 1`. Numa grade 2×2 isso
dá azul, laranja / laranja, verde — os dois produtos cruzados saem com a mesma
cor de propósito. Passe `{math, tone}` para escolher outra.

## TileModel

O `AreaModel` visto do outro lado. Lá o retângulo já vem montado e a figura
mostra em que pedaços ele se corta; aqui as peças — o quadrado de lado $x$, a
tira de $x$ por $1$ e o quadradinho de lado $1$ — vêm soltas, e a pergunta é se
elas fecham um retângulo. É o desenho da **fatoração**, que é o caminho de
volta: dado o monte de peças, achar os dois lados.

```mdx
{/* o monte que a expressão entrega */}
<TileModel loose={{x2: 1, x: 8, one: 15}} caption="x² + 8x + 15 em peças." />

{/* a montagem que fecha: (x + 3)(x + 5) */}
<TileModel rows={['x', 3]} cols={['x', 5]} caption="..." />

{/* uma montagem que não fecha: faltam tiras */}
<TileModel rows={['x', 1]} cols={['x', 5]} ghost={[[0, 3], [0, 4], [0, 5]]} />

{/* agrupamento: o retângulo cortado em duas faixas */}
<TileModel
  rows={['x', 3]} cols={['x', 5]}
  splitAfter={0} bandLabels={['x(x + 5)', '3(x + 5)']}
/>
```

| Prop | O que faz |
|---|---|
| `rows`, `cols` | os lados, em pedaços: `'x'` é um comprimento $x$, e um número `n` vira `n` células de lado 1. `['x', 'x', 1]` é o lado $2x + 1$ |
| `loose` | `{x2, x, one}` — modo peças soltas, uma linha por tipo. Ignora `rows`/`cols` |
| `ghost` | `[[linha, coluna]]` na grade expandida — peça que **faltaria**, desenhada tracejada e sem cor |
| `splitAfter` | índice da linha depois da qual o desenho abre um vão; `splitGap` (padrão 0.7) é o tamanho dele em unidades |
| `bandLabels` | `[LaTeX, LaTeX]` — rótulo de cada faixa, à direita do desenho |
| `xLen` | comprimento visual de $x$, em unidades (padrão 3.2) |
| `unit` | pixels por unidade (padrão 26). Baixe para 22 quando o retângulo for muito largo |
| `perRow` | peças por linha no modo `loose` (padrão 8) |
| `baseLabel` | LaTeX no colchete de baixo. Sem a prop, sai automático (`x + 5`); `null` remove |
| `caption` | **texto simples**, não LaTeX |

Três tipos de peça, três tons: quadrado, tira, quadradinho. Os colchetes das
bordas juntam células vizinhas do mesmo tipo, então `cols={['x', 5]}` sai como
dois colchetes, "x" e "5", e não como seis.

Duas escolhas de desenho carregam argumento e não devem ser desfeitas: cada
peça é desenhada **uma a uma**, porque o que a lição quer é que as tiras se
contem ($5 + 3 = 8$) e os quadradinhos formem uma grade ($3 \times 5 = 15$); e o
$x$ mede 3,2 quadradinhos, um valor não inteiro de propósito, porque uma tira
com exatamente três quadradinhos afirmaria que $x = 3$. No modo `loose`, os
quadradinhos quebram a cada `perRow` justamente para **não** saírem numa grade
certinha — seria entregar a fatoração que o aluno deveria procurar.

Peça tem área, e área não é negativa: o modelo cobre o caso de dois números
positivos. Para $x^2 - 12x + 35$ não existe desenho de peças, e a lição precisa
dizer isso em vez de fingir que existe.

## CubeModel

O `AreaModel` um grau acima: cubo de aresta $a + b$ cortado nos oito pedaços de
$(a+b)^3$. Projeção cavaleira — a profundidade recua a 45° com escala reduzida.

```mdx
{/* cubo montado, com as linhas de corte à mostra */}
<CubeModel a={4} b={2} showPieceLabels={false} baseLabel="a + b" caption="..." />

{/* os oito pedaços separados */}
<CubeModel
  a={4} b={2}
  gap={4.4} gapY={1.2} depth={0.55}
  showEdgeLabels={false}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `a`, `b` | proporção visual das duas arestas (em unidades) |
| `unit` | pixels por unidade (padrão 30) |
| `gap` | afastamento entre os pedaços na largura e na profundidade, em unidades. `0` (padrão) monta o cubo inteiro |
| `gapY` | afastamento na vertical (padrão: igual a `gap`) |
| `depth` | quanto a profundidade recua (padrão 0.5) |
| `aLabel`, `bLabel` | LaTeX nos colchetes das arestas |
| `pieceLabels` | `[a³, a²b, ab², b³]` em LaTeX — um rótulo por **tipo** de pedaço |
| `showPieceLabels` | `false` no cubo montado, onde metade dos pedaços está escondida |
| `showEdgeLabels` | `false` na vista explodida, onde os colchetes não medem mais nada |
| `baseLabel` | LaTeX num colchete embaixo, cobrindo a aresta inteira |
| `caption` | **texto simples**, não LaTeX |

O tom vem do **tipo** do pedaço, contando quantas arestas $b$ ele tem: $a^3$ sai
neutro (é o volume que já existia), e os três $a^2b$ dividem uma cor, os três
$ab^2$ dividem outra. São quatro tipos e três tons — o limite de três cores
continua valendo porque o neutro não gasta tom. Topo, frente e lado do mesmo
pedaço variam só a opacidade, para dar relevo sem gastar uma segunda cor.

**Por que `gap` e `gapY` são separados.** A profundidade recua na diagonal. Com
folga igual nos três eixos, cada pedaço de trás pousa exatamente sobre a aresta
da face superior do pedaço que está uma casa à frente na diagonal, e o rótulo
dele fica pela metade — não adianta aumentar a folga, porque os dois andam na
mesma diagonal. Separar as folgas quebra esse alinhamento. Os valores do exemplo
acima foram escolhidos por busca, verificando pedaço a pedaço que nenhum rótulo
cai dentro de um polígono desenhado depois; ao mexer neles, confira os oito.

## NumberLine

Reta numérica com saltos, pontos e intervalos.

```mdx
<NumberLine
  min={-2}
  max={9}
  jumps={[
    {from: 0, to: 5, label: '+5', tone: 1},
    {from: 5, to: 2, label: '-3', tone: 2, level: 1},
  ]}
  marks={[{at: 2, label: '2', tone: 2}]}
  caption="Somar é andar para a direita; subtrair é andar para a esquerda."
/>
```

| Prop | O que faz |
|---|---|
| `min`, `max` | extremos da reta |
| `step` | espaçamento entre marcas (padrão 1) |
| `labelEvery` | numera uma marca a cada N (padrão 1) |
| `unit` | pixels por unidade (padrão 44) |
| `jumps` | `[{from, to, label?, tone?, level?}]` — seta curva com ponta na direção do movimento. `level` (0, 1, 2…) empilha arcos que se cruzariam |
| `marks` | `[{at, label?, tone?, open?}]` — ponto sobre a reta; `open: true` desenha a bola vazia |
| `spans` | `[{from, to, tone?, continuesLeft?, continuesRight?}]` — faixa grossa translúcida; as opções `continuesLeft` e `continuesRight` acrescentam uma seta colorida quando a faixa não termina naquele lado |
| `caption` | texto simples |

Dois saltos que se cruzam precisam de `level` diferente, senão os arcos se
sobrepõem. Reta longa fica apertada no celular: prefira intervalos curtos, ou
aumente `step` e use `labelEvery`.

`open` é o que distingue $x < 3$ de $x \le 3$ no desenho: bola vazia exclui o
extremo, bola cheia inclui. Um intervalo é um `span` mais as duas bolas nas
pontas — `[2, 5)` sai de `spans={[{from: 2, to: 5}]}` com
`marks={[{at: 2}, {at: 5, open: true}]}`.

## FractionBar

Barras divididas em partes iguais, com parte pintada. Todas as barras têm a
mesma largura total — é isso que torna a comparação honesta.

```mdx
<FractionBar
  bars={[
    {parts: 2, filled: 1, label: '\\frac{1}{2}', tone: 1},
    {parts: 6, filled: 3, label: '\\frac{3}{6}', tone: 2},
  ]}
  caption="Mesma quantidade, partes de tamanhos diferentes."
/>
```

| Prop | O que faz |
|---|---|
| `bars` | `[{parts, filled, label?, tone?}]` — `parts` divisões iguais, as `filled` primeiras pintadas |
| `barWidth` | largura da barra em pixels do viewBox (padrão 400) |
| `caption` | texto simples |

## DotArray

Pontos em linhas e colunas. Dois arranjos: grade (`rows` × `cols`) e grupos
separados (`groups` blocos de `perGroup`).

```mdx
<DotArray rows={4} cols={6} rowLabels={['\\text{caixa 1}']} caption="..." />
<DotArray groups={6} perGroup={4} tone={2} caption="..." />
<DotArray rows={5} cols={5} gnomon={4} caption="..." />
```

| Prop | O que faz |
|---|---|
| `rows`, `cols` | dimensões da grade |
| `rowLabels` | `[LaTeX]` — rótulo à direita de cada linha |
| `groups`, `perGroup` | modo grupos: N blocos separados de M pontos |
| `groupLabels` | `[LaTeX]` — rótulo abaixo de cada grupo |
| `gnomon` | pinta com o segundo tom tudo fora do quadrado `n × n` — o "L" que leva de $n^2$ a $(n+1)^2$ |
| `tone` | `1`, `2` ou `3` |

## PercentGrid

A unidade em 100 partes, com as `filled` primeiras pintadas da esquerda para a
direita. Liga as três escritas: $\frac{25}{100}$, $0{,}25$ e $25\%$.

```mdx
<PercentGrid filled={25} caption="..." />
```

## Balance

A equação como balança. Cada estado é uma linha; `op` é a operação aplicada aos
dois lados, mostrada na seta entre um estado e o seguinte.

```mdx
<Balance
  states={[
    {left: '8 + 3x', right: '23'},
    {left: '3x', right: '15', op: '\\text{tira } 8 \\text{ dos dois lados}'},
  ]}
  caption="..."
/>
```

Um único estado desenha uma balança sozinha; vários desenham o caminho inteiro.

## FunctionMachine

Cadeia de transformações: valor, operação, novo valor.

```mdx
<FunctionMachine
  input="x"
  steps={[{op: '\\text{dobrar}', value: '2x'}]}
  back="\text{metade}"
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `input` | LaTeX do valor de entrada (desenhado com borda tracejada) |
| `steps` | `[{op, value, tone?}]` — `op` vai sobre a seta, `value` é o chip seguinte |
| `back` | seta de volta por baixo, para o par que desfaz (quadrado ↔ raiz) |
| `chipWidth` | largura das caixas em px (padrão 82); aumente quando um valor como `u = 3x+1` quebraria a linha |

## FactorTree

Árvore de fatoração calculada **a partir do número**, não escrita à mão — a
figura não tem como discordar da conta.

```mdx
<FactorTree n={60} caption="..." />
```

A cada nível o menor primo sai à esquerda e o quociente desce à direita. As
folhas coloridas são a decomposição. Número primo não gera árvore.

## ChoiceTree

Árvore de escolhas calculada a partir das opções de cada etapa. Cada caminho
completo gera uma folha e uma sequência, escrita à direita. A legenda informa
a quantidade de folhas. Não atribui probabilidades aos ramos.

```mdx
import ChoiceTree from '@site/src/components/ChoiceTree';

<ChoiceTree
  stages={['AB', '12'].map((options) => [...options])}
  caption="Uma letra seguida de um algarismo."
/>
<ChoiceTree
  stages={[['A', 'B', 'C'], ['A', 'B', 'C']]}
  repeat={false}
  caption="Duas letras diferentes, com ordem."
/>
```

| Prop | O que faz |
|---|---|
| `stages` | lista de etapas; cada etapa é uma lista de opções distintas em LaTeX |
| `repeat` | `false` exclui opções que já apareceram no caminho (padrão `true`) |
| `caption` | legenda em português; o total de resultados é acrescentado pelo componente |

Use em exemplos pequenos, com duas etapas e até nove folhas. Rótulos de uma
letra ou algarismo mantêm a figura legível no celular. A tabela da lição pode
descrever por extenso o que cada símbolo representa.

## GeoFigure

Figura plana em coordenadas do autor, com **y para cima**. Um só componente
cobre ângulo, triângulo, quadrilátero, figura composta e cota de medida —
porque todos são a mesma coisa: segmentos, arcos e rótulos.

```mdx
<GeoFigure
  polygons={[{points: [[0, 0], [4, 0], [4, 3]], tone: 1}]}
  angles={[
    {at: [4, 0], from: [0, 0], to: [4, 3], right: true},
    {at: [0, 0], from: [4, 0], to: [4, 3], label: '\\alpha', tone: 2},
  ]}
  dims={[{from: [0, 0], to: [4, 0], label: '4', offset: 24}]}
  points={[{at: [0, 0], label: 'A', place: 'below-left'}]}
  caption="Triângulo retângulo de catetos 4 e 3."
/>
```

| Prop | O que faz |
|---|---|
| `polygons` | `[{points, tone, fill, open}]` — `fill: false` desenha só o contorno; `open: true` não fecha o caminho |
| `segments` | `[{from, to, tone, dashed, arrow}]` — `arrow: true` põe ponta no fim, `'both'` nas duas |
| `dims` | `[{from, to, label, offset, tone}]` — cota: seta de duas pontas deslocada `offset` pixels para fora, com o rótulo no meio |
| `angles` | `[{at, from, to, label, tone, right, radius, labelRadius}]` — `at` é o vértice, `from` e `to` são pontos nos dois lados; `right: true` desenha o quadradinho |
| `arcs` | `[{at, r, from, to, tone, sector}]` — arco solto em graus, de `from` até `to` no sentido anti-horário (escreva `from` menor que `to`: um semicírculo voltado para a direita é `from: -90, to: 90`); `sector: true` pinta a fatia; o enquadramento automático inclui o arco inteiro |
| `ticks` | `[{from, to, count, tone}]` — traços no meio do lado, para marcar lados iguais |
| `points` | `[{at, label, tone, place, distance, open}]` — `place` é `'above'`, `'below-left'` etc. |
| `labels` | `[{at, math, tone, dx, dy, anchor}]` — rótulo solto, deslocável em pixels |
| `unit` | pixels por unidade do autor (padrão 34) |
| `bounds` | `[xMin, yMin, xMax, yMax]` — força o enquadramento; sem isso ele sai do conteúdo |
| `padding` | margem em pixels (padrão 44). **Aumente quando um rótulo encostar na borda** — o SVG recorta o que passa |

## ShearExplorer

Mesma base, mesma altura. Um controle deslizante empurra o topo da figura para o
lado, sobre uma reta paralela à base. Os lados inclinados mudam de comprimento,
e a área não muda. É o argumento interativo contra o erro de usar o lado
inclinado como altura. No triângulo, o topo pode passar além das pontas da base:
a altura cai fora da figura, a base é prolongada em tracejado e a área continua
a mesma. No paralelogramo, o painel mostra também o produto errado $b \times \ell$
mudando enquanto a área fica parada.

```mdx
import ShearExplorer from '@site/src/components/ShearExplorer';

<ShearExplorer shape="triangle" />
<ShearExplorer shape="parallelogram" />
```

| Prop | O que faz |
|---|---|
| `shape` | `'triangle'` (padrão) ou `'parallelogram'` |
| `base`, `height` | medidas fixas (padrão 6 e 4) |
| `sMin`, `sMax` | faixa do deslocamento do topo, passo 0,5 (padrão −3 a base + 3 no triângulo; 0 a 5 no paralelogramo) |
| `initial` | deslocamento inicial (padrão 2) |

## AreaGridFill

Retângulo sendo coberto por placas quadradas de lado 1, fila por fila, de baixo
para cima. Mostra que $b \times h$ é o resumo de "$h$ filas iguais de $b$
quadradinhos". Com `cols` ou `rows` com vírgula, a última coluna e a última fila
são placas cortadas (segundo tom), e `overhang` desenha em tracejado o pedaço de
cada placa que passou da parede (a sobra do corte). Quadro final: o retângulo
coberto, com `formula` embaixo.

```mdx
import AreaGridFill from '@site/src/components/AreaGridFill';

<AreaGridFill cols={5} rows={3} cell={42} bLabel="b = 5" hLabel="h = 3"
  rowTotals live formula="3 \text{ filas de } 5: \quad 3 \times 5 = 15" />

<AreaGridFill cols={4.5} rows={3.2} cell={58} bLabel="4{,}50 \text{ m}"
  hLabel="3{,}20 \text{ m}" overhang
  formula="12 \text{ placas inteiras} + 8 \text{ placas cortadas}" />
```

| Prop | O que faz |
|---|---|
| `cols`, `rows` | largura e altura em placas (podem ter vírgula) |
| `cell` | pixels por placa (padrão 36) |
| `bLabel`, `hLabel` | LaTeX das cotas de baixo e da esquerda (sem elas, a cota não aparece) |
| `rowTotals` | total acumulado à direita de cada fila completa (só com `cols` inteiro) |
| `live` | contador "filas × placas por fila" embaixo durante a animação (só com medidas inteiras) |
| `overhang` | desenha em tracejado a sobra do corte das placas da borda |
| `formula` | LaTeX mostrado embaixo no quadro final |
| `caption`, `button` | legenda e texto do botão (padrão "Cobrir de novo") |

## AreaUnitSquare

O quadrado de 1 m de lado enchendo-se de quadradinhos de 1 cm. Primeiro a
primeira fila (segundo tom), que tem 100 quadradinhos e é só uma tira de 1 cm;
depois as outras 99 filas sobem. Uma lupa amplia o canto de 10 cm por 10 cm
para os quadradinhos poderem ser contados. Embaixo, o contador de filas e, no
fim, $100 \times 100 = 10\,000$ cm². Sem props além de `caption`.

```mdx
<AreaUnitSquare />
```

## AreaParallelogramCut

A linha de corte (a altura) desce do canto de cima à esquerda; o triângulo à
esquerda dela desliza para a direita uma distância igual à base e encaixa no
vão. Quadro final: o retângulo de base $b$ e altura $h$, com o contorno
tracejado de onde o triângulo saiu. O corte único só funciona com `s < b`.

```mdx
<AreaParallelogramCut />
```

| Prop | O que faz |
|---|---|
| `b`, `s`, `h` | base, deslocamento do topo e altura (padrão 4, 1,4 e 2,4) |
| `caption` | legenda |

## AreaHalfTurnCopy

Uma cópia da figura nasce em cima dela e gira 180° em torno do ponto médio do
lado `side` (de `points[side]` a `points[side + 1]`), até encostar na original.
O triângulo e o trapézio viram paralelogramo. O sentido do giro é escolhido
sozinho (o que ocupa menos espaço). Coordenadas do autor com y para cima, como
no `GeoFigure`.

```mdx
<AreaHalfTurnCopy
  points={[[0, 0], [4, 0], [3.2, 2.2], [1.2, 2.2]]}
  side={1}
  segments={[{from: [1.2, 2.2], to: [1.2, 0], tone: 3, dashed: true}]}
  rights={[{at: [1.2, 0], from: [4, 0], to: [1.2, 2.2]}]}
  labels={[
    {at: [2, 0], math: 'B', tone: 1, dy: 17},
    {at: [2, 0], math: 'B', tone: 2, dy: 17, copy: true},
  ]}
  dims={[{from: [0, 0], to: [6, 0], label: 'B + b', offset: 0.85, final: true}]}
  formula="A = \frac{(B + b) \times h}{2}"
/>
```

| Prop | O que faz |
|---|---|
| `points` | vértices da figura original |
| `side` | índice do lado cujo ponto médio é o centro do giro |
| `segments` | `{from, to, tone, dashed, final}` desenhados sobre a original (altura, prolongamento da base) |
| `rights` | `{at, from, to}`: quadradinho de ângulo reto no vértice `at` |
| `labels` | `{at, math, tone, dx, dy, fontSize, anchor, copy, final}`: `copy: true` gira junto com a cópia (o texto fica de pé); `final: true` só aparece no fim |
| `dims` | cotas horizontais `{from, to, label, offset, final}`, com `offset` em unidades para baixo |
| `formula` | LaTeX mostrado embaixo no quadro final |
| `unit`, `padding`, `caption`, `button` | escala, margem, legenda e texto do botão |

## AreaTriangleBases

O triângulo de lados 5, 5 e 8 (área 12) com três botões, um por lado. O
triângulo gira até o lado escolhido ficar embaixo, e aparece a altura relativa
a ele: 3 para a base 8 (dentro) e 4,8 para cada base 5 (fora, com a base
prolongada em tracejado). O painel mostra $\frac{b \times h}{2} = 12$ nos três
casos. `initial`: `'AB'` (base 8, padrão), `'BC'` ou `'CA'`.

```mdx
<AreaTriangleBases />
```

## AreaTrapezoidExplorer

Trapézio de base maior 6 e altura 3 com a base menor $b$ num deslizante (0 a 6).
Mostra a linha do meio, que mede a média das bases, e o retângulo tracejado de
mesma altura que tem essa linha como base. O topo não fica centrado, para a
figura não ensinar o caso simétrico. Com $b = 0$ o painel diz que a figura é um
triângulo; com $b = 6$, um paralelogramo. `initial` (padrão 2).

```mdx
<AreaTrapezoidExplorer />
```

## CircleSlices

O círculo cortado em $n$ fatias iguais e remontado numa fileira. As fatias da
metade de cima (tom 2) ficam de ponta para baixo, e as da metade de baixo
(tom 1), de ponta para cima, então cada borda da fileira é meia
circunferência. As fatias são setores de verdade, com a borda curva, e o
serrilhado aparece. Ao aparecer, a figura anima: o círculo cortado no alto e
as fatias descendo uma a uma, na ordem em que ficam na fileira. O círculo
original fica tracejado; no quadro final surgem o retângulo tracejado de base
$\pi r$ e altura $r$ (tom 3) e as cotas. O deslizante muda $n$ (sempre par) e
leva direto ao quadro final; "Remontar de novo" repete a animação com o $n$
escolhido. O painel mostra, num círculo de raio 10 cm, a altura de cada dente
e o avanço da lateral inclinada. A área não muda; só a diferença para o
retângulo encolhe. É a dedução de $A = \pi r^2$.

```mdx
import CircleSlices from '@site/src/components/CircleSlices';

<CircleSlices />
```

| Prop | O que faz |
|---|---|
| `initialSlices` | número inicial de fatias, par (padrão 12) |
| `min`, `max` | limites do deslizante (padrão 4 e 120) |

## CircleTableMotivator

Sem props além de `caption`. A mesa redonda de 1,20 m vista de cima: a fita
(tom 2) desenrola em volta da borda, a toalha (tom 1) se espalha do centro até
a borda, e então aparecem o diâmetro tracejado e a legenda "fita: quantos
metros?" e "toalha: quantos m²?". Separa comprimento (a linha) e área (a
região) antes de qualquer fórmula.

```mdx
<CircleTableMotivator />
```

## CircleRollPi

A roda rola uma volta sem escorregar e deixa no chão um rastro laranja do
tamanho da volta (o arco da borda que já encostou no chão sai no mesmo tom).
Depois, cópias verdes da régua são deitadas sobre o rastro, numeradas: 3
diâmetros inteiros e uma sobra laranja de $\approx 0{,}14\,d$, ou, com
`measure="r"`, 6 raios e $\approx 0{,}28\,r$. A régua (diâmetro ou raio) gira
junto com a roda. No fim aparece "volta ≈ 3,14 × d" (ou 6,28 × r).

```mdx
<CircleRollPi slider />        {/* diâmetro, com deslizante de tamanho */}
<CircleRollPi measure="r" />   {/* a mesma volta medida em raios */}
```

| Prop | O que faz |
|---|---|
| `measure` | `'d'` (padrão) mede com o diâmetro; `'r'` mede com o raio |
| `slider` | acrescenta o deslizante do diâmetro (2 a 10 cm) e o painel com a volta, a sobra em cm e a sobra em diâmetros (sempre ≈ 0,14). Mexer no deslizante leva direto ao quadro final |
| `initialDiameter` | diâmetro inicial em cm (padrão 10, o maior) |
| `caption` | legenda (há uma padrão para cada `measure`) |

## CircleSquareGrowth

Deslizante do raio, de 1 m a 3 m em passos de 0,5. Em escala: o círculo
(região tom 1, circunferência tom 2), o quadrado $r \times r$ apoiado no raio
(tom 3), que cabe $\pi$ vezes na área, e o círculo de raio 1 m tracejado com
o raio de 1 m marcado. O painel compara com o círculo de raio 1: contorno
$k$ vezes, área $k^2$ vezes. Em $r = 2$ avisa que contorno e área dão o mesmo
número (12,57) com unidades diferentes.

```mdx
<CircleSquareGrowth />
```

| Prop | O que faz |
|---|---|
| `initialRadius` | raio inicial em metros (padrão 2) |

## CircleSectorFraction

Ângulo central em graus (o radiano só chega na 7.17), deslizante de 5° a 360°
em passos de 5°, num círculo de raio 6 cm. O setor sai em tom 1, o arco em
tom 2 grosso e o resto da circunferência tracejado. O painel lê a fração
$\frac{\theta}{360}$ simplificada e aplica a mesma fração ao contorno (arco,
exato em múltiplo de $\pi$ e aproximado) e à área (setor), e mostra a borda
inteira da fatia, arco mais dois raios. Em 360° o setor é o círculo todo.

```mdx
<CircleSectorFraction />
```

| Prop | O que faz |
|---|---|
| `initialDeg` | ângulo inicial em graus, múltiplo de 5 (padrão 60) |

## CompositeAreaExplorer

Retângulo com um entalhe retangular recortado do lado de cima, **no canto** (L)
ou **no meio** (U). Dois deslizantes mudam largura e profundidade do entalhe;
dois botões trocam o desenho entre a decomposição por soma (pedaços, com a linha
de corte tracejada) e por diferença (retângulo cheio menos o entalhe). O painel
mostra as duas contas de área, o perímetro percorrendo a borda lado a lado e
quanto daria somar os perímetros dos pedaços — sempre o dobro da linha de corte
a mais. Mexer no entalhe é a ideia: as duas decomposições concordam, e área e
perímetro mudam de forma independente (no canto o perímetro fica fixo; no meio,
cresce duas vezes a profundidade).

```mdx
import CompositeAreaExplorer from '@site/src/components/CompositeAreaExplorer';

<CompositeAreaExplorer />
```

| Prop | O que faz |
|---|---|
| `width`, `height` | retângulo envolvente, em metros (padrão 6 e 4) |
| `initialNotchWidth`, `initialNotchDepth` | entalhe inicial, múltiplos de 0,5 (padrão 2 e 1,5 — a sala em L da lição) |
| `initialPosition` | `'corner'` (padrão) ou `'middle'` |

Os deslizantes andam de 0,5 em 0,5 m; no meio, a largura máxima deixa pernas de
pelo menos 0,5 m.

## CompositePiecesApart

A sala em L (6 m por 4 m sem o canto de 2 m por 1,5 m) com malha de
quadradinhos de 1 m². Ao aparecer na tela, um corte tracejado na altura de
2,5 m separa duas peças; a de cima sobe, as duas mostram a área
($6 \times 2{,}5 = 15$ e $4 \times 1{,}5 = 6$) e a peça desce de volta. O quadro
final é o L inteiro, com o corte, as duas áreas e “área do L = 15 + 6 = 21 m²”
embaixo. Botão “Separar e juntar de novo”.

```mdx
import CompositePiecesApart from '@site/src/components/CompositePiecesApart';

<CompositePiecesApart />
```

| Prop | O que faz |
|---|---|
| `caption` | legenda (o padrão descreve a sala em L e a contagem dos quadradinhos) |

## CompositeCutCheck

Três botões trocam as peças desenhadas sobre o contorno do L: **corte certo**
(15 + 6 = 21), **peças que se sobrepõem** (6 × 2,5 e 4 × 4: o canto de 10 m²,
pintado no terceiro tom, entra duas vezes, 31) e **peças que deixam vão**
(4 × 4 e 2 × 1,5: a faixa de 2 m², tracejada, fica fora, 19). O painel mostra
as peças, a soma e o diagnóstico de cada caso.

```mdx
import CompositeCutCheck from '@site/src/components/CompositeCutCheck';

<CompositeCutCheck />
```

| Prop | O que faz |
|---|---|
| `initial` | `'certo'` (padrão), `'sobreposicao'` ou `'vao'` |

## CompositeMissingSide

Sem props além de `caption`. O L com as quatro medidas da trena (6 embaixo,
2,5 à direita, 4 em cima, 4 à esquerda). Uma cópia do lado de cima desce até o
lado de baixo e o resto vira o lado do entalhe ($6 - 4 = 2$); depois uma cópia
do lado direito vai até o lado esquerdo ($4 - 2{,}5 = 1{,}5$). No fim os dois
lados do entalhe recebem as medidas deduzidas, no terceiro tom, e o painel
mostra as duas diferenças. Botão “Deduzir de novo”.

## CompositeTwoWays

Sem props além de `caption`. Dois painéis lado a lado (empilhados no celular),
animados ao mesmo tempo: à esquerda o L é cortado e as peças se afastam
(15 + 6 = 21); à direita o canto que falta completa o retângulo de 6 por 4
(24) e depois sai dele (24 − 3 = 21). As duas contas aparecem juntas no fim.
Botão “Ver os dois caminhos de novo”.

## CompositePerimeterCut

Sem props além de `caption`. O contorno do L aparece (P = 20); as peças se
separam e cada uma ganha a linha de corte de 4 m como lado novo, no terceiro
tom (P = 17 e P = 11); ao juntar, as duas cópias viram uma linha tracejada
“corte: não é borda”. O painel acumula as três contas: contorno 20, soma dos
perímetros 28 e excesso $28 - 20 = 8 = 2 \times 4$. Botão “Separar e juntar de
novo”.

## CompositeEdgeSlide

Retângulo de 6 por 4 com entalhe de 2 por 1,5, com dois botões de posição.
**Canto (L):** o lado horizontal do entalhe sobe até a linha do topo e o
vertical vai até a linha da direita, refazendo o contorno do retângulo
($2 \times (6+4) = 20$). **Meio (U):** o fundo do entalhe sobe e tapa o buraco
do topo, mas as duas paredes ficam, mais grossas, como “borda a mais”
($20 + 2 \times 1{,}5 = 23$). Trocar de posição repete a animação; há também
“Deslizar de novo”.

```mdx
import CompositeEdgeSlide from '@site/src/components/CompositeEdgeSlide';

<CompositeEdgeSlide />
```

| Prop | O que faz |
|---|---|
| `initial` | `'corner'` (padrão) ou `'middle'` |

## CompositeArchWindow

Sem props além de `caption`. A janela em arco: retângulo de 1,2 m por 1,5 m e
semicírculo de raio 0,6 m. No começo o semicírculo está separado, com o
diâmetro e o lado de cima do retângulo no terceiro tom; ele desce e encaixa, e
as duas cópias viram uma linha tracejada “não é borda”. O painel mostra a área
($1{,}8 + 0{,}18\pi \approx 2{,}37$ m²) e o contorno
($4{,}2 + 0{,}6\pi \approx 6{,}08$ m), com $\pi$ guardado até o fim. Botão
“Encaixar de novo”.

## CylinderConeExplorer

Cilindro com o cone de mesma base e mesma altura desenhado dentro dele. Dois
deslizantes, raio (1 a 4 dm) e altura (1 a 8 dm), e botões “Dobrar o raio”,
“Dobrar a altura” e “Voltar ao início”. As medidas são em decímetros para o
volume sair direto em litros. O painel mostra os dois volumes e o fator do
volume em relação ao ponto de partida, escrito como
(fator do raio)² × (fator da altura) — é o $r^2$ da fórmula em ação.

```mdx
import CylinderConeExplorer from '@site/src/components/CylinderConeExplorer';

<CylinderConeExplorer />
```

| Prop | O que faz |
|---|---|
| `initialRadius` | raio inicial em dm, múltiplo de 0,5 (padrão 2) |
| `initialHeight` | altura inicial em dm, múltiplo de 0,5 (padrão 4) |

O desenho tem escala fixa (pixels por decímetro), ao contrário do `SolidFigure`:
o aluno precisa ver o cilindro engordar quando o raio cresce. Não troque pelo
`SolidFigure`.

## VolumeTankFill

A caixa d'água do problema motivador de `geometria/volumes-e-superficies`: um
cilindro de 1,20 m de diâmetro e 1,00 m de altura, em escala, enchendo de água
por um jato. No fim, o fundo e a parede acendem no segundo tom: é a casca a
impermeabilizar. A boca fica aberta (sem tampa). Cotas $r = 0{,}6$ m e
$h = 1{,}0$ m. Botão “Encher de novo”.

```mdx
import VolumeTankFill from '@site/src/components/VolumeTankFill';

<VolumeTankFill />
```

| Prop | O que faz |
|---|---|
| `caption` | legenda (o padrão explica as duas cores) |

## VolumeLayerStack

Volume como contagem, em projeção cavaleira (como o `CubeModel`). A primeira
camada cobre a base, uma fileira de `a` cubinhos de cada vez, até serem `b`
fileiras; depois as camadas se empilham até `c`. A fileira ou camada que
acabou de chegar fica no segundo tom; o contorno do bloco final fica tracejado
desde o início. O painel conta em voz alta ("2 fileiras de 5 = 10 cubinhos",
"3 camadas de 15 = 45 cubinhos") e, no fim, escreve
"Uma camada tem 5 × 3 = 15 cubinhos. São 4 camadas: 15 × 4 = 60 cubinhos.".
Os passos são inteiros de propósito: o aluno conta.

```mdx
<VolumeLayerStack a={5} b={3} c={4} caption="..." />

<VolumeLayerStack
  a={10} b={10} c={10} unit={19}
  aLabel="10\ \text{dm} = 1\ \text{m}" bLabel="10\ \text{dm}" cLabel="10\ \text{dm}"
  item="litros"
  highlight={{label: '1\\ \\text{dm}^3 = 1\\ \\text{L}'}}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `a`, `b`, `c` | largura (cubinhos por fileira), profundidade (fileiras por camada) e altura (camadas); inteiros |
| `unit` | pixels por cubinho (padrão 30; use ~19 para 10 × 10 × 10) |
| `aLabel`, `bLabel`, `cLabel` | cotas das três arestas no quadro final, em LaTeX (padrão: os números) |
| `item` | o que se conta, no painel (padrão `cubinhos`; `litros` no metro cúbico) |
| `highlight` | `{label}`: no quadro final, pinta o cubinho do canto de cima, na frente, e liga a ele um rótulo do lado de fora |
| `duration` | duração em segundos (padrão: 0,45 s por passo, entre 3 e 5 s) |
| `caption` | legenda |

## VolumeCoinStack

Doze moedas iguais. Sem `lean`: as moedas caem uma a uma e formam a pilha reta
(um cilindro); no fim aparecem o raio na face de cima, a altura $h$ e o rótulo
$\pi r^2$ da fatia. Com `lean`: duas pilhas com as mesmas moedas; a da
direita escorrega, cada moeda um pouco mais que a de baixo, até ficar
inclinada. A altura $h$ é cotada na vertical nas duas, e o lado inclinado
aparece tracejado com o rótulo “lado inclinado > h”. É o princípio de
Cavalieri em forma de pilha.

```mdx
<VolumeCoinStack />
<VolumeCoinStack lean />
```

| Prop | O que faz |
|---|---|
| `lean` | as duas pilhas, reta e inclinada |
| `shift` | quanto cada moeda escorrega em relação à de baixo, em pixels (padrão 4,5) |
| `caption` | legenda |

## SolidUnfold

A casca de um sólido aberta sobre a mesa, em movimento, calculada em 3D e
projetada com uma perspectiva oblíqua que não deforma o plano da frente: a
planificação final é medida exata (retângulos de verdade, setor de verdade).

- `kind="box"`: a caixa `a` × `b` × `c` (largura, altura, profundidade). A
  face da frente fica parada; as de cima, de baixo e dos lados giram em volta
  das arestas dela; a de trás vem presa à da direita e gira por último. Três
  pares de faces iguais, um tom por par, com `a \times b` etc. escrito em cada
  face no fim.
- `kind="cylinder"`: a parede, cortada na linha de trás, se abre sem esticar
  (cada quadro é um pedaço de cilindro mais largo com a mesma borda $2\pi r$)
  até virar um retângulo de $2\pi r$ por $h$; depois o fundo e a tampa giram
  para baixo e para cima, presos num ponto da borda. Cotas da largura e da
  altura e o rótulo dos discos no fim. `top={false}`: sem tampa.
- `kind="cone"`: a casca, cortada numa geratriz, se abre (cada quadro é um cone
  de mesma geratriz $g$ e mesma borda $2\pi r$, mais achatado) até virar um
  setor de raio $g$. O círculo inteiro de raio $g$ fica tracejado no fim, para
  ler a fração $\frac{r}{g}$. Só a casca lateral.

```mdx
<SolidUnfold kind="box" a={4} b={3} c={2} caption="..." />
<SolidUnfold kind="cylinder" r={1} h={2} caption="..." />
<SolidUnfold
  kind="cylinder" r={0.6} h={1} top={false}
  labels={{width: '2\\pi \\times 0{,}6 \\approx 3{,}77', height: '1{,}0', disc: '0{,}36\\pi'}}
  caption="..."
/>
<SolidUnfold kind="cone" r={3} g={5} caption="..." />
```

| Prop | O que faz |
|---|---|
| `kind` | `'box'`, `'cylinder'` (padrão) ou `'cone'` |
| `a`, `b`, `c` | caixa: largura, altura e profundidade (padrão 4, 3, 2) |
| `r`, `h` | cilindro: raio e altura (padrão 1 e 2); a escala se ajusta para caber |
| `r`, `g` | cone: raio da base e geratriz (padrão 3 e 5); precisa de `r < g` |
| `top` | cilindro: `false` tira a tampa (padrão `true`) |
| `labels` | rótulos em LaTeX: `width` (padrão `2\pi r`), `height` (`h`), `disc` (`\pi r^2`), `slant` (`g`), `arc` (`\text{arco} = 2\pi r`) |
| `caption`, `button` | legenda e texto do botão (padrão “Abrir de novo”) |

## VolumeConeFill

A experiência do terço: um copo cônico (de ponta para baixo) e um copo
cilíndrico com a mesma base e a mesma altura, cotados com os mesmos $r$ e $h$.
O cone cheio de água é despejado no cilindro três vezes (seta de despejo
durante cada um); o cilindro enche, com as marcas de $\frac13$ e
$\frac23$ e os números 1, 2, 3 ao lado. Os níveis são calculados: no
cilindro, o nível sobe em linha reta com o volume; no cone, o nível para uma
fração $f$ do volume é $h \times f^{1/3}$. O painel conta os despejos. Sem
props além de `caption`.

## VolumeSphereCylinder

A esfera e o cilindro que a envolve (raio $r$, altura $2r$).

- `mode="volume"` (padrão, animado): o cilindro cheio de água até a boca; a
  esfera desce e encaixa, a água transborda; a esfera sai, e sobra água em um
  terço do cilindro (“sobrou ⅓”). O nível da água, enquanto a esfera sai, é
  calculado a cada quadro (água fixa = ⅓ do cilindro, menos a calota
  submersa). O quadro final mostra a esfera acima do cilindro e a água em ⅓.
- `mode="surface"` (estático): a esfera dentro do cilindro com a parede
  destacada e, ao lado, a parede desenrolada: retângulo de $2\pi r$ por $2r$,
  com $2\pi r \times 2r = 4\pi r^2$ escrito dentro.

```mdx
<VolumeSphereCylinder />
<VolumeSphereCylinder mode="surface" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'volume'` (padrão) ou `'surface'` |
| `caption` | legenda |

## VolumeScaleExplorer

Um cubo de aresta 1 (segundo tom) ao lado do mesmo cubo ampliado por $k$
(primeiro tom), com a grade de cubinhos de aresta 1 nas três faces visíveis.
Anima de $k = 1$ até $k = 2$ quando aparece; depois o deslizante controla
($k$ de 1 a 3, de 0,5 em 0,5; com $k$ não inteiro a grade mostra cubinhos
cortados). O painel escreve aresta $1 \to k$, área de uma face
$1 \to k \times k$, superfície $6 \to 6k^2$ e volume $1 \to k \times k \times k$.
Sem props.

## RightAngleExplorer

O pedreiro sem esquadro. A linha da primeira parede é fixa; a da segunda gira em
torno da estaca do canto, e o aluno a controla por um deslizante. O ângulo começa
**escondido**: a única informação é a leitura da trena entre as marcas de 3 m e
4 m, arredondada ao centímetro. O painel compara $d^2$ com $3^2 + 4^2$ e diz se o
canto está aberto, fechado ou reto. Mexer na linha até a trena bater é a ideia
da recíproca de Pitágoras.

```mdx
import RightAngleExplorer from '@site/src/components/RightAngleExplorer';

<RightAngleExplorer />
```

| Prop | O que faz |
|---|---|
| `initialAngle` | ângulo inicial do canto, em graus, múltiplo de 0,5 (padrão 84) |
| `initialSize` | triângulo inicial: `0` é 60 cm · 80 cm · 1 m, `1` é 1,5 · 2 · 2,5 m, `2` é 3 · 4 · 5 m (padrão) |

O arredondamento ao centímetro é parte do argumento, não detalhe: é ele que faz o
triângulo pequeno aprovar um canto de 89,5° e o grande reprovar. Não troque por
leitura exata.

## ProportionTable

Direta, inversa ou nenhuma das duas. Três situações fixas — gasolina a
R\$ 6,20 o litro, viagem de 300 km e conta de luz com R\$ 30 de taxa mínima
mais R\$ 0,80 por kWh. Uma tabela de duas linhas: a de referência fica parada,
a outra segue um deslizante. As duas últimas colunas trazem o quociente
$y \div x$ e o produto $x \times y$ de cada linha, e a coluna que não muda é
destacada. Na conta de luz nenhuma fica parada, e o painel aponta a taxa fixa
como culpada. Mexer no valor e ver qual coluna fica parada é a ideia do teste de
proporcionalidade.

```mdx
import ProportionTable from '@site/src/components/ProportionTable';

<ProportionTable />
```

Sem props: as três situações e seus números são os da lição
`numeros-e-operacoes/razao-e-proporcao`, que os cita no texto. Se mudar um
número aqui, mude lá também.

## CartesianPlane

O plano com eixos numerados e malha. É o irmão do `GeoFigure` para quando a
**posição** importa: lá a figura flutua no papel, aqui cada ponto tem endereço.

```mdx
<CartesianPlane
  xMin={-1} xMax={7} yMin={-1} yMax={6}
  points={[{at: [2, 1], label: 'A(2,1)', tone: 1}]}
  lines={[{m: 0.5, n: 1, tone: 2}]}
  circles={[{center: [3, 2], r: 2, tone: 3}]}
  functions={[{f: (x) => x * x, tone: 1}]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `xMin`…`yMax` | janela |
| `xUnit`, `yUnit` | pixels por unidade (padrão 30; `yUnit` herda `xUnit`) |
| `xStep`, `yStep` | espaçamento da malha; `xLabelEvery`, `yLabelEvery` numeram uma a cada N |
| `xTicks`, `yTicks` | `[{at, label}]` — substitui a numeração automática. `label` é LaTeX: é assim que o eixo sai em $\frac{\pi}{2}$, $\pi$, $\frac{3\pi}{2}$ |
| `functions` | `[{f, tone, domain, dashed}]` — `f` é uma função JavaScript, amostrada de pixel em pixel |
| `lines` | `[{m, n}]`, `[{through: [p, q]}]` ou `[{x: 3}]` para vertical; aceita `dashed` |
| `circles` | `[{center, r, tone, dashed}]` |
| `points`, `segments`, `polygons`, `labels` | como no `GeoFigure`, mas em coordenadas do plano |
| `lines[].muted`, `segments[].muted` | `true` desenha em cinza médio, que recua nos dois temas — para malhas auxiliares e prolongamentos. Prefira a `tone: 0`, que no tema escuro sai quase branco e compete com as setas |
| `segments[].arrow` | `true` põe ponta de seta no fim (`to`) — é assim que se desenha um **vetor**. Só a ponta final; não existe `'both'` aqui. O rótulo do segmento (`label`) sai no meio, deslocável com `dx`/`dy` |

**Atenção a uma diferença em relação ao `GeoFigure`:** aqui o rótulo de um ponto
**não** aceita `place`. Passar `place` não dá erro — ele é simplesmente ignorado,
e todo rótulo sai 18 pixels acima do ponto, que é o padrão. Para posicionar,
use `dx` e `dy` em pixels (`dy` positivo desce). É o que evita o rótulo do ponto
cair em cima da numeração do eixo.
| `showGrid`, `showNumbers` | desligam malha e numeração |
| `axisLabels` | `['x', 'y']` nas pontas dos eixos |

Toda curva é recortada pela caixa do gráfico. Sem isso, a tangente sairia por
cima do texto da lição.

**Ordem das camadas**, de baixo para cima: malha; `polygons`, `circles` e
`lines`; eixos; números dos eixos; `functions`; e por fim `segments`, `points`
e `labels`. Os gráficos de `functions` passam por cima dos números, para que o
fundo de um rótulo como $\frac{\pi}{2}$ nunca apague um pedaço da curva. As
retas ficam por baixo: uma assíntota vertical cai exatamente sobre o número do
eixo, e ali é o número que precisa ficar legível.

A numeração automática sai com vírgula decimal e sinal de menos tipográfico
(“0,5”, “−1,5”). Quando o “−1” do eixo x colidiria com o “−1” do eixo y perto
da origem (unidades pequenas), o número do eixo x é empurrado para a esquerda
do próprio traço, até abrir um vão; se a unidade for pequena demais para isso,
ele sobe para cima do eixo. Nenhum número é omitido.

## UnitCircle

A circunferência de raio 1 com o ângulo marcado a partir do eixo horizontal.

```mdx
<UnitCircle
  angles={[{deg: 50, label: '\\theta', showProjections: true, pointLabel: 'P(\\cos\\theta,\\ \\sen\\theta)'}]}
  quadrants
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `angles` | `[{deg, label, tone, showProjections, showTangentSegment, tangentLabel, pointLabel, pointDx, pointDy, labelRadius, arcRadius, sinTone, cosTone}]` — sem `labelRadius`, o rótulo do ângulo se afasta do centro o bastante para não encostar nos lados (ângulo pequeno, rótulo mais longe); `tangentLabel` escreve um rótulo (como `T`) na ponta do segmento da tangente |
| `marks` | `[{deg, label, tone, labelRadius}]` — pontinho na circunferência com rótulo do lado de fora |
| `quadrants` | escreve I, II, III, IV |
| `quadrantNotes` | `[{quadrant: 1..4, math, tone, r}]` — texto dentro do quadrante (tabela de sinais) |
| `showTangent` | desenha o eixo das tangentes em $x=1$; `tangentClamp` limita a altura, e a altura da figura acompanha esse limite |
| `scale` | pixels por raio (padrão 120) |

`showProjections` desenha o cosseno no eixo horizontal e o seno no vertical
como **segmentos coloridos**, não como linhas auxiliares: eles *são* o seno e o
cosseno. O arco é amostrado ponto a ponto, então ângulo negativo sai no sentido
horário e ângulo maior que 360° sai como espiral — que é o desenho que explica
por que 390° e 30° caem no mesmo lugar.

## CycleExplorer

O `UnitCircle` com o ângulo vivo. O aluno arrasta o giro e vê o cosseno
(segmento verde no eixo horizontal) e o seno (laranja, no vertical)
acompanharem o ponto, trocando de sinal quando ele passa para a esquerda ou
para baixo. Ao aparecer na tela, o ponto gira de `from` até `initial`.

```mdx
<CycleExplorer initial={140} from={0} presets={[0, 90, 140, 180, 270]} />
<CycleExplorer initial={390} min={-360} max={720} showTurns presets={[30, 390, 750, -330]} />
```

| Prop | O que faz |
|---|---|
| `initial`, `from`, `duration` | giro final e inicial da animação, em graus, e a duração em segundos |
| `min`, `max`, `step` | faixa do deslizante (padrão 0 a 360, de 5 em 5) |
| `presets` | botões de giro pronto |
| `showTurns` | acrescenta ao painel a redução à primeira volta (“750° são 2 voltas e mais 30°”) |
| `caption` | **texto simples** |

O rótulo $\theta$ some depois de uma volta: o meio da espiral cai longe do
ponto, e o rótulo ali confundiria.

## FerrisWheel

A roda-gigante da lição do ciclo trigonométrico, em escala: 20 m de raio,
centro a 22 m do chão. A régua à direita acompanha a altura da cadeirinha.

```mdx
<FerrisWheel initial={150} />            {/* motivador: a altura é a pergunta */}
<FerrisWheel initial={210} showHeight /> {/* resolução: 22 + 20 sen θ */}
```

Sem `showHeight`, a régua sai inteira e o painel pergunta a altura. Com ele, a
régua se divide: os 22 m do chão ao centro (neutro, com colchete) e o trecho
laranja, quanto a cadeirinha está acima ou abaixo do centro, que é
$20\sen\theta$. `presets` (padrão 30°, 150°, 210°, 540°) e `max` (padrão 540)
controlam os botões e o deslizante.

## ReferenceAngle

O ponto $P$ do giro (tom 1) e o ponto do primeiro quadrante com a mesma
abertura até o eixo horizontal (tom 2), com os dois arcos $\alpha$ do mesmo
tamanho. O tracejado entre os pontos é o espelho: horizontal no II, vertical
no IV, pelo centro no III. Ao aparecer, e no botão “Ver o espelho”, um ponto
viaja do primeiro quadrante até $P$ por esse tracejado. O painel mostra o
quadrante, a conta de $\alpha$ e $\sen\theta = \pm\sen\alpha$,
$\cos\theta = \pm\cos\alpha$.

```mdx
<ReferenceAngle initial={150} presets={[30, 150, 210, 330]} />
```

## TangentAxisExplorer

O `UnitCircle` com `showTangent` e um deslizante para o giro. A reta do raio,
prolongada para a frente ou para trás pelo centro, corta $x = 1$ no ponto
$T$, cuja altura é $\tg\theta$. Acima de 1,8 o ponto sai do desenho e o
painel continua dando o valor; em 90° e 270° o painel diz que $T$ não existe.

```mdx
<TangentAxisExplorer initial={55} from={0} presets={[45, 80, 85, 89, 90, 135, 225]} />
```

Quando $T$ é cortado, o `UnitCircle` termina a reta do raio na borda do
desenho, na direção certa, em vez de ligá-la ao ponto cortado.

## LaserWall

O laser do motivador da lição do gráfico da tangente, em escala: 1 m de
distância até a parede, o mesmo número de pixels por metro na horizontal e na
vertical (o ângulo desenhado é o de verdade). Ao aparecer, o feixe gira de 0
até `initial` com **velocidade constante**, sem suavizar, e deixa uma marca
laranja na parede a cada 10°: giros iguais, marcas cada vez mais afastadas.
Depois, o deslizante vai de 0° a 180°. Em 90° o painel diz que o feixe é
paralelo à parede; depois de 90°, o feixe se afasta e só o prolongamento para
trás (tracejado, com bolinha vazada) cruza a parede, abaixo do laser. O painel
mostra $h = \tg\theta$ e quanto o ponto sobe com mais 1° de giro.

```mdx
<LaserWall initial={80} />
<LaserWall initial={135} presets={[60, 89, 90, 91, 120, 135, 180]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | giro inicial em graus (padrão 80) |
| `max` | giro máximo do deslizante (padrão 180) |
| `presets` | botões de giro pronto |
| `caption` | **texto simples** |

A velocidade constante é o argumento da figura; não troque por `ease`.

## TangentGraphTracer

O ciclo de raio 1 com a reta $x = 1$ à esquerda e o gráfico da tangente à
direita, com a **mesma escala vertical**. A reta do raio, prolongada pelo
centro quando preciso, corta $x = 1$ em $T$; um tracejado horizontal leva a
altura de $T$ até o ponto $(\theta,\ \tg\theta)$ do gráfico. Ao aparecer, o
giro anda de `from` até `initial` com velocidade constante e o traço vai
sendo desenhado atrás do ponto (some em $\frac{\pi}{2}$ e reaparece embaixo).
Depois, o deslizante controla o giro de 0° a 360°. Acima de 3 (em módulo), $T$
e o ponto do gráfico saem do desenho e o painel continua dando o valor.

Com `pair`, o gráfico aparece inteiro e mais claro, o deslizante vai de 0° a
179°, e a figura mostra também o giro oposto $\theta + 180^\circ$ (tom 3): a
mesma reta, o mesmo $T$, e dois pontos do gráfico na mesma altura, ligados por
um segmento marcado $\pi$. É a figura do período.

```mdx
<TangentGraphTracer initial={300} />
<TangentGraphTracer pair initial={60} />
```

| Prop | O que faz |
|---|---|
| `initial`, `from`, `duration` | giro final e inicial da animação (graus) e duração em segundos (padrão 300, 0 e 6) |
| `pair` | modo período, descrito acima |
| `presets` | botões; o padrão muda com `pair` |
| `caption` | **texto simples**; o padrão muda com `pair` |

Tons: 1 é o giro (raio e $P$), 2 é a tangente ($T$, o tracejado e a curva), 3 é
o giro oposto no modo `pair`.

## TangentAsymptoteZoom

O gráfico da tangente perto de $\frac{\pi}{2}$, com os dois pontos a uma
distância $d$ antes e depois de 90° (10°, 1°, 0,1° e 0,01°, um botão cada).
A janela vertical se ajusta para caber os dois pontos (1,25 vez o valor), e o
passo da malha acompanha (2, 20, 200, 2000). A troca de botão é animada: $d$ e
a escala mudam juntos, em escala logarítmica, então o aluno vê o ponto
escorregar para a assíntota enquanto a câmera se afasta. O painel traz a
tabela das quatro distâncias, com a linha atual em negrito: dividir $d$ por
10 multiplica a tangente por cerca de 10.

```mdx
<TangentAsymptoteZoom />
```

| Prop | O que faz |
|---|---|
| `initial` | índice do botão inicial, de 0 (10°, padrão) a 3 (0,01°) |
| `caption` | **texto simples** |

A curva é passada ao `CartesianPlane` cortada logo acima da janela
(`yMax + 1,9`), e não crua: com a amostragem de 1 pixel, a amostra mais perto
da assíntota daria só algumas centenas, e na janela de 0,01° a curva pararia
no meio do desenho. O corte também mantém o salto entre $+$ e $-$ maior que a
altura da janela, para o `CartesianPlane` não ligar os dois ramos.

## TangentLevelLine

Três ramos inteiros da tangente, de $-\frac{\pi}{2}$ a $\frac{5\pi}{2}$, com as
assíntotas tracejadas, e a reta horizontal $y = c$ (tom 2) controlada por um
deslizante de $-4$ a 4. Os cortes aparecem marcados, um em cada ramo, e o
painel lista os três valores de $x$ (cada um é o anterior mais $\pi$). Botões
levam $c$ a valores fora do desenho (10, 1000): a reta sai, e o painel diz
que os cortes continuam existindo, colados nas assíntotas. “Comparar com o
seno” acrescenta o seno tracejado (tom 3) e os cortes dele: nenhum quando
$\lvert c \rvert > 1$.

```mdx
<TangentLevelLine initial={1} />
```

| Prop | O que faz |
|---|---|
| `initial` | altura inicial da reta (padrão 1) |
| `presets` | botões de altura (padrão −2, 0, 1, 3, 10, 1000) |
| `caption` | **texto simples** |

O painel dá os cortes sem nomear o arco tangente, que só é ensinado na lição
das funções inversas.

## SectorExplorer

Setor aberto em torno da vertical, como o jato de um aspersor, com
deslizantes de ângulo (5° a 180°) e de raio. O arco sai grosso no tom 2; a
meia circunferência tracejada fica para comparação. Ao aparecer, o setor
abre de 0 até o ângulo inicial.

```mdx
<SectorExplorer initialDeg={120} initialR={8} showFormulas={false} />  {/* motivador */}
<SectorExplorer initialDeg={120} initialR={8} />                       {/* contas */}
<SectorExplorer initialDeg={110} initialR={60} rMax={60} inner={15} unit="cm" />
```

| Prop | O que faz |
|---|---|
| `initialDeg`, `initialR`, `rMax` | ângulo e raio iniciais; raio máximo do deslizante (ocupa 200 px) |
| `showFormulas` | `false` mostra só a fração da volta e a pergunta; `true` mostra θ em rad, $s$, $A$ e a borda $2r + s$ |
| `inner` | raio interno: vira setor de coroa, e o painel faz $\frac12\theta(R^2 - r^2)$ |
| `unit` | unidade dos comprimentos (padrão `m`) |

## SectorUnroll

Sem props. Um setor de 100° cortado em fatias finas, todas com a ponta no
centro. A animação estica o arco sobre a reta que toca o topo do círculo,
mantendo o comprimento de cada pedacinho, e as fatias viram um triângulo de
base $s$ e altura $r$. O segmento $r$, do centro ao topo, vale nos dois
quadros; o setor original fica tracejado no quadro final.

## SolidFigure

Sólidos em perspectiva simples, com a metade escondida da base tracejada.

```mdx
<SolidFigure kind="cylinder" radiusLabel="r" heightLabel="h" caption="..." />
```

| Prop | O que faz |
|---|---|
| `kind` | `'cylinder'`, `'cone'`, `'sphere'` ou `'box'` |
| `rx`, `ry` | raio horizontal e achatamento da elipse da base |
| `height`, `width`, `depth` | dimensões em pixels |
| `radiusLabel`, `heightLabel`, `slantLabel` | cotas em LaTeX. No cilindro e no cone, o rótulo do raio fica abaixo da base, centrado sob a seta — não há espaço livre entre a seta e a elipse tracejada |
| `extraLabels` | `[{x, y, math, tone}]` — rótulo solto em pixels do viewBox |
| `triangle` | só no cone: desenha o triângulo retângulo de dentro (altura tracejada no eixo, raio na base, geratriz da direita em destaque) com o ângulo reto no centro da base; a altura passa a ser cotada no eixo |

## TangentExplorer

Um controle deslizante
para $h$ desenha a secante entre $A = (a, f(a))$ e $B = (a+h, f(a+h))$ e
escreve a inclinação dela, **calculada dos valores da função**. Mexer em $h$ é
a ideia da lição de derivada: ver a secante girar e a inclinação se aproximar
de um número enquanto $h$ encolhe.

```mdx
import TangentExplorer from '@site/src/components/TangentExplorer';

<TangentExplorer
  f={(x) => x * x}
  a={2}
  hMin={-1.5}
  hMax={2}
  expression="f(x) = x^2"
  caption="Arraste h até perto de zero e compare a inclinação da secante com a da reta tracejada."
/>
```

| Prop | O que faz |
|---|---|
| `f` | função JavaScript |
| `a` | abscissa do ponto fixo $A$ |
| `hMin`, `hMax`, `hStep` | intervalo e passo do controle (padrão $-1{,}5$ a $2$, passo $0{,}05$) |
| `hInitial` | valor inicial de $h$ (padrão 1) |
| `expression` | LaTeX da função para o rótulo (`"f(x) = x^2"`) |
| `digits` | casas decimais da inclinação (padrão 3) |
| `showTangent` | desenha a tangente tracejada, com inclinação obtida por diferença central (padrão `true`) |
| `xMin`…`yMax`, `xUnit`, `yUnit`, `yStep`, `axisLabels` | janela, como no `CartesianPlane` |
| `caption` | texto simples |

Quando o controle chega em $h = 0$, o componente **não** desenha secante nem
inclinação: escreve que os dois pontos coincidem e a divisão não existe. É de
propósito — é o erro comum da lição, e a figura o mostra em vez de escondê-lo.

É construído sobre o `CartesianPlane`, e por isso herda os tons, os rótulos em
KaTeX e o tema escuro. Não usa JSXGraph.

## RiemannSum

Retângulos sobre o gráfico de $f$ em $[a, b]$, com a soma **calculada a partir
dos parâmetros** e escrita na legenda — como o `FactorTree` faz com o número, a
figura não tem como discordar da conta.

```mdx
import RiemannSum from '@site/src/components/RiemannSum';

<RiemannSum
  f={(t) => t * t}
  a={0} b={3} n={10}
  method="left"
  caption="Velocidade v(t) = t² e dez retângulos de base 0,3."
/>
```

| Prop | O que faz |
|---|---|
| `f`, `a`, `b`, `n` | função, extremos e número de retângulos |
| `method` | `'left'`, `'right'` ou `'mid'` — de onde vem a altura de cada retângulo |
| `digits` | casas decimais da soma na legenda (padrão 3) |
| `showSum` | escreve a soma na legenda (padrão `true`) |
| `showRectangles` | `false` desenha só a curva e a janela — para a figura da "área exata" ao lado das aproximações |
| `xMin`…`yMax`, `xUnit`, `yUnit`, `xStep`, `yStep`, `axisLabels` | janela; sem elas, sai automática a partir de $[a, b]$ e dos valores de $f$ |
| `functions`, `points`, `labels` | extras, como no `CartesianPlane` |
| `caption` | texto simples; a soma é acrescentada depois dele |

Três tons: a curva (1), a parte de cada retângulo que fica **abaixo da curva**
(2) e o **excesso** que passa por cima dela (3). Onde o retângulo fica todo sob
a curva, a faixa que ele deixou de cobrir aparece sem cor — ela não entra na
soma. Com $f$ negativa, os retângulos descem do eixo e o excesso é o que passa
abaixo da curva.

---

## SvgMath

Helper interno (`mathviz/SvgMath.jsx`), usado pelos três. Renderiza LaTeX dentro
do SVG via `foreignObject`, para o rótulo do desenho sair na mesma fonte das
fórmulas da lição.

A caixa do `foreignObject` recorta o que passa dos limites. Rótulo encostado na
borda do desenho precisa de `space` (largura disponível do lado ancorado) —
foi o que fez o rótulo da linha aparecer cortado na primeira versão do
`AreaModel`. Use `halo` quando o rótulo puder cruzar um traço do desenho.

## TrigBridge

Sequência estática do triângulo de catetos 4 e 3 e hipotenusa 5. As razões,
as coordenadas do ciclo e o ponto do gráfico vêm das mesmas medidas.

```mdx
import TrigBridge from '@site/src/components/TrigBridge';

<TrigBridge stage="ratios" />
<TrigBridge stage="unit" />
<TrigBridge stage="graph" />
```

`stage` aceita `ratios` (padrão), `unit` e `graph`. O estágio `unit` divide
cada lado por 5 e posiciona a hipotenusa sobre o raio do ciclo. O estágio
`graph` compara P(4/5, 3/5) no ciclo com Q(α, 3/5) no gráfico do seno.
O ângulo é calculado das medidas, sem uma aproximação escrita à mão.

## CycleGraphExplorer

```mdx
import CycleGraphExplorer from '@site/src/components/CycleGraphExplorer';

<CycleGraphExplorer />
```

Sem props. Um controle varia o giro entre −360° e 720°, incluindo giros
negativos e duas voltas completas. A seleção de seno ou cosseno transporta
a coordenada correspondente para o gráfico. A entrada do gráfico é sempre
em radianos; ciclo, ponto do gráfico e valores exibidos usam o mesmo ângulo.

Antes do componente, peça uma previsão. Depois, proponha comparar uma volta
completa, um giro negativo ou a escolha da outra coordenada. O componente
oferece também botões para os quartos de volta e controles acessíveis por teclado.

## WaveTracer

O ciclo desenrolado. O círculo à esquerda e o gráfico à direita têm a **mesma
escala vertical**, então a linha que leva a coordenada de $P$ até o gráfico é
horizontal de verdade. Modo seno: o segmento laranja (altura de $P$) é levado
direto. Modo cosseno: o segmento verde (abscissa) primeiro fica em pé, girando
um quarto de volta em torno do centro (arco pontilhado), e só então é levado.
A curva é traçada até o giro atual. Ao aparecer, o giro anda de 0 até
`initial`; depois o deslizante controla.

```mdx
<WaveTracer ghost initial={300} />                 {/* seno */}
<WaveTracer fn="cos" ghost initial={300} />        {/* cosseno */}
<WaveTracer
  wheel amp={20} mid={22} rpx={80} gu={32} turns={2} xAxis="deg"
  yTicks={[2, 22, 42]} yLabel="h\ (\text{m})" unit="m"
  dots={[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360]}
  showCurve={false} initial={360}
/>                                                  {/* roda-gigante: só os pontos anotados */}
```

| Prop | O que faz |
|---|---|
| `fn` | `'sin'` (padrão) ou `'cos'` |
| `amp`, `mid` | raio e altura do centro, nas unidades do gráfico (padrão 1 e 0). A curva é `mid + amp·sen θ` |
| `rpx`, `gu` | pixels do raio e pixels por radiano no eixo horizontal (padrão: `gu = rpx`, a mesma escala nos dois eixos) |
| `turns` | voltas no eixo horizontal (padrão 1); o deslizante vai até `360·turns` graus |
| `initial`, `duration`, `step`, `presets` | giro final da animação, duração, passo do deslizante, botões |
| `xAxis` | `'rad'` (padrão, múltiplos de π/2) ou `'deg'` |
| `yTicks`, `yLabel` | alturas marcadas no eixo e rótulo do eixo vertical (LaTeX) |
| `dots` | giros, em graus, marcados como pontos no gráfico; cada um aparece quando o giro passa por ele |
| `showCurve` | `false` não traça a curva: só os pontos (a pergunta do motivador) |
| `ghost` | desenha a curva inteira tracejada em cinza, para o quadro final mostrar a forma toda mesmo com $P$ parado antes do fim |
| `wheel` | desenha roda-gigante: chão, suporte, raios, cadeirinha, linha do centro |
| `showFormula`, `unit` | no modo `wheel`, o painel mostra a conta `h = mid + amp × sen θ`; `unit` é a unidade |
| `caption` | texto simples |

Deixe `initial` num giro em que a coordenada não é zero (300°, por exemplo):
em 360° o segmento do seno some e o do cosseno coincide com o raio vertical,
e o quadro final deixa de mostrar o transporte.

## WavePeriodCopies

Sem props além de `fn` e `caption`. O trecho de 0 a $2\pi$ (com fundo) é
copiado e arrastado $2\pi$ para a direita e depois $2\pi$ para a esquerda,
sobre a curva verdadeira tracejada em cinza. O quadro final tem as três
voltas com o colchete “2π”.

## WaveLevelCounter

```mdx
<WaveLevelCounter initialC={0.4} initialTurns={2} />
```

Reta $y = c$ (deslizante de $-1{,}5$ a $1{,}5$, de 0,05 em 0,05) sobre o
gráfico, numa janela de 1, 2 ou 3 voltas (botões). Os pontos de encontro saem
da fórmula ($\arcsen c$ e $\pi - \arcsen c$ mais voltas; no cosseno,
$\pm\arccos c$), não de amostragem, e o painel conta e lista os $x$. Fora de
$[-1,\ 1]$, diz que não há solução. `fn="cos"` usa o cosseno.

## WaveSymmetry

```mdx
<WaveSymmetry fn="sin" initial={50} />
<WaveSymmetry fn="cos" initial={50} />
```

Círculo e gráfico de $-2\pi$ a $2\pi$, na mesma escala vertical. O giro
$\theta$ (cheio) e o giro $-\theta$ (tracejado, ponto vazado). No seno, os dois
pontos do gráfico ficam em lados opostos da origem, ligados por um segmento
que passa por ela; no cosseno, à mesma altura, espelhados no eixo vertical.

## WaveShift

```mdx
<WaveShift initial={6} />
```

Cinza: $\sen x$ parado. Verde tracejado: $\cos x$. Laranja:
$\sen(x + h)$, com $h$ de 15° em 15° (`initial` conta passos de $\frac{\pi}{12}$;
6 é $\frac{\pi}{2}$). A seta liga um pico do seno ao lugar para onde ele foi. O
painel avisa quando a curva cai sobre o cosseno ($h = \frac{\pi}{2}$), sobre
$-\sen x$ ($h = \pi$, o erro do “de cabeça para baixo”), sobre $-\cos x$ e
sobre o próprio seno. Ao aparecer, $h$ anda de 0 até `initial`.

## ArcHeightCompare

```mdx
<ArcHeightCompare initial={50} />
```

Um quarto do círculo de raio 1, ampliado: o arco percorrido $x$ (azul) e a
altura $\sen x$ (laranja), e os dois esticados como barras sobre o mesmo chão,
com a linha de 1 raio. `initial` é $x$ em centésimos de radiano. O painel dá a
altura como porcentagem do arco e o mesmo giro em graus, para mostrar que o
número em graus não é um comprimento.

## WaveParameterExplorer

Um parâmetro de $a\sen(bx + c) + d$ por vez. Só o deslizante de `param` fica
ativo; os outros ficam travados em `base`. A curva tracejada (tom 1) é a mesma
função com o parâmetro estudado no valor neutro; a contínua (tom 2) usa o
deslizante. O tom 3 marca o que ler: a linha central $y = d$ (`d`), a seta da
altura em $\frac{\pi}{2}$ e os zeros que não se mexem (`a`), uma onda inteira
a partir de zero e a reta $x = 2\pi$ (`b`), o caminho do máximo (`c`). Ao
aparecer, o parâmetro desliza do valor neutro até `initial`.

```mdx
<WaveParameterExplorer param="d" initial={2} caption="..." />
<WaveParameterExplorer param="a" initial={2} caption="..." />
<WaveParameterExplorer param="b" initial={2} caption="..." />
<WaveParameterExplorer param="c" initial={2} caption="..." />                       {/* c = π/2 */}
<WaveParameterExplorer param="c" base={{b: 2}} initial={2} showWrongShift caption="..." />
```

| Prop | O que faz |
|---|---|
| `param` | `'d'` (−1 a 3), `'a'` (−3 a 3), `'b'` (0,5 a 4), todos de 0,5 em 0,5; ou `'c'` |
| `initial` | valor inicial do deslizante. **Em `param="c"` é o número de quartos de π**: `initial={2}` é $c = \frac{\pi}{2}$ (faixa de −4 a 4, isto é, de $-\pi$ a $\pi$) |
| `base` | valores travados dos outros parâmetros (padrão $a = 1$, $b = 1$, $c = 0$, $d = 0$). Em `param="c"`, use `b` inteiro (1 ou 2): o painel escreve o deslocamento como fração de π |
| `showWrongShift` | só com `param="c"` e $b \neq 1$: círculo vazio onde a leitura apressada “$c$ inteiro para a esquerda” poria o máximo |
| `presets`, `duration`, `caption` | botões prontos (mesma unidade de `initial`), duração da animação, legenda em texto simples |

O painel escreve o resultado exato (imagem, amplitude, período como fração de
π, deslocamento $-\frac{c}{b}$) e uma frase com o que mudou e o que não mudou.
Em `param="b"`, quando a onda é mais longa que a janela ($b = 0{,}5$), a seta
diz que ela continua além. Fora do caso `c`, a janela começa colada no eixo
vertical, para a curva não passar por cima dos números do eixo $y$; no caso
`c` o eixo $y$ fica sem números, porque o máximo cai muitas vezes em cima dele.

## TideFit

A maré do porto da lição de parâmetros: máximo de 4,2 m às 5 h, mínimo de
0,8 m, ciclo de 12 h. As marcas da tábua (tom 3) ficam fixas; a curva (tom 1)
é $d + a\sen(bt + c)$.

```mdx
<TideFit mode="question" />   {/* motivador: só sen t e as marcas da tábua */}
<TideFit />                   {/* resolução: os quatro ajustes animados */}
```

No modo padrão, ao aparecer, a curva recebe os ajustes um de cada vez, na
ordem $d$, $a$, $b$, $c$, e termina em
$2{,}5 + 1{,}7\sen\left(\frac{\pi}{6}t - \frac{\pi}{3}\right)$. Os botões
repetem um ajuste isolado; o ponto cheio é o primeiro máximo da curva, que se
move até as 5 h. Sem props além de `mode` e `caption`; os números são os da
lição `geometria/parametros-das-funcoes-trigonometricas`, que os cita no
texto. Se mudar um número aqui, mude lá também.

## TrigParametersExplorer

```mdx
<TrigParametersExplorer />
```

Sem props. Quatro controles ajustam $a\sen(bx+c)+d$, começando no seno básico
($a$, $b$ e $d$ de 0,5 em 0,5; $c$ de $\frac{\pi}{4}$ em $\frac{\pi}{4}$). A
fórmula sai escrita como no papel ($\sen\left(2x + \frac{\pi}{2}\right) + 1$,
sem parênteses em volta de cada número). A curva ajustada é contínua e a
referência é tracejada; a linha central tem o terceiro tom. Os eixos mantêm
as mesmas escalas em todos os ajustes, para não esconder as mudanças de
amplitude ou período.

Permite fatores negativos e zero. Quando $a = 0$ ou $b = 0$, mostra uma
constante, com amplitude zero e sem menor período positivo. Nos outros casos,
o painel dá amplitude, período (fração de π e decimal), imagem, linha central
e o deslocamento $-\frac{c}{b}$ como fração de π, com o sentido.

Os exploradores e a sequência estática reutilizam `GeoFigure`,
`UnitCircle` e `CartesianPlane`. A disposição em colunas vira uma coluna no
celular; a paleta e o KaTeX seguem os mesmos tokens e macros do curso.

## RobotArmInverse

O braço de 1 m da lição de funções trigonométricas inversas. O braço real sai
no tom 1; a resposta da calculadora, um braço fantasma tracejado no tom 2, só
aparece quando ela erra. Ao aparecer, o braço gira de `from` até `initial`.

```mdx
<RobotArmInverse initial={150} from={30} caption="..." />          {/* o problema */}
<RobotArmInverse mode="tg" initial={150} from={0} caption="..." /> {/* a solução */}
```

| Prop | O que faz |
|---|---|
| `mode` | `'sen'` (padrão): giro de 0° a 180° acima da mesa, régua da altura h = sen θ (tom 3), fantasma em arcsen h. `'tg'`: volta inteira, projeções da garra nos eixos (tom 3), fantasma em atan(y/x); o painel compara com atan2(y, x) |
| `initial`, `from` | giro final e inicial da animação, em graus (padrão 150; `from` 30 em `'sen'`, 0 em `'tg'`) |
| `presets` | botões de giro (padrão 30°, 60°, 120°, 150° ou 45°, 150°, 210°, 270°, 330°) |
| `caption` | **texto simples** |

Com $x = 0$ (90° e 270° no modo `'tg'`) não há fantasma: o painel diz que a
divisão não existe e dá o atan2.

## HorizontalLineSine

O gráfico do seno de $-2\pi$ a $2\pi$ e a reta $y = k$ (tom 2, deslizante de
$-1{,}3$ a $1{,}3$). Os cortes são calculados ($\arcsen k + 2n\pi$ e
$\pi - \arcsen k + 2n\pi$), não desenhados à mão, e o painel os conta.

```mdx
<HorizontalLineSine initial={0.5} caption="..." />
<HorizontalLineSine initial={-0.5} pieces={['principal', 'meiaVolta', 'quarto', 'outro']} />
<HorizontalLineSine initial={0.5} labelCuts />
```

| Prop | O que faz |
|---|---|
| `initial` | altura inicial da reta (padrão 0,5) |
| `pieces` | botões de trechos candidatos: `'tudo'`, `'principal'` ($[-\frac{\pi}{2}, \frac{\pi}{2}]$), `'meiaVolta'` ($[0, \pi]$), `'quarto'` ($[0, \frac{\pi}{2}]$), `'outro'` ($[\frac{\pi}{2}, \frac{3\pi}{2}]$). O resto do gráfico fica tracejado, só contam os cortes no trecho, e o painel diz se ele serve para inverter e por quê |
| `initialPiece` | trecho inicial (padrão: o primeiro de `pieces`) |
| `labelCuts` | escreve em cada corte o nome dele em função de $\alpha$: $\alpha$, $\pi - \alpha$, $\alpha - 2\pi$, $-\pi - \alpha$… |
| `caption` | **texto simples** |

## InverseCycle

O ciclo trigonométrico com a metade em que a inversa procura destacada (arco
grosso translúcido, tom 1). Um deslizante dá o valor $v$; a reta que ele define
(tom 2, tracejada) corta o ciclo em dois pontos. O ponto devolvido sai cheio,
no tom 1, com o arco do giro; o outro sai vazio, no tom 2. O painel mostra o
valor da inversa (graus e radianos) e a conta do outro giro. Ao aparecer, $v$
corre do mínimo até `initial` e o ponto percorre a metade destacada.

```mdx
<InverseCycle fn="sen" initial={0.5} caption="..." />
<InverseCycle fn="cos" initial={0.5} caption="..." />
<InverseCycle fn="tg" initial={1} caption="..." />
```

| Prop | O que faz |
|---|---|
| `fn` | `'sen'`: reta horizontal $y = v$, metade direita, outro giro $180^\circ - \alpha$. `'cos'`: reta vertical $x = v$, metade de cima, outro giro $-\alpha$. `'tg'`: ponto $T$ na reta $x = 1$ e a reta do raio por ele; metade direita com as pontas abertas; outro giro $\alpha + 180^\circ$; deslizante de $-4$ a 4 |
| `initial` | valor inicial (padrão 0,5; 1 em `'tg'`) |
| `caption` | **texto simples** |

Na tangente, acima de 1,3 o ponto $T$ sai do desenho e o painel avisa; os
rótulos dos giros saem girados 13° para não cair sobre a reta tracejada.

## InverseReflect

O trecho guardado da função (tracejado, neutro) e a reta $y = x$ (cinza). Na
animação, cada ponto $(x, y)$ do trecho anda em linha reta até $(y, x)$: o
caminho cruza $y = x$ em ângulo reto, e a curva azul que sobra no quadro final
é o gráfico da inversa. Um ponto marcado (tom 2) mostra as coordenadas
trocando. Na tangente, as assíntotas verticais $x = \pm\frac{\pi}{2}$ giram até
virar as horizontais $y = \pm\frac{\pi}{2}$ (tom 1).

```mdx
<InverseReflect fn="sen" choices={['sen', 'cos', 'tg']} caption="..." />
```

| Prop | O que faz |
|---|---|
| `fn` | `'sen'` (trecho $[-\frac{\pi}{2}, \frac{\pi}{2}]$, ponto $(\frac{\pi}{2}, 1)$), `'cos'` ($[0, \pi]$, ponto $(\frac{\pi}{3}; 0{,}5)$) ou `'tg'` ($\lvert\tg x\rvert \le 7$, ponto $(\frac{\pi}{3}, \sqrt3)$) |
| `choices` | botões para trocar de função; cada troca repete a animação |
| `caption` | **texto simples** |

Construído sobre o `CartesianPlane`. A curva em movimento não é gráfico de
função no meio da dobra (no cosseno, deixa de ser), por isso vai como
`polygons` com `fill: false`, percorrida até o fim e de volta: o polígono sempre
se fecha, e a volta pelo mesmo caminho faz ele parecer uma linha aberta. O
ponto marcado foi escolhido longe da reta $y = x$; um ponto perto dela (como
$(\frac{\pi}{6}; 0{,}5)$) fica escondido pela própria imagem.

## RampForces

Caixote numa rampa com a inclinação de verdade (`sinValue`). A animação faz o
peso P (verde) crescer e se repartir nas duas componentes (laranja); as
tracejadas fecham o retângulo, e o ângulo θ aparece também entre P e a
componente perpendicular. Lição 7.25.

```mdx
<RampForces />
<RampForces solved />
```

| Prop | O que faz |
|---|---|
| `weight` | peso em `unit` (padrão 80) |
| `sinValue` | seno da inclinação (padrão 0,28) |
| `unit` | unidade do peso (padrão `kgf`) |
| `solved` | rótulos com os valores, cos θ calculado pela relação fundamental |
| `caption` | legenda |

## IdentityBars

Ciclo com o triângulo de P (cosseno verde, seno laranja, raio azul) ao lado de
duas réguas na mesma escala. Em cima, os quadrados empilhados: cos²θ + sen²θ
termina sempre no 1. Embaixo, cos θ + sen θ como duas setas com sinal: o ponto
final anda e só cai no 1 em 0° e 90°. Ao aparecer, o giro varre de 0° até
`initial`. Lição 7.25.

```mdx
<IdentityBars />
```

| Prop | O que faz |
|---|---|
| `initial` | giro final da animação e valor inicial do deslizante (padrão 300) |
| `duration` | duração da varredura, em segundos (padrão 5) |
| `caption` | legenda |

## SameSinePoints

A reta horizontal y = s corta o ciclo em dois pontos de mesmo seno; os
segmentos verdes mostram cossenos de mesmo tamanho e sinais contrários, e o
painel faz cos² = 1 − s² e diz o quadrante de cada ponto. Lição 7.25.

```mdx
<SameSinePoints initial={0.28} />
```

| Prop | O que faz |
|---|---|
| `initial` | altura inicial da reta, entre −1 e 1 (padrão 0,28) |
| `caption` | legenda |

## ReciprocalLine

Régua de −4 a 4 com o cosseno (verde) e a secante (azul), ou o seno (laranja)
e a cossecante, com a faixa de −1 a 1 sombreada. Botões trocam entre secante e
cossecante; quando a recíproca passa do fim da régua, uma seta avisa, e com o
denominador zero o painel diz “não existe”. Lição 7.25.

```mdx
<ReciprocalLine initial={60} fn="cos" />
```

| Prop | O que faz |
|---|---|
| `initial` | giro inicial em graus (padrão 60) |
| `fn` | `'cos'` (secante) ou `'sen'` (cossecante) no começo |
| `caption` | legenda (o padrão acompanha o modo) |

## ReciprocalTriangle

O triângulo do ciclo (cos θ, sen θ, 1) é ampliado, com O parado, pelo fator
1/cos θ até encostar na reta x = 1 (lados 1, tg θ, sec θ) ou pelo fator
1/sen θ até a reta y = 1 (lados cotg θ, 1, cossec θ). O triângulo do ciclo fica
tracejado por dentro, e o painel confere a identidade derivada. Lição 7.25.

```mdx
<ReciprocalTriangle mode="cos" />
<ReciprocalTriangle mode="sen" initial={50} />
```

| Prop | O que faz |
|---|---|
| `mode` | `'cos'` (1 + tg² = sec², giro de 20° a 65°) ou `'sen'` (1 + cotg² = cossec², giro de 25° a 80°) |
| `initial` | giro inicial em graus (padrão 50) |
| `caption` | legenda (o padrão acompanha o modo) |

## AngleSumRise

Um braço gira `a` e depois mais `b`. Azul: a altura depois do primeiro giro
($\sen a$). Laranja: quanto o segundo giro sobe de verdade, começando em `a`.
Verde: quanto o mesmo giro `b` subiria começando do zero ($\sen b$). À direita,
duas barras no mesmo chão: "somando" (azul + verde, a regra errada
$\sen a + \sen b$) e "de verdade" (azul + laranja), com a linha tracejada do
comprimento do braço. Na abertura, o braço gira `a`, depois `b`, e as barras
crescem.

```mdx
<AngleSumRise a={45} b={30} length={4} unit="m" mystery />
<AngleSumRise sliders a={40} b={30} />
```

| Prop | O que faz |
|---|---|
| `a`, `b` | os dois giros, em graus (padrão 30 e 30) |
| `length`, `unit` | comprimento do braço e unidade dos números (padrão 1, sem unidade) |
| `sliders` | deslizantes para `a` e `b` (0° a 90°, de 5 em 5); a figura reserva altura para a barra de até 2 |
| `mystery` | a barra "de verdade" sai com "?" no lugar do número (problema motivador) |
| `caption` | legenda |

Usado em `geometria/soma-diferenca-e-arco-duplo` (motivador, seção do erro de
distribuir e resolução do motivador).

## AngleSumRotation

A dedução de $\sen(a+b)$ e $\cos(a+b)$ animada. O triângulo retângulo do
ângulo `b` (hipotenusa 1, cateto deitado $\cos b$ em azul até $R$, cateto em pé
$\sen b$ em laranja até $P$) aparece deitado no eixo e gira `a` em torno da
origem. Depois, cada cateto se separa:

- `part="sen"`: a altura de $P$ é a altura de $R$ ($\sen a\cos b$, tracejado
  azul) mais a subida de $R$ até $P$ ($\cos a\sen b$, tracejado laranja). O
  ângulo `a` entre o cateto laranja e a vertical aparece marcado em $P$. Régua
  vertical à direita empilha as duas parcelas.
- `part="cos"`: a abscissa de $P$ é o avanço até $R$ ($\cos a\cos b$) menos o
  recuo de $R$ até $P$ ($\sen a\sen b$). Régua horizontal embaixo: avanço numa
  faixa, recuo logo abaixo.

O painel mostra a fórmula com os números e confere com o valor direto.

```mdx
<AngleSumRotation part="sen" a={40} b={30} />
<AngleSumRotation part="cos" a={40} b={30} />
<AngleSumRotation backward toggle part="sen" a={60} b={30} />
<AngleSumRotation double toggle part="sen" a={30} />
```

| Prop | O que faz |
|---|---|
| `a`, `b` | giros iniciais, em graus; deslizantes de 0° a 90°, de 5 em 5 |
| `part` | `'sen'` (altura) ou `'cos'` (abscissa) |
| `backward` | o segundo giro é para trás ($a - b$); o deslizante de `b` vai só até `a`, e $P$ fica no primeiro quadrante. Na régua do seno, a descida fica numa coluna ao lado |
| `double` | `b = a`, um deslizante só (arco duplo); rótulos com `a` nos dois catetos |
| `toggle` | botões para trocar entre seno e cosseno (a figura reserva espaço para as duas réguas) |
| `caption` | legenda |

## DoubleCosineRoutes

As três escritas de $\cos 2a$ como três caminhos na reta numérica, saindo do
zero: $\cos^2 a - \sen^2 a$ (avança azul, recua laranja), $1 - 2\sen^2 a$
(avança o cinza de comprimento 1, recua dois laranjas) e $2\cos^2 a - 1$
(avança dois azuis, recua o cinza). A reta verde tracejada marca $\cos 2a$, e
as três chegadas caem nela. Deslizante para `a` de 0° a 90°.

```mdx
<DoubleCosineRoutes initial={30} />
```

## SineCosineCombo

$A\sen x + B\cos x = R\sen(x + \varphi)$. Esquerda: o ponto $(A, B)$, a
distância $R$ até a origem e o ângulo $\varphi$. Direita: $A\sen x$ (cinza
tracejado), $B\cos x$ (cinza pontilhado), a soma (laranja) e
$R\sen(x+\varphi)$ (azul tracejado), que coincidem; o pico marcado vale $R$.
Deslizantes para `A` e `B`, de 0 a 5, de meio em meio. O painel mostra $R$,
$\tg\varphi$ e compara o pico com $A + B$.

```mdx
<SineCosineCombo A={3} B={4} />
```

## TrigEqWheel

Roda de 40 m de diâmetro, eixo a 25 m, uma volta a cada 2 minutos, cabine
partindo do fundo. À direita, o gráfico de $h(t)$ em duas voltas, na mesma
escala vertical da roda: a reta da altura procurada atravessa os dois desenhos.
Na entrada da tela, a roda dá as duas voltas e o gráfico se desenha; depois, o
deslizante escolhe o instante (de 5 em 5 segundos).

```mdx
<TrigEqWheel />
<TrigEqWheel showTimes />
<TrigEqWheel band showTimes initial={60} />
```

| Prop | O que faz |
|---|---|
| `level` | altura procurada, em metros (padrão 35) |
| `showTimes` | rotula os instantes em que a cabine está nessa altura (frações de minuto) e põe botões para eles |
| `band` | pinta de verde os trechos do gráfico com a cabine nessa altura ou acima, e o arco da roda acima dela |
| `initial` | instante inicial do deslizante, em segundos (padrão 240) |
| `caption` | legenda |

## TrigEqLayers

Duas colunas: a "ida" (as contas que a fórmula faz com $t$, na ordem) e a
"volta" (a equação desfeita de fora para dentro). Cada linha da volta risca a
conta da ida que ela desfez, e a animação termina destacando a camada do
cosseno, que não se desfaz com uma resposta só. Os padrões são os da roda.

```mdx
<TrigEqLayers />
```

| Prop | O que faz |
|---|---|
| `input` | LaTeX da incógnita (padrão `t`) |
| `forward` | `[{op, value}]`: as contas da ida e o resultado de cada uma |
| `back` | `[{eq, note, undoes}]`: as linhas da volta; `undoes` é o índice da conta da ida que a linha desfaz |
| `stop` | índice da conta da ida destacada no fim (padrão 1, o cosseno) |
| `stopNote` | texto do quadro "Pare aqui" |

## TrigEqCycleLine

Uma volta do ciclo e a reta que procura as soluções, com deslizante para o
valor $c$ e botões de valores notáveis. O painel dá os giros entre 0 e $2\pi$
(em fração de π quando possível), o giro da calculadora e o espelho.

```mdx
<TrigEqCycleLine fn="sin" initial={1.3} />
<TrigEqCycleLine fn="cos" initial={-0.5} />
<TrigEqCycleLine fn="tan" initial={1} />
```

| Prop | O que faz |
|---|---|
| `fn` | `'sin'` (reta horizontal; espelho no eixo vertical), `'cos'` (reta vertical; espelho no eixo horizontal) ou `'tan'` (ponto T na reta x = 1 e reta de O até T) |
| `initial` | valor inicial de $c$ |
| `presets` | `[{label, value}]`: botões; cada modo tem os seus padrões |
| `caption` | legenda |

## TrigEqCopies

O gráfico de três voltas, de $-2\pi$ a $4\pi$, com a reta $y = c$. Os dois
encontros da primeira volta (k = 0) aparecem, e cópias deles deslizam uma
volta para a direita (k = 1) e uma para a esquerda (k = −1). Cada família tem
o seu tom; a tabela abaixo da figura lista os valores com o seu $k$.

```mdx
<TrigEqCopies fn="sin" value={0.5} />
```

| Prop | O que faz |
|---|---|
| `fn` | `'sin'` ou `'cos'` |
| `value` | o valor $c$ (use $c \ge 0$ no seno: a primeira família é escrita como $\alpha + 2k\pi$) |

## TrigEqInterval

Reta numérica com o intervalo pedido (faixa cinza, pontas fechadas) e botões de
$k$ para cada família da solução geral. Cada tentativa vai para a reta (ponto
cheio dentro, vazio fora) e para o registro; o painel conta quantas das
soluções do intervalo já foram achadas.

```mdx
<TrigEqInterval
  families={[
    {tex: '\\frac{\\pi}{6} + 2k\\pi', base: Math.PI / 6, step: 2 * Math.PI},
    {tex: '\\frac{5\\pi}{6} + 2k\\pi', base: (5 * Math.PI) / 6, step: 2 * Math.PI},
  ]}
  interval={[0, 4 * Math.PI]}
  intervalTex="[0,\ 4\pi]"
  ks={[-1, 0, 1, 2]}
  initialTries={[[0, 0], [1, 0], [0, -1]]}
/>
```

| Prop | O que faz |
|---|---|
| `families` | `[{tex, base, step}]`: cada família é `base + k × step`; `tex` é o rótulo |
| `interval`, `intervalTex` | o intervalo fechado e o LaTeX dele |
| `ks` | os valores de $k$ oferecidos nos botões |
| `initialTries` | `[[família, k], ...]` já marcados (o que a página estática mostra) |

## TrigEqArgument

$\sen(2x) = \frac12$ com $x$ em $[0, 2\pi]$, em dois painéis na mesma escala.
Em cima, $\sen u$ com $u = 2x$ de 0 a $4\pi$ e os quatro encontros. Cada
encontro desce até $x = u/2$, e embaixo a curva $\sen(2x)$ se desenha por eles;
no fim, o tracejado $\sen x$ mostra que ele só tem dois encontros. Sem props.

```mdx
<TrigEqArgument />
```

## TrigEqRoots

Régua vertical de $u$ (com a faixa de $-1$ a 1 em verde) ao lado do ciclo, na
mesma escala. Cada raiz $u$ vira, uma de cada vez, uma reta horizontal que
atravessa o ciclo; os cortes ganham o giro. Raiz fora da faixa: reta
tracejada por cima do círculo, "nenhum ponto".

```mdx
<TrigEqRoots
  sets={[
    {label: '2u² − u − 1 = 0', roots: [{u: 1, tex: '1'}, {u: -0.5, tex: '-\\frac{1}{2}'}]},
    {label: '2u² − 3u − 2 = 0', roots: [{u: 2, tex: '2'}, {u: -0.5, tex: '-\\frac{1}{2}'}]},
  ]}
/>
```

| Prop | O que faz |
|---|---|
| `sets` | `[{label, roots: [{u, tex}]}]`: uma ou mais equações; com mais de uma, aparecem botões. A régua vai de −1,4 a 2,35 |

## LinearMap

O plano antes e depois de uma matriz $2 \times 2$. Ensina que a matriz leva a
malha quadriculada inteira numa malha de paralelogramos, e que as **colunas**
da matriz são os destinos de $\vec{e}_1 = (1, 0)$ e $\vec{e}_2 = (0, 1)$.

```mdx
<LinearMap
  matrix={[[2, 1], [0, 1]]}
  vectors={[{v: [1, 2], label: '\\vec{v}', imageLabel: 'A\\vec{v}'}]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `matrix` | `[[a, b], [c, d]]`, **por linhas**, como se escreve no papel. A imagem de $\vec{e}_1$ é a coluna $(a, c)$ |
| `layout` | `'side'` (padrão): dois painéis, antes e depois; `'overlay'`: só o painel do depois, com a malha original clara ao fundo |
| `vectors` | `[{v, tone, label, imageLabel, offset, imageOffset}]` — seta para `v` no painel do antes e para a imagem no do depois. Tom padrão 3 |
| `showBasis` | desenha $\vec{e}_1$ (tom 1) e $\vec{e}_2$ (tom 2) e suas imagens. Padrão `true` |
| `showSquare` | pinta o quadrado unitário e o paralelogramo em que ele se transforma (tom 3, claro). Padrão `true` |
| `basisLabels` | `{before: [l1, l2], after: [l1, l2]}`; o padrão do depois são as coordenadas das colunas, como $(2,\ 0)$ |
| `window` | `[xMin, xMax, yMin, yMax]` — sem ela, a janela cabe o quadrado, os vetores e as imagens com uma unidade de folga. **Aumente** quando o rótulo de uma seta encostar na borda |
| `extent` | até onde a malha transformada é desenhada (padrão 4) |
| `unit`, `titles`, `caption` | pixels por unidade (padrão 34); títulos dos dois painéis |

O rótulo de cada seta vai, sem deslocamento informado, um pouco além da ponta,
na direção da seta, ancorado pela borda quando a seta aponta para o lado.

## Space3D

Eixos $x$, $y$ e $z$ em perspectiva cavaleira: $y$ para a direita, $z$ para
cima e $x$ saindo do papel, desenhado na diagonal para baixo e para a
esquerda e encurtado.

```mdx
<Space3D
  max={[3, 4, 3]}
  points={[{at: [2, 3, 2], label: 'P(2,\\,3,\\,2)'}]}
  boxes={[[2, 3, 2]]}
  vectors={[{to: [2, 3, 2], tone: 1, label: '\\vec{v}'}]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `max`, `min` | até onde vai cada eixo; os traços numerados vão de 1 até `max` |
| `points` | `[{at: [x, y, z], label, tone, dx, dy}]` |
| `vectors` | `[{from, to, tone, label, dx, dy}]` — `from` padrão é a origem |
| `boxes` | `[[x, y, z]]` — a “caixa” do ponto: tracejado do ponto até a sombra $(x, y, 0)$ no chão, da sombra até os dois eixos, e a diagonal do chão pontilhada. É o desenho de Pitágoras duas vezes |
| `segments`, `labels` | segmentos (`dashed`) e rótulos soltos, em coordenadas do espaço |
| `unit`, `ticks`, `axisLabels`, `padding` | escala (padrão 40), traços numerados, nomes dos eixos, margem |

Cuidado próprio da perspectiva: dois pontos diferentes do espaço podem cair no
mesmo lugar do papel. Sempre desenhe a caixa (`boxes`) do ponto que o texto
discute, e confira na imagem se a linha vertical tracejada não passa em cima de
um número do eixo.

## DeliveryVectors

As quatro corridas do problema motivador de `geometria/vetores`, num
`CartesianPlane` de 0 a 13 por 0 a 10.

```mdx
<DeliveryVectors mode="routes" />
<DeliveryVectors mode="compare" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'routes'`: os entregadores saem juntos e a seta de cada corrida cresce atrás deles. `'compare'`: as setas, coloridas pelo vetor, deslizam sem girar até a saída comum $(6,\ 1)$; as corridas 1 e 2 coincidem |
| `caption` | substitui a legenda padrão |

## FiveBlocksCircle

Doze setas de comprimento 5 saem da origem uma depois da outra, nas doze
esquinas da circunferência de raio 5 ($3$-$4$-$5$ e eixos). No quadro final, a
circunferência tracejada mostra que todo ponto dela está a 5 da saída. Sem
props além de `caption`.

## VectorSlide

A seta de um vetor fixo desliza, sem girar, por uma sequência de caudas
(`tour`), deixando cópias cinza. Depois, dois deslizantes movem a cauda.

```mdx
<VectorSlide vector={[3, 2]} tour={[[0, 0], [5, 0], [1, 4], [6, 3]]} />
<VectorSlide vector={[3, 4]} xMin={-1} xMax={10} yMin={-1} yMax={6}
  tour={[[0, 0], [5, 0]]} point={{at: [3, 4], label: 'P(3,\\ 4)', dx: -34, dy: -8}} readout="point" />
<VectorSlide vector={[3, 4]} xMin={0} xMax={13} yMin={0} yMax={10} xUnit={30}
  tour={[[1, 1], [5, 3]]} readout="sum" tailName="A" tipName="B" />
```

| Prop | O que faz |
|---|---|
| `vector` | as coordenadas $(a,\ b)$ da seta |
| `tour` | caudas por onde a seta passa ao aparecer; a última é a posição inicial dos controles |
| `xMin`…`yMax`, `xUnit` | janela do plano; os deslizantes só deixam a cauda onde a ponta continua dentro dela |
| `point` | `{at, label, dx, dy}`: ponto fixo em laranja; com `readout="point"` o painel diz se a ponta caiu nele |
| `readout` | `'translate'` (padrão), `'point'` ou `'sum'` (escreve $A + \vec{v} = B$ com os números) |
| `vecLabel`, `tailName`, `tipName` | rótulos em LaTeX da seta, da cauda e da ponta |

## VectorSteps

Um ponto sai da origem e percorre a seta em duas etapas, horizontal e
vertical; a seta aparece no fim. Botões trocam o vetor: $(3,\ 4)$, $(-3,\ 4)$,
$(4,\ -2)$, $(-2,\ -5)$ e $(0,\ 5)$. O painel traduz cada sinal em lado.
`initial` escolhe o botão inicial (índice).

## VectorBetween

O vetor de A até B como “chegada menos saída”: o ponto anda $\Delta x$ e
depois $\Delta y$, e a seta liga as pontas. Botões com três pares de pontos
(um com coordenadas negativas) e um botão que troca o sentido (de B até A),
mostrando as coordenadas trocando de sinal. O painel escreve
$\overrightarrow{AB} = B - A = (\ldots)$ com os números.

## VectorLength

Deslizantes para $a$ e $b$ de $-8$ a $8$. Os catetos tracejados levam o valor
sem sinal; a seta leva o comprimento. O painel faz
$\sqrt{(-3)^2 + 4^2} = \ldots$ e compara com o caminho em “L”,
$\lvert a \rvert + \lvert b \rvert$. Botões: $(3,\ 4)$, $(-3,\ 4)$, $(6,\ -8)$,
$(0,\ -7)$ e o vetor nulo. Props: `initialA`, `initialB`, `caption`.

## ZeroTrip

O entregador contorna o retângulo de $(1,\ 1)$ a $(6,\ 4)$ e volta ao
restaurante. A seta azul liga a saída à posição atual e some na chegada; o
painel mostra o caminho andado (16 quarteirões) e o deslocamento $(0,\ 0)$.

## OppositeVector

A seta $\vec{v} = \overrightarrow{AB} = (4,\ 2)$, de $A(1,\ 1)$ a $B(5,\ 3)$;
uma cópia sobe duas unidades e gira meia volta em torno do meio, virando
$-\vec{v}$. Um botão mostra o contraexemplo $(-4,\ 2)$, tracejado.

## BoatCurrent

O problema motivador da 7.29. O rio corre entre y = 0 e y = 8 (km); o motor
empurra para o norte a 8 km/h e a correnteza para o leste a 6 km/h. A animação
faz passar uma hora: o barco (ponto verde) deixa a trilha tracejada, duas
setinhas presas a ele (em escala 1/4) mostram os dois empurrões, e um ponto
cinza mostra onde ele estaria sem correnteza. Quadro final: barco em (6, 8),
ponto cinza em (0, 8). O painel mostra o tempo e as duas posições.

```mdx
<BoatCurrent />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## TipToTail

Ponta com cauda, animado: u cresce a partir da origem, v cresce a partir da
ponta de u, e a soma liga a saída à chegada. Um ponto cinza percorre os dois
trechos.

```mdx
<TipToTail u={[3, 1]} v={[1, 2]} />
```

| Prop | O que faz |
|---|---|
| `u`, `v` | os dois vetores (janela fixa de −1 a 6 por −1 a 4) |
| `caption` | troca a legenda |

## SumByAxis

Por que a soma é coordenada a coordenada. As setas aparecem ponta com cauda,
cada uma se desmonta num passo horizontal e num vertical, os horizontais descem
até uma faixa embaixo e os verticais vão até uma faixa à esquerda, chegando
encostados; por fim aparecem os totais (verde) e a seta da soma. Botões trocam
o par: (3, 1) e (1, 2); (5, −2) e (−1, 6); (4, 1) e (−3, 2).

```mdx
<SumByAxis initial={0} />
```

| Prop | O que faz |
|---|---|
| `initial` | índice do par mostrado primeiro (0, 1 ou 2) |
| `caption` | troca a legenda |

## SumParallelogram

Regra do paralelogramo, animado: u e v saem do mesmo ponto, uma cópia de v
desliza até a ponta de u, uma cópia de u desliza até a ponta de v, e a diagonal
verde aparece. O painel escreve as duas somas.

```mdx
<SumParallelogram u={[3, 1]} v={[1, 2]} />
```

| Prop | O que faz |
|---|---|
| `u`, `v` | os dois vetores (janela fixa de −1 a 6 por −1 a 4) |
| `caption` | troca a legenda |

## VectorDifference

Subtração, animado: u e v saem da origem, a seta verde cresce da ponta de v
até a ponta de u (u − v), e uma cópia tracejada desliza até a origem. O botão
“Ler como u + (−v)” acrescenta −v saindo da ponta de u, que chega ao mesmo
ponto. Com `tips`, as pontas ganham nomes de pontos e a figura mostra
AB = b − a.

```mdx
<VectorDifference />

<VectorDifference
  u={[2, 5]} v={[5, 1]}
  uName="\vec{b}" vName="\vec{a}" diffName="\overrightarrow{AB}"
  tips={['B', 'A']} slide={false} minusButton={false}
  window={{xMin: -1, xMax: 7, yMin: -1, yMax: 6}} xUnit={42}
  offsets={{u: [-58, 0], v: [16, -16], d: [62, 8], tipU: [-14, -12], tipV: [14, -12]}}
/>
```

| Prop | O que faz |
|---|---|
| `u`, `v` | os vetores; a figura desenha u − v |
| `uName`, `vName`, `diffName` | nomes em LaTeX (atributo JSX entre aspas: barra simples) |
| `tips` | `[nome da ponta de u, nome da ponta de v]` |
| `slide` | `false` tira a cópia que desliza até a origem |
| `minusButton` | `false` tira o botão “Ler como u + (−v)” |
| `window`, `xUnit` | janela e escala do plano |
| `offsets` | deslocamentos `[dx, dy]` em pixels dos rótulos `u`, `v`, `d`, `tipU`, `tipV` |
| `caption` | troca a legenda |

## ScaleVector

Número vezes vetor. O tracejado cinza é a reta pela origem na direção de v; a
seta laranja é k·v, e v fica tracejado em azul por cima. Ao entrar na tela o k
passeia sozinho (1 → 3 → −2 → `initial`); depois o aluno controla o
deslizante. O painel mostra k·v, o módulo |k| × ‖v‖ e o que o k fez com a seta.
Com `targets`, vira busca: o painel guarda os alvos alcançados e avisa quando
só a primeira coordenada bate.

```mdx
<ScaleVector />

<ScaleVector
  v={[2, 3]} initial={1} kMin={-2.5} kMax={2.5}
  targets={[[-4, -6], [4, 5]]}
  window={{xMin: -6, xMax: 6, yMin: -8, yMax: 8}} xUnit={22} labelEvery={2}
/>
```

| Prop | O que faz |
|---|---|
| `v` | o vetor |
| `initial`, `kMin`, `kMax`, `step` | valor final do passeio e limites do deslizante |
| `targets` | pontos-alvo `[[x, y], ...]` |
| `window`, `xUnit`, `labelEvery` | janela, escala e numeração dos eixos |
| `caption` | troca a legenda |

## RobotRecipe

Combinação linear como receita. Dois deslizantes inteiros (a e b, de −1 a 3)
dão as voltas dos motores u e v; cada volta é uma seta. A seta verde vai da
origem até onde o robô parou. A malha tracejada mostra as receitas inteiras. O
painel escreve a·u + b·v, diz quanto falta para o alvo e guarda as receitas que
acertaram. Com `intro`, monta a receita inicial volta por volta ao entrar na
tela.

```mdx
<RobotRecipe />
```

| Prop | O que faz |
|---|---|
| `u`, `v` | direções dos motores (padrão (2, 1) e (1, 3); a janela é fixa para esses dois) |
| `target`, `targetName` | o alvo e o nome dele em LaTeX |
| `initialA`, `initialB` | receita inicial |
| `intro` | `false` desliga a montagem animada |
| `caption` | troca a legenda |

## PathFraction

T = A + t·AB. Deslizante em doze avos do caminho (passa por 1/4, 1/3, 1/2, 2/3,
3/4); botões 1/3, 1/2 e 2/3. Ao entrar na tela, o t vai de 0 a 1/2. O painel
escreve a conta, com “≈” quando a coordenada não é exata.

```mdx
<PathFraction A={[2, 2]} B={[11, 7]} />
```

| Prop | O que faz |
|---|---|
| `A`, `B` | os pontos (janela fixa de −1 a 12 por −1 a 8) |
| `initial` | número de doze avos mostrado no fim do passeio (padrão 6) |
| `caption` | troca a legenda |

## ScaledSumTriangle

A distributiva k(u + v) = ku + kv. O triângulo sombreado de lados tracejados é
u, v e u + v; o triângulo de setas é o mesmo com os lados multiplicados por k
(deslizante de 0,5 a 2,5). O painel escreve os dois lados da igualdade. Ao
entrar na tela, o k vai de 1 a 2.

```mdx
<ScaledSumTriangle u={[2, 1]} v={[1, 2]} />
```

## SumLengthAngle

O comprimento da soma contra a soma dos comprimentos. A seta b (8) aponta para
a direita; c (6) sai da ponta de b com o ângulo do deslizante (0° a 180°). A
seta verde é b + c. Duas réguas embaixo: a cinza mede 14, a verde mede
‖b + c‖. Botões 0°, 90° e 180°. Ao entrar na tela, o ângulo vai de 0° a 90°.

```mdx
<SumLengthAngle initial={90} />
```

## PlaneWind

O problema motivador e a resolução da lição 7.30. Cada unidade do plano vale
100 km/h. Avião a 500 km/h e 30° do leste, vento de 60 km/h para o sul.

```mdx
<PlaneWind />                 {/* o problema */}
<PlaneWind mode="solved" />   {/* a resolução */}
```

| Prop | O que faz |
|---|---|
| `mode` | `'problem'` (padrão): uma hora de voo em 4 s. A seta azul tracejada cresce na direção do nariz (onde o avião estaria sem vento); a laranja, da ponta dela, mostra o arrasto do vento; o ponto e o rastro verdes são o avião de verdade, com "GPS: ?" no fim. `'solved'`: componentes da seta azul (433 e 250), o vento descendo 60 da ponta, a seta verde (433, 190) com ≈ 472,9 e 23,7° |
| `caption` | **texto simples** |

## TwoRoutes

Da praça (origem) até a padaria (4, 3): o caminhante laranja anda 4 para o
leste e 3 para o norte; depois o azul anda 5 em linha reta, e a cunha marca
≈ 36,9°.

```mdx
<TwoRoutes />
```

Só `caption` (texto simples).

## VectorAngleDial

Seta de tamanho 4 na origem, cunha azul do semieixo x positivo até ela
(anti-horário) e a reta da direção em cinza tracejado. Deslizante de 0° a
359°; cada botão faz a seta girar do ângulo atual até o novo. Ao aparecer,
gira de 0° até `initial`.

```mdx
<VectorAngleDial initial={30} />
<VectorAngleDial initial={216.87} reference caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | ângulo final da animação inicial (padrão 30) |
| `reference` | mostra o ângulo de referência (cunha laranja, até a parte do eixo x mais próxima) fora do 1º quadrante, como contraexemplo |
| `presets` | `[{deg, label}]` (padrão 30°, 210°, 90° e a seta de (−4, −3)) |
| `caption` | **texto simples** |

## StretchedCycle

O ciclo de raio 1 (laranja) com a seta até $(\cos\theta,\ \sen\theta)$; ao
aparecer, a seta estica sem girar até o tamanho r (azul), e a circunferência
tracejada de raio r acompanha. Deslizantes de ângulo e tamanho; o painel
mostra $r \times (\cos\theta,\ \sen\theta)$ com os números.

```mdx
<StretchedCycle />   {/* começa em (4, 3): r = 5, θ ≈ 36,87° */}
```

| Prop | O que faz |
|---|---|
| `initialAngle`, `initialR` | padrão 36,87° e 5 |
| `caption` | **texto simples** |

Quando r é menor que 1, a seta azul é desenhada por cima da laranja, para as
duas continuarem visíveis.

## ComponentShadows

Seta azul de tamanho r e ângulo θ; linhas cinza até os eixos; as sombras com
sinal são setas sobre os eixos (horizontal laranja, vertical verde), rotuladas
$r\cos\theta = \ldots$ e $r\sen\theta = \ldots$.

```mdx
<ComponentShadows />                       {/* 5 a 150° */}
<ComponentShadows triangle presets={[...]} />
```

| Prop | O que faz |
|---|---|
| `initialR`, `initialAngle` | padrão 5 e 150 |
| `triangle` | desenha o triângulo retângulo sob a seta, com o ângulo de referência (cunha laranja) e catetos rotulados pelo **tamanho**, sem sinal; o painel compara com a fórmula |
| `presets` | `[{r, deg}]` (padrão 5 a 150°, 5 a 30°, 4 a 240°, 4 a 315°) |
| `caption` | **texto simples** |

Deslizante de ângulo em passos de 5°, de tamanho em passos de 0,5.

## ArctanHalfTurn

Deslizantes para as coordenadas inteiras a e b (de −6 a 6). A seta azul é o
vetor; a reta cinza tracejada tem inclinação b/a; a seta laranja tracejada, do
mesmo tamanho, aponta em $\arctg\frac{b}{a}$, com a cunha do ângulo. Com a
negativo aparece o botão "Girar a seta laranja meia volta", que a gira 180°
até cair sobre a azul. Com a = 0, o painel diz que a divisão não existe e dá
90° ou 270°; com o vetor nulo, que não há ângulo.

```mdx
<ArctanHalfTurn />                                     {/* começa em (−3, 4) */}
<ArctanHalfTurn record initialA={1} initialB={2} presets={[[1, 2], [-1, 2]]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialA`, `initialB` | vetor inicial (padrão −3 e 4) |
| `record` | botão "Anotar este vetor na tabela" e tabela com b/a, arctg, "a é negativo?" e o ângulo certo (até 6 linhas, sem repetir vetor) |
| `presets` | `[[a, b], ...]` (padrão (−3, 4), (3, −4), (4, 3), (−4, −3), (0, 5)) |
| `caption` | **texto simples** |

## NormalizeShrink

O vetor v (azul, fica tracejado quando a cópia começa a mudar) e o ciclo de
raio 1 (verde tracejado). Uma cópia verde encolhe, ou estica, sobre a mesma
reta até a ponta tocar o ciclo; o painel mostra o módulo e a divisão de cada
coordenada por ele. O botão do erro desenha (laranja) o resultado de dividir
pela soma das coordenadas, com o tamanho dele; quando a soma é zero ou
negativa, o painel explica por que nem isso funciona. O botão (0, 0) mostra
que o vetor nulo não se normaliza.

```mdx
<NormalizeShrink />   {/* começa em (4, 3) */}
```

| Prop | O que faz |
|---|---|
| `initial` | vetor inicial (padrão `[4, 3]`); os botões trocam entre (4, 3), (1, 1), (−3, 4), (0,4; −0,3) e (0, 0) |
| `caption` | **texto simples** |

## RampPull

O carrinho da lição `geometria/produto-escalar`. A rampa avança 8 e sobe 6
($\vec{d} = (8,\ 6)$); a corda puxa com 50 N na direção de $(30,\ 40)$. Escala
da força: 1 unidade para 10 N.

```mdx
<RampPull />
<RampPull mode="solved" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'question'` (padrão): o carrinho sobe a rampa puxado pela corda e termina com o ângulo $\theta = ?$ e a seta $\vec{d}$ sobre a rampa. `'solved'`: a força se divide em parte ao longo da rampa (azul, a força útil) e parte perpendicular (verde), com tracejados fechando o retângulo; controle do ângulo entre corda e rampa (0° a 180°) e botões “alinhada”, “como no problema” (16,26°, exatamente $(30,\ 40)$), “em ângulo reto” e “obtusa, 120°”. O painel faz $\vec{F} \cdot \vec{d}$ e a força útil |
| `caption` | substitui a legenda padrão |

## DotPairs

Duas listas lado a lado, uma linha por par, em cartões. Na animação, cada
linha escreve o produto do seu par e, no fim, os produtos são somados num
número só.

```mdx
<DotPairs a={[3, 2, 5]} b={[4, 10, 2]} names={['café', 'queijo', 'pão']} unit="reais" />
<DotPairs a={[3, 4]} b={[2, -1]} names={['primeira', 'segunda']}
  headA="\vec{u} = (3,\ 4)" headB="\vec{v} = (2,\ -1)" />
<DotPairs a={[3, 2, 5]} b={[4, 10, 2]} names={['café', 'queijo', 'pão']} unit="reais"
  controls={['swap', 'double']} />
```

| Prop | O que faz |
|---|---|
| `a`, `b` | as duas listas (mesmo tamanho) |
| `names` | nome de cada linha, à esquerda (texto curto: a coluna tem uns 90 px) |
| `headA`, `headB`, `headP` | títulos das colunas, em LaTeX (padrão: quantidade, preço, produto) |
| `unit` | unidade escrita depois do total |
| `controls` | `'swap'` troca as colunas (os produtos não mudam); `'double'` dobra a primeira lista (cada produto e o total dobram) |
| `caption` | legenda |

## DotSignExplorer

Plano de $-6$ a $6$. O vetor `u` fica parado; dois controles escolhem as
coordenadas inteiras de $\vec{v}$. A reta tracejada passa pela origem em
ângulo reto com $\vec{u}$; o lado de $\vec{u}$ fica sombreado (produto
positivo). Uma fatia verde marca o ângulo entre as setas, pelo lado menor.

```mdx
<DotSignExplorer />
<DotSignExplorer u={[3, 0]} initial={[3, 3]} presets={[[3, 3], [0, 4], [-3, 3], [-4, -3]]} readout="angle" />
```

| Prop | O que faz |
|---|---|
| `u` | o vetor parado (padrão $(4,\ 1)$) |
| `initial`, `presets` | $\vec{v}$ inicial e os botões |
| `readout` | `'sign'` (padrão): conta das coordenadas e tipo de ângulo. `'angle'`: acrescenta $\cos\theta$ e $\theta$ pelo arco cosseno |
| `range` | alcance dos controles (padrão 5) |
| `caption` | substitui a legenda padrão |

## DotRotateInvariant

$\vec{u}$ (tamanho 4, a 65° do eixo) e $\vec{v}$ (tamanho 5, a 20°) giram
juntos 20° no sentido horário; o painel mostra as coordenadas mudando e a
conta das coordenadas parada em 14,14. No fim, $\vec{v}$ fica no eixo $x$ e um
tracejado verde mostra a sombra $4\cos 45^\circ$. Depois, quatro controles
(tamanhos e ângulos com o eixo) e o painel com as duas contas lado a lado:
pelas coordenadas e por tamanho × tamanho × cosseno. Sem props além de
`caption`.

## DotShadow

$\vec{v}$ deitado (tamanho no controle, 1 a 6) e $\vec{u}$ de tamanho 4 com o
ângulo no outro controle (0° a 180°). O tracejado desce da ponta de $\vec{u}$
em ângulo reto com a reta de $\vec{v}$, e uma faixa verde mostra a sombra,
que passa para o outro lado da origem com ângulo obtuso. O painel faz
$\text{sombra} \times \lVert \vec{v} \rVert$ e confere pelas coordenadas.
Props: `initialTheta` (50), `initialB` (5), `caption`.

## PerpTurn

$\vec{u} = (2,\ 3)$ parado; uma cópia gira um quarto de volta até
$(-3,\ 2)$, com a fatia do ângulo crescendo, e o painel acompanha o produto
(13 no começo, 0 no fim, com o quadradinho do ângulo reto). Botão do
contraexemplo $(-2,\ 3)$, tracejado, com produto 5. Sem props além de
`caption`.

## SlopeDirections

Duas retas pela origem com inclinações $m_1$ e $m_2$ (controles de $-3$ a $3$,
passo 0,25) e as setas $(1,\ m_1)$ e $(1,\ m_2)$. O painel faz
$1 + m_1 m_2$ e diz se as retas são perpendiculares. Botões: $(2;\ -0{,}5)$,
$(1;\ -1)$, $(0{,}5;\ 1)$ e “horizontal e vertical”, que troca a segunda reta
pela vertical $(0,\ 1)$. Sem props além de `caption`.

## DotSumLength

O barco da lição de soma: velocidade própria de 8 km/h, correnteza de 6 km/h,
ângulo entre as duas num controle. O paralelogramo tracejado e a soma em
verde. O painel abre $\lVert \vec{u} + \vec{v} \rVert^2 = 64 + 2\,\vec{u}
\cdot \vec{v} + 36$: 10 com 90°, 14 com 0°, 2 com 180°. Props: `initial` (90),
`caption`.

## CableSearch

O problema motivador e a resolução da lição 7.32: estrada pela origem na
direção de (4, 3), galpão em G(2, 9), R\$ 15 mil por km de ramal.

```mdx
<CableSearch />                 {/* a busca, com tabela de tentativas */}
<CableSearch mode="solved" />   {/* a resolução */}
```

| Prop | O que faz |
|---|---|
| `mode` | `'search'` (padrão): o deslizante leva a emenda E pela estrada (de −1 a 10 km do poste, de 0,5 em 0,5); o painel mede o ramal e o custo; "Registrar esta tentativa" guarda o caso numa tabela, com o menor em negrito e o aviso de que a tabela não cobre os pontos entre dois testes. `'solved'`: H(5,6; 4,2) marcado, a sombra de 7 km, o ramal de 6 km e o ângulo reto; o deslizante leva outra emenda Q, e o painel mostra o ramal de Q como a raiz de 6² + (s − 7)² |
| `initial` | posição inicial da emenda, em km do poste (padrão 0 na busca, 5 na resolução) |
| `caption` | **texto simples** |

## ProjectionDrop

Os três passos do gesto, animados: a linha que desce em ângulo reto da ponta
de v até a reta de u; a sombra crescendo da origem até o pé; a marca de ângulo
reto e os rótulos "sombra" e "resto". Botões trocam a vara: (1, 4), (3, 3) e
(−3, 1), este com a sombra atrás da origem.

```mdx
<ProjectionDrop />
<ProjectionDrop u={[4, 2]} initial={[1, 4]} />
```

| Prop | O que faz |
|---|---|
| `u` | o vetor do chão (padrão (4, 2)) |
| `initial` | a vara inicial (padrão (1, 4)) |
| `caption` | **texto simples** |

## ProjectionExplorer

u = (4, 2) parado; v de tamanho 4 fazendo com u o ângulo do deslizante (0° a
180°, de 5 em 5), com botões 30°, 90° e 135°. A sombra encolhe, vira o vetor
nulo em 90° e cai atrás da origem no obtuso.

```mdx
<ProjectionExplorer />
<ProjectionExplorer show="comp" initial={135} />
```

| Prop | O que faz |
|---|---|
| `initial` | ângulo inicial, em graus (padrão 50) |
| `show` | `'sign'` (padrão): o painel liga o sinal de v · u ao lado da sombra. `'comp'`: o rótulo verde vira o número da sombra, e o painel o calcula como ‖v‖ cos θ e como (v · u)/‖u‖ |
| `caption` | **texto simples** |

## ProjectionBuild

Animação em dois movimentos: uma cópia de u encolhe até o unitário; o unitário
estica pelo tamanho da sombra até o pé. O painel faz as duas peças e a conta
única com u · u.

```mdx
<ProjectionBuild />
<ProjectionBuild u={[2, 0]} v={[3, 5]} error box={[-1, 7, -1, 6]} unit={44} />
```

| Prop | O que faz |
|---|---|
| `u`, `v` | os vetores (padrão (4, 2) e (1, 4)) |
| `error` | acrescenta o botão "Mostrar o erro: dividir só uma vez", que desenha (laranja) o tamanho da sombra vezes o próprio u, mais comprido que v |
| `box` | janela `[xMin, xMax, yMin, yMax]`; sem ela, a janela envolve os pontos com folga de 1 |
| `unit` | pixels por unidade (padrão 52) |
| `caption` | **texto simples** |

## ProjectionRuler

A sombra de v (verde) e, logo abaixo da reta, cópias de u (azul) encostadas
uma na ponta da outra, uma por vez; o pedaço que sobra sai tracejado, com o
valor. Com k negativo, as cópias são de −u e vão para trás.

```mdx
<ProjectionRuler />
```

| Prop | O que faz |
|---|---|
| `initial` | caso inicial: 0 = v (2, 9) sobre u (4, 3), k = 1,4; 1 = (1, 4) sobre (4, 2), k = 0,6; 2 = (−4, 3) sobre (2, 1), k = −1. Os três têm botão |
| `caption` | **texto simples** |

## ResidualSlider

v = (1, 4), u = (4, 2). O deslizante escolhe k (0,2 a 1,6, de 0,1 em 0,1); a
seta verde é k u, e o resto (laranja tracejado) vai dela até a ponta de v. Só
em k = 0,6 o resto · u dá zero e a marca de ângulo reto aparece.

```mdx
<ResidualSlider />
<ResidualSlider pythagoras initial={1.2} />
```

| Prop | O que faz |
|---|---|
| `initial` | k inicial (padrão 1,2) |
| `pythagoras` | o painel soma os quadrados dos tamanhos das duas partes e compara com 17, o quadrado do tamanho de v |
| `caption` | **texto simples** |

O deslizante começa em 0,2 de propósito: em k = 0 a "decomposição" v = 0 + v
também satisfaz a soma dos quadrados, sem ângulo reto nenhum, e confundiria.

## ProjectionScale

v = (1, 4) parado; o vetor do chão é c (2, 1), com c no deslizante (−3 a 3, de
0,5 em 0,5). A sombra fica sempre em (2,4; 1,2); o painel mostra o k mudando.
Com c = 0, a figura tira a reta e o painel explica a divisão por zero.

```mdx
<ProjectionScale />
```

| Prop | O que faz |
|---|---|
| `initial` | c inicial (padrão 1) |
| `caption` | **texto simples** |

## PointToLine

A reta (azul) por A na direção u e o ponto P. Animação: a seta de A até P; a
linha que desce de P em ângulo reto; a sombra de AP crescendo a partir de A; o
pé H, o ângulo reto e a distância. Padrão: o exemplo 5 da lição 7.12, reta
y = 2x + 3, A(0, 3), u = (1, 2), P(1, 8), H(2,2; 7,4), d ≈ 1,34.

```mdx
<PointToLine error />
<PointToLine compare caption="..." />
```

| Prop | O que faz |
|---|---|
| `A`, `u`, `P` | a reta e o ponto |
| `box`, `unit` | janela e pixels por unidade (padrão `[-1, 4.6, -0.6, 9.6]` e 44) |
| `lineLabel` | rótulo da reta, em LaTeX (padrão `'y = 2x + 3'`; `null` tira) |
| `error` | botão "Mostrar o erro: projetar o próprio P": a reta pela origem (cinza), a seta da origem até P e o ponto vazado que sai, fora da reta azul |
| `compare` | deslizante de outro ponto Q = A + s u da reta; o painel faz PQ² = PH² + HQ² |
| `caption` | **texto simples** |

## DroneRoutes

Os drones do galpão: A parte de (1, 2) com (2, 1) por segundo, B parte de
(9, 1) com (−1, 2). Janela de 0 a 11 por 0 a 10.

```mdx
<DroneRoutes mode="routes" caption="..." />   {/* o problema motivador */}
<DroneRoutes mode="places" caption="..." />   {/* as rotas se cruzam? */}
<DroneRoutes mode="meeting" caption="..." />  {/* os drones batem? */}
```

| Prop | O que faz |
|---|---|
| `mode` | `'routes'`: cada drone com a seta de um segundo; as rotas tracejadas crescem até a borda (3,5 s), botão "Ver as rotas de novo". `'places'`: dois controles, t (drone A) e s (drone B), de 0 a 4 em meios segundos; rastro sólido de cada drone; o painel avisa quando os dois param no mesmo ponto. `'meeting'`: um controle só, o mesmo t; tracejado cinza entre os drones, diferença em x, em y e distância. Nos dois últimos, pontinhos com os instantes 0 a 4 e um círculo verde no cruzamento |
| `A`, `u`, `B`, `v` | partida e deslocamento por segundo de cada drone |
| `marks` | instantes marcados nas rotas (padrão 0 a 4) |
| `xMin`…`yMax`, `xUnit` | janela |
| `caption` | **texto simples** |

## LineWalker

A caminhada P = A + t·d. Ao aparecer, o ponto dá `steps` passos iguais (uma
seta azul por passo). Depois o controle escolhe t: passo fracionário aparece
como pedaço de seta, passo negativo vai para trás em laranja, com a seta d de
referência em cinza. Botão "Só t ≥ 0" mostra a semirreta.

```mdx
<LineWalker A={[1, 2]} d={[2, 1]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `A`, `d` | partida e diretor |
| `tMin`, `tMax`, `step` | faixa do controle (padrão −2 a 4, de meio em meio) |
| `steps` | passos da animação; também o valor inicial do controle (padrão 3) |
| `initial` | valor inicial do controle, se for outro |
| `marks` | passos marcados com o número embaixo (padrão −1 a 4) |
| `xMin`…`yMax`, `xUnit` | janela |

## LineReach

O teste de pertencer. Dois controles movem um ponto X (coordenadas inteiras).
A seta AX sai em laranja e o diretor d em azul, por cima. O painel calcula
quantos passos cada coordenada pede e diz se combinam. Botão "Guardar este
ponto" monta uma lista dos pontos testados.

```mdx
<LineReach A={[1, 2]} d={[2, 1]} caption="..." />
```

Props: `A`, `d`, `initial` (padrão `[7, 5]`), `xMin`…`yMax`, `xUnit`,
`caption`. Trata o caso X = A e diretores com coordenada zero.

## ParametricShadows

O ponto P anda pela reta e leva duas sombras: azul no eixo x, verde no eixo y.
Na animação (t de 0 a `tEnd`), cada passo inteiro deixa uma marca em cada
eixo. O painel escreve as duas paramétricas com o t do controle.

```mdx
<ParametricShadows A={[1, 2]} d={[2, 1]} caption="..." />
```

Props: `A`, `d`, `tMin`, `tMax` (controle de meio em meio), `tEnd` (padrão 3),
`xMin`…`yMax`, `xUnit`, `caption`.

## SameLineRecipes

Receita azul A + t·d fixa e receita laranja B + t·e escolhida nos botões
("Outro relógio" (5, 4) + t(2, 1), "Outro passo" (1, 2) + t(−4, −2), "Os dois
trocados" (5, 4) + t(−4, −2), "Contraexemplo" (1, 2) + t(1, 2)). Um controle
move P e Q com o mesmo t; pontinhos marcam os passos inteiros das duas
receitas. O painel faz os dois testes (diretores paralelos, partida na reta).

```mdx
<SameLineRecipes A={[1, 2]} d={[2, 1]} caption="..." />
```

Props: `A`, `d`, `initialRecipe` (`'clock'`, `'step'`, `'both'`, `'wrong'`),
`xMin`…`yMax`, `xUnit`, `caption`. As receitas estão fixas no componente,
feitas para a rota (1, 2) + t(2, 1).

## SlopeSteps

Dois controles escolhem o diretor (a, b), inteiros de −3 a 3. A reta passa
por A; os dois primeiros passos aparecem como escadinha (a em azul, b em
verde) e o diretor como seta laranja. O painel dá m = b/a simplificada, ou
avisa que a reta é vertical (a = 0) ou que não há reta (vetor nulo).

```mdx
<SlopeSteps caption="..." />
```

Props: `A` (padrão `[1, 2]`), `initial` (padrão `[2, 1]`), `xMin`…`yMax`,
`xUnit`, `caption`.

## NormalVector

A reta a·x + b·y = k, dois pontos dela movidos por controles (de `step` em
`step` na coordenada x) e o normal n saindo de P₁ com o quadradinho do ângulo
reto. O painel mostra as duas contas que dão k, a diferença zero e o produto
escalar n · P₁P₂ = 0. Botão "Andar na direção de n": o ponto R = P₁ + n sai da
reta.

```mdx
<NormalVector caption="..." />
```

Props: `n` (padrão `[2, 3]`), `k` (padrão 12), `p1Range`, `p2Range`, `step`
(padrão 1,5, para as coordenadas saírem inteiras), `initial` (x de P₁ e de
P₂), `xMin`…`yMax`, `xUnit`, `caption`. Escolha `p1Range` de modo que P₁ + n
caiba na janela.

## NormalSide

P₀ e n fixos; o aluno move P (inteiros). Sombreia o semiplano para onde n
aponta. O painel calcula n · (P − P₀) e diz: zero (na reta), positivo (lado
de n), negativo (outro lado).

```mdx
<NormalSide caption="..." />
```

Props: `P0` (padrão `[3, 2]`), `n` (padrão `[2, 3]`), `initial`, `xMin`…`yMax`,
`xUnit`, `caption`.

## DistanceAlongNormal

A reta a·x + b·y + c = 0 (com b ≠ 0), o ponto P e um ponto A que desliza
pela reta (animação de 5 s: vai de uma ponta à outra da faixa e volta a
`initial`; depois, o controle). Mostra w = AP, o normal n em A, a parte de w
na direção de n (verde, saindo de A), o resto de w (tracejado cinza) e o
tracejado verde de P até o pé H, com ângulo reto. O painel mostra que w · n
não muda.

```mdx
<DistanceAlongNormal caption="..." />
```

Props: `a`, `b`, `c` (padrão 2, −1, 3), `P` (padrão `[1, 8]`), `sRange`
(faixa da coordenada x de A, padrão −1,5 a 2), `initial` (padrão 0),
`xMin`…`yMax`, `xUnit`, `caption`.

## LevelLines

A reta a·x + b·y + c = 0 e as paralelas onde a conta vale múltiplos de |n|
(tracejadas), a 1 de distância uma da outra. O valor de cada paralela fica
escrito ao lado do normal, como numa régua. O aluno move P (inteiros) e o
painel calcula a conta e a distância |conta| ÷ |n|.

```mdx
<LevelLines caption="..." />
```

Props: `a`, `b`, `c` (padrão 3, 4, −7), `base` (ponto da reta onde sai o
normal, padrão `[1, 1]`), `levels` (múltiplos de |n| desenhados, padrão −2 a
6 sem o 0), `initial` (padrão `[4, 5]`), `xMin`…`yMax`, `xUnit`, `caption`.
Funciona melhor com |n| inteiro (3, 4 → 5).

## ClosestOnRoute

A rota A + t·d, um ponto fixo S e o drone no instante t (controle de `step`
em `step`). Tracejado verde do drone até S com a distância; seta d no drone;
quadradinho de ângulo reto no instante do ponto mais perto. Na animação, o
drone voa de t = 0 até esse instante. O painel dá o sinal de (P(t) − S) · d.

```mdx
<ClosestOnRoute caption="..." />
```

Props: `A`, `d`, `S` (padrão `[1, 2]`, `[2, 1]`, `[4, 8]`), `tMax`, `step`
(padrão 0,2, para cair em 2,4), `xMin`…`yMax`, `xUnit`, `caption`.

## SpaceScene

Cena em três dimensões, com a mesma convenção do `Space3D` (y para a direita,
z para cima, x na diagonal para baixo e para a esquerda, encurtado). A
diferença: recebe uma lista de peças, que um componente animado remonta a cada
quadro, e pode girar em torno do eixo z.

O eixo x vai na tela para (−0,5; −0,25) por unidade (no `Space3D` é 0,6 a
210°). Com esses números, (x, y, z) cai no papel em (y − 0,5x; z − 0,25x): os
pontos (0, 2, 3) e (4, 4, 4) coincidem, o que o `DepthTwins` usa.

```mdx
<SpaceScene
  unit={40}
  axes={{max: [4, 5, 4]}}
  frame={[[3, 4, 2]]}
  items={[
    {type: 'arrow', from: [0, 0, 0], to: [3, 4, 2], tone: 1, math: '\\vec{v}'},
    {type: 'point', at: [3, 4, 2], tone: 2},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `items` | lista de peças (abaixo) |
| `view` | giro da cena em torno de z, em graus (padrão 0) |
| `frame`, `frameViews` | pontos que precisam caber e vistas em que precisam caber; o tamanho da figura só depende deles, e não muda enquanto as peças se movem |
| `axes` | `{max: [x, y, z], min: [x, y, z]}`; `null` esconde os eixos |
| `axesOpacity` | apaga os eixos (o `SheetFlatten` usa durante o giro da folha) |
| `unit`, `padding`, `maxWidth`, `axisLabels`, `caption` | escala, margem, largura máxima, nomes dos eixos, legenda |

Peças (`type`): `line` (`from`, `to`, `dashed`, `dotted`, `guide`, `width`),
`arrow` (`from`, `to`), `point` (`at`, `r`), `poly` (`pts`, `fill`, `stroke`),
`right` (marca de ângulo reto: `at`, direções `a` e `b`, `size`), `arc` (arco
de ângulo: `at`, `a`, `b`, `r`, `labelR`), `label` (`at`, `math`). Toda peça
aceita `tone`, `opacity` e um rótulo `math` com `dx`, `dy`, `anchor`, `size`.

Funções exportadas: `project`, `turn`, `add`, `sub`, `times`, `dot`, `norm`,
`cross`, `lerp`, `arcPoints`, `pointBox(p)` (a caixa do ponto, como no
`Space3D`), `fullBox(a, b)` (as 12 arestas tracejadas), `num`, `tex`, `triple`
(terna na notação da casa).

Cuidado próprio: a marca de ângulo reto é desenhada no espaço, então sai como
paralelogramo em perspectiva. Use-a junto de um polígono pintado (o triângulo
do ângulo), para o aluno ler o canto.

## SpaceWalk

Animação do endereço: o ponto anda x, depois y (no chão), depois sobe z,
deixando os três trechos verdes (as arestas da caixa). Botões trocam o ponto.

```mdx
<SpaceWalk presets={[[3, 4, 2], [2, 4, 3], [2, 3, -1]]} />
<SpaceWalk showWhere presets={[[0, 0, 3], [3, 0, 0], [3, 4, 0], [0, 3, 2]]} />
```

| Prop | O que faz |
|---|---|
| `presets` | lista de ternas inteiras (os botões) |
| `initial` | índice do ponto inicial |
| `showWhere` | o painel diz se o ponto está num eixo, no chão ou numa parede |

## DepthTwins

P(0, 2, 3) e Q(4, 4, 4) caem no mesmo lugar do papel. Botões mostram a caixa
de cada um; o deslizante gira a cena (−40° a 40°) e separa os dois. Sem props
além de `caption`.

## FloorThenUp

Pitágoras duas vezes com os números do drone (3, 4, 12): catetos 3 e 4 com
ângulo reto, diagonal do chão 5; depois a vertical 12 com ângulo reto em S e
a hipotenusa 13. O painel mostra as duas contas. `stages={1}` para só a etapa
do chão.

## PoleSquare

Um esquadro em pé, com um lado no poste vertical e outro no chão, dá uma volta
em torno do poste e termina apontando para a origem. Sem props além de
`caption`.

## BoxDiagonalExplorer

Caixa com cantos A e A + (a, b, c): o caminho verde pelas arestas e a seta
azul pela diagonal; o painel compara a + b + c com √(a² + b² + c²).

```mdx
<BoxDiagonalExplorer />
<BoxDiagonalExplorer from={[1, 2, 3]} initial={[2, 3, 6]} sliders={false} names={['A', 'B']} />
```

| Prop | O que faz |
|---|---|
| `from` | canto de saída (padrão a origem) |
| `initial` | arestas (a, b, c) |
| `sliders`, `max` | deslizantes de 0 a `max` (padrão 6) |
| `names` | nomes dos dois cantos (padrão O e P) |

## SpaceVectorSlide

A seta de A(1, 3, 0) até B(3, 6, 6) e a cópia que desliza até a origem,
terminando em (2, 3, 6). Botão para comparar com (2, 3, −6), de mesmo módulo.

## SpaceTipToTail

u = (0, 2, 1) e, da ponta dele, v = (3, 1, −1); a soma (3, 3, 0) volta ao
chão. Botão "Mostrar 2u".

## SheetFlatten

u e v saem da origem; o triângulo O, ponta de u, ponta de v vira uma folha
verde, que gira como objeto rígido (rotação de Rodrigues) até o plano yz, que
sai sem perspectiva. No fim: θ, ‖u‖, ‖v‖, ‖u − v‖. O painel faz a conta dos três
lados e do cosseno. Dois pares: (1, 2, 2) e (2, −1, 3) (θ ≈ 57,7°), e (1, 1, 0)
e (0, 1, 1) (60°, triângulo equilátero).

## CubeAngles

Cubo de aresta 1 com um canto na origem; botões escolhem pares de setas
(arestas, diagonal do chão, diagonal do cubo, diagonais de face). Arco do
ângulo, ou marca de ângulo reto quando o produto é zero. Prop `pairs` para
trocar a lista: `[{name, u, v}]`.

## DroneFlight

`mode="intro"`: o drone voa de O até P(3, 4, 12), com as três medidas e "? m".
`mode="solved"`: sombra 5, subida 12 com ângulo reto em S, voo 13 e θ ≈ 67,4°.

## Auxiliares dos componentes de vetores

Funções sem desenho, importadas pelos componentes do Módulo 8. Use-as num
componente novo de vetor em vez de reescrever as contas e a formatação.

| Arquivo | O que tem |
|---|---|
| `mathviz/vectorArc.js` | `polar`, `angleOf` (ângulo de 0° a 360°), `wedge` (arco de ângulo), `edgePoint`, `dec`/`decText` (vírgula decimal), `pairTex` (par na notação da casa) |
| `mathviz/projection.js` | `dot`, `add`, `sub`, `times`, `norm`, `lerp`, `kOf` (fator da projeção), `rightAngle` (marca de ângulo reto), `clipLine` (reta cortada na janela), `num`/`par`/`pair` (números e pares formatados) |
| `mathviz/lineParam.js` | `at(A, d, t)` (ponto da reta), `windowRange`, `rightAngleMark`, `signed`, e as mesmas `add`/`sub`/`dot`/`norm` |
| `VectorSumKit/index.js` | `pairMath` (ponto e vírgula quando alguma coordenada tem vírgula), `signedMath`, `plainNumber` |

## GenreBars

Figuras da lição `algebra-linear/vetores-com-muitas-coordenadas`. Os dados
(quatro clientes, cinco gêneros) e as contas ficam em
`GenreBars/clientes.js`, compartilhado com `GenrePlanePicker`,
`CoordLengthSpiral`, `PairSheet` e `CauchyParabola`: Paula
$(6, 1, 0, 4, 3)$, Gustavo $(12, 2, 0, 8, 6)$, Carla $(3, 3, 4, 1, 2)$, Davi
$(0, 5, 4, 0, 1)$. Paula e Gustavo dividem o tom 1 (mesmo gosto).

```mdx
<GenreBars mode="clients" caption="..." />
<GenreBars mode="row" caption="..." />
<GenreBars mode="sum" cases={['soma', 'dobro', 'media', 'falta']} initial="soma" caption="..." />
<GenreBars mode="diff" pairs={[['Paula', 'Carla'], ['Paula', 'Gustavo']]} caption="..." />
<GenreBars mode="normalize" clients={['Paula', 'Gustavo', 'Carla']} caption="..." />
```

| Prop | O que faz |
|---|---|
| `mode` | `'clients'`: quatro perfis de barras horizontais (2 × 2); uma cópia tracejada das barras da Paula estica para o dobro e cai sobre as do Gustavo. `'row'`: a linha da tabela desce e vira a lista $\vec{p} = (6, 1, 0, 4, 3)$ com índices $p_1 \ldots p_5$ e uma barra por posição; o botão troca as duas primeiras posições (sai outra cliente). `'sum'`: as barras do segundo vetor chegam pela direita e se encostam nas do primeiro, gênero por gênero; o número no fim é o total. `'diff'`: as barras de dois clientes em cada gênero (em cima e embaixo), o traço verde da diferença e a conta com sinal; o painel faz $\vec{u} - \vec{v}$ e a distância. `'normalize'`: cada perfil dividido pelo próprio módulo; Paula estica, Gustavo encolhe, e os dois terminam iguais |
| `cases`, `initial` | só em `'sum'`: quais botões aparecem entre `'soma'` (Paula + Carla), `'dobro'` (Paula + cópia da Paula = Gustavo), `'media'` (soma que encolhe para a metade) e `'falta'` (lista de 4 números: o “?” sem par) |
| `pairs` | só em `'diff'`: pares de nomes de clientes nos botões |
| `clients` | só em `'normalize'`: os perfis lado a lado (padrão Paula, Gustavo, Carla) |
| `caption` | legenda (texto simples) |

## GenrePlanePicker

O recorte de duas das cinco colunas: os quatro clientes como setas do plano
(`CartesianPlane`), com o par de gêneros escolhido nos botões (ação e
comédia, ação e terror, comédia e drama, terror e documentário, drama e
documentário). A seta do Gustavo é tracejada e fica sob a da Paula, sempre na
mesma reta. O painel dá as coordenadas do recorte e o ângulo entre Paula e
Carla naquele recorte, que muda de um recorte para outro. No recorte de ação
e terror o Davi é o vetor nulo (ponto na origem). Os deslocamentos dos
rótulos estão acertados à mão em `CUTS`.

```mdx
<GenrePlanePicker />
```

| Prop | O que faz |
|---|---|
| `initial` | índice do recorte inicial (padrão 0, ação e comédia) |
| `caption` | substitui a legenda padrão |

## CoordLengthSpiral

O módulo de um vetor de $n$ coordenadas como Pitágoras repetido. A primeira
coordenada é uma perna deitada; cada coordenada seguinte é uma perna nova
(laranja) em ângulo reto com a hipotenusa anterior, e a hipotenusa nova
(azul) mede a raiz da soma dos quadrados até ali. As hipotenusas antigas
ficam tracejadas; coordenada zero não acrescenta perna. A escala se ajusta a
cada vetor. O botão “Comparar com as pernas em fila” põe as pernas uma depois
da outra numa linha, contra o módulo (erro de somar as coordenadas).

```mdx
<CoordLengthSpiral />
<CoordLengthSpiral presets={['paula', 'diferenca']} initial="diferenca" compare={false} />
```

| Prop | O que faz |
|---|---|
| `presets` | botões entre `'plano'` (3, 4), `'espaco'` (3, 4, 12), `'paula'` (6, 1, 0, 4, 3), `'uns'` (1, 1, 1, 1) e `'diferenca'` (3, −2, −4, 3, 1); padrão os quatro primeiros |
| `initial` | vetor inicial (padrão `'paula'`) |
| `compare` | `false` esconde o botão das pernas em fila |
| `caption` | legenda |

## PairSheet

A folha plana de dois vetores de cinco coordenadas, desenhada só com os dois
módulos e o ângulo $\theta$ da fórmula do cosseno: o primeiro deitado, o
segundo girado de $\theta$. A animação desenha as setas, o arco e o tracejado
entre as pontas. O painel faz o produto escalar, os módulos, o cosseno e o
ângulo, e compara a distância medida na folha com a da conta das cinco
diferenças (iguais). Com ângulo zero (Paula e Gustavo), as setas ficam na
mesma reta e a distância vira uma cota embaixo.

```mdx
<PairSheet pairs={[['Paula', 'Carla'], ['Carla', 'Davi']]} />
<PairSheet pairs={[['Paula', 'Gustavo'], ['Paula', 'Carla'], ['Paula', 'Davi']]} initial={0} />
```

| Prop | O que faz |
|---|---|
| `pairs` | pares de nomes de clientes (de `clientes.js`), um botão por par |
| `initial` | índice do par inicial |
| `caption` | legenda |

## CauchyParabola

A desigualdade de Cauchy-Schwarz como parábola: $f(t) = \lVert \vec{u} -
t\vec{v} \rVert^2$ em `CartesianPlane`, com o deslizante de $t$ (de −0,5 a
1,5). O painel mostra o vetor $\vec{u} - t\vec{v}$, a soma dos quadrados dele,
a expressão $c + bt + at^2$ e o discriminante. Botões: Paula e Carla
(discriminante −5828, a curva fica acima do eixo, mínimo ≈ 37,36) e Paula e
Gustavo (discriminante 0, a curva encosta no eixo em $t = 1/2$: caso da
igualdade).

```mdx
<CauchyParabola />
```

| Prop | O que faz |
|---|---|
| `initial` | 0 (Paula e Carla) ou 1 (Paula e Gustavo) |
| `caption` | substitui a legenda padrão |

## DiagonalDims

O ângulo entre a diagonal $(1, 1, \ldots, 1)$ e o eixo $\vec{e}_1$ com $n$
coordenadas, $\cos\theta = 1/\sqrt{n}$, desenhado na folha dos dois vetores
normalizados, com o tracejado de 90°. O deslizante percorre n = 2, 3, 4, 5,
10, 20, 50, 100, 1 000, 10 000 e 1 000 000.

```mdx
<DiagonalDims caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | índice inicial na lista de n (padrão 0, n = 2) |
| `caption` | legenda |

## MatrixKit

Auxiliares sem figura, importados pelos componentes `Matrix*` da lição 11.3.
Use-os num componente novo de matriz em vez de reescrever as peças.

| Exportação | O que faz |
|---|---|
| `Cell` | uma casa de tabela com número em KaTeX: `{x, y, w, h, math, tone, fill, strong, dashed, halo, solid, opacity, fontSize}`. `fill` pinta o fundo com o tom (claro); `strong` engrossa a borda; `halo` põe fundo no número (para uma linha que passa por cima); `solid` põe fundo opaco na casa inteira |
| `WideMath` | fórmula longa numa linha só dentro do SVG, ancorada pela esquerda, com largura dada (`{x, y, math, width, fontSize, tone}`). O `SvgMath` limita a caixa a 260 px e quebrava contas compridas em duas linhas |
| `Brackets` | colchetes de matriz em volta de um retângulo `{x0, y0, x1, y1, tone}` |
| `num`, `factor`, `plain` | número em LaTeX com vírgula decimal; o mesmo entre parênteses quando negativo, para fator de multiplicação; o mesmo em texto comum, com sinal de menos tipográfico |
| `pairTex`, `sumTex`, `dotTex` | vetor deitado na notação da casa, $(3,\ 4)$; soma de parcelas com sinais; a conta de um produto escalar por extenso |
| `mix`, `toneVar` | interpolação linear; cor de um tom |

## MatrixStoreQuestions

Problema motivador da 11.3. A planilha de pedidos (lojas nas linhas, produtos
nas colunas, preços em cima). A animação percorre as linhas, uma loja de cada
vez, e põe um “?” na coluna de totais; depois acende a coluna de um produto,
troca o preço dele (R\$ 10 vira R\$ 11) e põe um “?” na coluna de aumentos.

```mdx
<MatrixStoreQuestions caption="..." />
```

| Prop | O que faz |
|---|---|
| `matrix`, `rowNames`, `colNames`, `prices` | a planilha (padrão: as três lojas e os quatro produtos da 11.3) |
| `changed` | índice (a partir de 0) da coluna cujo preço sobe 1 (padrão 1, o queijo) |
| `caption` | legenda |

## MatrixTable

A matriz como tabela. Ao entrar na tela, conta as linhas (1, 2, 3) e depois as
colunas (1, 2, 3, 4) e escreve “3 linhas × 4 colunas”. Depois, dois
deslizantes escolhem a linha $i$ (azul) e a coluna $j$ (laranja); a casa do
cruzamento (verde) é $a_{ij}$, e o painel a escreve com o nome da linha e da
coluna. Os botões de atalho (padrão $a_{23}$ e $a_{32}$) mostram que a ordem
do índice muda a casa.

```mdx
<MatrixTable
  matrix={[[3, 2, 5, 4], [10, 0, 20, 6], [1, 5, 2, 3]]}
  rowNames={['Centro', 'Bairro', 'Shopping']}
  colNames={['café', 'queijo', 'pão', 'leite']}
/>
```

| Prop | O que faz |
|---|---|
| `matrix` | a matriz, por linhas |
| `rowNames`, `colNames` | nomes opcionais das linhas e colunas (texto curto) |
| `entry` | letra da entrada (padrão `'a'`) |
| `initial`, `presets` | casa inicial `[i, j]` (a partir de 1) e botões de atalho |
| `caption` | legenda |

## MatrixColumnVector

Um vetor deitado e o mesmo vetor em pé. Uma cópia de cada coordenada desce
até uma faixa livre embaixo, anda para a direita e sobe até a sua casa na
coluna, na mesma ordem (o caminho não passa por cima de nenhuma outra
coordenada). O nome de cada coordenada aparece ao lado quando ela chega.
Quadro final: as duas escritas com um sinal de igual.

```mdx
<MatrixColumnVector vector={[4, 10, 2, 5]} names={['café', 'queijo', 'pão', 'leite']} name="\vec{p}" />
```

| Prop | O que faz |
|---|---|
| `vector`, `names` | as coordenadas e o nome de cada uma |
| `name` | nome do vetor em LaTeX (padrão $\vec{p}$) |
| `caption` | legenda |

## MatrixVectorReadings

O produto de matriz por vetor pelas duas leituras.

- **Por linhas**: a matriz, o vetor em pé e o resultado. Cada linha acende
  (azul) com o vetor (laranja); na primeira linha os pares se encontram um de
  cada vez. A conta de cada linha é escrita embaixo, e o número vai para a
  coordenada da linha no resultado (verde).
- **Por colunas**: cada coluna recebe o seu peso (laranja, em cima), é
  multiplicada e desce para a segunda fileira; no fim, as colunas
  multiplicadas são somadas (verde).

No modo `'both'` os dois painéis ficam lado a lado (empilhados no celular),
animam juntos e têm botões para rever só um deles. Com `sliders`, o aluno muda
coordenadas do vetor e o painel escreve o resultado novo como o resultado
inicial mais cada coluna cujo peso mudou, vezes a mudança.

```mdx
<MatrixVectorReadings mode="rows" matrix={[[2, 1], [1, 3]]} vector={[3, 1]} matrixName="B" />
<MatrixVectorReadings mode="both" matrix={[[3, 2, 5, 4], [10, 0, 20, 6], [1, 5, 2, 3]]} vector={[4, 10, 2, 5]}
  rowNames={['Centro', 'Bairro', 'Shopping']} colNames={['café', 'queijo', 'pão', 'leite']} vectorName="\vec{p}" unit="reais" />
<MatrixVectorReadings mode="columns" matrix={...} vector={[4, 10, 2, 5]} sliders={[0, 1, 2, 3]} sliderRange={[0, 15]}
  sliderNames={['Preço do café (R$)', 'Preço do queijo (R$)', 'Preço do pão (R$)', 'Preço do leite (R$)']} />
```

| Prop | O que faz |
|---|---|
| `matrix`, `vector` | a matriz (por linhas) e o vetor; o número de colunas tem que ser o tamanho do vetor |
| `mode` | `'rows'`, `'columns'` ou `'both'` (padrão) |
| `rowNames`, `colNames` | nomes opcionais (as linhas só aparecem no painel por linhas; com nomes, as contas embaixo começam pelo nome) |
| `matrixName`, `vectorName`, `resultName` | rótulos em LaTeX (padrão $A$, $\vec{x}$ e $A\vec{x}$) |
| `sliders`, `sliderRange`, `sliderNames` | índices (a partir de 0) das coordenadas editáveis, alcance inteiro e rótulos dos controles |
| `unit` | unidade citada no painel do modo `'both'` |
| `caption` | legenda |

Tamanho testado: até $3 \times 4$ com números de até dois algarismos. Matriz
mais larga pede células menores (`CW` no código).

## MatrixColumnsPlane

A leitura por colunas de uma matriz $2 \times 2$ no plano. As colunas são duas
setas; o vetor $\vec{x} = (a,\ b)$ diz quantas cópias de cada uma, encadeadas
ponta com cauda (azul, depois laranja). A seta verde vai até $A\vec{x}$. O
painel faz a conta pelas duas leituras. Botões com vetores prontos, incluindo
$(1,\ 0)$ e $(0,\ 1)$, que devolvem uma coluna. Ao entrar na tela, monta o
vetor inicial seta por seta.

```mdx
<MatrixColumnsPlane />
```

| Prop | O que faz |
|---|---|
| `matrix` | matriz $2 \times 2$ por linhas (padrão a do robô, `[[2, 1], [1, 3]]`) |
| `name` | letra da matriz no rótulo (padrão `B`) |
| `initial`, `range`, `presets` | vetor inicial, alcance inteiro dos pesos (a janela se ajusta a ele) e botões |
| `intro` | `false` desliga a montagem animada |
| `caption` | troca a legenda |

## MatrixShapeCheck

Dimensões compatíveis. Três deslizantes (linhas e colunas da matriz,
coordenadas do vetor, de 1 a 4). A primeira linha da matriz (azul) se levanta
e encosta no vetor (laranja), entrada com coordenada; o que sobra sem par fica
tracejado, com “sem par”. Se tudo faz par, aparece o resultado (verde) com
uma coordenada por linha. Anima a cada mudança.

```mdx
<MatrixShapeCheck />
```

| Prop | O que faz |
|---|---|
| `initial` | `[m, n, k]`: linhas, colunas, coordenadas do vetor (padrão `[2, 3, 2]`, o contraexemplo) |
| `presets` | botões `[m, n, k]` |
| `caption` | legenda |

## MatrixEntrywise

Duas fileiras: $A + B$ e $kA$, casa por casa. Uma casa de cada vez acende nas
matrizes de entrada (azul e laranja) e o resultado aparece na mesma posição
(verde).

```mdx
<MatrixEntrywise a={[[1, 4], [0, -2]]} b={[[3, 1], [5, 2]]} k={3} />
```

| Prop | O que faz |
|---|---|
| `a`, `b` | as duas matrizes (mesmo tamanho) |
| `k` | o número da segunda fileira |
| `caption` | legenda |

## MatrixTranspose

À esquerda a matriz original, com cada linha numa cor (até três linhas
distintas: a cor repete a partir da quarta) e a diagonal tracejada.
“Transpor”: uma linha de cada vez acende na original, e os números dela
aparecem como a coluna de mesmo número da tabela da direita (a linha 1 vira a
coluna 1; os números da diagonal são os mesmos nas duas). As casas não voam
de uma tabela à outra de propósito: os caminhos se cruzariam e um número
passaria por cima de outro. “Girar um quarto de volta”: uma cópia gira
inteira no sentido horário, como uma folha (a linha 1 vira a última coluna).
Os dois resultados têm o mesmo formato e números em casas diferentes.

```mdx
<MatrixTranspose matrix={[[3, 2, 5, 4], [10, 0, 20, 6], [1, 5, 2, 3]]} />
```

| Prop | O que faz |
|---|---|
| `matrix` | a matriz, por linhas |
| `name` | letra no título (padrão `A`) |
| `initialKind` | `'transpose'` (padrão) ou `'rotate'` |
| `caption` | legenda |

## NeuralLayerMatrix

Uma camada $\vec{y} = W\vec{x} + \vec{b}$ desenhada como neurônios. Entradas
à esquerda, neurônios à direita; as setas de cada neurônio têm a cor dele e
trazem os pesos da sua linha de $W$ (peso 0 tracejado). Na animação, cada
neurônio acende as suas setas, escreve a conta (produto escalar mais viés) e
a saída. Deslizantes mudam as entradas; o painel escreve $W\vec{x} + \vec{b}$
com matrizes e, quando uma entrada muda, a saída nova como a inicial mais a
coluna daquela entrada vezes a mudança.

```mdx
<NeuralLayerMatrix />
```

| Prop | O que faz |
|---|---|
| `weights`, `bias`, `input` | $W$ (por linhas), $\vec{b}$ e a entrada inicial (padrão a camada da 11.3, saída $(9,\ 2)$) |
| `range` | alcance inteiro dos deslizantes das entradas (padrão de $-2$ a $4$) |
| `caption` | legenda |

Desenho pensado para 3 entradas e 2 neurônios; com mais, os rótulos dos pesos
podem se aproximar.

## SystemSnackPlan

O problema motivador da 11.4. Três deslizantes (porções de 0 a `max`) e uma
barra por nutriente, com o traço da meta. A barra fica verde na meta, azul
abaixo e laranja acima. O painel escreve a conta de cada nutriente e quantas
metas foram atingidas; “Anotar esta tentativa” guarda até 8 tentativas numa
tabela.

```mdx
<SystemSnackPlan caption="..." />
<SystemSnackPlan initial={[2, 3, 2]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `foods` | `[{name, per: [proteína, carboidrato, gordura]}]` (padrão: iogurte, granola, castanhas da 11.4) |
| `nutrients`, `targets` | nomes e metas (padrão 45, 90, 55) |
| `initial`, `max` | porções iniciais e máximo do deslizante |

## SystemLines

Duas ou três equações `[a, b, c]` (para ax + by = c) desenhadas no
`CartesianPlane`, uma cor por equação, com o rótulo de cada reta posto
automaticamente perto da borda (ajustável). Com duas equações, o painel diz
se há um ponto comum (marcado em verde), se são paralelas ou se são a mesma
reta (a segunda sai tracejada). Com três, diz se as três passam pelo mesmo
ponto ou lista os três pontos de cada par (triângulo).

```mdx
<SystemLines
  eqs={[[1, 1, 5], [2, -1, 1]]}
  slider={{row: 2, a: [-3, 4, 1], c: [-8, 10, 1]}}
  echelon
  presets={[{label: 'Paralelas: −x − y = −2', eqs: [[1, 1, 5], [-1, -1, -2]]}]}
  window={{xMin: -2, xMax: 7, yMin: -3, yMax: 7}}
/>
```

| Prop | O que faz |
|---|---|
| `eqs` | equações iniciais, coeficientes inteiros |
| `slider` | `{row, a: [min, max, step], c: [...]}`: deslizantes do coeficiente do x e do número depois do igual da equação `row` |
| `presets` | botões `{label, eqs}` que trocam o sistema inteiro |
| `echelon` | (duas equações, primeiro coeficiente diferente de zero) a matriz aumentada antes e depois de zerar o número embaixo do primeiro pivô, e a leitura da última linha |
| `labelPlaces` | por equação, `{f, side, dx, dy}`: fixa a fração do trecho visível (`f`) ou o lado (`side`, 1 ou −1). Sem isso, o componente testa posições ao longo da reta, dos dois lados, com âncoras e distâncias diferentes, e fica com a caixa mais longe das outras retas, dos eixos e dos números, dos pontos e dos rótulos já postos; caixa cruzada pela própria reta é descartada. O rótulo do ponto de encontro também escolhe entre seis posições |
| `window`, `xUnit` | janela e escala |

Exporta também `eqTex([a, b, c])`, a equação em LaTeX.

## SystemAugmented

As equações escritas por extenso (cada incógnita na sua coluna) viram a
matriz aumentada: letras, sinais de mais e iguais se apagam, os números
deslizam para as colunas, surgem os colchetes, a barra laranja e o nome das
colunas. Coeficiente 0 (incógnita faltando) surge como 0. Botões “Guardar só
os números” e “Voltar para as equações” (animação ao contrário).

```mdx
<SystemAugmented rows={[[10, 5, 5, 45], [10, 20, 5, 90], [5, 5, 15, 55]]} rowNames={['proteína', 'carboidrato', 'gordura']} />
```

Props: `rows` (inteiros), `vars` (padrão x, y, z), `rowNames`, `resultName`.

## SystemRowOps

Matriz aumentada 2 × 3 (cada linha na cor da sua reta, com a equação ao
lado) e as duas retas no plano, lado a lado (empilhadas no celular).

- `mode="ops"`: botões “Trocar as linhas”, “Multiplicar a linha 2 por 3”,
  “Tirar da linha 2 duas vezes a linha 1”, “Multiplicar a linha 2 por 0” e
  “Desfazer”. Cada operação parte do sistema original; as retas são
  interpoladas pelos coeficientes, então a reta gira em volta do cruzamento.
  Multiplicar por 0 apaga a reta, marca pontos da outra reta e o par (1, 4)
  como solução criada, e não pode ser desfeita. Ao entrar na tela, faz a
  terceira operação (quadro final: y = 3 com a reta antiga tracejada).
- `mode="slider"`: L2 ← L2 + kL1 com k de −3 a 3; passeio inicial 0 → 1 → −2
  (vertical x = 2, depois horizontal y = 3). O painel confere o ponto na
  equação nova.

Props: `eqs` (padrão x + y = 5 e 2x − y = 1), `point` (o cruzamento, padrão
(2, 3)), `window`, `xUnit`, `caption`. Os textos dos botões e do painel do
modo `ops` são os do sistema padrão.

## SystemElimination

O escalonamento de uma matriz aumentada animado passo a passo, com frações
exatas (`./frac.js`). Em cada passo: a linha que muda pintada de laranja, a
linha que empresta contornada de azul (tracejado), a operação escrita à
direita, os números antigos dando lugar aos novos; numa troca, as linhas
trocam de altura e uma seta dupla liga as duas. No fim, a escada tracejada
verde passa embaixo dos pivôs (em caixas) e a região de zeros fica sombreada.
Botões: “Ver tudo de novo”, “Voltar ao início” e “Próximo passo”. O painel
mostra o texto e a conta de cada passo.

```mdx
<SystemElimination
  start={[[1, 2, 1, 7], [2, 5, 1, 13], [-1, 0, 3, 3]]}
  steps={[
    {ops: [{op: 'add', row: 2, from: 1, k: -2}], text: '...', calc: '2 - 2 \\times 1 = 0'},
    {ops: [{op: 'swap', rows: [1, 3]}], text: '...'},
    {ops: [{op: 'scale', row: 1, k: [1, 5]}], text: '...'},
  ]}
  endText="..."
/>
```

| Prop | O que faz |
|---|---|
| `start` | linhas da matriz aumentada (inteiros) |
| `steps` | `[{ops, text, calc}]`; um passo pode ter várias operações (ex.: zerar duas linhas), mas uma troca vai sozinha no passo |
| `vars` | cabeçalho das colunas (padrão x, y, z e nada sobre a coluna depois da barra) |
| `startText`, `endText` | painel antes do primeiro passo e depois do último |
| `staircase` | `false` desliga a escada final |

`SystemElimination/frac.js` (sem desenho): frações `fr`, `toFr`, `add`, `sub`,
`mul`, `div`, `neg`, `texFr`, `plainFr`, `applyOp` (operação elementar),
`opTex` (a operação em LaTeX, como `L_2 \leftarrow L_2 - 2L_1`) e `leadCol`
(coluna do primeiro número diferente de zero). Usado também por
`SystemEchelon`, `SystemLines` e `SystemPivotCount`.

## SystemEchelon

Confere se uma matriz está na forma escalonada: o primeiro número diferente
de zero de cada linha circulado, o tracejado ligando esses números. Escada
que desce sempre para a direita sai verde (“escalonada”); o degrau que volta
para a esquerda, ou a linha de zeros acima de outra, sai em laranja, e o
painel diz qual regra falhou.

```mdx
<SystemEchelon matrices={[{name: 'Escalonada', rows: [[1, 2, 1, 7], [0, 1, -1, -1], [0, 0, 6, 12]]}, {name: 'A escada volta', rows: [[1, 1, 1, 4], [0, 0, 1, 3], [0, 2, 1, 5]]}]} />
```

## SystemBackSub

Substituição de trás para a frente em quadros: cada quadro troca uma linha
(pintada), e uma seta verde sobe da linha de onde vêm os valores. O quadro
final tem a conta inteira.

```mdx
<SystemBackSub frames={[
  {lines: ['x + 2y + z = 7', '\\phantom{x + 2}y - z = -1', '\\phantom{x + 2y + {}}6z = 12'], note: '...'},
  {lines: [..., '\\phantom{x + 2y + {}}6z = 12 \\quad\\text{então}\\quad z = 2'], hl: 2, note: '...'},
  {lines: [...], hl: 1, from: [2], note: '...'},
]} />
```

Use `\phantom{...}` no começo das linhas para alinhar a escada.

## SystemFreeVariable

O deslizante escolhe o valor t da variável livre; barras horizontais mostram
x, y e z (com o zero no meio). O painel escreve as contas de trás para a
frente e confere a lista em cada equação original. Passeio inicial do t
(1 → −1 → 3 → 1).

```mdx
<SystemFreeVariable
  rows={[[1, 2, 1, 4], [2, 5, 4, 11], [3, 7, 5, 15]]}
  solution={[[-2, 3], [3, -2], [0, 1]]}
  freeIndex={2}
  steps={[{v: 'z', tex: 't'}, {v: 'y', tex: '3 - 2t'}, {v: 'x', tex: '-2 + 3t'}]}
/>
```

`solution`: cada incógnita como `[c0, c1]`, isto é, c0 + c1 t. `tRange`
(padrão −2 a 4, passo 0,5).

## SystemPivotCount

A matriz aumentada e a sua forma escalonada (eliminação automática, com
frações exatas), pivôs em caixas verdes, a linha 0 = c marcada em laranja
depois da barra. Um deslizante muda o número depois do igual de uma linha e
botões alternam um coeficiente dessa linha. O painel lista as operações, o
número de pivôs (o posto), o desfecho e a solução (única ou com parâmetro t;
no máximo uma variável livre).

```mdx
<SystemPivotCount
  rows={[[1, 2, 1, 4], [2, 5, 4, 11], [3, 7, 5, 15]]}
  vary={{row: 3, col: 2, options: [5, 6], k: [10, 20, 1]}}
/>
```

## PaintMix

A loja de tintas da lição 11.5. Três barras, uma por pigmento (ciano, magenta,
amarelo). Cada barra empilha a parte que vem de cada base (azul P, laranja Q,
verde R), com altura “litros × gramas por litro”: a altura total é uma
coordenada da combinação linear. Um deslizante por base (litros). Com
`targets`, os tracejados marcam o alvo escolhido nos botões, o painel diz
quantos gramas faltam ou sobram de cada pigmento e guarda as receitas que
acertaram. Com `pour`, despeja a receita litro a litro ao entrar na tela.

```mdx
<PaintMix
  targets={[
    {name: 'verde-musgo', at: [4, 5, 6]},
    {name: 'laranja-queimado', at: [1, 0, 1]},
  ]}
/>

<PaintMix pour={[2, 3, 0]} targets={[{name: 'verde-musgo', at: [4, 5, 6]}]} />
```

| Prop | O que faz |
|---|---|
| `names` | bases usadas, entre `P`, `Q`, `R` e `S` (padrão `['P', 'Q', 'R']`); as fórmulas estão em `PaintMix/bars.jsx` |
| `max`, `step` | limite e passo dos deslizantes, em litros (padrão 3 e 0,5) |
| `maxG` | altura do eixo, em gramas (padrão 20) |
| `initial` | litros iniciais |
| `pour` | receita despejada na entrada (também vira o estado inicial) |
| `targets` | `[{name, at: [c, m, a]}]`; com mais de um, aparecem botões |
| `caption` | troca a legenda |

`PaintMix/bars.jsx` exporta `BASES`, `PIGMENTS`, `mix`, `GramAxis`,
`StackBar` (barra empilhada; `y0` em cada pedaço força a altura de partida,
para animações) e `TotalLabel`, usados também pelo `PaintSwap`.

## PaintSwap

A dependência como “uma base sobra”. À esquerda, a lata p + q + r, parada. À
direita, a mesma lata, e a animação faz a troca em dois passos: o pedaço verde
de cada barra (1 litro de R) se divide no pigmento de 1 litro de P e 2 de Q e
muda de cor; depois os pedaços da mesma cor se juntam. Nenhuma altura muda em
nenhum quadro; no fim, a direita é 2p + 3q, com 4, 5 e 6 g como a esquerda. O
painel narra o passo e mostra a conta. Sem props além de `caption`.

```mdx
<PaintSwap />
```

## SpanCombo

Combinação linear no plano com um deslizante por vetor (2 ou 3 vetores). A
ponta é desenhada como caminho ponta com cauda (a·u em azul, b·v em laranja,
c·w em verde) e a seta da origem até a ponta (verde com dois vetores,
tracejada cinza com três; com três vetores, cada vetor aparece também em tom claro a partir da origem). Cada posição da ponta deixa um ponto de rastro. Com
dois vetores, a figura testa ao entrar uma grade de receitas de meio em meio
(`sweep`): não paralelos enchem um paralelogramo inclinado, com a malha das
receitas inteiras tracejada; paralelos caem todos na faixa verde da reta.
Desenha num plano próprio (`SpanCombo/plane.jsx`), que recorta setas e malhas
pela janela.

```mdx
<SpanCombo
  initial={[1, 1]}
  targets={[{name: 'A', at: [4, 4], label: 'A\\ (4,\\ 4)', dx: 34, dy: -14}]}
/>

<SpanCombo
  vectors={[{v: [2, 1], name: '\\vec{u}'}, {v: [1, 3], name: '\\vec{v}'}, {v: [1, -2], name: '\\vec{w}'}]}
  ranges={[[-1, 1], [-1, 1], [-1, 1]]} step={0.5} initial={[1, 0, 0]}
  zeroHunt removable={2} sweep={false}
  window={{xMin: -4.5, xMax: 4.5, yMin: -6.5, yMax: 6.5}} unit={26}
/>
```

| Prop | O que faz |
|---|---|
| `vectors` | `[{v: [x, y], name}]`, 2 ou 3 vetores; `name` em LaTeX |
| `ranges`, `step`, `initial` | limites de cada deslizante, passo (padrão 0,1) e receita inicial |
| `targets` | `[{name, at, label, dx, dy, anchor}]`: alvos com registro das receitas que acertaram |
| `zeroHunt` | o alvo é a origem, e só conta receita que não seja zero de tudo |
| `removable` | índice do vetor que um botão tira e põe de volta |
| `sweep`, `sweepStep` | varredura animada da grade de receitas (só com 2 vetores) |
| `lattice` | malha das receitas inteiras (padrão `true`; some com vetores paralelos) |
| `window`, `unit`, `ticksEvery` | janela, escala e numeração dos eixos |
| `caption` | legenda |

Cuidado: as setas são recortadas pela janela, então escolha `ranges` e
`window` de modo que o caminho mais longo caiba (a ponta vai até a soma dos
módulos dos coeficientes máximos vezes cada vetor).

## SpanRowTest

O alvo é alcançável por u e v? Plano com u e v saindo da origem e o alvo
movido por dois deslizantes inteiros (−7 a 7). O painel mostra
[u v | alvo] antes e depois de L2 ← L2 − m·L1 (m = u2/u1), separando o canto
de baixo (que só depende dos vetores) do lado direito y − m·x (que depende do
alvo). Com u = (1, 2) e v = (3, 1), todo alvo é alcançado e os tracejados
desenham a receita; com u = (1, 2) e v = (3, 6), o canto é zero, a reta
y = 2x aparece em faixa verde, e fora dela a segunda linha diz 0 = número.

```mdx
<SpanRowTest caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialPair` | 0 para (1, 2) e (3, 1); 1 para (1, 2) e (3, 6) |
| `initialTarget` | alvo inicial (padrão (7, −1)) |
| `caption` | legenda |

## SpanSheet

As bases da loja no espaço (x = ciano, y = magenta, z = amarelo), sobre o
`SpaceScene`. O pedaço cinza é parte da folha de p e q. A mistura
a·p + b·q + c·r (ou c·s) é desenhada como caminho, com a seta tracejada da
origem até a ponta. Ao entrar, testa as 125 receitas de 0 a 1 litro (de 0,25
em 0,25), marca as pontas e gira a cena até a vista de perfil da folha
(θ = arcsen(−0,1) ≈ −5,74°, em que a folha vira uma linha) e volta. Controles
para os litros e para o giro; botões para a vista de perfil, para trocar R por
S = (1, 0, 1) e para apagar o rastro. O painel confere a regra da folha
(magenta = média do ciano com o amarelo). O laranja-queimado (1, 0, 1) tem um
tracejado até o pé na folha, (2/3, 2/3, 2/3).

```mdx
<SpanSheet />
<SpanSheet initialBases="S" initial={[0, 0, 1]} />
```

| Prop | O que faz |
|---|---|
| `initialBases` | `'R'` (padrão) ou `'S'` |
| `initial` | litros iniciais de p, q e da terceira base |
| `caption` | legenda |

## PivotColumns

Teste por escalonamento animado. Os vetores entram como colunas (nomes em
cima); cada operação aparece escrita no alto, a linha trocada ganha uma faixa
azul e os números novos aparecem no lugar dos velhos. No fim, cada pivô ganha
um círculo verde, a coluna sem pivô fica sombreada (“sem pivô”) e a linha de
zeros é anotada (“linha sem pivô”). O painel tira as conclusões: coluna sem
pivô = dependentes; linha sem pivô = há alvos fora do alcance. Frações saem
como `\tfrac`.

```mdx
<PivotColumns
  cases={[
    {
      label: 'Bases P, Q e R',
      names: ['\\vec{p}', '\\vec{q}', '\\vec{r}'],
      start: [[2, 0, 2], [1, 1, 3], [0, 2, 4]],
      steps: [
        {op: 'L_2 \\leftarrow L_2 - \\tfrac{1}{2}L_1', row: 1, m: [[2, 0, 2], [0, 1, 2], [0, 2, 4]]},
        {op: 'L_3 \\leftarrow L_3 - 2L_2', row: 2, m: [[2, 0, 2], [0, 1, 2], [0, 0, 0]]},
      ],
    },
  ]}
/>
```

| Prop | O que faz |
|---|---|
| `cases` | `[{label, names, start, steps: [{op, row, m}]}]`: matriz inicial e, para cada operação, o texto (LaTeX), a linha trocada (a partir de 0) e a matriz depois dela |
| `initial` | caso mostrado primeiro |
| `caption` | legenda |

## LinearGridMorph

A malha do plano se deformando aos poucos, do plano original até a
transformação (lição 11.6). A malha clara ao fundo é o plano antes; a malha
cinza é o plano no instante atual; e1 (tom 1), e2 (tom 2) e o quadrado de lado 1
(tom 3) acompanham. Os rótulos só aparecem com a figura parada, para nenhum
quadro do meio ter rótulo atravessando o desenho. O painel escreve a matriz do
instante e as duas colunas, cada uma na cor da sua seta.

O caminho do movimento depende do tipo:

- `matrix`: a matriz do meio do caminho é (1 − s)I + sA, e cada ponto anda em
  linha reta. Na reflexão, o plano fica “de lado” no meio, como uma página
  virando;
- `rotation` (graus): o ângulo cresce de 0 até θ e a malha gira sem se
  deformar (a mistura de I com a matriz encolheria a malha no meio);
- `shift`: a malha escorrega. Com `matrix` e `shift` juntos, primeiro age a
  matriz (a origem fica parada) e depois tudo escorrega: é a camada afim;
- `warp`: `'parabola'` é (x, y + x²/4) e `'square'` é (x², y), com as linhas
  amostradas, que saem curvas.

```mdx
<LinearGridMorph matrix={[[2, -1], [1, 1]]} />

<LinearGridMorph
  slider={{kind: 'rotation', label: 'Ângulo θ', min: 0, max: 360, step: 15, initial: 30, unit: '°', digits: 0}}
  showCircle showAngle window={[-2, 2, -2, 2]} unit={72}
/>

<LinearGridMorph
  presets={[
    {label: 'Escala', matrix: [[2, 0], [0, 1]]},
    {label: 'Rotação de 30°', rotation: 30},
    {label: 'Malha escorregada', shift: [3, 1], formula: 'T(\\vec{v}) = \\vec{v} + (3,\\ 1)'},
  ]}
  showOrigin
/>
```

| Prop | O que faz |
|---|---|
| `matrix`, `rotation`, `shift`, `warp` | a transformação (ver acima); `matrix` por linhas, como no papel |
| `presets` | botões `[{label, matrix?, rotation?, shift?, warp?, formula?, note?, vectors?, points?, polygon?, labels?, basisLabels?, basisOffsets?}]`; cada clique anima de novo a partir do plano original |
| `slider` | `{kind, label, min, max, step, initial, unit, digits}`; `kind` é `'rotation'` (graus), `'shear'` (o k de [[1, k], [0, 1]]), `'scaleX'`, `'uniform'` ou `'progress'` (quanto da transformação já aconteceu, de 0 a 100%) |
| `formula`, `note` | troca a matriz do painel por uma fórmula (translação, mapa que entorta) e acrescenta uma frase |
| `vectors` | `[{v, label, imageLabel, tone, offset, imageOffset, steps}]`; `imageLabel: 'auto'` escreve as coordenadas do destino; `steps` desenha a receita de v como passos de e1 (faixa azul) e de e2 (faixa laranja) na malha do instante |
| `points` | `[{at, label, imageLabel, tone, trail, offset, imageOffset}]`; `trail` liga o ponto ao lugar de onde saiu (bolinha vazada) |
| `dots`, `dotTrails` | `[x0, x1, y0, y1]`: rede de pontos inteiros que viajam juntos, com rastro opcional |
| `polygon` | `{points, tone, labels: [{at, label, imageLabel, offset, imageOffset}]}`; o contorno de antes fica tracejado |
| `trace` | `{at, label, tone, offset}`: o caminho de um ponto (arco, na rotação) e o rótulo do destino (como o “?” do motivador) |
| `labels` | rótulos fixos `[{at, math, tone, dx, dy, anchor}]`, que não se movem |
| `showGrid`, `ghost`, `showBasis`, `showSquare`, `showCircle`, `showAngle`, `showOrigin`, `readout` | liga e desliga as peças; `showOrigin` marca a origem que sai do lugar e `T(\vec{0})` |
| `basisLabels`, `basisOffsets` | rótulos do fim para e1 e e2 (padrão: as coordenadas das colunas; `false` esconde) e deslocamentos `[dx, dy, anchor]` |
| `window`, `unit`, `extent`, `duration` | janela `[xMin, xMax, yMin, yMax]`, pixels por unidade, alcance da malha, duração |
| `caption`, `label`, `replayLabel` | legenda, texto acessível e o botão de ver de novo |

## LinearColumnsDrag

As colunas da matriz são os destinos de e1 e e2 (lição 11.6). O aluno arrasta
as pontas redondas, azul (destino de e1) e laranja (destino de e2), de meia em
meia casa; a malha inteira acompanha, e o painel escreve a matriz com essas
setas como colunas. O vetor v é refeito na malha nova como x passos azuis e y
passos laranja, e a conta pelas colunas sai embaixo. Quando as duas colunas
caem na mesma reta, o painel avisa que a malha achatou. As pontas também
andam pelas setas do teclado. Ao entrar na tela, as pontas saem de e1 e e2 e
caminham até a matriz inicial.

```mdx
<LinearColumnsDrag />
```

| Prop | O que faz |
|---|---|
| `initial` | as duas colunas iniciais, `[[a, c], [b, d]]` (padrão (2, 1) e (−1, 1)) |
| `v` | o vetor da receita (padrão (1, 2); o texto do painel supõe a primeira coordenada 1) |
| `presets` | botões `[{label, cols}]` (padrão: começo, identidade, esticar, girar 90°, cisalhar, achatar) |
| `window`, `unit`, `snap` | janela, escala e passo do arrasto |
| `caption` | troca a legenda |

## LinearityCheck

As duas condições da linearidade vistas no desenho (lição 11.6). Dois painéis,
antes e depois; o de depois mostra a malha se transformando aos poucos.

- `mode="sum"`: antes, u (azul), v (laranja) e a diagonal u + v (verde) do
  paralelogramo; depois, T(u), T(v), o canto T(u) + T(v) do paralelogramo novo
  (bolinha vazada) e a seta verde T(u + v). A condição vale quando a ponta
  verde cai na bolinha.
- `mode="scale"`: antes, v e k·v na reta pela origem; depois, T(v), k·T(v)
  (bolinha vazada) e T(kv). Deslizante de k de −1 a 2.

Os botões trocam a transformação: a linear T(x, y) = (2x, x + y), a translação
v + (3, 1) e T(x, y) = (x², y). O painel faz as duas contas com números.

```mdx
<LinearityCheck mode="sum" />
<LinearityCheck mode="scale" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'sum'` ou `'scale'` |
| `maps`, `initialMap` | quais transformações aparecem nos botões (`'matrix'`, `'translation'`, `'square'`) e a inicial |
| `u`, `v`, `k` | vetores e número (padrão u = (1, 1), v = (1, 0) na soma e v = (1, 1) no múltiplo, k = 2); as janelas são fixas para esses valores |
| `caption` | troca a legenda |

As três figuras da lição 11.6 dividem as peças de desenho de
`src/components/LinearGridMorph/plane.jsx` (setas, malha fixa e transformada,
polígono, rótulos) e o CSS de `LinearGridMorph/styles.module.css`.

## ProductComposeGrid

Produto de matrizes como comandos em sequência (lição 11.7). A malha do plano
passa por uma transformação de cada vez: o passo 1 inteiro, uma pausa, o passo
2 a partir de onde o passo 1 deixou, e assim por diante. Na pausa, e₁ (tom 1),
e₂ (tom 2) e os pontos ganham rótulo com o lugar onde estão; durante o
movimento, nenhum rótulo aparece. Acima de cada painel, uma fila de etiquetas
(“1. R: girar 90°”, “2. E: esticar”) acende o passo da vez. Embaixo, o painel
escreve a matriz acumulada depois de cada passo, com o nome do produto montado
da direita para a esquerda (`ER`, `EC`, e potências quando a letra se repete:
`C^2`, `C^3`).

Vários painéis (`panels`) animam ao mesmo tempo: é assim que a figura compara
ER com RE, (ER)C com E(RC) (um passo pode ser um produto já pronto, com nome
`(ER)`), ou dois comandos com a matriz única. Caminho de cada passo: rotação
(`rotation`, graus) gira sem deformar; matriz qualquer anda em linha reta,
(1 − s)I + sA, aplicada sobre o que os passos anteriores já fizeram.

O logotipo (`polygon`) fica no tom 3 com o contorno original tracejado; cada
ponto (`points`) deixa um rastro tracejado com bolinhas vazadas nas paradas.

```mdx
<ProductComposeGrid
  steps={[{name: 'R', text: 'girar 90°', rotation: 90}, {name: 'E', text: 'esticar 2 vezes', matrix: [[2, 0], [0, 1]]}]}
  progress
  window={[-2.8, 1.8, -1.2, 1.8]}
  unit={62}
/>

<ProductComposeGrid
  panels={[
    {title: 'ER', steps: [{name: 'R', rotation: 90}, {name: 'E', matrix: [[2, 0], [0, 1]]}]},
    {title: 'RE', steps: [{name: 'E', matrix: [[2, 0], [0, 1]]}, {name: 'R', rotation: 90}]},
  ]}
  polygon={{points: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], tone: 3}}
  showSquare={false}
  window={[-4.6, 4.6, -0.6, 4.6]}
  unit={30}
/>
```

| Prop | O que faz |
|---|---|
| `steps` | um painel só: `[{name, text?, matrix? \| rotation?}]`, na ordem em que agem (o primeiro age primeiro); `matrix` por linhas |
| `panels` | vários painéis: `[{title, steps, points?, polygon?, basisLabels?, basisOffsets?, cumNames?, note?, window?, unit?}]`; `title` em LaTeX |
| `presets` | botões `[{label, steps? \| panels?, window?, unit?, note?, caption?, polygon?, points?}]`; cada clique anima de novo |
| `initialPreset` | botão escolhido no começo (padrão 0) |
| `polygon` | `{points, tone}`: o logotipo levado pelos comandos |
| `points` | `[{at, labels?, offsets?, tone?, trail?}]`; sem `labels`, o rótulo de cada parada são as coordenadas; `offsets[k]` é `[dx, dy, anchor]` da parada k (0 = começo) |
| `basisLabels` | `false` esconde os rótulos de e₁ e e₂ (o começo também); uma lista `[[l1, l2], ...]` dá os rótulos de cada parada depois do começo; sem a prop, as coordenadas |
| `basisOffsets` | `[[off1, off2], ...]` por parada, começando pelo começo |
| `cumNames` | troca o nome do produto acumulado de cada passo no painel (por exemplo, para não escrever `ER` antes de a lição definir a notação) |
| `progress` | deslizante de quanto dos comandos já aconteceu (0 a 100%) |
| `showGrid`, `showBasis`, `showSquare`, `readout` | liga e desliga as peças |
| `window`, `unit`, `extent`, `stepDuration`, `pause` | janela, escala, alcance da malha, duração de cada passo e da pausa |
| `caption`, `label`, `replayLabel` | legenda, texto acessível, botão de ver de novo |

Usa as peças de desenho de `src/components/LinearGridMorph/plane.jsx` e o CSS
de `LinearGridMorph/styles.module.css`.

## ProductRowColumn

A regra linha por coluna, entrada por entrada (lição 11.7). Arranjo clássico:
B em cima, A à esquerda, o produto AB embaixo à direita. A linha i de A fica na
altura da linha i do produto, e a coluna j de B no prumo da coluna j: a casa
(i, j) está no cruzamento das duas faixas. Na animação, cada entrada de
`order` acende a linha de A (tom 1) e a coluna de B (tom 2), pinta de verde o
par da vez (1º com 1º, 2º com 2º), escreve a conta no
painel e põe o resultado na casa (tom 3). As entradas fora de `order`
aparecem juntas no fim. Parada, a figura aceita clique (ou Enter) numa casa
do produto e mostra a conta dela.

```mdx
<ProductRowColumn A={[[2, 0], [0, 1]]} B={[[0, -1], [1, 0]]} nameA="E" nameB="R" selected={[0, 1]} />

<ProductRowColumn
  A={[[3, 2, 5, 4], [10, 0, 20, 6], [1, 5, 2, 3]]}
  B={[[4, 5], [10, 8], [2, 3], [5, 6]]}
  nameA="Q" nameB="P"
  rowNames={['Centro', 'Bairro', 'Shopping']}
  colNames={['Forn. 1', 'Forn. 2']}
  innerNames={['café', 'queijo', 'pão', 'leite']}
  order={[[0, 0], [2, 1]]}
  cell={40}
/>
```

| Prop | O que faz |
|---|---|
| `A`, `B` | as matrizes, por linhas |
| `nameA`, `nameB`, `nameAB` | nomes em LaTeX (padrão `A`, `B` e o produto dos dois) |
| `rowNames`, `colNames`, `innerNames` | nomes das linhas de A, das colunas de B e do índice do meio (colunas de A e linhas de B); texto comum |
| `order` | entradas animadas, `[[i, j], ...]` contando do 0 (padrão: todas, linha por linha) |
| `selected` | casa em destaque quando a figura está parada (o quadro final e a captura) |
| `cell`, `cellR`, `cellH`, `pairDuration` | largura das casas de A, largura das casas de B e do produto (padrão o maior entre `cell` e 50), altura, tempo de cada par |
| `caption`, `label`, `replayLabel` | legenda, texto acessível, botão |

Usa `Cell`, `Brackets`, `num` e `dotTex` de `MatrixKit`.

## ProductShapeFit

Dimensões compatíveis como peças de dominó (lição 11.7). Cada matriz é uma
peça com dois números, linhas | colunas, e embaixo o formato da matriz em
quadradinhos. As peças deslizam uma em direção à outra. Quando os números que
se encostam são iguais, as metades de dentro ficam verdes (tom 3), se apagam,
e aparece a peça do resultado com os números das pontas. Quando são
diferentes, as metades ficam tracejadas em laranja (tom 2), as peças param
separadas por “≠” e o resultado “não existe”. Aceita cadeias de três peças
(cada junção é conferida). O painel explica o veredito e, com duas peças, a
leitura de máquinas (o que B entrega e o que A recebe). A transposta entra
como peça virada: Pᵀ é a peça de P com os números trocados.

```mdx
<ProductShapeFit
  presets={[
    {label: '(2 × 3) vezes (3 × 4)', tiles: [{name: 'A', dims: [2, 3]}, {name: 'B', dims: [3, 4]}]},
    {label: 'PQS', tiles: [{name: 'P', dims: [2, 3]}, {name: 'Q', dims: [3, 3]}, {name: 'S', dims: [3, 1]}]},
  ]}
/>

<ProductShapeFit free />
```

| Prop | O que faz |
|---|---|
| `presets` | botões `[{label, tiles: [{name, dims: [linhas, colunas]}], note?}]`; `name` em LaTeX |
| `initialPreset` | botão escolhido no começo (padrão 0) |
| `free` | troca os botões por quatro deslizantes (linhas e colunas de A e de B, de 1 a 4); anima a cada mudança |
| `caption`, `label`, `replayLabel` | legenda, texto acessível, botão |

## TwoLayersCollapse

Duas camadas do tipo W x + b valem por uma; a ReLU entre elas quebra isso
(lição 11.7). À esquerda, a rede pequena (3 entradas, 2 neurônios no meio no
tom 1, 1 saída no tom 2) com os números da entrada atual; com a ReLU, o
neurônio que recebeu um negativo mostra 0 e “era −2”. À direita, o gráfico da
saída quando a entrada anda pela reta x = (t, 0, 0): a camada única
equivalente (tom 1, tracejada) é sempre uma reta; a rede (tom 2) cai em cima
dela sem a ReLU e vira uma linha dobrada com a ReLU. Na animação, t vai de
−4 a 2 traçando a curva da rede; depois, o deslizante move t. O painel faz as
duas contas e diz se as saídas são iguais.

```mdx
<TwoLayersCollapse toggle={false} />
<TwoLayersCollapse relu />
```

| Prop | O que faz |
|---|---|
| `W1`, `b1`, `W2`, `b2` | as camadas (padrão: a camada da 11.3 e a segunda camada da 11.7; saída 23 em (2, 1, 3)); o desenho supõe 3 entradas, 2 neurônios e 1 saída |
| `relu` | começa com a ReLU entre as camadas |
| `toggle` | mostra o botão que põe e tira a ReLU |
| `tRange`, `yRange`, `initialT` | alcance de t e da saída no gráfico, t inicial do deslizante |
| `caption`, `label` | legenda, texto acessível |

## InverseCipher

O código da filial da lição 11.8 (cifra de Hill pequena). Letras viram números
pela posição no alfabeto (A = 1), os números andam em pares, e cada par passa
pela matriz. Cada coluna da figura é um par. Os painéis são SVGs separados que
quebram linha no celular.

- `mode="encode"`: painel 1, a palavra `word` codificada coluna por coluna
  (letras, números, seta com o nome da matriz, par codificado); painel 2, os
  pares `received` com setas tracejadas para cima e “?” no lugar das letras.
- `mode="decode"`: os pares `received` descem pela inversa (seta azul com
  `inverseLabel`), viram números e letras; no fim, a palavra numa caixa verde.
- `mode="ambiguous"`: as duas palavras de `words` passam pela matriz e
  convergem para o mesmo par; setas tracejadas de volta com “?”.

```mdx
<InverseCipher mode="encode" word="PAGO" received={[[49, 27], [32, 18], [31, 26]]} />
<InverseCipher mode="decode" received={[[49, 27], [32, 18], [31, 26]]} />
<InverseCipher mode="ambiguous" matrix={[[2, 4], [1, 2]]} words={['AB', 'CA']} matrixLabel="B" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'encode'`, `'decode'` ou `'ambiguous'` |
| `word`, `words` | palavra de exemplo (número par de letras) e as duas palavras do modo ambíguo |
| `matrix`, `inverse` | a matriz do código (padrão [[2, 1], [1, 1]]) e a inversa usada para decodificar (padrão [[1, −1], [−1, 2]]) |
| `received` | pares recebidos |
| `matrixLabel`, `inverseLabel` | nomes nas setas (padrão `A` e `A^{-1}`) |
| `exampleTitle`, `receivedTitle`, `caption`, `replayLabel` | textos |

## InverseRoundTrip

A malha do plano passando por uma sequência de transformações, uma depois da
outra. Durante a etapa k, a matriz do instante é S_k(s) vezes o acumulado das
etapas anteriores, com S_k(s) indo da identidade até a matriz da etapa (em
linha reta, ou girando, numa rotação). Há uma pausa entre as etapas; com tudo
parado, os pontos mostram as coordenadas. Os pontos deixam um rastro
tracejado pelas paradas; se o ponto não volta ao começo, a partida fica
marcada com uma bolinha vazada. Embaixo, uma etiqueta por etapa (acende na
etapa atual) e o caminho de cada ponto escrito com setas.

```mdx
<InverseRoundTrip
  presets={[
    {label: 'Código da filial', stages: [{matrix: [[2, 1], [1, 1]], tex: 'A'}, {matrix: [[1, -1], [-1, 2]], tex: 'A^{-1}'}], points: [{at: [1, 2]}], note: '...'},
    {label: 'Girar 30°', stages: [{rotation: 30, tex: '...'}, {rotation: -30, tex: '...'}], points: [{at: [2, 0]}]},
  ]}
  window={[-2, 5, -2, 4]}
/>
```

| Prop | O que faz |
|---|---|
| `presets` | botões `[{label, stages, points, note}]`; sem `presets`, use `stages`, `points` e `note` direto |
| `stages` | `[{matrix}` ou `{rotation}` (graus), `tex` (nome da etapa em LaTeX), `text` (palavra antes do nome, como “meia”)`]` |
| `points` | `[{at, tone, offset, offsets}]`; `offsets[i]` é o deslocamento do rótulo depois de i etapas, `[dx, dy, anchor]` |
| `showBasis`, `showSquare` | setas de e1 e e2 (sem rótulo) e o quadrado de lado 1 |
| `window`, `unit`, `extent`, `digits` | janela, escala, alcance da malha, casas decimais |
| `caption`, `label`, `replayLabel` | textos |

## InverseFromSystem

O sistema 2x + y = p, x + y = q resolvido com letras no lado direito (lição
11.8). A animação tem três passos, cada um com as linhas envolvidas pintadas e
o nome do passo à direita: subtrair as equações (sai x = p − q), trocar o x na
segunda (sai y = −p + 2q) e escrever os coeficientes à vista. Os quatro
coeficientes voam para dentro de uma matriz: os de p formam a primeira coluna
(tom 1), os de q, a segunda (tom 2). Os botões trocam (p, q) pelos pares
recebidos e o painel faz a conta e diz as letras. Os textos são os da matriz
[[2, 1], [1, 1]].

```mdx
<InverseFromSystem caption="..." />
```

Props: `pairs` (padrão os três pares da mensagem), `caption`.

## InverseFormula2x2

A fórmula da inversa 2 × 2 como receita animada. Em cima, A; embaixo, os
números descem: a e d (tom 1, a diagonal) fazem arcos e trocam de lugar, b e c
(tom 2) descem retos e ganham o sinal de menos (com um círculo piscando), o
fator 1/(ad − bc) aparece na frente e, por fim, a matriz já dividida, com
frações exatas (`SystemElimination/frac.js`). Com ad − bc = 0, o resultado é
“divisão por zero”. Ao lado, um plano pequeno com as colunas de A como setas
neutras, a malha transformada e o quadrado verde, que achata quando
ad − bc = 0. Botões − e + nas quatro entradas (de −5 a 5) e matrizes prontas
(que repetem a animação); o painel calcula ad − bc e confere A A⁻¹ = I.

```mdx
<InverseFormula2x2 caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | matriz inicial (padrão [[2, 1], [1, 1]]) |
| `presets` | botões `[{label, m}]` (padrão: A do código, [[3, 5], [1, 2]], [[4, 2], [3, 2]], B da colega) |
| `caption` | legenda |

## InverseCollapse

Uma matriz sem inversa achata o plano, e dois pontos diferentes (azul e
laranja, partida vazada) caem no mesmo lugar. Depois do achatamento, duas
setas tracejadas saem da chegada para as duas partidas, com um “?”. O painel
escreve a matriz, ad − bc e as duas imagens.

Com `slider`, a matriz é `base` com a entrada de baixo, à direita, trocada
pelo k do deslizante; sem animação da malha, e ao entrar na tela o k caminha
de `tourFrom` até `initial`. Quando ad − bc = 0 as imagens coincidem.

```mdx
<InverseCollapse
  presets={[
    {label: 'B, da colega', matrix: [[2, 4], [1, 2]], imageOffset: [-12, 20, 'end'], questionOffset: [0, -14]},
    {label: 'Matriz nula', matrix: [[0, 0], [0, 0]]},
  ]}
/>
<InverseCollapse slider={{base: [[2, 4], [1, 2]], min: 0, max: 4, step: 0.25, initial: 2, tourFrom: 0, label: 'Entrada k'}} />
```

| Prop | O que faz |
|---|---|
| `presets` | botões `[{label, matrix, points, labelOffsets, imageOffset, questionOffset}]` |
| `matrix`, `points` | sem botões; `points` são os dois pontos (padrão (1, −1) e (−3, 1)) |
| `slider` | `{base, min, max, step, initial, tourFrom, label}` |
| `window`, `unit`, `extent`, `imageOffset` | janela, escala, alcance da malha, rótulo da chegada comum |
| `caption`, `label`, `replayLabel` | textos |

## InverseGaussJordan

O método de Gauss-Jordan animado, na linguagem visual do `SystemElimination`
(linha que muda em laranja, linha que empresta contornada de azul, números
antigos dando lugar aos novos, troca de linhas com seta dupla). A diferença: a
barra fica no meio, com a identidade acrescentada à direita, e a operação do
passo é escrita embaixo da matriz (cabe no celular). Os nomes dos blocos ficam
em cima: `A` e `I` no começo, `I` (verde) e `A^{-1}` (azul) no fim, com
caixas nas duas metades. Se a esquerda termina com uma linha de zeros, ela fica
marcada em laranja. Botões “Ver tudo de novo”, “Voltar ao início” e “Próximo
passo”; o painel mostra o texto e a conta de cada passo.

```mdx
<InverseGaussJordan
  start={[[2, 1], [1, 1]]}
  steps={[
    {ops: [{op: 'swap', rows: [1, 2]}], text: '...'},
    {ops: [{op: 'add', row: 2, from: 1, k: -2}], text: '...', calc: '...'},
    {ops: [{op: 'scale', row: 2, k: -1}], text: '...'},
    {ops: [{op: 'add', row: 1, from: 2, k: -1}], text: '...'},
  ]}
  endText="..."
/>
```

Props: `start` (linhas de A, inteiros; a identidade é acrescentada), `steps`
(como no `SystemElimination`), `name` (padrão `'A'`), `startText`, `endText`,
`caption`. Usa `SystemElimination/frac.js`.

## InverseSolveDrag

Com a inversa, A x = b tem uma única solução. O aluno arrasta o ponto b
(laranja, de meia em meia casa, dentro do quadrado tracejado de −2 a 2), ou o
move pelas setas do teclado. Com a matriz A = [[2, 1], [1, 1]] do código,
aparece o único x = A⁻¹b (azul) e uma seta tracejada de x até b com o nome A.
Com a matriz B = [[2, 4], [1, 2]], a reta que B alcança aparece tracejada em
laranja: b fora dela, nenhuma solução; b nela, a reta inteira de soluções
x + 2y = b₂ em azul. Ao entrar na tela, o b faz um pequeno passeio. As duas
matrizes estão fixas no componente.

```mdx
<InverseSolveDrag caption="..." />
```

Props: `window`, `unit`, `box` (região do arrasto), `snap`, `caption`.

## DetGridMorph

A malha do plano se deformando, com o determinante acompanhando (lição
11.9). Uma ou mais etapas aplicadas em sequência; cada etapa é uma matriz (a
matriz do instante é (1 − s)I + sM, cada ponto anda em linha reta) ou uma
rotação (o ângulo cresce, sem encolher a malha no meio). O painel mostra o
determinante da transformação do instante; com mais de uma etapa, a cadeia
“área do quadrado de lado 1: 1 → ×det₁ → ×det₂”, só com as etapas já
concluídas. As peças de área ficam no tom 3; e1 e e2 nos tons 1 e 2. Rótulos
só com a figura parada. Quando o determinante final é negativo ou zero, o
painel diz que o plano foi virado ou achatado.

```mdx
<DetGridMorph hideNumbers lots={[4, 3]} unit={26}
  presets={[
    {label: 'Matriz A', name: 'A', matrix: [[3, 1], [1, 2]], window: [-1, 16, -1, 11]},
    {label: 'Matriz B', name: 'B', matrix: [[2, -2], [1, -1]], window: [-7, 9, -4, 5]},
  ]}
/>

<DetGridMorph matrix={[[2, 1], [1, 2]]} window={[-1, 6, -1, 5.5]}
  presets={[{label: 'Praça em L', region: {points: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]]}}]}
/>

<DetGridMorph
  presets={[{label: 'ER', stages: [{rotation: 90, name: 'R'}, {matrix: [[2, 0], [0, 1]], name: 'E'}],
    points: [{at: [2, 1], label: '(2,\\ 1)', imageLabel: '(-2,\\ 2)'}]}]}
/>
```

| Prop | O que faz |
|---|---|
| `matrix`, `rotation`, `stages` | a transformação: uma matriz (por linhas), uma rotação em graus ou uma lista de etapas `[{matrix} ou {rotation}, name]` aplicadas em sequência; `name` (LaTeX) aparece na cadeia de fatores |
| `presets` | botões; cada um pode trazer qualquer prop de configuração (`matrix`, `stages`, `lots`, `region`, `points`, `labels`, `window`, `name`, `note`, `caption`, `showBasis`, `basisOffsets`, `lotLabelOffset`); cada clique anima de novo |
| `lots` | `[w, h]`: terreno de w × h lotes de lado 1 (o do canto mais escuro, com a área escrita nele); o painel dá a área de cada lote e do terreno |
| `region` | `{points, label, offset}`: região com contorno tracejado antes e verde depois; o painel dá as duas áreas e a razão |
| `points` | `[{at, label, imageLabel, tone, offset, imageOffset}]`: bolinha vazada no lugar de antes, cheia no destino, rastro tracejado |
| `labels` | rótulos fixos `[{at, math, tone, dx, dy, anchor}]` |
| `hideNumbers` | o painel mostra só a matriz, e o lote do canto ganha “?” (problema motivador) |
| `showBasis`, `showSquare`, `basisOffsets` | setas de e1 e e2 e o quadrado de lado 1 (este some com `lots` ou `region`); deslocamentos `[dx, dy, anchor]` dos rótulos |
| `window`, `unit`, `extent`, `stageDuration` | janela `[xMin, xMax, yMin, yMax]`, escala, alcance da malha, duração de cada etapa |
| `name`, `note`, `caption`, `label`, `replayLabel` | nome da matriz no modo `hideNumbers`, frase extra no painel, legenda, texto acessível, botão de ver de novo |

`DetGridMorph/det.js` (sem desenho) tem as contas 2 × 2 usadas pelas figuras
da 11.9: `det2`, `mul2`, `apply2`, `mix2`, `rot2`, `stageMatrix`,
`signedArea` (fórmula do cadarço) e `clean`.

## DetCutout

O recorte que mede a área do paralelogramo das colunas (a, c) e (b, d)
(lição 11.9). O paralelogramo (tom 1) fica dentro do retângulo tracejado de
(a + b) por (c + d). As seis peças de fora, quatro triângulos (tom 2) e dois
retângulos dos cantos (tom 3), saem aos pares e ficam afastadas no quadro
final, cada uma com a área escrita. Cotas embaixo e à esquerda. O painel
subtrai as áreas, uma parcela por par, até o resultado.

```mdx
<DetCutout />
<DetCutout letters />
```

| Prop | O que faz |
|---|---|
| `cols` | as duas colunas `[[a, c], [b, d]]` (padrão (3, 1) e (1, 2), o loteamento); o desenho supõe o formato do loteamento (entradas positivas, primeira coluna mais deitada) |
| `letters` | escreve as medidas e as áreas em letras, e a conta termina em ad − bc |
| `unit`, `caption` | escala e legenda |

## DetShearSlide

O escorregão que não muda a área (lição 11.9). O lado u = (3, 1) fica
parado; o lado v = (1, 2) escorrega na direção de u (v − t·u), com a ponta
andando sobre a reta tracejada paralela a u. O contorno tracejado é o
paralelogramo de antes; a altura aparece pontilhada. A animação para em
t = 1/3, com o lado em pé em (0, 5/3) e a cota 3 embaixo (área 3 × 5/3). O
deslizante escolhe t de −4/12 a 8/12; o painel faz v − t·u e o determinante
com frações exatas (`SystemElimination/frac.js`). Só `unit` e `caption`.

## DetColumnsDrag

Área e sinal do determinante juntos (lição 11.9). Duas pontas arrastáveis
(também pelo teclado, de meia em meia casa): a coluna azul (destino de e1) e
a laranja (destino de e2). A malha cinza acompanha. O paralelogramo das
colunas é verde; quando o determinante é negativo, fica hachurado (o verso
da folha). Um arco com seta mostra o giro mais curto da coluna azul até a
laranja. Embaixo, uma reta numérica de −12 a 12 marca o determinante, com a
faixa verde do zero até ele. O painel faz ad − bc, dá a área e diz se o
giro é anti-horário (não virou) ou horário (virou).

```mdx
<DetColumnsDrag path={{to: [2, -1]}} window={[-3, 5.5, -2.5, 4]} />
```

| Prop | O que faz |
|---|---|
| `initial` | colunas iniciais `[[a, c], [b, d]]` (padrão (3, 1) e (1, 2)) |
| `path` | `{to}`: a animação leva a coluna laranja de `initial[1]` até `to` em linha reta (sem `path`, as pontas saem de e1 e e2) |
| `presets` | botões `[{label, cols}]` (padrão: loteamento, colunas trocadas, reflexão no eixo y, colunas na mesma reta) |
| `window`, `unit`, `snap`, `caption` | janela, escala, passo do arrasto, legenda |

## DetBox3D

O cubo de aresta 1 virando a caixa inclinada das três colunas (lição 11.9),
desenhado com o `SpaceScene`. As duas primeiras colunas em azul, a terceira
em laranja, a caixa em verde (chão mais forte, teto claro, arestas
laterais). O painel dá o determinante 3 × 3 do instante e o volume; quando
o volume é zero, diz que a caixa achatou. O deslizante gira a cena em torno
de z (−40° a 40°); o enquadramento é fixo para todas as matrizes e vistas.

```mdx
<DetBox3D
  axesMax={[4, 5, 6]}
  presets={[
    {label: 'Bases P, Q e S', cols: [[2, 1, 0], [0, 1, 2], [1, 0, 1]], note: '...'},
    {label: 'Matriz T', cols: [[2, 0, 0], [1, 2, 0], [1, 1, 2]], floor: true, heightLabel: '\\text{altura } 2'},
  ]}
/>
```

| Prop | O que faz |
|---|---|
| `presets` | `[{label, cols, floor, heightLabel, note, caption, offsets}]`; `cols` são as **colunas** (não as linhas); `floor` destaca o chão e desenha a altura da terceira coluna até o chão; `offsets` são três `{dx, dy, anchor}` dos rótulos das colunas |
| `axesMax` | até onde vão os eixos |
| `initial`, `unit`, `caption` | botão inicial, escala, legenda |

## DetRowOps

O efeito de cada operação de linha no determinante (lição 11.9). Começa na
matriz do loteamento [[3, 1], [1, 2]], com o paralelogramo das colunas em
contorno tracejado. Cada botão faz uma operação, que é multiplicar pela
esquerda por E; as colunas novas são E vezes as antigas, então a malha
cinza (o plano passando por E) e o paralelogramo verde se movem juntos.
Botões: L2 ← L2 − ⅓L1 (cisalhamento, det continua 5, a matriz fica
triangular), L1 ↔ L2 (espelho em y = x, −5), L2 ← 2L2 (10), L2 ← −1·L2
(espelho no eixo x, −5). O painel escreve a matriz antes e depois (frações
exatas), os dois determinantes e o efeito. Só `unit` e `caption`.

## DetElimination

Cópia enxuta do `SystemElimination` (11.4) para matriz quadrada, sem a barra
da aumentada, com o determinante acompanhando (lição 11.9). Em cada passo, a
linha que muda fica laranja, a que empresta contornada de azul, e à direita
aparecem a operação e o efeito dela (“det não muda”, “det troca de sinal”,
“det × k”); na troca, seta dupla à esquerda. No fim, caixas verdes na
diagonal, zeros embaixo dela sombreados, e o painel multiplica a diagonal e
corrige pelas trocas. Botões: ver tudo de novo, voltar ao início, próximo
passo.

```mdx
<DetElimination
  start={[[0, 2, 1], [1, 1, 2], [2, 4, 1]]}
  steps={[
    {ops: [{op: 'swap', rows: [1, 2]}], text: '...'},
    {ops: [{op: 'add', row: 3, from: 1, k: -2}], text: '...'},
    {ops: [{op: 'add', row: 3, from: 2, k: -1}], text: '...'},
  ]}
  startText="..."
/>
```

| Prop | O que faz |
|---|---|
| `start` | linhas da matriz quadrada (inteiros) |
| `steps` | `[{ops, text}]`, operações como em `SystemElimination/frac.js` |
| `startText`, `caption` | painel antes do primeiro passo e legenda |

## SarrusDiagonals

A regra de Sarrus animada (lição 11.9). A matriz 3 × 3 com as duas primeiras
colunas copiadas à direita (mais claras, depois de uma linha tracejada). As
seis diagonais acendem uma de cada vez: as três que descem em azul (produto
somado), as três que sobem em laranja (produto subtraído). Cada produto
entra numa lista à direita (somados numa coluna, subtraídos na outra), e o
painel monta a soma até o resultado.

```mdx
<SarrusDiagonals letters />
<SarrusDiagonals matrix={[[1, 2, 3], [2, 5, 7], [1, 3, 5]]} />
```

| Prop | O que faz |
|---|---|
| `matrix` | a matriz 3 × 3 por linhas (padrão a matriz M da 11.9) |
| `letters` | troca os números pelas letras a até i |
| `caption` | legenda |

## RankColumnKeeper

O problema motivador da lição 11.10. Uma tabela HTML com a planilha; o
cabeçalho de cada coluna é um botão que apaga a coluna (ou a traz de volta).
Para cada coluna apagada, a figura procura, com conta exata, uma receita que a
refaça com as colunas guardadas: a última linha da tabela diz “sim” (verde) ou
“não” (laranja), e o painel escreve a receita, como t = f + o. Cada escolha de
colunas guardadas que refaz tudo vai para o registro, com o número de colunas;
o painel mostra o menor número que já funcionou. Sem props, usa a planilha da
loja (cinco colunas, posto 3).

```mdx
<RankColumnKeeper caption="..." />

<RankColumnKeeper
  columns={[{name: '\\vec{f}', header: 'Loja física'}, {name: '\\vec{o}', header: 'Online'}, {name: '\\vec{t}', header: 'Total'}]}
  rows={[[100, 20, 120], [50, 30, 80], [0, 60, 60], [80, 0, 80]]}
  initialDeleted={[]}
/>
```

| Prop | O que faz |
|---|---|
| `columns` | `[{name, header}]`: nome em LaTeX (aparece nas receitas) e título da coluna |
| `rows` | a planilha, linha a linha (inteiros ou frações `[n, d]`) |
| `rowHeader` | título da coluna das linhas (padrão “Cliente”) |
| `initialDeleted` | índices das colunas que começam apagadas (padrão `[2]`, o total) |
| `caption` | legenda |

`RankColumnKeeper/exact.js` (sem desenho), com frações exatas do
`SystemElimination/frac.js`: `rref(rows)` (forma escalonada reduzida e colunas
dos pivôs), `rank`, `nullBasis(rows)` (um vetor do núcleo por coluna livre),
`recipe(rows, kept, target)` (coeficientes que refazem uma coluna, ou `null`) e
`comboTex(coef, names)` (a combinação em LaTeX, como `2\vec{f} + \vec{o}`).
Usado também por `RankSheetEchelon` e `RankNullityTally`.

## BasisTwoGrids

Um ponto, dois endereços. O entregador vai da origem até o destino pelo mapa
da prefeitura (x para leste, y para norte, em cinza, com rótulos
`x\vec{e}_1` e `y\vec{e}_2`); a malha quadriculada apaga, entram as ruas da
base (direção de b1 tracejada no tom 1, de b2 no tom 2) e ele refaz a viagem:
a·b1 (tom 1) e depois b·b2 (tom 2). No fim, a seta verde da origem ao ponto.
Rótulos de trecho só aparecem quando o trecho termina. O painel escreve os dois
endereços; coordenadas fracionárias saem como `\tfrac` (meio quarteirão), e o
painel avisa quando há meio quarteirão ou número negativo. Desenha no plano do
`SpanCombo/plane.jsx`.

```mdx
<BasisTwoGrids caption="..." />
```

| Prop | O que faz |
|---|---|
| `basis`, `names` | os dois vetores da base (padrão (1, 1) e (1, −1)) e seus nomes em LaTeX |
| `presets`, `initial` | destinos dos botões (padrão (5, 1), (2, 2), (7, 3), (1, 5), (3, 0)) e o primeiro |
| `window`, `unit` | janela `{xMin, xMax, yMin, yMax}` e escala |
| `caption` | legenda |

## BasisAddressLoop

Duas receitas para (5, 1) com as direções b1 = (1, 1), b2 = (1, −1) e
e1 = (1, 0): receita 1 (azul) 3b1 + 2b2, receita 2 (laranja) 4e1 + b1. Depois,
a volta fechada (verde) “ir pela 1 e voltar pela 2” é percorrida e pintada, e
o painel escreve a conta da diferença, (3 − 1)b1 + (2 − 0)b2 + (0 − 4)e1 = 0.
O botão “Só avenidas e travessas” deixa só a receita 1 e explica por que não
há volta fechada com uma base. Números fixos.

```mdx
<BasisAddressLoop caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialMode` | `'three'` (padrão, três direções) ou `'base'` |
| `caption` | legenda |

## SubspaceClosure

O teste do subespaço no plano. O conjunto candidato é uma faixa azul; dois
deslizantes escolhem vetores u e v dele (laranja) e um terceiro o número k. A
soma u + v (seta verde, com o paralelogramo tracejado) e o múltiplo k·u (seta
verde tracejada) ganham bolinha cheia quando caem no conjunto e vazada quando
escapam; a origem também. O painel responde às três condições da definição,
com a conta de cada teste. Botões: reta y = 2x (subespaço), reta y = 2x + 2
(começa em u = (1, 4), v = (−1, 0), soma (0, 4) fora) e os dois eixos juntos
(começa em u = (2, 0), v = (0, 3), soma fora).

```mdx
<SubspaceClosure caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | candidato inicial (0, 1 ou 2) |
| `caption` | legenda |

## DimensionSlots

Dimensão como “quantos números”: quatro subespaços de R³ sobre o `SpaceScene`.
Só a origem (nenhum deslizante), a reta gerada por p = (2, 1, 0), o plano
x + z = 2y com a base p, q = (0, 1, 2) (começa em 0,5 e 0,5, o ponto
(1, 1, 1)) e o espaço com a base canônica (com a caixa do ponto). As setas da
base saem da origem nos tons 1, 2 e 3, e o ponto é montado como caminho, um
trecho por vetor, animado a cada troca de botão. O painel compara o endereço
na base com as três coordenadas comuns.

```mdx
<DimensionSlots caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | caso inicial: 0 origem, 1 reta, 2 plano (padrão), 3 espaço |
| `caption` | legenda |

## RankSheetEchelon

Escalonamento de uma planilha com colunas nomeadas, sem coluna de resultados.
Cada passo aplica uma ou mais operações L_i ← L_i + k·L_j: as linhas que mudam
ganham faixa azul, a operação curta (como −2L₁) aparece à direita de cada uma
e os números novos aparecem no lugar dos velhos. No fim, pivôs circulados em
verde, cada coluna marcada “guardada” (tom 1) ou “refeita” (sombreada, tom 2),
“sem pivô” à direita das linhas de zeros, e o painel escreve o posto e a
receita de cada coluna sem pivô em termos das colunas originais com pivô
(lida da forma reduzida, conta exata). Botões: “Ver tudo de novo”, “Voltar ao
início”, “Próximo passo”.

```mdx
<RankSheetEchelon
  names={['\\vec{f}', '\\vec{o}', '\\vec{t}']}
  headers={['Loja física', 'Online', 'Total']}
  start={[[100, 20, 120], [50, 30, 80], [0, 60, 60], [80, 0, 80]]}
  steps={[
    {ops: [{row: 2, from: 1, k: [-1, 2]}, {row: 4, from: 1, k: [-4, 5]}], text: '...'},
    {ops: [{row: 3, from: 2, k: -3}, {row: 4, from: 2, k: [4, 5]}], text: '...'},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `names`, `headers` | nomes das colunas em LaTeX e títulos curtos (texto) acima deles |
| `start` | a matriz, linha a linha |
| `steps` | `[{ops: [{row, from, k}], text}]`; linhas contadas a partir de 1; `k` inteiro ou `[n, d]`; `text` aceita `$...$` |
| `startText` | painel antes do primeiro passo |
| `caption` | legenda |

## EchelonColumnsShift

As colunas de [[1, 2], [2, 4]] como setas, (1, 2) no tom 1 e (2, 4) no tom 2,
sobre a faixa verde y = 2x (o espaço coluna). A operação L2 ← L2 − 2L1 desce
as duas setas até o eixo x; a faixa gira junto, e a reta e as setas de antes
ficam tracejadas. O deslizante refaz a operação aos poucos (0 a 100%), e o
painel confere que a segunda coluna é o dobro da primeira em todo instante.
Rótulos só com a figura parada. Números fixos.

```mdx
<EchelonColumnsShift caption="..." />
```

## KernelCollapse

O núcleo de A = [[1, 2], [2, 4]] no desenho. A malha se deforma da identidade
até A (matriz do meio do caminho (1 − s)I + sA, inversível para s menor que
1), sobre a malha original clara. A faixa laranja (múltiplos de (−2, 1)) e a
seta (−2, 1) encolhem até a origem; a reta azul tracejada pelos pontos (1, 0),
(−1, 1) e (3, −1) encolhe até o ponto (1, 2); no fim aparece a faixa verde
y = 2x, o espaço coluna. Deslizante do progresso; o painel do fim lê as duas
conclusões e a conta 2 = 1 + 1. Números fixos.

```mdx
<KernelCollapse caption="..." />
```

## RankNullityTally

O teorema do posto como contagem. A forma escalonada no alto, com os pivôs
circulados; cada coluna vira um cartão que desce, uma de cada vez, para a
caixa “com pivô: guardadas” (tom 1) ou “sem pivô: refeitas” (tom 2), com a
contagem embaixo de cada caixa; no fim, a linha
“colunas = posto + dimensão do núcleo”. O painel escreve, para cada coluna sem
pivô, o vetor do núcleo (conta exata) e a relação que ele diz. Até 4 cartões
por caixa.

```mdx
<RankNullityTally
  initial={2}
  cases={[
    {label: 'Colunas (1, 2) e (2, 4)', names: ['\\vec{a}_1', '\\vec{a}_2'], echelon: [[1, 2], [0, 0]]},
    {label: 'A matriz B', names: ['\\vec{a}_1', '\\vec{a}_2', '\\vec{a}_3', '\\vec{a}_4'], echelon: [[1, 2, 0, 1], [0, 0, 1, 3]]},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `cases` | `[{label, names, echelon}]`: a forma escalonada (o núcleo é o mesmo da matriz original) |
| `initial` | caso mostrado primeiro |
| `caption` | legenda |

## EigenDirectionSearch

A busca das direções especiais de uma matriz 2 × 2 (lição 11.11). O aluno gira
a seta v, de comprimento 1, com um deslizante de ângulo (0° a 179°, de grau em
grau). A figura mostra a reta de v (tracejada, tom 1), a seta Av (tom 2 quando
muda de reta, tom 3 quando fica nela), o círculo de raio 1 e a elipse para onde
vão todas as setas de comprimento 1. Embaixo, o gráfico do desvio: o ângulo
entre a reta de v e Av, para cada ângulo de v, com o ângulo atual marcado e os
zeros já encontrados em verde.

Uma direção especial que não cai num grau inteiro (como a de (1, −2), em
116,57°) puxa a seta quando o deslizante passa a menos de 1° dela (ímã). Ao
encaixar, a direção vai para o registro com o fator λ e o representante
inteiro (como (1, −2)). O botão “Varrer todas as direções” gira a seta de 0° a
180° e registra tudo; “Limpar o registro” recomeça.

```mdx
<EigenDirectionSearch />
<EigenDirectionSearch matrix={[[2, 1], [1, 2]]} name="S" />
```

| Prop | O que faz |
|---|---|
| `matrix`, `name` | a matriz, por linhas (padrão [[4, 1], [2, 3]]), e o nome no painel (padrão `B`) |
| `initial` | ângulo inicial em graus (padrão 0) |
| `window`, `unit` | janela e escala (padrão [−5,5; 5,5] nos dois eixos, 32 px) |
| `caption` | legenda |

## EigenGridMorph

A malha do plano se deformando da identidade até a matriz, com as retas dos
autovetores marcadas (lição 11.11). A matriz do meio do caminho é
(1 − s)I + sA, que tem os mesmos autovetores de A com autovalor 1 − s + sλ:
por isso as setas sobre as retas tracejadas só esticam (ou encolhem, ou viram)
durante todo o movimento, e a seta fora delas gira. A seta clara marca onde
cada seta estava. O painel escreve a matriz do instante e, para cada reta, o
que acontece com as setas dela (“ficam 3 vezes maiores”, “viram para o lado
oposto”, “são achatadas até a origem”). Rótulos só com a figura parada.
Desenho em `src/components/LinearGridMorph/plane.jsx`; contas 2 × 2 em
`EigenGridMorph/eigen.js` (usadas pelas outras figuras da lição).

Três usos:

```mdx
<EigenGridMorph
  presets={[
    {label: 'Matriz S', name: 'S', matrix: [[2, 1], [1, 2]], window: [-2.5, 4.5, -2.5, 4.5],
     lines: [{dir: [1, 1], lambda: 3, tone: 1}, {dir: [1, -1], lambda: 1, tone: 2}],
     vectors: [{v: [1, 1], tone: 1, label: '\\vec{v}_1', imageLabel: 'S\\vec{v}_1 = 3\\vec{v}_1'}]},
  ]}
/>

<EigenGridMorph lambdaSlider={{dirs: [[1, 1], [1, -1]], mu: 1, min: -2, max: 3, step: 0.5, initial: 3}} />

<EigenGridMorph
  presets={[{label: 'S − 3I', name: 'S - 3I', matrix: [[-1, 1], [1, -1]],
    lines: [{dir: [1, 1], lambda: 0, tone: 1}],
    lineDots: [{dir: [1, 1], from: -2.5, to: 2.5, step: 0.5, tone: 1}]}]}
/>

<EigenGridMorph gridToggle presets={[{label: 'Matriz B', name: 'B', matrix: [[4, 1], [2, 3]],
  lines: [{dir: [1, 1], lambda: 5, tone: 1}, {dir: [1, -2], lambda: 2, tone: 2}],
  vectors: [{v: [2, -1], tone: 3, ghost: false, label: '\\vec{x}', imageLabel: 'B\\vec{x}'}],
  recipe: {v: [2, -1], coords: [1, 1], eigenText: '...', squareText: '...'}}]} />
```

| Prop | O que faz |
|---|---|
| `presets` | botões `[{label, name, matrix, window, unit, lines, vectors, lineDots, labels, note, recipe, digits}]`; cada clique anima de novo. `lines`: `[{dir, lambda, tone, label}]`, o autovalor é usado no painel; `vectors`: `[{v, tone, label, imageLabel, offset, imageOffset, ghost}]`; `lineDots`: pontos de `from` a `to` (passo `step`) ao longo de `dir`, que viajam com rastro (para ver uma reta inteira ir à origem em A − λI) |
| `lambdaSlider` | `{dirs: [d1, d2], mu, min, max, step, initial, label, vectors}`: a matriz é P·diag(λ, mu)·P⁻¹ com P = [d1 d2], e o deslizante escolhe λ |
| `gridToggle` | botões “Malha quadriculada” e “Malha dos autovetores” (linhas paralelas a `lines[0].dir`, tom 1, e a `lines[1].dir`, tom 2). Com `recipe: {v, coords, eigenText, squareText}`, desenha a receita do vetor como passos na malha escolhida e mostra o texto correspondente |
| `name` | nome da matriz no painel quando o preset não tem `name` |
| `window`, `unit`, `extent`, `duration`, `showSquare` | janela padrão, escala, alcance da malha, duração, quadrado de lado 1 |
| `caption`, `label` | legenda e texto acessível |

## EigenCharSlider

Os autovalores são os λ que fazem A − λI achatar o plano (lição 11.11). O
deslizante escolhe λ de décimo em décimo. À esquerda, as colunas de A − λI
(tons 1 e 2) e o paralelogramo (tom 3) que elas formam, cuja área com sinal é
det(A − λI). À direita, a parábola det(A − λI) para todos os λ, com o ponto
atual. Quando o paralelogramo achata, o painel diz que λ é autovalor, a reta
para onde o plano foi achatado aparece tracejada, e o vetor que vai para a
origem (o autovetor, com representante inteiro) é desenhado em cinza. Os λ
encontrados ficam no registro e marcados no eixo da parábola. Botão de varrer.

```mdx
<EigenCharSlider />
```

| Prop | O que faz |
|---|---|
| `matrix`, `name` | padrão [[4, 1], [2, 3]] e `B` |
| `min`, `max`, `initial` | faixa e valor inicial de λ (padrão −1 a 7, começando em 0) |
| `window`, `unit`, `graphY` | janela do plano, escala, faixa vertical do gráfico |
| `caption` | legenda |

## EigenRing

Dez setas (claras) e as suas imagens (lição 11.11). Cada imagem sai laranja
quando mudou de reta e verde quando ficou na reta da sua seta. O painel
escreve a matriz, o traço, o determinante e o discriminante Δ da equação
característica, e uma frase sobre quantas setas ficaram. Ao entrar na tela, o
parâmetro anda de 0 até o valor inicial.

- `kind="rotation"`: rotação de θ (deslizante de 0° a 180°, de 5 em 5; padrão
  90°). Nenhuma seta fica entre 0° e 180°; em 0° e 180° todas ficam.
- `kind="shear"`: cisalhamento [[1, k], [0, 1]] (deslizante de −2 a 2, de 0,25
  em 0,25; padrão 1). Só as setas do eixo x ficam.

```mdx
<EigenRing kind="rotation" />
<EigenRing kind="shear" />
```

| Prop | O que faz |
|---|---|
| `kind` | `'rotation'` ou `'shear'` |
| `initial` | valor inicial do parâmetro |
| `caption` | legenda |

## EigenPowerWalk

Aplicar a mesma matriz muitas vezes (lição 11.11). B = [[4, 1], [2, 3]] e
x = (2, −1) = (1, 1) + (1, −2), então Bⁿx = 5ⁿ(1, 1) + 2ⁿ(1, −2). Como os
números explodem, o desenho mostra só a direção: cada Bⁿx é encolhida até o
mesmo comprimento, com as duas partes (tom 1 ao longo de (1, 1), tom 2 ao longo
de (1, −2)), e as direções anteriores ficam como pontos no círculo. A tabela
traz os números verdadeiros de cada passo: Bⁿx, 5ⁿ, 2ⁿ, a razão (2/5)ⁿ e o
ângulo até a reta de (1, 1). Anima de n = 0 a 6 ao entrar na tela; botões
“Aplicar B mais uma vez” (até n = 8), “Voltar para x” e “Ver de novo”.

```mdx
<EigenPowerWalk />
```

| Prop | O que faz |
|---|---|
| `initial` | o n do quadro final (padrão 6) |
| `caption` | legenda |

## EigenPowerBars

As potências λ⁰ a λ¹⁰ como barras (lição 11.11): o fator acumulado da parte
de um vetor que está na reta de um autovetor de autovalor λ. Barras positivas
para cima (tom 1), negativas para baixo (tom 2); a escala se ajusta à maior
barra. Deslizante de −1,5 a 1,5 e botões com os casos da lição (0,7; 1; 1,1;
−0,5; −1; −1,2). O painel dá λ¹⁰ e a frase do caso (some, fica, cresce,
alterna).

```mdx
<EigenPowerBars />
```

| Prop | O que faz |
|---|---|
| `initial` | λ inicial (padrão 0,7) |
| `caption` | legenda |

## EigenPopulation

A população entre a cidade e o campo (lição 11.11): 10% da cidade vai para o
campo e 20% do campo vai para a cidade a cada ano, total de 900 mil.

- `mode="problem"`: diagrama das duas regiões (caixas com o nível da
  população e as setas com as mudanças do ano) e gráfico ano a ano. Anima os
  anos 0 a 4; “Mais um ano” avança até o ano 30 (o eixo passa a ir até 30
  depois do ano 10). O painel faz a conta do ano.
- `mode="solved"`: gráfico com o equilíbrio tracejado (600 e 300 mil) e, ao
  lado, cada ano como um ponto (cidade, campo) em centenas de milhares, na reta
  do total 9, indo até (6, 3) na reta de (2, 1). Deslizante da população
  inicial da cidade (0 a 900, de 50 em 50); o painel escreve a fórmula
  600 ± (c − 600) × 0,7ᵏ.

```mdx
<EigenPopulation />
<EigenPopulation mode="solved" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'problem'` ou `'solved'` |
| `caption` | legenda |

## FitFirstTry

O problema motivador da 11.12. Os cinco apartamentos (área em m², preço em
R\$ mil). A reta y = 8x − 80, que passa pelos apartamentos 1 e 2, cresce da
esquerda para a direita; em 60, 70 e 80 m² aparece o preço que ela prevê
(bolinha vazia), e um tracejado verde desce até o preço de verdade com o
rótulo “erra 70”, “erra 60” e “erra 120”. Botão “Ver de novo”.

```mdx
<FitFirstTry />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## FitLineExplorer

Os apartamentos da 11.12 no `CartesianPlane` (x de 30 a 100 m², y de 160 a
520 mil) e a reta y = mx + n, com deslizantes de m (0 a 10, de 0,5 em 0,5) e
n (−250 a 400, de 5 em 5). O erro de cada apartamento é o segmento vertical
verde do ponto até a reta (recortado na janela). O número de cada apartamento
fica à esquerda do ponto nos modos com quadrados (eles crescem para a direita)
e à direita nos outros, longe da reta. Os dados e as contas moram em
`FitLineExplorer/apartamentos.js` (`AREAS`, `PRICES`, `BEST`, `errorsOf`,
`sqeOf`, `tnum`/`pnum` com espaço nos milhares, `lineTex`/`lineText`).

```mdx
<FitLineExplorer mode="residuals" initial={[5, 50]} presets={[{m: 5, n: 50}, {m: 8, n: -80, label: '...'}]} />
<FitLineExplorer mode="squares" initial={[0, 350]} sliders={false} presets={[{m: 0, n: 350}, {m: 5, n: 50}]} />
<FitLineExplorer mode="search" initial={[8, -80]} />
<FitLineExplorer mode="solved" initialArea={65} />
<FitLineExplorer mode="train" initial={[8, -80]} />
```

| Prop | O que faz |
|---|---|
| `mode` | `'residuals'`: rótulo com sinal junto de cada ponto (acima dele quando o ponto está acima da reta) e tabela apartamento, área, preço, previsão, erro. `'squares'`: sobre cada erro, um quadrado de lado igual ao erro, quadrado de verdade na tela (largura em m² = erro × yUnit ÷ xUnit), e o SQE por extenso. `'search'` (padrão): os quadrados, o SQE, “menor soma que você já viu” (atualiza sozinha) e os botões “Registrar esta tentativa” e “Limpar a tabela”, com a tabela de tentativas (menor em negrito) e o aviso de que ela não cobre o que fica entre dois testes. `'solved'`: a reta y = 5x + 50 fixa, os erros e o deslizante da área (30 a 100, de 5 em 5); a bolinha vazia é a previsão, e fora de 40 a 80 m² o painel avisa que é extrapolação. `'train'`: os quadrados, os pesos e a perda SQE ÷ 5; o botão “Treinar” anima a reta da posição atual até (5, 50), e a perda desce até 280 |
| `initial` | `[m, n]` inicial (padrão `[8, -80]`) |
| `presets` | botões `{m, n, label?}` (sem `label`, o botão escreve a reta) |
| `sliders` | `false` esconde os deslizantes de m e n (a figura fica só com os botões) |
| `initialArea` | área inicial do modo `'solved'` (padrão 65) |
| `caption` | troca a legenda |

## FitErrorStack

Somar os erros com sinal. Cada erro é uma seta verde vertical, da reta até o
ponto (para cima quando o erro é positivo). A animação leva as cinco setas, uma
de cada vez, para uma coluna à direita (“fila dos erros”), encostando cada uma
na ponta da anterior a partir do traço do zero; um tracejado fica no lugar de
onde a seta saiu. No fim, “soma = …” junto do fim da fila. O painel escreve a
soma por extenso. Botões trocam a reta e repetem a animação.

```mdx
<FitErrorStack />
```

| Prop | O que faz |
|---|---|
| `lines` | retas `{m, n}` dos botões (padrão y = 350, y = 10x − 250, y = 5x + 50 e y = 5x + 40; as três primeiras somam zero) |
| `initial` | índice da reta inicial |
| `caption` | troca a legenda |

## FitAbsVsSquare

Dois apartamentos dividem 40 mil de erro: o A erra a (deslizante de 0 a 40,
de 5 em 5) e o B erra 40 − a. Em cima, um quadrado sobre cada erro (verde e
azul), com a área escrita dentro. Embaixo, a barra da soma sem sinal (sempre
40) e a barra da soma dos quadrados, com tracejados em 800 (o menor, em
a = 20) e 1 600 (o maior).

```mdx
<FitAbsVsSquare />
```

| Prop | O que faz |
|---|---|
| `initial` | erro inicial do A (padrão 0) |
| `caption` | troca a legenda |

## FitPredictionBars

A lista de previsões A c = m a + n 1 dos apartamentos como barras, uma por
apartamento: a parte escura (laranja) tem altura m × área; a parte clara, de
borda tracejada, tem altura n (com n negativo, ela é o trecho descontado no
alto da barra, sem preenchimento). O traço laranja no topo é a previsão; o
azul, o preço observado; o segmento verde, o erro. Deslizantes de m e n (as
mesmas faixas do `FitLineExplorer`). O painel escreve m (40, …, 80) + n (1, …,
1) = previsões, o vetor b e o resto, como colunas.

```mdx
<FitPredictionBars />
```

| Prop | O que faz |
|---|---|
| `initial` | `[m, n]` inicial (padrão `[5, 50]`) |
| `caption` | troca a legenda |

## FitProjection3D

Mínimos quadrados como projeção, em três dimensões, com os pontos (0, 2),
(1, 1) e (2, 3): cada eixo (“ponto 1”, “ponto 2”, “ponto 3”) guarda o valor de
um ponto. O pedaço de plano laranja (com malha) é o conjunto gerado pelas
colunas a = (0, 1, 2) e 1 = (1, 1, 1), desenhadas como setas laranja; a seta
azul é b = (2, 1, 3). A c (ponto laranja) anda pelo plano com os deslizantes
de m (−0,5 a 1,5) e n (0 a 2,5), de 0,25 em 0,25; o segmento verde vai de A c
até b, tracejado enquanto não é perpendicular. O painel faz A c, o resto, o
SQE e os produtos escalares do resto com as duas colunas. No pé da
perpendicular (m = 0,5, n = 1,5, resto (0,5; −1; 0,5), SQE 1,5) o segmento
fica cheio e ganha a marca de ângulo reto.

A cena usa **projeção ortogonal** própria (azimute φ no deslizante, de −80° a
60°, elevação fixa de 25°), e não a perspectiva oblíqua do `SpaceScene`: assim,
na vista de perfil (φ ≈ 38,6°, em que a direção do olhar fica dentro do plano)
o plano vira uma reta e o ângulo reto aparece reto na tela. Na vista inicial
(φ = 15°), b fica do lado de quem olha, e A c, b e as pontas das colunas ficam separados na tela; o rótulo de a fica no meio da seta. A caixa da figura é calculada sobre
todas as vistas, e o tamanho não muda ao girar.

Botões: “Levar A c ao pé da perpendicular” (anima A c até o pé), “Ver o plano
de perfil” e “Vista inicial” (animam o giro).

```mdx
<FitProjection3D />
<FitProjection3D pythagoras initial={[1, 1]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | `[m, n]` inicial (padrão `[1, 0.5]`) |
| `pythagoras` | marca o pé H (verde), o triângulo b, H, A c com o ângulo reto em H, o trecho H até A c (laranja tracejado) e escreve SQE = 1,5 + ‖A c − H‖² |
| `caption` | troca a legenda |

## FitNormalRows

As equações normais como contas. Para cada linha de A transposta (a coluna das
áreas deitada, depois a coluna de uns), a figura escreve as cinco entradas
(laranja), embaixo as cinco coordenadas do resto (verde) e, uma de cada vez,
os produtos; depois a soma. No fim, A transposta vezes o resto como vetor,
igual ou diferente do vetor nulo. Botões trocam a reta: y = 5x + 50 (somas 0 e
0) e y = 5x + 40 (somas 3 000 e 50).

```mdx
<FitNormalRows />
```

| Prop | O que faz |
|---|---|
| `initial` | 0 (y = 5x + 50, padrão) ou 1 (y = 5x + 40) |
| `caption` | troca a legenda |

## SvdCircleMorph

O círculo de raio 1 (tracejado) virando a sua imagem por uma matriz 2 × 2. A
matriz do instante anda em linha reta da identidade até a matriz,
(1 − s)I + sA; com `rotation` (em graus), o giro é animado pelo ângulo, sem
encolher. Oito pontos do círculo viajam junto. O painel escreve a matriz e,
com a figura parada, o que o círculo virou: elipse (semieixos σ₁ e σ₂),
círculo, segmento (meio comprimento σ₁) ou ponto. As contas moram em
`SvdCircleMorph/svd.js` (`svd2` com dica de sinal para v₁, `orthoKind` que diz
se uma ortogonal é rotação ou espelho e a reta do espelho, `svdN` pelo método
de Jacobi para matrizes m × n, `layersSum`).

```mdx
<SvdCircleMorph
  window={[-7, 7, -7, 7]}
  unit={28}
  presets={[
    {label: 'A', matrix: [[3, 0], [4, 5]]},
    {label: 'rotação de 30°', name: 'R', rotation: 30, matrixTex: '...'},
  ]}
/>
<SvdCircleMorph matrix={[[3, 0], [4, 5]]} v1={[1, 1]} singular window={[-7.5, 7.5, -7.5, 7.5]} unit={26} />
<SvdCircleMorph name="Q" orientation arrowLabels={{v1: '\\vec{e}_1', Av1: 'Q\\vec{e}_1'}} presets={[...]} />
```

| Prop | O que faz |
|---|---|
| `matrix` / `rotation` | a matriz (por linhas) ou um giro em graus |
| `presets` | botões `{label, matrix ou rotation, name?, matrixTex?, window?, unit?, v1?, ...}`; cada botão troca a matriz e repete a animação |
| `name` | letra da matriz no painel e nos rótulos (padrão `A`) |
| `matrixTex` | escreve a matriz em LaTeX exato no painel |
| `singular` | setas v₁ e v₂ viajando até Av₁ e Av₂; no fim, as de partida ficam claras e os dois ângulos retos aparecem |
| `v1` | dica de sinal para v₁ (a figura usa o sinal que o texto usa) |
| `orientation` | quarto de disco entre as setas de partida e arco de v₁ para v₂: depois de um espelho, o arco anda no sentido horário |
| `arrowLabels`, `offsets` | rótulos `{v1, v2, Av1, Av2}` e deslocamentos `[dx, dy, anchor]` |
| `dots` | liga ou desliga os oito pontos (padrão: ligados sem `singular`) |
| `note` | frase extra no painel, com a figura parada |
| `window`, `unit`, `duration`, `caption` | janela, escala, duração e legenda |

## SvdStretchSearch

A seta v (tom 1) de comprimento 1 no círculo, a seta Av (tom 2) terminando
na elipse tracejada, e embaixo o gráfico do comprimento de Av para cada
ângulo de 0° a 180°. O deslizante anda de grau em grau; a menos de 1° de um
extremo, um ímã puxa a seta para ele. O registro guarda o maior e o menor
comprimento vistos; quando são os de verdade, as direções ficam marcadas em
verde (σ₁ e σ₂ escritos) e o registro diz que as de partida estão a 90° e as
de chegada são perpendiculares. “Varrer todas as direções” gira a seta de 0° a
180° e registra tudo (com menos movimento, registra tudo de uma vez).

```mdx
<SvdStretchSearch />
<SvdStretchSearch squared />
```

| Prop | O que faz |
|---|---|
| `matrix`, `name`, `v1Hint` | a matriz (padrão `[[3, 0], [4, 5]]`), a letra e a dica de sinal de v₁ |
| `squared` | gráfico do comprimento ao quadrado, e o painel escreve ‖Av‖² = λ₁a² + λ₂b² |
| `initial` | ângulo inicial (padrão 0) |
| `window`, `unit`, `caption` | janela, escala e legenda |

## SvdThreeSteps

A = UΣVᵀ em três passos. O círculo de raio 1, as setas v₁ (tom 1) e v₂ (tom
2), o quarto de disco entre elas com o arco de orientação e a malha do plano
passam por Vᵀ, depois por Σ, depois por U. Um giro anima o ângulo; um espelho
anima o plano virando como uma página, com a reta do espelho tracejada. O
painel descreve cada passo (giro de quantos graus e em que sentido, espelho
em que reta, quanto estica cada eixo). Botões “Ver os três passos”, “Próximo
passo”, “Voltar ao começo” e os das matrizes.

```mdx
<SvdThreeSteps presets={[{label: 'A', matrix: [[3, 0], [4, 5]], v1: [1, 1]}]} />
<SvdThreeSteps showMatrices presets={[{label: 'A', matrix: [[3, 0], [4, 5]], v1: [1, 1], tex: {Vt: '...', Sigma: '...', U: '...'}}]} />
```

| Prop | O que faz |
|---|---|
| `presets` | botões `{label, matrix, v1?, matrixTex?, tex?, window?, unit?, offsets?, note?}` |
| `showMatrices` | escreve A = U Σ Vᵀ no painel (exatas quando o preset traz `tex`) |
| `offsets` | por estado (0 a 3), deslocamentos dos rótulos das duas setas |
| `window`, `unit`, `caption` | janela, escala e legenda |

## SvdTransposeCheck

Quatro deslizantes (coordenadas inteiras de v e w, de −3 a 3) e o painel com
(Av)·w, v·(Aᵀw) por extenso e a conta errada v·(Aw), sem transpor.

```mdx
<SvdTransposeCheck />
```

| Prop | O que faz |
|---|---|
| `matrix` | a matriz (padrão `[[3, 0], [4, 5]]`) |
| `initialV`, `initialW` | vetores iniciais |

## SvdSymmetrySlider

A matriz `base` com o deslizante mudando só a entrada de baixo, à esquerda
(c). As retas de autovetores tracejadas (tom 1 para o maior autovalor, tom 2
para o menor), com o autovalor escrito, e o arco verde do ângulo entre elas.
O painel escreve Δ = (a − d)² + 4bc e diz se a matriz é simétrica (90°), se
não há autovalor real (nenhuma reta) ou se há uma reta só.

```mdx
<SvdSymmetrySlider />
```

| Prop | O que faz |
|---|---|
| `base` | matriz inicial (padrão `[[4, 1], [2, 3]]`, a da lição de autovalores) |
| `min`, `max`, `step` | faixa do deslizante de c (padrão −1 a 3, de 0,25 em 0,25) |
| `window`, `unit`, `caption` | janela, escala e legenda |

## SvdWeightedMean

À esquerda, o círculo de raio 1, as retas de v₁ (tom 1) e v₂ (tom 2) e a seta
v (tom 3) decomposta em a v₁ + b v₂ (setas tracejadas formando um retângulo).
À direita, a barra dos pesos a² e b² (juntos medem 1) e a régua de 0 a λ₁
com a faixa clara entre λ₂ e λ₁ e o ponto λ₁a² + λ₂b². Deslizante do ângulo
de v, de grau em grau.

```mdx
<SvdWeightedMean />
```

| Prop | O que faz |
|---|---|
| `l1`, `l2` | os dois autovalores (padrão 45 e 5) |
| `v1Angle` | ângulo de v₁ em graus (padrão 45) |
| `name`, `initial`, `caption` | letra da matriz, ângulo inicial e legenda |

## SvdOuterProduct

Uma coluna (tom 2, à esquerda) vezes uma linha (tom 1, em cima). A tabela se
preenche uma linha por vez, cada casa pintada pelo brilho (0 preto,
`maxValue` branco) e com o número escrito; a casa da coluna que está sendo
usada acende. No fim, o painel conta: m + n números refazem m × n casas.
Botão “Ver de novo”.

```mdx
<SvdOuterProduct col={[1, 2, 3, 3, 2, 1]} row={[1, 1, 3, 3, 1, 1]} />
```

| Prop | O que faz |
|---|---|
| `col`, `row` | as duas listas |
| `maxValue` | brilho do branco (padrão 9) |
| `caption` | legenda |

## SvdImageLayers

Três quadros: a original, a soma das k primeiras camadas σuvᵀ e o erro (tom 2
onde a original é mais clara, tom 1 onde é mais escura). Deslizante de k (0
até o posto). Embaixo, barras da soma dos quadrados do erro para cada k (a de
k = 0 é cortada com seta quando passa do topo). O painel conta os números
guardados, k × (1 + m + n), contra os m × n da imagem, e a porcentagem da
soma dos quadrados guardada. A SVD é calculada no navegador (`svdN`).

```mdx
<SvdImageLayers image={miniatura} only="original" showValues highlight={[[0, 0], [0, 1]]} />
<SvdImageLayers image={[[3, 0], [4, 5]]} showValues maxValue={5} matrixWords />
<SvdImageLayers image={miniatura} showValues naive={13} />
<SvdImageLayers image="foto" initialK={4} />
```

| Prop | O que faz |
|---|---|
| `image` | matriz de brilhos, ou `"foto"` (32 × 32, céu, sol, montanha, casa e chão, em `foto.json`) |
| `showValues` | escreve o número em cada casa (casas de 40 px; sem números, 7 px) |
| `maxValue` | brilho do branco (padrão 9) |
| `initialK` | camadas no começo (padrão 1) |
| `only="original"` | mostra só a imagem, com as casas de `highlight` contornadas em verde |
| `naive` | botão que compara com guardar os `naive` pixels mais claros e zerar os outros |
| `matrixWords` | fala em “entradas” em vez de “pixels” e esconde a conta dos números guardados |
| `cell`, `caption` | tamanho da casa e legenda |

## SvdRowsLine

Cada linha da matriz é um ponto (tom 2). Uma reta pela origem, na direção da
seta x de comprimento 1 (tom 1), gira com o deslizante; cada ponto é
projetado na reta (bolinha vazia), e o segmento verde é a distância. A soma
dos quadrados das distâncias é o erro da camada de posto 1 (Ax)xᵀ. Embaixo, o
gráfico do erro para todas as direções, com o mínimo (σ₂² ou, em geral, o
total menos σ₁²) marcado. Registro do menor erro visto; na direção de v₁ (ímã
de 1°), a reta fica verde. Botões “Varrer todas as direções” e “Limpar o
registro”.

```mdx
<SvdRowsLine rows={[[3, 0], [4, 5]]} pointLabels={[{math: '(3,\\ 0)'}, {math: '(4,\\ 5)'}]} />
<SvdRowsLine mode="pca" rows={[[-3, -2], [-2, -1], [-1, -1], [1, 1], [2, 2], [3, 1]]} window={[-4, 4, -3, 3]} unit={48} initial={90} />
```

| Prop | O que faz |
|---|---|
| `rows` | as linhas da matriz (pontos do plano) |
| `mode` | `'layer'` (padrão): o painel escreve x e a camada (Ax)xᵀ e o erro como total menos ‖Ax‖². `'pca'`: o painel fala em quanto da variação a reta guarda |
| `name` | letra da matriz (padrão `A`) |
| `pointLabels` | rótulos `{math, dx?, dy?, anchor?}` para os pontos |
| `initial` | ângulo inicial da reta |
| `window`, `unit`, `caption` | janela, escala e legenda |

## useAnimation

Hook de `src/components/mathviz/useAnimation.js`, a base de toda figura
animada. Devolve o tempo `t` (em segundos, de 0 até `duration`) e a função
`play`; o componente desenha cada quadro em função de `t`.

```jsx
import useAnimation, {stage, arcPath, onCircle} from '../mathviz/useAnimation';

const {ref, t, play, playing} = useAnimation({duration: 4});
const lift = stage(t, 0, 1.2); // progresso suavizado (0 → 1) da etapa de 0 s a 1,2 s
return (
  <figure ref={ref}> ... </figure>  // a animação começa quando esta figura aparece
  <button onClick={() => play()}>Ver de novo</button>
);
```

| Opção | O que faz |
|---|---|
| `duration` | duração em segundos — de 2 a 5 na maioria das figuras |
| `autoplay` | `false` para só animar quando o aluno apertar o botão (padrão `true`) |
| `onFrame(t, total)` | chamada a cada quadro — útil para soltar o controle manual durante a animação |

`play({duration})` troca a duração naquela vez (como na `RadianCount`, em que
meia volta demora menos que a volta inteira).

Regras que o hook já garante, e que um componente novo não deve desfazer:

- **no build e para quem pediu menos movimento, `t` começa no fim** — o HTML
  estático e a captura de tela mostram o quadro final completo, então o
  quadro final precisa ser o que ensina;
- a animação automática acontece uma vez, quando a figura entra na tela; as
  outras vêm do botão.

Ferramentas no mesmo arquivo: `ease`, `stage(t, a, b)`, `onCircle(cx, cy, r, ângulo)`,
`arcPath(cx, cy, r, de, até)` (ângulos em radianos, anti-horário), `fmt`
(vírgula decimal), `piFraction(graus)` e `fractionOf180(graus)` (frações em
LaTeX).

Para conferir uma animação, `scripts/capturar-figuras.js` captura o quadro
final por padrão; com `MOTION=play WAIT=600` (e outro `WAIT`) ele captura
quadros do meio.

## WinchExplorer

Guincho em escala: o tambor (raio 25 cm) gira, o cabo enrola e a carga sobe. O
arco laranja da borda e a barra laranja da subida têm o mesmo comprimento no
desenho. Anima de 0 até `initial` quando aparece; depois o deslizante controla.

```mdx
<WinchExplorer initial={80} />
<WinchExplorer initial={80} showRadians />
```

| Prop | O que faz |
|---|---|
| `initial` | giro inicial em graus (padrão 80) |
| `max` | giro máximo do deslizante (padrão 180 — acima disso a carga encostaria no tambor) |
| `showRadians` | acrescenta ao painel a conversão e a conta $s = r\theta$; deixe desligado antes de o radiano ser ensinado |
| `caption` | legenda |

## RadianString

A definição de 1 radiano acontecendo: uma cópia do raio fica em pé na borda,
enrola-se nela sem esticar (a parte solta segue pela tangente) e então surgem
as duas linhas do centro, o “1 rad” e o “≈ 57,3°”. Sem props além de `caption`.

## RadianCount

Barbantes do tamanho do raio colados na borda, alternando dois tons para dar
para contar, e os mesmos pedaços esticados numa régua na mesma escala. Botões
para um quarto de volta, meia volta e volta inteira. `initial`: `'quarto'`,
`'meia'` (padrão) ou `'volta'`.

## DegreeRadianDial

Mostrador de duas escalas — graus por fora, radianos por dentro —, de 15° em
15°. O painel converte pelo raciocínio “que pedaço de 180° é esse?” antes de
mostrar o resultado. `initial` em graus (padrão 135).

## RollingWheel

Roda de raio 0,30 m rolando até 3 m sem escorregar. Pinta no mesmo tom o
trecho do chão percorrido e o arco da borda que já encostou nele, e mostra
$\theta = s/r$ e as voltas. Anima ao aparecer; o deslizante controla depois.

## WrapLine

A reta numérica, de 0 a $2\pi$, enrolando-se no círculo de raio 1 a partir de
$(1,\ 0)$. Inteiros do lado de fora da curva, múltiplos de $\frac{\pi}{2}$ do
lado de dentro; o raio e o ângulo até o último ponto enrolado no terceiro tom.
Anima ao aparecer; o deslizante controla depois.

## CommonFactorArea

Retângulos de **mesma altura** lado a lado. Ao aparecer na tela, eles
deslizam até encostar e a segunda anotação da altura some: é o fator comum
saindo em evidência. Os botões “Juntar (fatorar)” e “Separar (distribuir)”
repetem o movimento nos dois sentidos. O quadro final é o retângulo juntado,
com a largura somada embaixo.

```mdx
<CommonFactorArea
  factor="3"
  grid
  parts={[
    {size: 2, label: '2', area: '6'},
    {size: 5, label: '5', area: '15'},
  ]}
  sumLabel="2 + 5 = 7"
  splitFormula="3 \times 2 + 3 \times 5 = 21"
  mergedFormula="3 \times (2 + 5) = 21"
/>
```

| Prop | O que faz |
|---|---|
| `factor` | rótulo da altura comum, em LaTeX |
| `parts` | `{size, label, area, value?, tone?}` por retângulo: largura em unidades, rótulo da largura, rótulo da área; `value` é o número usado no painel do `slider` |
| `sumLabel` | rótulo da largura somada, que aparece quando os retângulos encostam |
| `splitFormula`, `mergedFormula` | fórmula mostrada embaixo, separado e juntado |
| `grid` | malha de quadradinhos, para a área ser contada (medidas inteiras) |
| `slider` | `{label, min, max, step, initial, digits}`: a altura comum vira um deslizante, e o painel mostra a conta separada e a juntada |
| `start="split"` + `buttons={false}` | figura parada com os retângulos separados — para o problema motivador, antes de a lição ensinar a juntar |
| `heightSize`, `unit` | altura em unidades (padrão 3) e pixels por unidade (padrão 30) |

## EqualGroups

As peças de uma expressão como $12x + 18$ (tiras de $x$ e quadradinhos de 1,
nas cores do `TileModel`) distribuídas como cartas em $k$ montes. Se todos os
montes ficam iguais, $k$ é fator comum e cada monte é o que vai dentro do
parêntese; se não, o painel diz qual tipo de peça não se dividiu. O painel
guarda os números de montes que deram certo — o maior é o MDC. As peças
deslizam até o monte novo (sem movimento para quem pediu menos movimento).

```mdx
<EqualGroups bars={12} units={18} initial={1} max={9} />
```

Props: `bars`, `units`, `letter` (padrão `'x'`), `min`, `max`, `initial`,
`caption`.

## FactorCards

Cada parcela como uma fila de cartões, um cartão por fator. Na animação, os
cartões presentes em **todas** as filas se acendem e formam a coluna do fator
comum; o resto é a sobra de cada fila. Fila que fica vazia ganha o cartão 1.
Os cartões comuns são encontrados sozinhos (interseção das listas).

```mdx
<FactorCards
  terms={[
    {tex: '8x^3', factors: ['2', '2', '2', 'x', 'x', 'x']},
    {tex: '12x^2', factors: ['2', '2', '3', 'x', 'x']},
  ]}
  common="4x^2"
  rests={['2x', '3']}
  result="8x^3 + 12x^2 = 4x^2(2x + 3)"
/>
<FactorCards still terms={[...]} />
```

| Prop | O que faz |
|---|---|
| `terms` | `{tex, factors, sign?}` por parcela; `sign: '-'` para subtração |
| `common` | rótulo do fator comum, em LaTeX |
| `rests` | o que sobra de cada parcela, em LaTeX (mostrado com seta no fim da fila) |
| `result` | fórmula final, embaixo |
| `still` | só as filas, com o sinal de vezes entre os cartões — para apresentar parcela e fator |

## SubstituteExplorer

Tabela com deslizante: o aluno escolhe o valor da letra e vê quanto cada
expressão vale. As funções vêm da lição, em JavaScript.

```mdx
<SubstituteExplorer
  compare
  initial={1}
  rows={[
    {tex: '6x + 9', f: (x) => 6 * x + 9},
    {tex: '3(2x + 3)', f: (x) => 3 * (2 * x + 3)},
    {tex: 'x(6 + 9)', f: (x) => x * (6 + 9)},
  ]}
/>
```

| Prop | O que faz |
|---|---|
| `rows` | `{tex, f, compareTo?}` por linha; `compareTo` é o índice (a partir de 0) da linha com que esta é comparada |
| `compare` | compara todas as linhas com a primeira |
| `zero` | acende as linhas que valem zero |
| `letter`, `min`, `max`, `step`, `initial` | a letra e o deslizante |
| `caption` | legenda: diga o que comparar |

Divisão por zero aparece como “não existe”. Para mostrar que uma escrita
errada coincide por acaso, comece o deslizante no valor da coincidência
(`initial`) e peça ao aluno que arraste.



---

## Componentes de Cálculo 1 (9.2 a 9.27)

Todos seguem o padrão `mathviz`: envoltos em `<div className={shared.wrapper} data-explorer="...">`, usando `CartesianPlane`, `GeoFigure`, `RiemannSum`, `SvgMath`, `Formula`, `useAnimation` e apenas os três tons `--mv-tone-1..3` (compatíveis com tema escuro e daltonismo).

### Parte I: Limites e continuidade (9.2 a 9.6)

- **`LimitSpeedometer`** (9.2): pista horizontal, secante em $s(t) = t^2$ e gráfico da velocidade média $4 + h$ com buraco em $h = 0$. Props: `mode` (`'question'` | `'solved'`), `initialH`, `caption`.
- **`LimitHoleExplorer`** (9.2): alterna buraco vazio, ponto deslocado $(2, 7)$ e ponto tapado $(2, 4)$ em $(x^2 - 4)/(x - 2)$ enquanto $x$ se aproxima de 2. Props: `mode`, `initialCase`, `initialX`, `caption`.
- **`LimitSidesCompare`** (9.2): dois cursores laterais comparando curva com acordo, salto de $\lvert x \rvert / x$ e degrau do frete em R\$ 50. Props: `initialCase`, `caption`.
- **`EpsilonDeltaExplorer`** (9.2): faixas $\varepsilon$ na saída e $\delta$ na entrada para $f(x) = 3x - 1$ em $a = 2$. Props: `initialEps`, `initialDelta`, `caption`.
- **`LimitThreeCases`** (9.3): alterna três problemas que travam em $0/0$ (polinômio, raiz e fração composta) com buraco e vizinhos convergindo. Props: `mode`, `initial`, `caption`.
- **`LimitTwinFunctions`** (9.3): compara $(x^2 - 4)/(x - 2)$ e $x + 2$ ponto a ponto fora de $x = 2$. Props: `initialX`, `caption`.
- **`LimitDirectAndLaws`** (9.3): substituição direta e propriedades do limite, com contraexemplo quando o denominador zera. Props: `initial`, `caption`.
- **`LimitRewriteAnimator`** (9.3): passo a passo animado de fatoração, conjugado e soma de frações internas com verificador numérico. Props: `initialTab`, `initialSub`, `caption`.
- **`FactoryCostFloor`** (9.4): gráfico e barras empilhadas de $C(x) = 2400/x + 18$ aproximando o piso de R\$ 18. Props: `mode`, `initialX`, `caption`.
- **`VerticalAsymptoteZoom`** (9.4): zoom vertical animado perto de $x = 2$ para $1/(x - 2)$, $1/(x - 2)^2$ e $-1/(x - 2)^2$. Props: `initialFunc`, `initialStep`, `caption`.
- **`RationalInfinityBalance`** (9.4): divisão pelo maior grau nos três casos de grau e curva que cruza a assíntota horizontal. Props: `initialCase`, `initialX`, `caption`.
- **`InfinityGrowthRace`** (9.4): corrida animada em janelas crescentes entre $\ln x$, potência e exponencial. Props: `initialWindow`, `caption`.
- **`ContinuityMotivator`** (9.5): compara frete com salto contra forno contínuo (`initial="compare"`) e $x^3 - 2x - 5$ mudando de sinal (`initial="polynomial"`). Props: `initial`, `caption`.
- **`ContinuityThreeChecks`** (9.5): placar vivo das três condições em $x = 2$ (`mode="checks"`) e continuidade em pontas, domínio e bico (`mode="domain"`). Props: `mode`, `initial`, `caption`.
- **`IntermediateValueExplorer`** (9.5): deslizante da altura $N$ no TVI, com curva de três encontros e contraexemplo com salto. Props: `initial`, `caption`.
- **`BisectionExplorer`** (9.5): passos 0 a 6 da bisseção em $x^3 - 2x - 5$ com lupa no corte e tabela de erro. Props: `initial`, `caption`.
- **`SincPromiseMotivator`** (9.6): gráfico de $(\sen x)/x$ perto de zero em radianos contra graus. Props: `mode`, `initialX`, `caption`.
- **`SqueezeTheoremTrap`** (9.6): zoom em $-x^2 \le x^2 \sen(1/x) \le x^2$ e contraexemplo com paredes sem encontro. Props: `initialZoom`, `initialCounter`, `caption`.
- **`SectorSqueezeGeometry`** (9.6): triângulo interno, setor circular e triângulo da tangente no ciclo espremendo $(\sen x)/x$ entre $\cos x$ e 1. Props: `initialX`, `caption`.
- **`OneMinusCosLimit`** (9.6): compara a folga $1 - \cos x$ com o arco $x$ perto de zero. Props: `initialX`, `caption`.

### Parte II: A derivada e regras de derivação (9.7 a 9.14)

- **`SpeedometerInstantMotivator`** (9.7): pista do carro e secante girando até a tangente em $s(t) = t^2$ em $t = 2$. Props: `initialH`, `caption`.
- **`DerivativeFunctionTracer`** (9.7): tangente móvel em $f(x)$ traçando $f'(x)$ abaixo para $x^2$, $x^3$, $\sqrt{x}$ e $1/x$. Props: `initialCase`, `caption`.
- **`LinearTangentZoom`** (9.7): zoom animado em $(2, 4)$ mostrando $x^2$ coincidir com $y = 4x - 4$. Props: `initialIndex`, `caption`.
- **`StockCornerMotivator`** (9.8): custo de estoque com bico na meta e taxas laterais discordantes. Props: `caption`.
- **`NonDiffThreeCases`** (9.8): secantes laterais no bico $\lvert x \rvert$, tangente vertical $\sqrt[3]{x}$, salto e curva suave $x^2$. Props: `initialCase`, `caption`.
- **`DiffContHierarchy`** (9.8): compara continuidade e derivabilidade em $x^2$, $\lvert x \rvert$, $\sqrt[3]{x}$ e salto. Props: `initialFunc`, `caption`.
- **`BoxPolynomialMotivator`** (9.9): volume da caixa dobrada $V(x)$ e tangente em cada corte $x$. Props: `mode`, `initial`, `caption`.
- **`PowerGeometryGrowth`** (9.9): quadrado $x^2$, cubo $x^3$, expansão $(x + h)^n$ e expoentes negativos/fracionários. Props: `initialTab`, `caption`.
- **`ConstantAndSumRules`** (9.9): efeito da constante multiplicativa $c$ e da soma $f + g$ na inclinação. Props: `initialTab`, `caption`.
- **`SubscriptionRevenueMotivator`** (9.10): retângulo do faturamento $p \times q$ contra o erro $p' \times q'$. Props: `initialMonths`, `caption`.
- **`ProductAreaL`** (9.10): L de área $f\Delta g + g\Delta f + \Delta f\Delta g$ dividido por $h \to 0$. Props: `mode`, `initialCase`, `initialH`, `caption`.
- **`QuotientAndReciprocalExplorer`** (9.10): derivada de $1/g$ e regra do quociente com o erro de inverter o numerador. Props: `initialTab`, `caption`.
- **`BalloonChainMotivator`** (9.11): balão inflando e consumo por km com taxas encadeadas. Props: `caption`.
- **`ChainThreeScales`** (9.11): três escalas $x \to u \to y$ acompanhando $\Delta y/\Delta x = (\Delta y/\Delta u)(\Delta u/\Delta x)$. Props: `initialCase`, `initialH`.
- **`OuterInnerLayerPicker`** (9.11): separa camada externa e recheio em $(3x^2 + 1)^5$, $\sqrt{x^2 + 9}$, $\sen(x^2)$ e $(\sen x)^2$. Props: `initialIdx`.
- **`TideRateExplorer`** (9.12): altura e velocidade da maré $h(t) = 2 + 1{,}5\sen(\pi t / 6)$ em 12 horas. Props: `showFormula`, `endHour`.
- **`SineCosineSlopeTracer`** (9.12): inclinação de $\sen x$ desenhando $\cos x$, de $\cos x$ desenhando $-\sen x$, e comparação com graus. Props: `initialFn`.
- **`TangentSecantDerivExplorer`** (9.12): gráfico de $\tg x$ com inclinação $\sec^2 x \ge 1$ e demais derivadas trigonométricas. Props: `caption`.
- **`BaseESlopeExplorer`** (9.13): família $a^x$ em $(0, 1)$ destacando $a = e$ como a única base com inclinação 1. Props: `initialBase`, `initialX`, `animateOnMount`.
- **`LogMirrorSlope`** (9.13): reflexão em $y = x$ levando a tangente de $e^x$ na inclinação $1/x$ de $\ln x$. Props: `initialA`.
- **`ContinuousGrowthAndSigmoid`** (9.13): crescimento contínuo $M_0 e^{kt}$ e sigmoide logística $\sigma(x)$ com $\sigma'(x) = \sigma(x)(1 - \sigma(x))$. Props: `initialTab`.
- **`CircleEscapeTangent`** (9.14): carrinho escapando pela tangente em $x^2 + y^2 = 25$ e par de pontos no mesmo $x = 3$. Props: `mode` (`'escape'` | `'twins'`), `caption`.
- **`ImplicitCurveExplorer`** (9.14): tangentes na elipse inclinada $x^2 + xy + y^2 = 7$ sem isolar $y$. Props: `caption`.
- **`InverseTrigImplicit`** (9.14): derivação implícita de $\arcsen x$ e $\arctg x$ (`mode="trig"`) e de potências racionais $x^{p/q}$ (`mode="power"`). Props: `mode`, `caption`.

### Parte III: Aplicações da derivada (9.15 a 9.22)

- **`SlidingLadderExplorer`** (9.15): escada de 5 m escorregando com base constante e topo acelerando. Props: `hideAnswer`, `caption`.
- **`ConicalTankExplorer`** (9.15): tanque cônico enchendo a vazão constante com semelhança de triângulos. Props: `caption`.
- **`RelatedRatesStepCheck`** (9.15): compara derivar antes de substituir contra congelar a medida cedo demais. Props: `caption`.
- **`MarginalProfitSign`** (9.16): sinal do lucro marginal $L'(x)$ ao longo do tamanho do lote. Props: `caption`.
- **`DerivativeSignSynchronizer`** (9.16): gráficos sincronizados de $f(x)$, $f'(x)$ e quadro de sinais. Props: `caption`.
- **`CriticalPointSaddleCheck`** (9.16): compara $x^2$, $-x^2$, $x^3$ (sem extremo) e bico onde $f'$ não existe. Props: `caption`.
- **`BoxCutoutOptimizer`** (9.17): chapa $30 \times 20$ recortada e curva de volume com ótimo exato em $x \approx 3{,}924$ cm. Props: `solved`, `caption`.
- **`ClosedIntervalTournament`** (9.17): compara pontos críticos internos com as duas pontas de $[a, b]$. Props: `mode`, `initialCase`, `caption`.
- **`FirstDerivativeSignTest`** (9.17): teste da primeira derivada e recuperação do vértice $x_v = -b/(2a)$. Props: `initialCase`, `caption`.
- **`RadarAverageSpeedExplorer`** (9.18): perfis de viagem entre dois radares destacando o instante $c$ de 100 km/h. Props: `caption`.
- **`RolleAndMvtParallelScan`** (9.18): régua paralela à secante deslizando até a tangente (Rolle, TVM e falha em $\lvert x \rvert$). Props: `caption`.
- **`ConstantDifferenceCorollaries`** (9.18): corolários do TVM (subida com $f' > 0$ e mesma derivada diferindo por constante $C$). Props: `caption`.
- **`CanMetalOptimizer`** (9.19): lata de 1 litro com busca registrada (`mode="search"`) e parcelas $2\pi r^2$ e $2000/r$ no mínimo (`mode="solved"`). Props: `mode`, `initialR`, `caption`.
- **`OptimizationModelExplorer`** (9.19): restrição no cercado do rio (`mode="fence"`) e mínimo de distância via $D(x)$ (`mode="distance"`). Props: `mode`, `initialX`, `caption`.
- **`ConcavitySteeringExplorer`** (9.20): duas vans (`mode="vans"`) e tangente girando na inflexão (`mode="tangent"`). Props: `mode`, `initialCurve`, `caption`.
- **`SecondDerivativeMatrix`** (9.20): os quatro sinais de $(f', f'')$ (`mode="quadrants"`) e teste da 2ª derivada com armadilha de $x^4$ (`mode="test"`). Props: `mode`, `caption`.
- **`CurveSketchStepBuilder`** (9.21): abertura motivadora (`mode="motivator"`) e construtor em cinco etapas (`mode="builder"`). Props: `mode`, `initialFn`, `caption`.
- **`SymmetryAndTailExplorer`** (9.21): simetria par/ímpar e caudas no infinito. Props: `mode`, `caption`.
- **`LHopitalTangentZoom`** (9.22): zoom em zeros comuns (`mode="zoom"`) e erros de aplicar sem indeterminação ou usar regra do quociente (`mode="traps"`). Props: `mode`, `initialCase`, `initialZoom`, `caption`.
- **`LHopitalHierarchyAndLogs`** (9.22): L'Hôpital repetido em $x^2/e^x$ (`mode="repeated"`) e $0^0$ em $x^x$ (`mode="power"`). Props: `mode`, `caption`.

### Parte IV: A integral (9.23 a 9.27)

- **`ReverseSpeedometerExplorer`** (9.23): velocidade constante, rampa e curva $t^2$ (`mode="motivator"`) e montagem da soma sigma (`mode="sigma"`). Props: `mode`, `initialCase`, `caption`.
- **`RiemannRefiner`** (9.23): refinamento das somas pela esquerda, direita e ponto médio cercando a área exata. Props: `mode`, `initialN`, `initialMethod`, `caption`.
- **`SignedAreaCarExplorer`** (9.24): carro avançando e dando ré com área com sinal (`mode="car"`) e nivelamento do valor médio (`mode="average"`). Props: `mode`, `initialAbs`, `caption`.
- **`IntegralPropertiesVisualizer`** (9.24): divisão/inversão do intervalo (`mode="split"`) e simetria par/ímpar (`mode="symmetry"`). Props: `mode`, `caption`.
- **`AreaAccumulatorSweeper`** (9.25): cortina de área $A(x)$ traçando a primitiva (`mode="sweep"`) e lupa na faixa $f(x)h$ (`mode="strip"`). Props: `mode`, `initialPreset`, `caption`.
- **`FundamentalEvaluationBar`** (9.25): constante $C$ movendo $F(x) + C$ sem mudar a barra $F(b) - F(a)$. Props: `mode`, `initialExample`, `caption`.
- **`AntiderivativeFamilyExplorer`** (9.26): família de primitivas com condição inicial (`mode="family"`) e exceção $x^{-1} \to \ln\lvert x \rvert + C$ (`mode="table"`). Props: `mode`, `preset`, `caption`.
- **`SubstitutionAreaMorph`** (9.26): comparação lado a lado da integral em $x$ e em $u = g(x)$ com troca de limites. Props: `mode`, `initialCase`, `caption`.
- **`BetweenCurvesExplorer`** (9.27): lucro acumulado entre receita e custo marginal (`mode="profit"`) e invariância ao descer abaixo do eixo (`mode="shift"`). Props: `mode`, `initialQ`, `caption`.
- **`CrossingAndHorizontalSlices`** (9.27): curvas que se cruzam no intervalo (`mode="crossing"`) e faixas horizontais em $dy$ (`mode="horizontal"`). Props: `mode`, `caption`.

## Componentes do aquecedor (Exemplos*)

Figuras da lição 1.2 da trilha de deep learning,
`deep-learning/do-classico-a-rede-neural/aprender-com-exemplos`. Os dados e as
contas ficam em `ExemplosRetaComBotao/aquecedor.js`: `HORAS = [1, 2, 3, 4, 5]`,
`KWH = [1.7, 2.8, 4.6, 6.1, 7.4]`, `W_MELHOR = 1.5`, e as funções `prever`,
`erros`, `perdas`, `risco` (média das perdas quadráticas),
`derivadaRisco` (22w − 33 com estes dados), `somaXY`, `somaXX`, `treinar`
(Σxy ÷ Σx²) e `curvaEmSegmentos` (curva amostrada como segmentos `muted`,
recortada em [yMin, yMax], porque as `functions` do `CartesianPlane` não têm o
tom cinza e os segmentos não são recortados pela caixa). As funções recebem
`xs` e `ys` opcionais, para outros dados. `tnum` e `pnum` são reexportados de
`FitLineExplorer/apartamentos.js`.

Conferido com Python: L(w) = 11w² − 33w + 24,772; L(1,2) = L(1,8) = 1,012;
L(1,5) = 0,022.

### ExemplosMedicoes

Os cinco usos aparecem um a um como pontos (horas, kWh), numerados; no fim, o
tracejado vertical em 6 h com “6 h: quantos kWh?”. Sem props além de `caption`.

```mdx
<ExemplosMedicoes />
```

### ExemplosPares

Botões `i = 1` a `i = 5`. O ponto escolhido fica laranja, com tracejados até os
dois eixos rotulados $x_i$ e $y_i$; o painel escreve o par e a posição no
NumPy (`x[i - 1]`). Prop `initial` (padrão 3).

### ExemplosRetaComBotao

Cinco retas da família em cinza tracejado (w = 0,5; 1; 1,5; 2; 2,5), a reta
escolhida em laranja com as previsões para 1 a 5 h (bolinhas vazias), os usos
medidos em azul. Deslizante de w de 0 a 2,5. Prop `initial` (padrão 1,2).

### ExemplosPerdaDeUm

Dois gráficos lado a lado (empilhados no celular): à esquerda, a reta e o erro
$e_i$ do exemplo escolhido (verde); à direita, a parábola $\ell = e^2$ com o
ponto $(e_i, e_i^2)$. Botões de exemplo e deslizante de w. Props `initial`
(exemplo, padrão 3) e `initialW` (padrão 1,2).

### ExemplosRisco

```mdx
<ExemplosRisco mode="tracar" />    {/* erros + curva de L traçada ao varrer w; termina em w = 1,2 */}
<ExemplosRisco mode="tangente" />  {/* tangente deslizando de 0,6 até o fundo, 1,5 */}
```

`tracar`: à esquerda, a reta e os cinco erros; à direita, L(w) traçada ponto a
ponto enquanto w varre de 0 a 2,5; no fim o ponto volta ao valor do
deslizante. Painel: as cinco perdas e a média. `tangente`: só L(w), com a
tangente (verde, encurtada para não sair da caixa) e o rótulo $L'(w)$ no eixo
de simetria; painel com o sinal da derivada. Prop `initial`.

### ExemplosFormas

Caixas empilhadas, uma por linha de código do risco (`x`, `y_chapeu = w * x`,
`erro = y - y_chapeu`, `perda = erro ** 2`, `perda.mean()`), cada uma com a
forma do array e os valores para w = 1,2. Acendem uma a uma. Usa
`styles.module.css` próprio.

### ExemplosMediaDeParabolas

Janela w de 1,1 a 1,9. As cinco perdas $\ell_i(w)$ em cinza, desenhadas uma a
uma (rótulos só em $\ell_1$ e $\ell_5$, as duas pontas), e a média L(w) em
laranja, com o fundo em 1,5 marcado por tracejado vertical. Tabela abaixo:
fundo de cada parábola (y ÷ x) e coeficiente de w² (x²).

### ExemplosPrevisao

A reta treinada ŷ = 1,5x, a faixa azul clara de 1 a 5 h (usos medidos) e o
deslizante da duração de um uso novo (0,5 a 10 h). O painel avisa quando a
duração está fora da faixa. Prop `initial` (padrão 6).

### ExemplosGrade

L(w) tracejada e os pontos de uma grade de n valores entre 0 e 2,5
(`np.linspace`); o menor da grade em verde, o fundo de verdade como bolinha
vazia laranja. Deslizante de n (2 a 30). A grade acerta o fundo exato com
n = 6, 11, 16, 21 e 26. Prop `initial` (padrão 8).

### ExemplosDadoErrado

Botões escolhem o uso medido errado; deslizante dá o consumo registrado (0 a
16 kWh). Reta treinada com os dados certos em cinza tracejado, reta treinada
com o dado errado em laranja, valor certo como bolinha vazia. O painel refaz
w = Σxy ÷ Σx² e a previsão para 6 h. Props `initialUse` (padrão 5) e
`initialValue` (padrão 15).

## Componentes de deep learning: descida do gradiente (1.3)

Todos seguem o padrão `mathviz` (`<div className={shared.wrapper} data-explorer="...">`, `CartesianPlane`, `Formula`, `useAnimation`, só os tons `--mv-tone-1..3`). Os números saem de `src/components/DescidaDados/index.js`, que guarda os cinco usos do aquecedor (`X`, `Y`) e calcula `perda(w)` e `derivada(w)` com as mesmas fórmulas do código NumPy da lição; `caminho(eta, w0, passos, d, sinal)` devolve `[w_0, ..., w_passos]`. O mesmo arquivo tem `num`/`numTex` (vírgula decimal, sem notação científica), `recortar` (recorta um segmento pela janela, porque o `CartesianPlane` não recorta `segments`) e `passoMalha`.



### DescidaNevoeiro

Perfil de vale h(s) = 1,2 + 0,16 (s − 6,2)² − 0,012 (s − 6,2)³ (um vale só no desenho), coberto por um nevoeiro com um furo em volta do caminhante. Nove passos de descida com taxa 0,8, calculados no componente; as pegadas ficam visíveis. Quadro final: o caminhante no fundo, com a inclinação quase zero. Prop: `caption`.

### DescidaLadoDoPasso

```mdx
<DescidaLadoDoPasso initial={0.5} caption="..." />
```

Parábola L(w) = 11w² − 33w + 24,772 em [−0,5; 3,5]; deslizante de w; tangente laranja (derivada negativa) ou verde (positiva), com ponta de seta no lado em que a perda diminui; em w = 1,5 a tangente fica horizontal, sem seta. Painel: L'(w) = 22w − 33 com o número. Props: `initial`, `caption`.

### DescidaPassoAnimado

```mdx
<DescidaPassoAnimado eta={0.02} w0={0} passos={6} caption="..." />
<DescidaPassoAnimado eta={0.04} passos={5} casas={6} />
<DescidaPassoAnimado eta={0.02} passos={3} sinal="mais" />
```

| Prop | O que faz |
|---|---|
| `eta`, `w0`, `passos` | taxa, ponto de partida e número de passos |
| `sinal` | `'menos'` (padrão, a regra certa) ou `'mais'` (o erro de somar a derivada: a escada sobe) |
| `casas` | casas decimais da tabela (padrão 4) |
| `caption` | legenda |

Cada passo: a tangente (verde) aparece, a seta laranja anda o passo na horizontal, o ponto cai até a curva. A janela se ajusta ao caminho. Rótulos só nos degraus com mais de 46 px.

### DescidaTaxa

Dois gráficos (lado a lado; empilhados no celular): cordas da descida sobre a parábola e w_k por passo k, sempre de w_0 = 0, 10 passos. Deslizante de η (0,005 a 0,1) e botões com os valores do plano (0,01; 0,04; 0,05; 0,08; 0,1); o botão redesenha os passos um por um. Painel: w_1 a w_5 e o comportamento com a distância depois de 10 passos. Props: `initial`, `caption`.

### DescidaFator

Barras de w_k − 1,5 para k = 0 a 8 (laranja à esquerda do fundo, verde à direita), calculadas pelo laço, não pela fórmula. Deslizante de η de 0 a 0,1 e botões 0,01; 0,02; 1/22; 0,08; 1/11; 0,1. Painel: a razão entre as duas primeiras barras ao lado de 1 − 22η, e o veredito (encolhe, zera, oscila e converge, r = −1, diverge). As barras ficam em x = k + 1 e o número do passo no alto, para não cobrir os eixos. Props: `initial`, `caption`.

### DescidaDoisVales

Perda inventada f(w) = w⁴ − 4w² + w + 6 (vale fundo em w ≈ −1,473, topo em 0,126, vale raso em 1,347). Deslizante do ponto de partida (−2 a 2); descida com η = 0,02 e 300 passos; mostra os 14 primeiros pontos e o ponto final. Com partida fora de [−2, 2] um passo pode pular o morro (w_0 = 4 vai a −0,5), por isso o deslizante fica nessa faixa. Props: `initial`, `caption`.

### DescidaParada

|L'(w_k)| para k = 0 a 32 (η = 0,02, w_0 = 0) em escala logarítmica (rótulos 10^n; o desenho sobe 7,3 para o eixo x ficar embaixo). Deslizante da tolerância de 10⁻⁶ a 10⁻¹; marca o primeiro passo abaixo dela (18 para 10⁻³). Props: `initial` (expoente, padrão −3), `caption`.

## Superficie3D

Componente-base do Cálculo 2: o gráfico $z = f(x, y)$ em três dimensões, em
SVG (sem WebGL). A superfície é uma malha de `n` × `n` células pintadas pela
altura (tom escuro embaixo, claro em cima) e escurecidas conforme ficam de lado
para a luz; o lado de baixo da superfície sai acinzentado. Células, planos e
curvas são desenhados do fundo para a frente (algoritmo do pintor), e o aluno
gira a cena arrastando o desenho (horizontal: giro em torno de $z$; vertical,
só com mouse: inclinação de até 15° para cima ou para baixo) ou pelo
deslizante “Girar a superfície”.

A câmera é a do `FitProjection3D`: projeção ortogonal, azimute φ e elevação
ε (`view={[φ, ε]}`). Com φ positivo, o eixo $x$ vai para baixo e para a
esquerda, como no `Space3D`. O tamanho da figura não muda ao girar.

Tudo que é ponto, vetor, reta tangente, nome de eixo e rótulo fica **por
cima** de tudo: nenhum rótulo some atrás da malha. Um ponto que está atrás da
superfície (na vista atual) é desenhado **vazado e tracejado**; o rótulo dele
continua visível. Curvas sobre a superfície (fatia, curva de nível, caminho)
entram na ordem de profundidade: somem atrás de uma dobra que está na frente.

**A função vem como prop JavaScript**, escrita direto no MDX:
`f={(x, y) => x * x + y * y}`. Um valor que não é número (NaN, como
`Math.sqrt` de negativo, ou `0 / 0`) marca um ponto fora do domínio: aquele
pedaço não é desenhado, e a borda sai redonda (achada por bisseção dentro de
cada célula). Com `z={[a, b]}`, o que passa dessa faixa de altura também é
cortado (útil para funções que explodem).

```mdx
import Superficie3D from '@site/src/components/Superficie3D';

<Superficie3D
  f={(x, y) => x * x + y * y}
  points={[{at: [1, 1], label: 'P', drop: true}]}
  ticks={{x: [1, 2], y: [1, 2], z: [4, 8]}}
  caption="A tigela z = x² + y²; o ponto P(1, 1, 2) e a sombra dele no chão."
/>
```

Fatia por um plano vertical, com a reta tangente à fatia (derivada parcial,
9.31). O deslizante move o plano; a animação de entrada varre o plano de
`sweep` até a posição inicial. O rótulo da fatia pode ser uma função da
posição do plano, para acompanhar o deslizante:

```mdx
<Superficie3D
  explorer="sela-corte"
  f={(x, y) => x * x - y * y}
  grad={(x, y) => [2 * x, -2 * y]}
  view={[30, 25]}
  slice={{
    y: 0.5,
    sweep: -2,
    tangent: 1,
    pointLabel: 'P',
    label: (b) => `z = x^2 - ${String(Number((b * b).toFixed(2))).replace('.', '{,}')}`,
  }}
  caption="A sela cortada pelo plano y = 0,5: a fatia é a parábola laranja, e a reta verde é a tangente a ela em x = 1."
/>
```

O painel escreve a inclinação da fatia no ponto, $\frac{\partial f}{\partial x}(1;\ 0{,}5) = 2$
(com `grad`, exata; sem `grad`, por diferença central, com $\approx$ quando não
é exata em duas casas).

Plano tangente (9.33), figura estática:

```mdx
<Superficie3D
  f={(x, y) => x * y}
  rotate={false}
  view={[-50, 30]}
  aspect={[1, 1, 1]}
  tangentPlane={{at: [1, 0.5], size: 1, lines: true, label: 'P'}}
  caption="z = xy e o plano tangente no ponto (1; 0,5; 0,5); as retas laranja são as tangentes às duas fatias."
/>
```

Domínio que não é o retângulo todo, com a curva de nível $z = c$ sobre a
superfície, a sombra dela no chão e o plano horizontal (9.29, 9.30). O chão
(`floor`) fica abaixo da superfície para a sombra aparecer:

```mdx
<Superficie3D
  explorer="hemisferio"
  f={(x, y) => Math.sqrt(1 - x * x - y * y)}
  x={[-1.2, 1.2]}
  y={[-1.2, 1.2]}
  z={[0, 1]}
  floor={-0.3}
  n={30}
  aspect={[1, 1, 0.6]}
  level={{c: 0.6, slider: [0.05, 0.95, 0.05], plane: true, connect: 4, label: 'z = c'}}
  caption="O hemisfério só existe em cima do disco x² + y² ≤ 1. A curva verde junta os pontos de altura c, e a sombra dela no chão é a curva de nível."
/>
```

Caminho sobre a superfície e vetor, e a superfície de uma perda com giro
animado na entrada (`spin`):

```mdx
<Superficie3D
  f={(x, y) => 2 * x + 3 * y}
  x={[-1.5, 1.5]}
  y={[-1.5, 1.5]}
  view={[-30, 25]}
  curves={[{x: (t) => Math.cos(t), y: (t) => Math.sin(t), t: [0, 5], arrow: true, floor: true, label: '\\gamma', labelAt: 0.5}]}
  vectors={[{from: [0, 0], to: [0.5, 0.5, 0], tone: 1, label: '\\vec{u}'}]}
  caption="..."
/>

<Superficie3D
  f={(w, b) => (14 * w * w + 3 * b * b + 12 * w * b - 46 * w - 20 * b + 38) / 3}
  x={[0, 3]}
  y={[-2, 3]}
  z={[0, 12]}
  axisLabels={['w', 'b', 'L']}
  spin={90}
  points={[{at: [1.5, 1 / 3], label: '\\text{mínimo}', tone: 3}]}
  caption="..."
/>
```

### Props gerais

| Prop | Padrão | O que faz |
|---|---|---|
| `f` | (obrigatória) | a função, `(x, y) => número`; NaN fora do domínio |
| `x`, `y` | `[-2, 2]` | intervalos do domínio desenhado |
| `z` | faixa dos valores | `[zMin, zMax]`: escala vertical **e** corte (o que sai da faixa não é desenhado) |
| `floor` | `zMin` | altura do chão (retângulo do chão, borda do domínio, sombras, curvas de nível projetadas); ponha abaixo de `zMin` para separar o chão da superfície |
| `n` | `24` | células por lado (ou `[nx, ny]`); 30 a 36 para superfícies íngremes (esfera); acima de 40 pesa no celular |
| `tone` | `1` | tom da superfície (1, 2 ou 3) |
| `mesh` | `true` | linhas da malha (as retas $x$ e $y$ constantes da grade, sobre a superfície) |
| `opacity` | `1` | opacidade das células (abaixo de 1 deixa ver o que está atrás, mas embaralha a malha) |
| `view` | `[30, 25]` | `[azimute, elevação]` em graus |
| `rotate` | `true` | arrastar e deslizante de giro; `false` faz figura estática (sem painel) |
| `spin` | `0` | graus de giro animado na entrada (a cena termina em `view`) |
| `aspect` | `[1, 1, 0.75]` | proporções da caixa desenhada (x, y, z) |
| `equal` | `false` | mesma escala nos três eixos (geometria real; ignora `aspect`) |
| `width` | `460` | largura máxima em px |
| `padding` | `30` | margem (cabe o nome dos eixos) |
| `axes` | `true` | eixos com seta, passando por `axesAt` |
| `axesAt` | origem (presa à caixa) | ponto por onde passam os três eixos |
| `axisLabels` | `['x', 'y', 'z']` | nomes dos eixos em LaTeX (ex.: `['w', 'b', 'L']`); também nomeiam o deslizante do corte e a derivada do painel ($\frac{\partial f}{\partial w}$) |
| `ticks` | nenhum | `{x: [...], y: [...], z: [...]}`: valores marcados e numerados nos eixos; número de trecho escondido atrás da superfície não aparece |
| `box` | `false` | as 12 arestas da caixa, tracejadas |
| `floorOutline` | `true` | o **retângulo** `x` × `y` desenhado no chão (cinza fino); não segue a borda de um domínio recortado |
| `domainOutline` | `false` | a **borda do domínio** no chão (onde $f$ deixa de existir ou sai da faixa `z`), achada por bisseção: `true` (linha escura) ou `{tone, width, dashed}`. Ex.: `domainOutline={{tone: 1, width: 2.4}}` desenha o círculo $x^2 + y^2 = 1$ do hemisfério |
| `grad` | numérico | `(x, y) => [fx, fy]`, para a inclinação da fatia e o plano tangente; sem ela, diferença central |
| `fname` | `'f'` | nome da função no painel |
| `caption` | | legenda (texto simples) |
| `explorer` | `'superficie-3d'` | valor de `data-explorer` (dê um nome único por figura para usar no `CLIQUES`) |
| `ariaLabel` | legenda | descrição para leitor de tela |

### `slice`: plano de corte vertical

`{x: a}` (plano $x = a$, a fatia é $y \mapsto f(a, y)$) ou `{y: b}`.

| Campo | Padrão | O que faz |
|---|---|---|
| `slider` | `true` | deslizante “Mover o corte: x = …”, com o nome do eixo tirado de `axisLabels` (`b = 0,5` com `axisLabels={['w', 'b', 'L']}`) |
| `range`, `step` | domínio, ~1/40 | faixa e passo do deslizante |
| `sweep` | | posição inicial da animação de entrada (o plano varre até `x`/`y`) |
| `tone` | `2` | tom do plano e da fatia |
| `plane`, `curve` | `true` | desenha o plano translúcido / a curva da fatia |
| `label` | | rótulo da fatia (LaTeX, ou função da posição do plano), no fim da curva; `dx`, `dy` deslocam |
| `tangent` | | a outra coordenada do ponto onde se desenha a reta tangente à fatia |
| `tangentLength` | 30% do domínio | meia-largura da reta tangente (na outra coordenada) |
| `tangentTone` | `3` | tom da reta tangente e do ponto |
| `point`, `pointLabel`, `pointDx`, `pointDy` | `true` | ponto de tangência e o rótulo dele |
| `showSlope` | `true` | painel com $\frac{\partial f}{\partial y}(a,\ b)$ (ou $\partial x$) |
| `readout` | | `(a) => 'LaTeX'`: linha extra no painel |

### `tangentPlane`: plano tangente

| Campo | Padrão | O que faz |
|---|---|---|
| `at` | (obrigatório) | `[x, y]` do ponto de tangência |
| `size` | 1/4 do domínio | meia-largura do quadrado desenhado |
| `tone`, `opacity`, `n` | `3`, `0.38`, `6` | cor, opacidade, divisões da malha do plano |
| `lines`, `lineTone` | `false`, `2` | as duas retas tangentes (direções $x$ e $y$) por cima |
| `point`, `label`, `dx`, `dy` | `true` | ponto e rótulo |
| `occlude` | `false` | por padrão o plano fica por cima da superfície (translúcido); `true` o põe na ordem de profundidade |

### `level`: curva de nível na superfície

Um objeto ou uma lista. A curva $f = c$ sai sobre a superfície e, com
`floor`, também no chão.

| Campo | Padrão | O que faz |
|---|---|---|
| `c` | (obrigatório) | a altura |
| `slider` | | `[min, max, passo]`: deslizante “Altura do nível” (só o primeiro nível com `slider`) |
| `name` | `'c'` | nome da altura no deslizante |
| `sweep` | | altura inicial da animação de entrada |
| `tone` | `3` | tom |
| `floor` | `true` | a sombra da curva no chão |
| `plane` | `false` | o plano horizontal $z = c$, translúcido (escondido onde a superfície passa por cima dele) |
| `connect` | `0` | quantas linhas tracejadas verticais ligam a curva à sombra |
| `label`, `labelAt`, `dx`, `dy` | | rótulo (LaTeX ou função de `c`), na fração `labelAt` (padrão 0,25) da curva |
| `readout` | | `(c) => 'LaTeX'`: linha no painel |

### Curvas, vetores, pontos, segmentos, rótulos

Toda posição aceita `[x, y]` (ponto **sobre a superfície**, $z = f(x, y)$) ou
`[x, y, z]`.

| Prop | Campos |
|---|---|
| `curves` | `{x: t => ..., y: t => ..., z?: t => ..., t: [a, b], samples (160), tone (2), width, dashed (o tracejado continua de um pedaço para o outro, com qualquer número de amostras), arrow, floor (sombra tracejada no chão), label, labelAt (0 a 1, padrão 1), dx, dy}`; sem `z`, a curva fica sobre a superfície |
| `vectors` | `{from (padrão origem), to, tone (2), width, label, dx, dy}` |
| `points` | `{at, label, tone (2), dx, dy (padrão −17), r, drop (tracejado até o chão e a sombra), hidden (força vazado ou cheio)}` |
| `segments` | `{from, to, tone, dashed, width}` (por cima de tudo) |
| `labels` | `{at, math, tone, dx, dy, anchor, fontSize}` |

### Painel e controles

A figura é interativa (moldura com `data-explorer`, painel e deslizantes)
quando `rotate` é `true`, quando há `slice` com deslizante, `level` com
`slider` ou alguma animação (`spin`, `sweep`). A ordem dos deslizantes, para o
`CLIQUES`: corte, nível, giro (`input[type=range] >> nth=k`). Com animação, há
o botão “Ver de novo”.

### Cuidados

- **Escolha a vista.** Com a vista padrão, o eixo $x$ aponta quase para o
  aluno e fica encurtado: uma fatia $y = b$ (curva ao longo de $x$) aparece
  melhor com `view={[-60, 25]}` ou parecido. Um plano pode cair de perfil numa
  vista azarada (aconteceu com $2x + 3y$ na vista padrão): confira a imagem.
- O pintor é aproximado: em superfícies muito dobradas, um pedaço de curva
  pode aparecer ou sumir uma célula antes. Confira a captura nas vistas que o
  aluno vai usar.
- Superfície íngreme (borda de esfera) mostra as facetas planas das células;
  suba `n` para 30 ou 36.
- Pontos ficam sempre por cima: atrás da superfície, saem vazados. Escolha
  uma vista em que o ponto importante esteja na frente.
- **Nome de eixo embaixo da superfície.** Quando a ponta de um eixo fica
  escondida (eixo deitado no chão sob uma superfície alta), a seta da ponta
  não é desenhada e o nome do eixo vai para o último trecho visível dele, ao
  lado da linha, para fora da figura. Se o eixo some inteiro, o nome fica na
  ponta, por cima da malha. Contornos: girar a vista (`view`), baixar o chão
  (`floor`), mudar o ponto dos eixos (`axesAt`), ou desligar os eixos
  (`axes={false}`) e desenhar os seus com `segments` e `labels`.
- Com `opacity` abaixo de 1, o teste de “escondido” continua tratando a
  superfície como opaca (pontos vazados, nomes de eixo deslocados).
- `x`, `y`, `z`, `aspect`, `view` são lidos como números: não passe objetos
  novos a cada renderização com valores diferentes.

## MapaDeNivel

Componente-base do Cálculo 2: o mapa de curvas de nível de $f(x, y)$ no
plano, a “vista de cima” da `Superficie3D`. As curvas $f = c$ saem de
quadrados que andam (marching squares) numa grade de `n` células no lado
maior, com o valor $c$ escrito em cima de cada curva, num lugar escolhido para
não cobrir outra curva, outro rótulo, um eixo, um número do eixo, um ponto ou
uma trajetória. Quando não há lugar livre, o rótulo daquela curva **não** é
escrito (nunca cobre outra). Por padrão as duas escalas são iguais (`yUnit`
muda isso, com o aviso da tabela abaixo) (1 em $x$ mede na tela
o mesmo que 1 em $y$): só assim o gradiente aparece perpendicular à curva de
nível.

**A função vem como prop JavaScript**: `f={(x, y) => x * y}`. Um valor que
não é número (NaN) marca um ponto fora do domínio: a região fica cinza, com a
borda tracejada, e as curvas vão até perto da borda.

Por cima do mapa: faixas coloridas por altura, pontos, setas (o gradiente num
ponto), campo de setas, ponto arrastável com painel, trajetória animada passo
a passo, descida do gradiente com deslizante de $\eta$, curva de restrição
$g(x, y) = c$ e região sombreada definida por desigualdade.

```mdx
import MapaDeNivel from '@site/src/components/MapaDeNivel';

<MapaDeNivel
  f={(x, y) => x * x + y * y}
  x={[-2.5, 2.5]}
  y={[-2.5, 2.5]}
  levels={[0.5, 1, 2, 3, 4, 5]}
  bands
  grad={(x, y) => [2 * x, 2 * y]}
  gradScale={0.4}
  points={[{at: [1, 1], label: 'P', grad: true}]}
  caption="Curvas de nível de x² + y², com faixas mais fortes onde f é maior; a seta é o gradiente em P, encolhido para 0,4 do tamanho."
/>
```

Ponto arrastável (9.35): o aluno arrasta $P$ (ou usa os deslizantes $x$ e
$y$, ou as setas do teclado). O painel escreve $P$, $f(P)$ e $\nabla f(P)$;
a seta do gradiente e a curva de nível que passa por $P$ acompanham:

```mdx
<MapaDeNivel
  explorer="xy-gradiente"
  f={(x, y) => x * y}
  levels={[-4, -2, -1, 1, 2, 4]}
  grad={(x, y) => [y, x]}
  gradScale={0.5}
  drag={{at: [1, 2], level: true, norm: true}}
  caption="Hipérboles xy = c. Arraste P: a seta (metade do gradiente) fica perpendicular à curva tracejada que passa por P."
/>
```

Descida do gradiente com deslizante de $\eta$ (9.41). A trajetória é
calculada pelo componente, $\mathbf{p}_{k+1} = \mathbf{p}_k - \eta \nabla f(\mathbf{p}_k)$,
e animada passo a passo na entrada (“Ver de novo” repete):

```mdx
<MapaDeNivel
  explorer="descida"
  f={(w, b) => (14 * w * w + 3 * b * b + 12 * w * b - 46 * w - 20 * b + 38) / 3}
  grad={(w, b) => [(28 * w + 12 * b - 46) / 3, (12 * w + 6 * b - 20) / 3]}
  x={[0, 3]}
  y={[-2, 3]}
  axisLabels={['w', 'b']}
  fname="L"
  levels={[0.2, 0.5, 1, 2, 4, 8]}
  bands
  descent={{from: [0.3, 2.6], eta: 0.12, steps: 25, slider: [0.01, 0.2, 0.01]}}
  points={[{at: [1.5, 1 / 3], tone: 3, label: '\\text{mín}', dx: 22, dy: 4}]}
  caption="Elipses da perda de mínimos quadrados dos pontos (1, 2), (2, 3) e (3, 5), e 25 passos da descida."
/>
```

(Com esses números, depois de 25 passos com $\eta = 0{,}12$ o ponto é
$\approx (1{,}005;\ 1{,}46)$ e $L \approx 0{,}238$; acima de
$\eta \approx 0{,}18$ a descida diverge.)

Restrição de Lagrange (9.42), região de integração (9.45) e domínio com
buraco:

```mdx
<MapaDeNivel
  f={(x, y) => 2 * x + 3 * y}
  levels={[-8, -6, -4, -2, 0, 2, 4, 6, 8]}
  constraint={{g: (x, y) => x * x + y * y, c: 4, label: 'x^2 + y^2 = 4', labelAt: [-1.9, 1.6], dx: -10, dy: -20}}
  arrows={[{from: [1.1094, 1.6641], grad: true, scale: 0.3, label: '\\nabla f'}]}
  points={[{at: [1.1094, 1.6641], label: 'Q', dx: 14, dy: 10}]}
  caption="..."
/>

<MapaDeNivel
  f={(x, y) => x * x + y * y}
  x={[-2, 2]}
  y={[-1, 3]}
  levels={4}
  region={{inside: (x, y) => y >= x * x && y <= 2, label: 'R', labelAt: [0, 1.2]}}
  caption="A região R entre a parábola y = x² e a reta y = 2."
/>

<MapaDeNivel
  f={(x, y) => Math.sqrt(1 - x * x - y * y)}
  x={[-1.5, 1.5]}
  y={[-1.5, 1.5]}
  levels={[0.2, 0.4, 0.6, 0.8]}
  bands
  bandTone={3}
  step={0.5}
  caption="Fora do disco a função não existe: a região fica cinza, com a borda tracejada."
/>
```

Campo de setas e trajetória dada pela lição:

```mdx
<MapaDeNivel f={(x, y) => x * x - y * y} levels={9} field={{step: 0.75, normalize: true}} caption="..." />

<MapaDeNivel
  f={(x, y) => (x * x * y) / (x ** 4 + y * y)}
  x={[-1, 1]}
  y={[-1, 1]}
  levels={[-0.4, -0.2, 0.2, 0.4]}
  step={0.5}
  path={{points: [[-1, 1], [-0.75, 0.5625], [-0.5, 0.25], [-0.25, 0.0625], [0, 0]], animate: true, label: 'y = x^2', dx: 30, dy: -14}}
  caption="..."
/>
```

### Props gerais

| Prop | Padrão | O que faz |
|---|---|---|
| `f` | (obrigatória) | a função, `(x, y) => número`; NaN fora do domínio |
| `x`, `y` | `[-3, 3]` | janela do mapa |
| `levels` | `8` | número (quantos níveis, escolhidos “redondos”: passo 1, 2, 2,5 ou 5 vezes potência de 10) **ou** lista de valores **ou** de objetos `{c, tone, width, dashed, label}`; um nível com `tone` sai mais grosso nessa cor (destaque); `label` troca o texto do rótulo (`false` tira) |
| `n` | `64` | células da grade no lado maior (curvas mais lisas com mais; acima de 100 pesa) |
| `width` | `420` | largura máxima em px (a altura segue a proporção da janela) |
| `unit` | de `width` | px por unidade, se quiser fixar |
| `yUnit` | igual a `unit` | px por unidade **no eixo y**, para janelas muito desiguais (ex.: $x$ de −3 a 3 e $y$ de −30 a 30). **Aviso:** com escalas diferentes o desenho fica esticado, e o gradiente **deixa de parecer perpendicular** à curva de nível (continua sendo; a figura é que distorce os ângulos). Diga isso na legenda, ou não use em lição de gradiente |
| `padding` | `34` | margem para números e nomes dos eixos |
| `bands`, `bandTone` | `false`, `1` | faixas entre níveis, do papel (baixo) ao tom (alto); funcionam nos dois temas |
| `lineTone` | `1` | tom das curvas |
| `curveLabels`, `labelDigits` | `true`, `2` | valor escrito em cada curva, com até tantas casas |
| `axes`, `numbers`, `grid` | `true`, `true`, `false` | eixos com seta, números nos eixos, malha |
| `axisLabels` | `['x', 'y']` | nomes dos eixos (LaTeX) |
| `step` | automático | passo dos números dos eixos (com `yUnit`, só do eixo $x$) |
| `yStep` | `step` | passo dos números do eixo $y$ (com `yUnit` e sem `yStep`, automático pela faixa de $y$) |
| `domain` | `true` | pinta de cinza onde $f$ não existe e tracejo a borda |
| `grad` | numérico | `(x, y) => [fx, fy]`; sem ela, gradiente por diferença central (e o painel do `drag` não mostra o gradiente, a não ser com `drag.gradient`) |
| `gradScale` | `1` | fator de tamanho das setas de gradiente (diga na legenda quando não for 1) |
| `fname` | `'f'` | nome da função no painel |
| `caption`, `ariaLabel` | | legenda (texto simples) e descrição |
| `explorer` | `'mapa-de-nivel'` | valor de `data-explorer` (nome único por figura para o `CLIQUES`) |

### Objetos desenhados

| Prop | Campos |
|---|---|
| `points` | `{at: [x, y], label, tone (2), dx, dy (padrão −17), r, grad (seta do gradiente saindo do ponto), scale (padrão `gradScale`), gradTone}` |
| `arrows` | `{from, to}` ou `{from, vec: [dx, dy]}` ou `{from, grad: true, scale}`; mais `tone (2), width, dashed, label, dx, dy` (rótulo na ponta) |
| `segments` | `{from, to, tone, dashed, width}` |
| `labels` | `{at, math, tone, dx, dy, anchor, fontSize}` |
| `field` | `{step (meio passo dos eixos), F ((x, y) => [u, v]; padrão: o gradiente), normalize (só direção), scale, tone (0, cinza), opacity}`: setas centradas nos pontos de uma grade |
| `constraint` | objeto ou lista `{g, c (0), tone (3), width, dashed, label, labelAt: [x, y], dx, dy}`: a curva $g(x, y) = c$, grossa |
| `region` | `{inside: (x, y) => booleano, tone (2), opacity (0,22), outline (true), label, labelAt: [x, y]}`: região sombreada, com a borda achada por bisseção |

### Trajetórias

| Prop | Campos |
|---|---|
| `path` / `paths` | um objeto / uma lista `{points: [[x, y], ...], tone (3), width, dashed, dots (true), animate (false), duration, label, labelAt (índice do ponto, padrão 0), dx, dy}`. Com `animate`, a linha anda de ponto em ponto na entrada |
| `descent` | `{from, eta, steps (20), slider: [min, max, passo], tone (2), animate (true), duration, label, readout}`: calcula a descida do gradiente com `grad` (ou numérico). O painel mostra $\eta$, o ponto depois dos passos e o valor de $f$ nele, ou avisa que a trajetória saiu do mapa. `readout(pontos, eta)` devolve linhas extras de LaTeX |

Duração da animação: `0,35 s` por passo, entre 2 e 6 s (ou `duration`).

### `drag`: ponto arrastável

| Campo | Padrão | O que faz |
|---|---|---|
| `at` | (obrigatório) | posição inicial |
| `snap` | `0.1` | passo das coordenadas (arrastar, deslizantes e teclado) |
| `label`, `labelText`, `tone`, `dx`, `dy` | `'P'`, nome, `2` | rótulo (LaTeX) e o nome em texto nos deslizantes |
| `gradient` | `true` se há `grad` | seta do gradiente no ponto e linha $\nabla f(P)$ no painel |
| `scale`, `gradTone` | `gradScale`, `2` | tamanho e tom da seta |
| `level`, `levelTone` | `false`, `3` | curva de nível que passa por $P$, tracejada |
| `norm` | `false` | linha $\lVert \nabla f(P) \rVert$ no painel |
| `readout` | | `(x, y) => 'LaTeX'` ou lista: linhas extras no painel |
| `sliders` | `true` | deslizantes das coordenadas (acessibilidade; também servem ao `CLIQUES`) |

O painel usa a notação da casa: $P = (1,\ 2)$, $(0{,}5;\ 1{,}2)$, “$=$”
quando o número é exato em duas casas e “$\approx$” quando não é. Ordem dos
deslizantes para o `CLIQUES`: $x$ do ponto, $y$ do ponto, $\eta$.

### Cuidados

- O rótulo de uma curva fica onde há espaço: com muitas curvas juntas,
  algumas ficam sem número. Prefira menos níveis a rótulos faltando.
- Num nível que só toca a função num ponto ou numa curva de máximo (por
  exemplo $c = \tfrac{1}{2}$ em $\frac{x^2 y}{x^4 + y^2}$), os quadrados que
  andam não acham a curva: não peça esse nível; desenhe a curva com `path`.
- Perto de uma descontinuidade (a origem de $\frac{x^2 y}{x^4 + y^2}$) as
  curvas se amontoam numa célula; o desenho ali é só aproximado.
- O halo dos rótulos é a cor do papel: com `bands`, o número aparece num
  retângulo claro (ou escuro, no tema escuro) sobre a faixa.

## FuncVariasCorrida

Problema motivador da lição 9.29: duas corridas de aplicativo com a mesma
distância e preços diferentes. Tarifa no alto (R\$ 5,00 de saída, R\$ 2,00
por km, R\$ 0,50 por minuto). Dois carros (A em tom 1, B em tom 2) andam os
mesmos 10 km numa rua desenhada; o A chega em 15 minutos, o B em 40. O
taxímetro de cada um anda em passos (minutos inteiros e décimos de km) e
calcula o preço com os números mostrados, para a conta fechar em qualquer
quadro. Quadro final: R\$ 32,50 e R\$ 45,00, e a frase “mesma distância,
preços diferentes”. Animação de cerca de 6 s, botão “Ver de novo”. Números
fixos.

```mdx
<FuncVariasCorrida />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## FuncVariasDominio

O domínio de uma função de duas variáveis como região do plano (lição 9.29).
Três botões escolhem a função:

- $f(x, y) = \sqrt{1 - x^2 - y^2}$: o disco $x^2 + y^2 \le 1$, com a borda em
  linha cheia (pertence ao domínio);
- $g(x, y) = \sqrt{y - x^2}$: a região em cima da parábola $y = x^2$, com a
  borda cheia;
- $h(x, y) = \frac{1}{x - y}$: o quadrado inteiro pintado, menos a reta
  $y = x$, tracejada em tom 3 (fica de fora).

O domínio é pintado em tom 1, na janela $[-2, 2] \times [-2, 2]$ com a mesma
escala nos dois eixos. O aluno arrasta o ponto $P$ (passo 0,1) ou usa os
deslizantes $x$ e $y$. $P$ dentro do domínio sai cheio (tom 2); fora, vazado
(tom 3). O painel escreve a exigência, faz o teste com os números de $P$
($1 - 0{,}9^2 - 0{,}9^2 = -0{,}62$), diz se $P$ está no domínio (e por quê
não, se não está) e, dentro, calcula o valor ($=$ quando exato em duas casas,
$\approx$ quando não).

```mdx
<FuncVariasDominio caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `caso` | `'disco'` | função inicial: `'disco'`, `'parabola'` ou `'reta'` |
| `inicio` | `[0.6, 0.7]` | posição inicial de $P$ |
| `caption` | | legenda |
| `explorer` | `'func-varias-dominio'` | valor de `data-explorer` |

Para o `CLIQUES`: os botões são `button >> nth=0..2`; os deslizantes, $x$ e
depois $y$.

## FuncVariasLevantar

Do chão à superfície (lição 9.29): o gráfico de $P(d, t) = 5 + 2d + 0{,}5t$
construído ponto a ponto, em 3D (projeção ortogonal, vista fixa
$[-62°, 22°]$). Animação de cerca de 5 s:

1. os pares $(d, t)$ da grade ($d = 0, 2, \ldots, 10$; $t = 0, 10, \ldots, 40$)
   aparecem como pontos cinza no chão;
2. cada ponto sobe até a altura $P(d, t)$, deixando uma haste tracejada; as
   colunas sobem uma depois da outra, de $d = 0$ a $d = 10$;
3. a malha (tom 1) liga os pontos de cima, com o plano translúcido;
4. as corridas A $(10,\ 15)$ (tom 1) e B $(10,\ 40)$ (tom 2) ganham rótulo
   com o preço.

Eixos $d$ (km), $t$ (min) e $P$ (R\$), com alguns números. O nome e os
números do eixo $t$ ficam embaixo do plano e por isso são desenhados por
cima, com halo. Botão “Ver de novo”. Números fixos.

```mdx
<FuncVariasLevantar />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## FuncVariasMaquina

A máquina de várias entradas (lição 9.29): o preço da corrida
$P(d, t) = 5 + 2d + 0{,}5t$ como função do par, ou, com `entradas={3}`,
$P(d, t, m) = m \times (5 + 2d + 0{,}5t)$ (tarifa dinâmica). As entradas são
fichas tracejadas (tom 1) com setas para a caixa da fórmula; a saída é uma
ficha só (tom 2), em reais. Um deslizante por entrada ($d$ de 0 a 20 km, $t$
de 0 a 60 min, $m$ de 1 a 2). O painel escreve a conta com os números no
lugar das letras, com a vírgula decimal e o ponto e vírgula entre
coordenadas quando alguma tem vírgula: $P(10;\ 15;\ 1{,}6) = \ldots = 52{,}00$.

```mdx
<FuncVariasMaquina explorer="maquina-corrida" caption="..." />
<FuncVariasMaquina entradas={3} explorer="maquina-dinamica" caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `entradas` | `2` | `2` (d, t) ou `3` (d, t, m) |
| `inicio` | `[10, 15]` ou `[10, 15, 1.6]` | valores iniciais |
| `caption` | | legenda |
| `explorer` | `func-varias-maquina-N` | valor de `data-explorer` |

## NivelPerfil

O mapa e o perfil de uma trilha (lição 9.30, Curvas de nível): a figura que
mostra por que, com níveis igualmente espaçados, curvas juntas querem dizer
subida íngreme. Em cima, uma faixa do mapa do Morro do Cume (curvas de 100 em
100 m) com uma trilha reta, $y = 0$, de oeste a leste. Embaixo, o perfil da
trilha (altitude em cada ponto), com a **mesma escala horizontal**; linhas
tracejadas levam cada cruzamento da trilha com uma curva até a mesma altitude
no perfil.

O deslizante anda pela trilha. Entre duas curvas vizinhas de valores
diferentes, a figura pinta o trecho no mapa e o triângulo da subida no perfil
(base = distância entre as curvas, altura = 100 m), e o painel escreve
$\frac{100\text{ m}}{d}$ e a porcentagem. Entre as duas curvas de 400 m (o
topo) e fora da curva de 100 m, o painel diz o que o mapa garante e não
calcula subida média.

O morro é fixo e exportado, para as outras figuras da lição usarem a mesma
função: $h(x, y) = 500\,e^{-g(x) - y^2/4}$, com $g(x) = x^2$ para $x < 0$ e
$g(x) = \frac{x^2}{6}$ para $x \geq 0$ ($x$ e $y$ em km, $h$ em m). As curvas
saem das funções de `MapaDeNivel/contorno.js` (sem editar o `MapaDeNivel`).

```mdx
import NivelPerfil, {morro} from '@site/src/components/NivelPerfil';

<NivelPerfil
  explorer="nivel-perfil"
  initial={2}
  caption="Em cima, o mapa; embaixo, o perfil da trilha reta y = 0. ..."
/>

<MapaDeNivel f={morro} x={[-2, 4]} y={[-3, 3]} levels={[100, 200, 300, 400]} bands />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `initial` | `2` | posição inicial do caminhante, em km |
| `caption` | | legenda |
| `explorer` | `'nivel-perfil'` | valor de `data-explorer`; o único deslizante é `input[type=range]` |

Números conferidos (cruzamentos exatos com a trilha): a oeste, as curvas de
100 a 400 m em $x \approx -1{,}269$; $-0{,}957$; $-0{,}715$; $-0{,}472$
(distâncias 311, 243 e 242 m); a leste, em $x \approx 3{,}108$; $2{,}345$;
$1{,}751$; $1{,}157$ (distâncias 763, 594 e 594 m).

## ParcialSecante

Derivada parcial pela definição (9.31). A figura é a **fatia** de $f(x, y)$
com uma das entradas congelada, desenhada no plano (como o `TangentExplorer`,
sobre o `CartesianPlane`). Um controle deslizante para $h$ move o ponto $B$
ao longo da fatia; a secante $AB$ gira até a tangente tracejada. O painel
escreve, com os números calculados da própria função,

$$
\frac{f(1 + h,\ 2) - f(1,\ 2)}{h} = \frac{f(2,\ 2) - f(1,\ 2)}{1} = \frac{8 - 2}{1} = 6,
$$

e uma linha que diz qual entrada fica parada e qual anda: o $h$ entra numa
coordenada só. Em $h = 0$ não há secante, e o painel avisa que a divisão não
existe.

```mdx
import ParcialSecante from '@site/src/components/ParcialSecante';

<ParcialSecante
  explorer="parcial-secante-x2y"
  f={(x, y) => x * x * y}
  at={[1, 2]}
  along="x"
  slope={4}
  hMin={-1}
  hMax={1.5}
  xMin={-0.5}
  xMax={3}
  yMin={-0.5}
  yMax={13}
  xUnit={95}
  yUnit={22}
  caption="A fatia y = 2 de f(x, y) = x²y. Arraste h para perto de zero."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f` | (obrigatória) | a função, `(x, y) => número` |
| `at` | `[1, 2]` | o ponto $(a, b)$ |
| `along` | `'x'` | a entrada que anda (`'x'` ou `'y'`); a outra fica congelada |
| `names` | `['x', 'y']` | nomes das entradas, em LaTeX (ex.: `['d', 't']`) |
| `fname` | `'f'` | nome da função |
| `slope` | numérico | inclinação exata da tangente tracejada; sem ela, diferença central interna (só para o desenho) |
| `hMin`, `hMax`, `hStep`, `hInitial` | `-1`, `1.5`, `0.05`, `1` | o controle de $h$ |
| `digits` | `3` | casas dos números do painel |
| `xMin` … `yMax`, `xUnit`, `yUnit`, `xStep`, `yStep`, `xLabelEvery`, `yLabelEvery` | | janela, como no `CartesianPlane` (o eixo horizontal é a entrada que anda; o vertical, $f$) |
| `caption` | | legenda (texto simples) |
| `explorer` | `'parcial-secante'` | valor de `data-explorer` (o deslizante de $h$ é `input[type=range] >> nth=0`) |

Pontos no painel na notação da casa: $(2,\ 2)$, $(1{,}5;\ 2)$.

## LimContCadeia

Composição de contínuas (lição 9.32), animado: perto entra, perto sai. O
exemplo fixo é $\sqrt{x^2 + y^2}$ perto de $(3,\ 4)$: o disco de raio $\delta$
em volta de $(3,\ 4)$ (tom 1), os valores de $u = x^2 + y^2$ no intervalo
$[(5 - \delta)^2,\ (5 + \delta)^2]$ (tom 2) e os de $\sqrt{u}$ em
$[5 - \delta,\ 5 + \delta]$ (tom 3). A animação encolhe o disco de 0,9 para
0,2, e os intervalos encolhem junto; o painel escreve os números. Botão “Ver
de novo”. Sem props além de `caption` e `explorer`.

```mdx
<LimContCadeia caption="..." />
```

## LimContCaminhos

Dois lados na reta, infinitos caminhos no plano (lição 9.32), animado. À
esquerda, a reta com o ponto $a$ e as setas da esquerda (tom 1) e da direita
(tom 2); à direita, o ponto $(a, b)$ e seis caminhos chegando a ele: quatro
retas (tom 1), uma parábola e uma espiral (tom 2). Bolinhas andam por cada
caminho; no quadro final aparece o disco tracejado (tom 3) “em volta de
$(a, b)$”. Botão “Ver de novo”. Sem props além de `caption` e `explorer`.

```mdx
<LimContCaminhos caption="..." />
```

## LimContDisco

O $\varepsilon$ e o $\delta$ no plano (lição 9.32), interativo. Vista de cima
de um quadrado em volta da origem, que acompanha o $\delta$ (zoom: janela de
$1{,}25\,\delta$ para cada lado). Os quadradinhos do disco de raio $\delta$
(sem o centro) ficam verdes (tom 3) quando $\lvert f - L \rvert < \varepsilon$
e laranja (tom 2) quando não. Deslizantes de $\varepsilon$ e de $\delta$ (lista
1; 0,5; 0,2; 0,1; 0,05; 0,02; 0,01; 0,005; 0,002; 0,001); botões trocam a
função. O painel diz se o $\delta$ serve e a maior distância no disco.

**Cuidado:** a pintura usa o valor no centro de cada quadradinho. Não use com
função cuja região “fora da faixa” é mais fina que um quadradinho (como a
parábola de $\frac{x^2 y}{x^4 + y^2}$ numa janela pequena): ela sairia toda
verde.

```mdx
<LimContDisco
  explorer="epsilon-delta-disco"
  funcoes={[
    {f: qxy, nome: 'q', botao: 'q = x²y/(x² + y²)', tex: '\\frac{x^2 y}{x^2 + y^2}', L: 0},
    {f: fxy, nome: 'f', botao: 'f = xy/(x² + y²)', tex: '\\frac{xy}{x^2 + y^2}', L: 0},
  ]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `funcoes` | (obrigatória) | `{f, nome, botao, tex, L}` |
| `epsRange`, `epsStep`, `epsInicial` | `[0.05, 0.45]`, `0.05`, `0.25` | deslizante de ε |
| `deltaInicial` | `1` | δ inicial (um valor da lista) |
| `caption`, `explorer` | | |

Ordem para o `CLIQUES`: `input[type=range] >> nth=0` é ε, `nth=1` é o índice
do δ na lista.

## LimContPerfil

Chegar à origem por um caminho e ler o perfil (lição 9.32), interativo. À
esquerda, o quadrado $[-1, 1]^2$ visto de cima, com o caminho (reta $y = mx$
ou parábola $y = kx^2$, tom 2). À direita, o perfil: $f$ nos pontos do
caminho contra o $x$ do ponto, com bolinha vazada no limite pelo caminho e
ponto cheio (tom 3) no valor $f(0, 0)$. Deslizante do parâmetro; com duas
famílias, botões trocam retas por parábolas. O limite por caminho vem da
lição (`limite`, `limiteTex`), para o painel escrever o valor exato.

```mdx
<LimContPerfil
  explorer="perfil-crista"
  f={gxy}
  fname="g"
  familias={[
    {tipo: 'reta', botao: 'retas y = mx', param: 'm', range: [-2, 2], step: 0.05, inicial: 0.5, limite: () => 0, limiteTex: '0'},
    {tipo: 'parabola', botao: 'parábolas y = kx²', param: 'k', range: [-3, 3], step: 0.1, inicial: 1, limite: (k) => k / (1 + k * k), limiteTex: '\\frac{k}{1 + k^2}'},
  ]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f` | (obrigatória) | a função |
| `familias` | (obrigatória) | `{tipo: 'reta' \| 'parabola', botao, param, range, step, inicial, limite, limiteTex}` |
| `valorOrigem` | `0` | valor desenhado na origem |
| `fname` | `'f'` | nome da função no título e no painel |
| `zRange`, `zTicks`, `zTickTex` | `[-0.6, 0.6]`, `±0,5`, `±\tfrac12` | escala vertical do perfil |
| `caption`, `explorer` | | |

Ordem dos controles para o `CLIQUES`: botões das famílias, depois o
deslizante (`input[type=range]`).

## LimContPlanilha

A planilha em volta da origem (lição 9.32): uma grade 5 × 5 dos pontos
$(ih,\ jh)$, $i, j$ de $-2$ a 2, com o valor da função em cada célula e “?” na
origem (onde a fórmula dá $\frac{0}{0}$). Botões trocam o passo $h$ (0,1;
0,01; 0,001), como um zoom; com mais de uma função, outros botões trocam a
função. Células pintadas pelo sinal (tom 1 positivo, tom 2 negativo), mais
fortes quanto maior o valor (até `escala`). O painel escreve a faixa da grade
e o maior e o menor valor em volta do “?”.

```mdx
<LimContPlanilha
  explorer="planilha"
  funcoes={[
    {f: fxy, nome: 'f', botao: 'f = xy/(x² + y²)', tex: '\\frac{xy}{x^2 + y^2}'},
    {f: qxy, nome: 'q', botao: 'q = x²y/(x² + y²)', tex: '\\frac{x^2 y}{x^2 + y^2}', escala: 0.1},
  ]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `funcoes` | (obrigatória) | lista `{f, nome, tex, botao, escala (0,5)}` |
| `passos` | `[0.1, 0.01, 0.001]` | passos da grade |
| `inicial` | `0` | índice do passo inicial |
| `digits` | `4` | casas dos valores |
| `caption`, `explorer` | | legenda e `data-explorer` |

## LimContVolta

Uma volta em torno da origem (lição 9.32), interativo: o confronto com
paredes que dependem só da distância. À esquerda, o círculo de raio $r$; à
direita, $f(r\cos\theta,\ r\sen\theta)$ contra $\theta$ de 0° a 360° (tom 1),
a linha do candidato $L$ (tom 3, pontilhada) e, se a função tem `parede`, as
paredes $L \pm p(r)$ (tom 2, tracejadas). Deslizante do raio; botões trocam
a função. O painel escreve a maior distância entre $f$ e $L$ na volta
(numérica, 1440 amostras).

```mdx
<LimContVolta
  explorer="volta-confronto"
  funcoes={[
    {f: qxy, nome: 'q', botao: 'q = x²y/(x² + y²)', tex: '\\frac{x^2 y}{x^2 + y^2}', L: 0, parede: (r) => r, paredeTex: 'r'},
    {f: fxy, nome: 'f', botao: 'f = xy/(x² + y²)', tex: '\\frac{xy}{x^2 + y^2}', L: 0},
  ]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `funcoes` | (obrigatória) | `{f, nome, botao, tex, L, parede, paredeTex}` |
| `rRange`, `rStep`, `rInicial` | `[0.05, 0.6]`, `0.01`, `0.5` | deslizante do raio |
| `janela` | `0.7` | meia-largura do mapa |
| `zRange`, `zTicks`, `zTickTex` | `[-0.6, 0.6]`, `±0,5`, `±\tfrac12` | escala vertical |
| `caption`, `explorer` | | |

## PlanoTangenteEscada

Lição 9.33. Animação (4 s) em $z = x^2 y$: o passo de $P = (1, 2)$ a $C = (1{,}6;\ 2{,}8)$ em dois degraus sobre a superfície, primeiro só em $x$ (até $B$, laranja), depois só em $y$ (azul). Ilustra a escada do teste das parciais contínuas. “Ver de novo”.

```mdx
<PlanoTangenteEscada caption="..." />
```

Props: `caption`, `explorer`.

## PlanoTangenteLupa

Lição 9.33. Lupa sobre uma superfície da `Superficie3D`: à esquerda a superfície inteira, com o pedaço da lupa contornado; à direita só esse pedaço, ampliado 1×, 4× ou 16× (largura e altura pelo mesmo fator, para um plano manter a inclinação na tela). Anima de 1× a 16× na entrada; botões “Lupa 1×/4×/16×” e “Ver de novo”.

- `preset="x2y"`: $x^2 y$ em $(1, 2)$ com o plano tangente; o painel dá a maior distância entre a superfície e o plano na janela e essa distância dividida pela meia-largura.
- `preset="cone"`: $\sqrt{x^2 + y^2}$ na origem, sem plano: o pedaço ampliado é sempre o mesmo cone.

```mdx
<PlanoTangenteLupa preset="x2y" caption="..." />
```

Props: `preset`, `caption`, `explorer` (padrão `plano-tangente-lupa-<preset>`).

## PlanoTangenteMontagem

Lição 9.33. Animação (6 s) em $z = x^2 y$ no ponto $P = (1, 2, 2)$: a fatia $y = 2$ e a tangente dela (tracejada, inclinação 4), a fatia $x = 1$ e a tangente (inclinação 1), e o plano que contém as duas. Termina no quadro com tudo; frase do passo atual embaixo; “Ver de novo”.

```mdx
<PlanoTangenteMontagem caption="..." />
```

Props: `caption`, `explorer`.

## PlanoTangenteNormal

Lição 9.33. O plano por $P_0 = (2, 1, 1)$ com normal $\vec{n} = (1, 2, 2)$, em escala igual nos três eixos. Deslizantes movem $P$ no plano ($x$, $y$), tiram $P$ do plano (soma $s$ ao $z$) e giram a cena (remonta a `Superficie3D` noutra vista). O painel faz $\vec{n} \cdot \overrightarrow{P_0P}$ termo a termo e diz se $P$ está no plano ou de que lado.

```mdx
<PlanoTangenteNormal caption="..." />
```

Props: `caption`, `explorer` (padrão `plano-tangente-normal`). Ordem dos deslizantes: x, y, afastar, giro.

## PlanoTangentePasso

Lição 9.33. $z = x^2 y$, o plano tangente em $P = (1, 2, 2)$ e um passo $(h, k)$ escolhido nos deslizantes ($-0{,}8$ a $0{,}8$). Marca $C$ na superfície e $C'$ no plano acima de $(1 + h, 2 + k)$, com o segmento do erro. Painel: $f$ exato, $2 + 4h + k$, $E$, tamanho do passo e $E \div \sqrt{h^2 + k^2}$. Deslizante de giro (remonta a cena).

```mdx
<PlanoTangentePasso caption="..." />
```

Props: `caption`, `explorer`, `h0`, `k0` (passo inicial, padrão 0,6). Ordem dos deslizantes: h, k, giro.

## PlanoTangenteRazao

Lição 9.33. Gráfico 2D de $\lvert E \rvert \div \rho$ contra o tamanho do passo $\rho$, uma curva por direção (8 direções, de 45° em 45°). Três botões: $x^2 y$ com o plano tangente (todas vão a 0), $x^2 y$ com um plano errado $2 + 3h + k$ (param acima de 0) e $\frac{xy}{\sqrt{x^2 + y^2}}$ na origem com o plano $z = 0$ (ficam em 0 e 0,5). Deslizante de $\rho$ com marcador; painel com o maior $\lvert E \rvert$ e a maior razão.

```mdx
<PlanoTangenteRazao caption="..." />
```

Props: `caption`, `explorer`, `initial` (`certo`, `errado` ou `sem`).

## CaminhosArvore

Árvore de dependências da regra da cadeia com vários caminhos (lição 9.34),
genérica: a lição diz os nós, as setas e os caminhos. Cada seta leva a
derivada daquela ligação (LaTeX). A animação manda um sinal (bolinha) da
entrada até a saída, um caminho de cada vez, no tom do caminho (1, depois 2);
as setas acendem conforme o sinal passa, e uma seta comum a dois caminhos
acende com duas linhas lado a lado. Quando um caminho termina, o painel
escreve o produto dele; no fim, a soma (tom 3). O quadro final mostra tudo
aceso. Usa `useAnimation` (1,6 s por caminho mais 0,8 s).

```mdx
import CaminhosArvore from '@site/src/components/CaminhosArvore';

<CaminhosArvore
  nodes={[
    {id: 't', label: 't', at: [50, 115], value: 't = 1'},
    {id: 'x', label: 'x', at: [230, 55], value: 'x = 3'},
    {id: 'y', label: 'y', at: [230, 175], value: 'y = 3'},
    {id: 'z', label: 'z', at: [410, 115], value: 'z = 24'},
  ]}
  edges={[
    {from: 't', to: 'x', label: '\\tfrac{dx}{dt} = 2', side: -1},
    {from: 't', to: 'y', label: '\\tfrac{dy}{dt} = 1', side: 1},
    {from: 'x', to: 'z', label: '\\tfrac{\\partial T}{\\partial x} = 0{,}4', side: -1},
    {from: 'y', to: 'z', label: '\\tfrac{\\partial T}{\\partial y} = -0{,}2', side: 1},
  ]}
  targets={[{
    paths: [
      {nodes: ['t', 'x', 'z'], tone: 1, name: 'Caminho por x', term: '0{,}4 \\times 2 = 0{,}8'},
      {nodes: ['t', 'y', 'z'], tone: 2, name: 'Caminho por y', term: '(-0{,}2) \\times 1 = -0{,}2'},
    ],
    result: '\\frac{dz}{dt} = 0{,}6',
  }]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `nodes` | `{id, label (LaTeX), at: [x, y] no viewBox, value (LaTeX embaixo do nó), valueDy (padrão raio + 14; negativo põe em cima), valueDx, valueSpace, muted (tracejado: quantidade que não depende da entrada)}` |
| `edges` | `{from, to, label (LaTeX), side (−1 acima/esquerda da seta, 1 abaixo), at (posição do rótulo ao longo da seta, padrão 0,5), dist (afastamento, padrão 16), space, fontSize, muted}` |
| `targets` | lista de derivadas: `{button (texto do botão; só aparece com mais de um alvo), paths: [{nodes: [ids], tone, name (texto), term (LaTeX)}], result (LaTeX), resultLabel (padrão “Soma dos caminhos”)}` |
| `width`, `height` | viewBox (padrão 460 × 230) |
| `nodeRadius` | padrão 20 |
| `headers` | `[{x, y, text}]`: títulos de coluna em texto |
| `initial` | alvo inicial (padrão 0) |
| `explorer`, `caption`, `ariaLabel` | |

Cuidados: setas que se cruzam (duas entradas, duas variáveis no meio) pedem
`at` perto da origem (0,24) e `dist` maior, para os rótulos não se
encontrarem no cruzamento. No máximo dois caminhos por alvo (três tons).

## CaminhosCurva

Curva parametrizada (lição 9.34). Duas rotas fixas: a reta do drone A da
7.33, $(1 + 2t,\ 2 + t)$, e a rota curva $(1 + 2t,\ 2 + 2t - \tfrac12 t^2)$.
O ponto $P(t)$ anda na entrada (de 0 até `tEnd`); o deslizante escolhe $t$
de 0 a 3,5. A seta laranja é o vetor velocidade, do tamanho do deslocamento de
um segundo, com as componentes $x'(t)$ e $y'(t)$ tracejadas. O painel
escreve a posição e a velocidade.

```mdx
<CaminhosCurva caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialRoute` | `'curva'` (padrão) ou `'reta'` |
| `tEnd` | instante em que a animação para (padrão 3) |
| `caption` | legenda |

Ordem para o `CLIQUES`: botões “Reta”, “Rota curva”, “Ver de novo”; um
deslizante ($t$).

## CaminhosPasso

O passo do drone A de $P = (3,\ 3)$ a $Q = (3 + 2\Delta t,\ 3 + \Delta t)$
na temperatura $T = 25 - 0{,}05[(x - 7)^2 + (y - 1)^2]$, de perto (lição
9.34). A animação anda a escada: degrau só em $x$ (tom 1, até o canto $C$),
degrau só em $y$ (tom 2), e o passo verdadeiro tracejado (tom 3). As curvas
de mesma temperatura (de 0,2 em 0,2 °C) aparecem em cinza. O deslizante
escolhe $\Delta t$ de 0,05 a 1; a tabela dá a variação de $T$ em cada degrau,
a soma e as três razões por $\Delta t$ (que vão a 0,8, −0,2 e 0,6).

```mdx
<CaminhosPasso caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | $\Delta t$ inicial (padrão 0,5) |
| `caption` | legenda |

Os três componentes usam `CaminhosArvore/styles.module.css`.

## DirecionalBussola

A bússola da derivada direcional (9.35). À esquerda (em cima, no celular), o
mapa de curvas de nível de $f$ perto de um ponto $P$, com a seta unitária
$\vec{u}$ saindo de $P$ e o círculo pontilhado de raio `uLen` onde corre a
ponta dela. O aluno gira a seta pelo deslizante ou arrastando no mapa. Ao
lado, um de dois gráficos:

- `mode="perfil"`: o perfil da caminhada reta $s \mapsto f(P + s\vec{u})$,
  $s$ de `-sRange` a `sRange`, com a reta tangente em $s = 0$. A linha
  tracejada no mapa é a caminhada. O painel mostra $\varphi$, $\vec{u}$ e a
  inclinação **medida** no perfil (diferença centrada ao longo de
  $\vec{u}$, não a fórmula). Com `showSum`, também $f_x u_1 + f_y u_2$.
- `mode="cosseno"`: a derivada direcional medida em cada ângulo
  $\varphi$ de 0° a 360°, com o ponto da direção atual. No mapa: seta do
  gradiente (tom 1, escala `gradScale`), o ângulo $\theta$ e a curva de nível
  que passa por $P$ (tom 3, tracejada). No gráfico: linhas
  $\pm\lVert \nabla f \rVert$, guia no rumo do gradiente e pontos verdes nos
  dois zeros. Na entrada a seta dá uma volta e desenha a curva
  (`useAnimation`, “Ver de novo”). Com `formula`, a curva tracejada
  $\nabla f(P) \cdot \vec{u}$ por cima: para uma função não diferenciável as
  duas não coincidem.

```mdx
import DirecionalBussola from '@site/src/components/DirecionalBussola';
import {morro} from '@site/src/components/NivelPerfil';

<DirecionalBussola
  explorer="direcional-cosseno"
  f={morro}
  at={[-1, 1]}
  x={[-2.2, 0.8]}
  y={[-0.6, 2.4]}
  levels={[100, 200, 300, 400]}
  levelLabels={[{c: 100, at: [-1.256, -0.35]}, {c: 200, at: [0.6, 1.85]}]}
  points={[{at: [0, 0], label: '\\text{cume}', dx: 22, dy: 15}]}
  mode="cosseno"
  phi={315}
  gradScale={0.0042}
  fname="h"
  pointLabel="Q"
  rateUnit="\text{ m por km}"
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f`, `grad` | (obrigatória), numérico | função; gradiente `(x, y) => [fx, fy]` (sem ele, diferença centrada nos eixos) |
| `at`, `x`, `y` | `[0, 0]`, `[-1, 1]`, `[-1, 1]` | ponto e janela do mapa (escalas iguais) |
| `levels`, `levelLabels`, `n`, `tick` | `[]`, `[]`, `80`, `1` | níveis desenhados (cinza), rótulos postos à mão `{c, at, math}`, grade, passo dos números dos eixos |
| `mode` | `'perfil'` | `'perfil'` ou `'cosseno'` |
| `phi`, `step` | `0`, `5` | ângulo inicial da seta (graus, a partir do leste) e passo |
| `uLen`, `gradScale` | `1`, `1` | comprimento desenhado de $\vec{u}$ e fator da seta do gradiente |
| `showGrad`, `showLevel`, `sweep` | `true` no cosseno | seta do gradiente, curva de nível por $P$, volta animada na entrada |
| `showSum`, `formula`, `normLine` | `false`, `false`, `true` | linha $f_x u_1 + f_y u_2$ no painel; curva $\nabla f \cdot \vec{u}$ no gráfico; linhas $\pm\lVert\nabla f\rVert$ |
| `sRange`, `zRange`, `sLabel` | `1`, automático, `'s'` | faixa do perfil |
| `fname`, `pointLabel`, `points`, `axisLabels`, `rateUnit`, `digits` | `'f'`, `'P'`, `[]`, `['x','y']`, `''`, `1` | nomes, pontos extras, unidade no painel, casas |
| `caption`, `explorer` | | legenda; `data-explorer` (o deslizante é o único `input[type=range]`) |

Cuidados: a derivada medida é numérica, $(f(P + h\vec{u}) - f(P - h\vec{u}))/(2h)$;
numa função com bico em $P$ ela daria a média dos dois lados. Use janela
com escalas iguais (o componente sempre usa), senão o gradiente não pareceria
perpendicular.

## JacobianaCadeia

A regra da cadeia com jacobianas (lição 9.36), no exemplo fixo
f(x, y) = (x² − y, xy) = (u, v), g(u, v) = (uv, u + v²) = (z, w), no ponto
(2, 1), onde (u, v) = (3, 2). Em cima, a árvore de dependências; embaixo,
J_g(3, 2) × J_f(2, 1) = J_{g∘f}(2, 1). Cada botão (∂z/∂x, ∂z/∂y, ∂w/∂x, ∂w/∂y)
escolhe uma casa e anima: o caminho por u (tom 1) acende na árvore e nas duas
matrizes, depois o caminho por v (tom 2), e por fim a casa do resultado (tom
3, com “?” até a soma). O painel escreve a soma dos dois caminhos com
`\underbrace`. Usa `useAnimation` (3 s).

```mdx
<JacobianaCadeia caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | casa inicial `[i, j]` (padrão `[0, 0]`, ∂z/∂x) |
| `caption` | legenda |

## JacobianaLupa

A jacobiana vista com lupa (lição 9.36). Dois painéis: a entrada (uma caixa de
passos em volta do ponto, em malha 4 × 4) e a saída. O deslizante muda o
tamanho da caixa; as duas janelas mudam junto, como uma lupa, então a malha
ocupa sempre o mesmo espaço e o que muda é o afastamento entre a imagem
verdadeira e a da jacobiana. Barra de escala na saída.

- `mode="erro"`: malha verdadeira no tom 1, malha da jacobiana tracejada no
  tom 2; o painel dá o maior passo e a maior distância entre nós
  correspondentes, em km e em porcentagem do passo.
- `mode="colunas"`: quadradinho no tom 3; setas de meio lado em x (tom 1) e em
  y (tom 2) na entrada e as mesmas vezes J na saída, com bolinhas vazadas onde a
  função leva as pontas; paralelogramo tracejado = imagem do quadradinho por
  J. O painel compara previsão e conta exata e dá a razão das áreas e
  |det J|.

```mdx
<JacobianaLupa preset="radar" mode="erro" />
<JacobianaLupa preset="curva" mode="colunas" />
```

| Prop | O que faz |
|---|---|
| `preset` | `'radar'`: (r, θ) ↦ (r cos θ, r sen θ) em (10; 0,6435), caixa ±0,1s km por ±0,01s rad, s de 1 a 50; `'curva'`: (x, y) ↦ (x² − y, xy) em (2, 1), quadradinho de lado h de 0,05 a 1. As funções e jacobianas ficam em `JacobianaLupa/mapas.js` |
| `mode` | `'erro'` ou `'colunas'` |
| `initial` | valor inicial do deslizante |
| `caption`, `label` | legenda e texto acessível |

## JacobianaRadar

O problema motivador da lição 9.36. À esquerda, a tela do radar (anéis de 10
em 10 km, eixos leste e norte, o raio no ângulo θ com cosseno 0,8 e seno 0,6,
o avião no tom 3). À direita, uma lupa fixa de ±0,45 km em volta do avião, com
grade de 0,1 km e o raio tracejado: a mancha verde reúne as posições com erro
de até 0,1 km na distância e 0,01 rad no ângulo. A bolinha vazada é a próxima
leitura (r + 0,1; θ + 0,01). O deslizante muda a distância de 10 a 40 km.

- `mode="pergunta"`: a bolinha vazada leva um “?”; o painel dá a leitura, o
  ponto na tela e os dois lados da mancha.
- `mode="resposta"`: setas 0,1 × coluna de r (tom 1) e 0,01 × coluna de θ
  (tom 2), soma tracejada; o painel escreve J e compara a previsão com a conta
  exata.

```mdx
<JacobianaRadar mode="pergunta" />
<JacobianaRadar mode="resposta" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'pergunta'` ou `'resposta'` |
| `initialR` | distância inicial (padrão 10) |
| `caption`, `label` | legenda e texto acessível |

## JacobianaRetro

A retropropagação como produto de jacobianas (lição 9.36), com a rede fixa da
lição: x = (1, 2), W = [[2, −1], [1, 1]], b = (1, −4), z = (1, −1),
a = ReLU(z) = (1, 0), L = (a₁ − 2)² + (a₂ − 3)² = 10. Em cima, a rede com a
jacobiana de cada etapa embaixo da caixa. Embaixo, J_L J_ReLU W e os dois
passos do produto, que aparecem um de cada vez com a contagem de
multiplicações e o total; as caixas já “engolidas” acendem na rede (tom 1 para
a ordem da perda, tom 2 para a da entrada). As duas ordens terminam em
(−4, 2). Usa `useAnimation` (3,6 s).

```mdx
<JacobianaRetro caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | ordem inicial: `'saida'` (começar pela perda) ou `'entrada'` |
| `caption` | legenda |

## JacobianaTabela

A matriz jacobiana como tabela (lição 9.36). À esquerda, cada entrada ligada a
cada saída; à direita, a matriz, com uma linha por saída e uma coluna por
entrada, desenhada casa por casa em SVG. Os botões “Linha de …” acendem no
tom 1 as ligações que chegam a uma saída e a linha dela na matriz; “Coluna de
…” acendem no tom 2 as ligações que saem de uma entrada e a coluna dela. O
painel escreve a linha ou a coluna com as parciais e os valores. Com mais de
um preset, botões em cima trocam a função.

```mdx
<JacobianaTabela
  presets={[
    {
      label: 'Radar: 2 entradas, 2 saídas',
      formula: 'f(r, \\theta) = (r\\cos\\theta,\\ r\\sen\\theta)',
      inputs: ['r', '\\theta'], outputs: ['x', 'y'],
      inputsText: ['r', 'θ'], outputsText: ['x', 'y'],
      entries: [['\\cos\\theta', '-r\\sen\\theta'], ['\\sen\\theta', 'r\\cos\\theta']],
      cellW: 84,
      atPoint: '\\text{em } r = 10:\\quad \\begin{bmatrix} 0{,}8 & -6 \\\\ 0{,}6 & 8 \\end{bmatrix}',
    },
  ]}
/>
```

| Prop | O que faz |
|---|---|
| `presets` | `[{label, formula, inputs, outputs, inputsText, outputsText, entries, cellW, rowNote, colNote, atPoint}]`; `inputs`/`outputs` em LaTeX (rótulos dos nós e da matriz), `inputsText`/`outputsText` em texto (botões), `entries` por linhas em LaTeX, `rowNote`/`colNote` frase extra do painel, `atPoint` fórmula com a matriz num ponto |
| `initialPreset`, `initialSel` | preset inicial e destaque inicial (`{kind: 'row' \| 'col', idx}`) |
| `caption`, `label` | legenda e texto acessível |

O arquivo `src/components/JacobianaTabela/matriz.jsx` tem as peças comuns das
figuras da 9.36: `MatrixSvg` (matriz com colchetes, rótulos de linha e coluna e
casas pintadas por tom), `matrixSize`, `toneVar`, `num` e `numText`.

## GradVetorCampo

Curvas de nível e campo de setas do gradiente de uma função de
$\mathbb{R}^2$ em $\mathbb{R}$ (lição 9.37). As curvas saem de uma grade
(marching squares, cinza); a curva que passa pelo ponto escolhido fica em
tom 3, e o gradiente no ponto é uma seta em tom 1. Dois deslizantes movem o
ponto. O painel escreve $f$ no ponto, o gradiente pela regra e pela
diferença central ($h = 0{,}001$); no ponto em que o gradiente é nulo, a
seta some e o painel avisa. Cada `kind` é um caso pronto:

- `linear`: $2x_1 + x_2$, retas paralelas, a mesma seta $(2,\ 1)$ em todo
  ponto (setas proporcionais ao tamanho);
- `norma`: $x_1^2 + x_2^2$, círculos, setas $2\vec{x}$ proporcionais;
- `quadratica`: $\vec{x}^{\mathsf{T}}A\vec{x}$ com
  $A = \begin{bmatrix} 2 & 2 \\ 0 & 1 \end{bmatrix}$ (não simétrica),
  elipses; o botão mostra a conta errada $2A\vec{x}$ em tom 2, que não é
  perpendicular à curva (setas só de direção);
- `residuo`: o SQE dos três pontos da lição 11.12 em função de
  $(m,\ n)$, elipses alongadas, mínimo marcado em $(0{,}5;\ 1{,}5)$ (setas
  só de direção).

Para outra função, acrescente um caso em `CASES` (f, gradiente, janela
quadrada, níveis, espaçamento das setas, modo `proportional` ou
`direction`, ponto inicial, passo dos deslizantes, nomes dos eixos).

```mdx
<GradVetorCampo kind="linear" />
<GradVetorCampo kind="quadratica" showWrong />
<GradVetorCampo kind="residuo" />
```

| Prop | O que faz |
|---|---|
| `kind` | `'linear'`, `'norma'`, `'quadratica'` ou `'residuo'` |
| `showWrong` | começa mostrando a seta errada $2A\vec{x}$ (só em `quadratica`) |
| `caption` | legenda |

## GradVetorCompra

A nota da compra como função do vetor de quantidades (lição 9.37, problema
motivador). Tabela com café, queijo e pão: quantidade $q_i$ (tom 1), preço
$p_i$ (tom 2) e quanto o total sobe (tom 3). A animação (cerca de 8 s) põe
uma unidade a mais de cada item, um de cada vez, com a linha acesa e o
painel reescrevendo o total ($42 \to 46$, $52$, $44$); a subida entra na
última coluna. No quadro final as três subidas ganham colchetes, $= \vec{p}$,
e o painel escreve $\nabla_{\vec{q}}\, T = (4,\ 10,\ 2) = \vec{p}$. Botão “Ver
de novo”. Os números são fixos (os da lição 7.31).

```mdx
<GradVetorCompra />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## GradVetorDiferencaCentral

Diferença de um lado só contra diferença central (lição 9.37). Gráfico de
uma fatia $g(t)$ com a tangente em $a = 1$ (tracejada), a secante de um lado
só, de $a$ a $a + h$ (tom 2), e a secante central, de $a - h$ a $a + h$
(tom 1). Deslizante de $h$ (0,1 a 1). Botões trocam a função: parábola
$t^2 + 6t$ (a central fica paralela à tangente para todo $h$; derivada 8) e
cúbica $t^3$ (a central dá $3 + h^2$). O painel escreve as três inclinações.
Com $h$ pequeno, os rótulos $a - h$ e $a + h$ se afastam e o $a$ desce uma
linha, para não se sobreporem.

```mdx
<GradVetorDiferencaCentral />
<GradVetorDiferencaCentral initialCase="cubica" initialH={0.5} />
```

| Prop | O que faz |
|---|---|
| `initialCase` | `'parabola'` (padrão) ou `'cubica'` |
| `initialH` | $h$ inicial (padrão 1) |
| `caption` | troca a legenda |

## GradVetorFormato

Os formatos do gradiente de uma função de saída numérica (lição 9.37). A
entrada $\vec{q}$ como coluna $3 \times 1$ (tom 1), a saída $T = 42$ como
caixa $1 \times 1$, a jacobiana $J_T$ como linha $1 \times 3$ (tom 3). A
animação (3 s) tira uma cópia da linha e a põe em pé, casa por casa, ao lado
da entrada: $\nabla_{\vec{q}}\, T = J_T^{\mathsf{T}}$, $3 \times 1$, com um
colchete tracejado “mesmo formato” ligando entrada e gradiente. Números
fixos da compra (quantidades 3, 2, 5; preços 4, 10, 2).

```mdx
<GradVetorFormato />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## GradVetorQuadrados

$\lVert \vec{x} \rVert^2 = x_1^2 + x_2^2$ como a soma das áreas de dois
quadrados, de lados 3 e 2 (lição 9.37). Esticar o lado de um quadrado em
$h$, com o outro parado, acrescenta duas tiras $\text{lado} \times h$ (tom 2)
e um quadradinho $h^2$ no canto (tom 3). Na entrada da figura o lado cresce
de 0 até $h$ (2 s). Deslizante de $h$ (0,1 a 1) e botões “Esticar o lado 1/2”.
O painel escreve a área nova, a área dividida por $h$ e o limite
$2 \times \text{lado} = 2x_i$.

```mdx
<GradVetorQuadrados />
```

| Prop | O que faz |
|---|---|
| `initialH` | $h$ inicial (padrão 0,5) |
| `caption` | troca a legenda |

## GradVetorResiduos

A derivada parcial de $\lVert \vec{b} - A\vec{c} \rVert^2$ passa por todos os
resíduos (lição 9.37). Os três pontos da lição 11.12, $(0,\ 2)$, $(1,\ 1)$
e $(2,\ 3)$, a reta $y = mt + n$ (tom 1) e os resíduos (tom 3). Tracejada
(tom 2), a reta com a coordenada escolhida aumentada em 0,5: as três
previsões mudam juntas. Abaixo, uma tabela HTML com, para cada dado, a
entrada da coluna $j$ de $A$, o resíduo e a contribuição $-2a_{ij}r_i$, e a
soma, que é a derivada parcial. Botões escolhem $\vec{c}$ ($(1;\ 0{,}5)$,
$(0{,}5;\ 1{,}5)$, $(0;\ 0)$) e a coordenada ($m$ ou $n$).

```mdx
<GradVetorResiduos />
```

| Prop | O que faz |
|---|---|
| `caption` | troca a legenda |

## GradVetorTabela

A forma quadrática $\vec{x}^{\mathsf{T}}A\vec{x}$ como tabela de parcelas
$a_{jk}x_jx_k$ (lição 9.37). Botões escolhem a coordenada $x_i$: acendem a
linha $i$ (tom 1) e a coluna $i$ (tom 2); a casa da diagonal, nas duas, fica
em tom 3. Cada casa acesa mostra a sua derivada ($a_{ik}x_k$, $a_{ji}x_j$ ou
$2a_{ii}x_i$, com o valor); as apagadas mostram o produto numérico. O painel
soma a linha, $(A\vec{x})_i$, a coluna, $(A^{\mathsf{T}}\vec{x})_i$, e
compara a soma com a diferença central. Funciona com qualquer $n$ até 4.

```mdx
<GradVetorTabela />
<GradVetorTabela A={[[2, 2], [0, 1]]} x={[1, 1]} />
```

| Prop | O que faz |
|---|---|
| `A` | matriz quadrada, por linhas (padrão `[[1, 2, 0], [0, 3, 1], [2, 0, 1]]`) |
| `x` | o vetor (padrão `[1, -1, 2]`) |
| `caption` | troca a legenda |

## GradMatrizCamada

A camada $\vec{z} = W\vec{x} + \vec{b}$ e a perda
$L = \lVert \vec{y} - \vec{z} \rVert^2$, percorridas para a frente e para
trás (lição 9.38). Entradas à esquerda, saídas no meio, a perda à direita;
cada ligação $w_{ij}$ vai da entrada $j$ à saída $i$. Três modos:

- `caminho` (parado, com botões $w_{11}$ a $w_{23}$): o caminho
  $w_{ij} \to z_i \to L$ acende em tom 1 e a outra saída se apaga; o painel
  escreve a regra da cadeia por um caminho, $g_i \times x_j$;
- `pesos` (animado): ligação por ligação, a entrada $x_j$ (tom 1) e o sinal
  $g_i$ da saída (tom 2) se encontram, e $g_i x_j$ (tom 3) fica na ligação e
  na casa $(i,\ j)$ da tabela $\frac{\partial L}{\partial W}$ embaixo. Parado,
  clique numa casa da tabela para ver a conta;
- `ida-e-volta` (animado): a ida em tom 1 (cada saída recolhe a sua linha de
  $W$, depois a perda), a volta em tom 2 ($\vec{g}$ nas saídas, e cada
  entrada recolhe os sinais pelas ligações da sua coluna, com setas para
  trás). O número à esquerda de cada entrada é a coordenada de
  $W^{\mathsf{T}}\vec{g}$. Parado, botões “Volta até $x_j$” escolhem a
  entrada e o painel escreve $w_{1j} g_1 + w_{2j} g_2$.

```mdx
<GradMatrizCamada modo="caminho" />
<GradMatrizCamada modo="pesos" />
<GradMatrizCamada modo="ida-e-volta" />
```

| Prop | O que faz |
|---|---|
| `modo` | `'caminho'`, `'pesos'` ou `'ida-e-volta'` |
| `weights`, `bias`, `input`, `target` | $W$, $\vec{b}$, $\vec{x}$ e o alvo (padrão: a camada da 11.3, alvo $(8,\ 4)$, $\vec{g} = (2,\ -4)$) |
| `peso` | peso inicial no modo `caminho` (padrão `[0, 1]`) |
| `entrada` | entrada em foco no quadro final de `ida-e-volta` (padrão 0) |
| `caption`, `label` | legenda e texto acessível |

O desenho da camada mora em `GradMatrizCamada/Camada.jsx` (exporta `Camada`,
`GEO`, `inY`, `outY`, `perdaY`, `alturaCamada`): quem chama decide cor,
espessura, seta e rótulo de cada ligação e de cada nó. O `GradMatrizPeso`
usa o mesmo desenho. Pensado para 3 entradas e 2 saídas.
`data-explorer="grad-matriz-camada-<modo>"`.

## GradMatrizExterno

Coluna vezes linha e linha vezes coluna (lição 9.38), pela regra linha por
coluna da 11.7, no arranjo de tabuada: o fator da direita em cima (tom 2), o
da esquerda à esquerda (tom 1), o resultado no cruzamento (tom 3).

- `modo="externo"`: $\vec{u}$ em pé vezes $\vec{v}^{\mathsf{T}}$ deitado. A
  tabela $m \times n$ se preenche casa por casa, cada uma com um par só,
  $u_i \times v_j$. Parada, clique numa casa para ver a conta; sem casa
  escolhida, o painel lê as linhas (múltiplos de $\vec{v}^{\mathsf{T}}$) e as
  colunas (múltiplos de $\vec{u}$).
- `modo="interno"`: $\vec{u}^{\mathsf{T}}$ deitado vezes $\vec{v}$ em pé. Uma
  casa só, e os pares entram nela um de cada vez; o painel termina com o
  produto escalar. Os dois vetores precisam ter o mesmo tamanho.

```mdx
<GradMatrizExterno u={[2, -4]} v={[2, 1, 3]} modo="externo" />
<GradMatrizExterno u={[1, -2, 2]} v={[2, 1, 3]} modo="interno" />
```

| Prop | O que faz |
|---|---|
| `u`, `v` | os dois vetores |
| `modo` | `'externo'` ou `'interno'` |
| `nomeU`, `nomeV` | nomes em LaTeX (padrão `\\vec{u}` e `\\vec{v}`); a transposta é posta pelo componente |
| `cell`, `cellH` | largura e altura das casas (padrão 46 e 34) |
| `caption` | legenda |

Usa `Cell`, `Brackets`, `num` e `factor` de `MatrixKit`.
`data-explorer="grad-matriz-externo-<modo>"`.

## GradMatrizPeso

Mexer num peso só de uma camada e ver a perda mudar (lição 9.38). À
esquerda, a camada $\vec{z} = W\vec{x} + \vec{b}$ ligada à perda
$L = \lVert \vec{y} - \vec{z} \rVert^2$ (desenho de `GradMatrizCamada/Camada`):
o peso escolhido em tom 1, com o valor atual, e a perda em tom 2. À direita,
o gráfico da perda como função desse peso, com os outros parados: parábola
(tom 2), ponto atual, tangente tracejada no valor original (tom 1). O
deslizante muda o peso (passo 0,1); o painel escreve $W$-entrada, $\vec{z}$,
$L$, $\Delta L$, a taxa da secante e a inclinação da tangente. Com mais de
um peso em `pesos`, botões escolhem o peso; com `tabela`, cada peso visitado
deixa a sua inclinação na casa dele de $\frac{\partial L}{\partial W}$ (as
outras ficam com ?). Entrada nula deixa a perda reta, no meio do gráfico.
Os dois desenhos ficam lado a lado e empilham abaixo de 640 px.

```mdx
<GradMatrizPeso pesos={[[0, 1]]} />
<GradMatrizPeso tabela />
<GradMatrizPeso bias={[0, 0]} input={[1, 0, 2]} target={[4, 2]} tabela />
```

| Prop | O que faz |
|---|---|
| `weights`, `bias`, `input`, `target` | $W$ (por linhas), $\vec{b}$, $\vec{x}$ e o alvo $\vec{y}$ (padrão: a camada da 11.3, alvo $(8,\ 4)$, perda 5) |
| `pesos` | pesos que o aluno pode escolher, `[[i, j], ...]` contando do 0 (padrão: todos) |
| `inicial` | peso escolhido no começo (padrão `[0, 1]`, o $w_{12}$) |
| `tabela` | mostra a tabela $\frac{\partial L}{\partial W}$ que se preenche com os pesos visitados |
| `alcance` | quanto o deslizante move o peso para cada lado (padrão 1,5) |
| `caption` | legenda |

Desenho pensado para 3 entradas e 2 saídas. `data-explorer="grad-matriz-peso"`.

## HessianaArvore

Árvore animada de três andares (lição 9.39): a função no topo, as duas
parciais no meio, as quatro derivadas de segunda ordem embaixo. Setas azuis
(tom 1) são "derive em x"; laranja (tom 2), "derive em y". No fim, as duas
mistas ficam em verde (tom 3) com o rótulo "as duas mistas". Botão "Ver de
novo".

```mdx
<HessianaArvore caption="..." />
<HessianaArvore formulas={{f: 'f = x^2 y^3', fx: 'f_x = 2xy^3', fy: 'f_y = 3x^2y^2', fxx: 'f_{xx} = 2y^3', fxy: 'f_{xy} = 6xy^2', fyx: 'f_{yx} = 6xy^2', fyy: 'f_{yy} = 6x^2 y'}} />
```

| Prop | O que faz |
|---|---|
| `formulas` | `{f, fx, fy, fxx, fxy, fyx, fyy}` em LaTeX; padrão: $x^3 y + 2y^2$ |
| `caption` | legenda |

## HessianaDirecao

Lição 9.39. À esquerda, as curvas de nível de $\Delta L = \frac{1}{2}\vec{v}^{\mathsf{T}}H\vec{v}$
com $H = \begin{bmatrix} 22 & 6 \\ 6 & 2 \end{bmatrix}$ (perda do aquecedor
perto do mínimo, em $\Delta w$ e $\Delta b$), e a reta na direção
$\vec{u} = (\cos\theta,\ \sen\theta)$ (tom 2). À direita, a fatia
$\frac{1}{2}(\vec{u}^{\mathsf{T}}H\vec{u})\,t^2$. Deslizante $\theta$ de
$-90°$ a $90°$ e botões “eixo w”, “eixo b”, “(1, 1)”, “(1, −1)”. Painel: $\vec{u}$, a curvatura
$\vec{u}^{\mathsf{T}}H\vec{u}$ e o $\Delta L$ de um passo de comprimento 0,1
(“=” quando exato em duas casas, “≈” quando não). A matriz está fixa no
arquivo (`Hm`).

```mdx
<HessianaDirecao initialAngle={0} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialAngle` | ângulo inicial em graus |
| `caption` | legenda |

## HessianaFormas

Lição 9.39. Botões trocam entre tigela $x^2 + y^2$, sela $x^2 - y^2$ e calha
$x^2$. À esquerda, uma `Superficie3D` estática (`rotate={false}`) com a fatia
$y = 0$ (laranja) e a fatia $x = 0$ (verde); à direita, o `MapaDeNivel` da
mesma função com as duas fatias como retas. O painel escreve $f_x$, $f_y$
(nulas na origem), $f_{xx}$ e $f_{yy}$ e uma frase. As molduras internas dos
dois componentes-base são apagadas por CSS (`styles.module.css`), sem editar
os componentes. Os casos estão fixos no arquivo (objeto `CASOS`, com a vista
de cada um: a calha usa `view={[55, 42]}` para o fundo aparecer).

```mdx
<HessianaFormas initial="tigela" caption="..." />
```

| Prop | O que faz |
|---|---|
| `initial` | `'tigela'`, `'sela'` ou `'calha'` |
| `caption` | legenda |

Para o `CLIQUES`: `button:has-text('Sela')`, `button:has-text('Calha')`.

## HessianaParabola

Lição 9.39. $f(x) = x^3 - 3x$ perto de $a = 2$: a curva (cor do texto), a
tangente $2 + 9h$ (tom 2, tracejada) e a parábola $2 + 9h + 6h^2$ (tom 1). O
deslizante move $h$ de $-1$ a $1$; três pontos marcam $f(a + h)$, a reta e a
parábola, e o painel escreve os valores e os erros (o da parábola é $h^3$).

```mdx
<HessianaParabola initialH={0.6} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialH` | posição inicial do deslizante (padrão 0,6) |
| `caption` | legenda |

## HessianaQuadradinho

Lição 9.39. Retângulo de cantos $(1 \pm 0{,}5;\ 2 \pm 0{,}5)$ com o valor de
$x^2 y$ em cada canto. Botão "Primeiro em x": acende os lados de cima e de
baixo (tom 1) com as inclinações em $x$ (5 e 3) e depois a seta vertical
(tom 2) com $\frac{5 - 3}{1} = 2$. Botão "Primeiro em y": lados da direita e
da esquerda (tom 2), inclinações 2,25 e 0,25, seta horizontal (tom 1). No fim
das duas, os sinais $+, -, -, +$ dos cantos (tom 3). O painel escreve as três
contas e a fórmula comum. Cada botão reinicia a animação.

```mdx
<HessianaQuadradinho caption="..." />
```

Sem props além de `caption` (função e retângulo fixos no arquivo).
`CLIQUES`: `button:has-text('Primeiro em y')`.

## HessianaTaylor

Lição 9.39. A distância ao radar $r = \sqrt{x^2 + y^2}$ perto de
$P = (3,\ 4)$. Círculos cinza $r = 3{,}5;\ 5;\ 6{,}5$ e, tracejadas (tom 1),
as curvas de nível da aproximação de segunda ordem feita em $P$
($q = 5 + u + \frac{w^2}{10}$, $u$ ao longo do raio, $w$ de lado). A seta
(tom 2) é o passo $\vec{v} = s \times \vec{d}$. Botões trocam $\vec{d}$:
$(1,\ 2)$, ao longo do raio $(3,\ 4)$, de lado $(-4,\ 3)$; deslizante $s$ de
0,01 a 0,35. Painel: $\vec{v}$, $r(P + \vec{v})$, aproximação linear e de
segunda ordem, com os erros (notação científica abaixo de $10^{-3}$).

```mdx
<HessianaTaylor initialDir="d12" initialS={0.1} caption="..." />
```

| Prop | O que faz |
|---|---|
| `initialDir` | `'d12'`, `'raio'` ou `'lado'` |
| `initialS` | tamanho inicial do passo |
| `caption` | legenda |

## PontosCriticosPlano

Lição 9.40. O terreno do parque, $h = x^3 - 3x + 3y - y^3$, perto de cada
um dos quatro pontos de gradiente nulo, P(1, 1), Q(−1, 1), R(−1, −1) e
S(1, −1), escolhidos por botões. Mostra a `Superficie3D` estática com o plano
tangente horizontal e as duas fatias pelo ponto (laranja em x, verde em y), e
o painel com $h$, $\nabla h = (0,\ 0)$, $h_{xx}$, $h_{yy}$ e a leitura
(cume, fundo, sela). Prop: `initial` (`'P'`, `'Q'`, `'R'`, `'S'`), `caption`.

```mdx
<PontosCriticosPlano caption="..." />
```

## PontosCriticosDirecoes

Lição 9.40. Deslizantes para as três casas da hessiana num ponto de gradiente
nulo ($a = f_{xx}$, $b = f_{xy}$, $c = f_{yy}$, de −3 a 3) e para a direção
θ. À esquerda, o `MapaDeNivel` de $\frac{1}{2}\vec{v}^{\mathsf{T}} H \vec{v}$
com a reta da direção; à direita, a curvatura $\vec{u}^{\mathsf{T}} H \vec{u}$
para θ de 0° a 180° (azul onde é positiva, laranja onde é negativa). O painel
escreve $H$, $D = f_{xx}f_{yy} - f_{xy}^2$ e o veredito do teste. Botões:
$x^2 + y^2$, $-x^2 - y^2$, $x^2 - y^2$, $x^2 + 3xy + y^2$, $x^2$.

| Prop | Padrão | O que faz |
|---|---|---|
| `initial` | `[2, 0, 2]` | `[a, b, c]` iniciais |
| `initialAngle` | `30` | θ inicial, em graus |
| `autovalores` | `false` | marca os autovalores λ₁ e λ₂ (verde tracejado) no gráfico |
| `explorer` | `'pontos-criticos-direcoes'` | `data-explorer` (único por figura) |
| `caption` | | legenda |

Ordem dos deslizantes para o `CLIQUES`: a, b, c, θ.

## PontosCriticosInconclusivo

Lição 9.40. Botões com quatro funções de gradiente nulo e $D = 0$ na origem
($x^4 + y^4$, $-x^4 - y^4$, $x^4 - y^4$, $x^2 + y^3$), em `Superficie3D`
estática com as fatias pelos eixos, e painel com $H(0, 0)$ e o que acontece
de fato (mínimo, máximo, sela). Props: `initial` (`'min'`, `'max'`,
`'sela'`, `'cubo'`), `caption`. Para o `CLIQUES`, use `button:text-is('x⁴ − y⁴')`
(com `has-text` o botão de `−x⁴ − y⁴` também casa).

## DescidaComponentes

```mdx
<DescidaComponentes initial={0.08} caption="..." />
```

Lição 9.41. A descida do gradiente na perda do aquecedor com dois parâmetros,
$L(w, b) = 11w^2 + 6wb + b^2 - 33w - 9{,}04b + 24{,}772$, a partir da origem,
vista nas duas direções dos autovetores da hessiana
$\begin{bmatrix} 22 & 6 \\ 6 & 2 \end{bmatrix}$: através do vale
($\lambda = 12 + \sqrt{136} \approx 23{,}66$) e ao longo dele
($\lambda \approx 0{,}338$). O componente roda o laço de verdade e projeta
$\vec{p}_k - \vec{m}$ em cada autovetor; dois gráficos de barras (um em cima do
outro) mostram $c_k \div c_0$ para $k = 0$ a 12 (laranja negativo, verde
positivo; barras recortadas em $\pm 1{,}45$). Deslizante de $\eta$ (0,005 a
0,095) e botões 0,02; 0,04; 0,08; 1/12; 0,09. Painel: a razão entre as duas
primeiras barras de cada gráfico ao lado de $1 - \eta\lambda$, e o veredito
(encolhe, oscila e converge, fator −1, diverge). Props: `initial`, `caption`.

## LagrangeCaixa

Problema motivador da 9.42: a caixa sem tampa de base quadrada feita com
$1\,200\text{ cm}^2$ de papelão. O deslizante escolhe o lado $x$ (8 a 34 cm);
a altura sai da restrição, $h = \frac{1\,200 - x^2}{4x}$. A caixa é
desenhada em escala (5 px por cm), em perspectiva oblíqua, e o painel mostra
$h$, o papelão gasto ($x^2 + 4xh = 1\,200$) e o volume $x^2 h$. “Guardar
tentativa” junta linhas numa tabela ($x$, $h$, $V$). `data-explorer`:
`lagrange-caixa`.

```mdx
import LagrangeCaixa from '@site/src/components/LagrangeCaixa';

<LagrangeCaixa initial={10} caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `initial` | `10` | lado inicial da base, em cm |
| `caption` | | legenda |

## LagrangeRestricao

Ponto preso a uma curva de restrição $g(x, y) = c$ sobre o mapa de curvas de
nível de $f$ (9.42). Envolve o `MapaDeNivel` sem mexer nele: a restrição sai
grossa (tom 3), e o ponto $P$ só anda sobre ela, por um deslizante no
parâmetro da curva. A curva de nível de $f$ que passa por $P$ sai tracejada
(tom 2), e o painel diz se, andando sobre a restrição no sentido do
parâmetro crescente, $f$ sobe, desce ou fica parada (o sinal de
$\nabla f \cdot \vec{r}\,'(t)$). Com `gradients`, desenha $\nabla f$ (tom 2)
e $\nabla g$ (tom 3) em $P$ e mostra o ângulo entre eles e, quando são
paralelos, o $\lambda$ de $\nabla f = \lambda\nabla g$. Com `animate`, $P$
anda de `from` até `at` na entrada (“Ver de novo” repete).

```mdx
import LagrangeRestricao from '@site/src/components/LagrangeRestricao';

<LagrangeRestricao
  explorer="lagrange-paralelos"
  f={(x, h) => x * x * h}
  grad={(x, h) => [2 * x * h, x * x]}
  g={(x, h) => x * x + 4 * x * h}
  gradG={(x, h) => [2 * x + 4 * h, 4 * x]}
  c={1200}
  curve={(x) => [x, (1200 - x * x) / (4 * x)]}
  t={[8, 34]}
  step={0.5}
  at={30}
  x={[0, 38]}
  y={[0, 38]}
  levels={[1000, 2000, 3000, 6000, 10000]}
  axisLabels={['x', 'h']}
  fname="V"
  gradients
  scaleF={0.02}
  scaleG={0.05}
  tangent={5}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f`, `grad` | (obrigatórias) | a função e o gradiente dela |
| `g`, `gradG`, `c` | (obrigatórias), `0` | a restrição $g = c$ e o gradiente de $g$ |
| `curve`, `t`, `step`, `at` | (obrigatórias), `0.5` | parametrização `t => [x, y]` da restrição, faixa do deslizante, passo e posição inicial (escolha o passo para o ótimo cair na grade: o painel só diz “encosta” no ponto exato) |
| `x`, `y`, `levels`, `axisLabels`, `fname`, `gname`, `bands`, `n`, `width` | como no `MapaDeNivel` | janela e mapa; não ponha em `levels` o nível do ótimo (ele sai tracejado pela curva que passa por $P$) |
| `gradients`, `scaleF`, `scaleG`, `offF`, `offG`, `labelF`, `labelG` | `false`, `1`, `1` | setas dos gradientes, fatores de escala (diga na legenda) e deslocamento/texto dos rótulos |
| `tangent` | `false` | reta pontilhada na direção da restrição em $P$ (número = meio comprimento) |
| `animate` | | `{from, duration}`: P anda de `from` até `at` |
| `sentido`, `paramText` | `'para a direita'`, `'x'` | textos do painel e do deslizante |
| `levelDigits`, `digits`, `readout` | `0`, `2` | casas de $f(P)$ e de $P$; linhas extras de LaTeX |
| `constraintLabel` | | `{label, labelAt, dx, dy}` do rótulo da restrição (nos mapas densos, prefira dizer na legenda) |
| `caption`, `explorer` | | legenda e `data-explorer` |

## LagrangeSensibilidade

O multiplicador como taxa (9.42): o gráfico do melhor volume
$V^{*}(c) = \frac{x^3}{2}$, com $x = \sqrt{c/3}$, da caixa sem tampa feita com
$c\text{ cm}^2$ de papelão, e a reta tangente em $c$, de inclinação
$\lambda(c) = \frac{x}{4}$. O deslizante move $c$ (300 a 2 400); o painel
mostra $x$, $h$, $V^{*}$, $\lambda$ e compara o aumento exato de $V^{*}$ com
10 cm² a mais com a previsão $\lambda \times 10$. `data-explorer`:
`lagrange-sensibilidade`.

```mdx
import LagrangeSensibilidade from '@site/src/components/LagrangeSensibilidade';

<LagrangeSensibilidade initial={1200} caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `initial` | `1200` | papelão inicial, em cm² (múltiplo de 50) |
| `caption` | | legenda |

## IntegralDuplaPrismas

Lição 9.43. O retângulo `x` × `y` do chão é cortado em
(`base[0]`·k) × (`base[1]`·k) quadradinhos, e sobre cada um sobe uma caixa
cuja altura é `f` lida num ponto do quadradinho: canto de menor x e menor y
(`'sw'`), centro (`'c'`), canto de maior x e maior y (`'ne'`) ou ponto
sorteado (`'rnd'`, sorteio fixo por quadradinho). Altura negativa desce
abaixo do chão no tom `negTone`. A soma
$\sum \sum f(x_{ij}^*,\ y_{ij}^*)\,\Delta A$ é calculada a partir das props e
escrita no painel, com o valor exato e a diferença (`exact`); um gráfico
pequeno mostra a soma para cada k, com a reta tracejada do valor exato. O
ponto lido aparece em cima de cada caixa quando há até 54 caixas.

Câmera ortogonal como a do `Superficie3D`; o arrasto horizontal gira entre
10° e 80° de azimute (o canto (x0, y0) fica sempre no fundo, e as réguas nas
bordas da frente: x na borda y = y1, y na borda x = x1, a altura no canto
(x1, y0)). Com alturas negativas, as réguas de x e y descem para o fundo da
caixa.

```mdx
import IntegralDuplaPrismas from '@site/src/components/IntegralDuplaPrismas';

<IntegralDuplaPrismas
  f={(x, y) => 30 - x * x - y * y}
  x={[0, 3]}
  y={[0, 2]}
  base={[3, 2]}
  k={4}
  kMax={6}
  animate
  sample="sw"
  exact={154}
  z={[0, 30]}
  choiceLabels={{sw: 'canto sudoeste', ne: 'canto nordeste'}}
  ticks={{x: [0, 1, 2, 3], y: [1, 2], z: [0, 10, 20, 30]}}
  axisLabels={['x\\ (\\text{km})', 'y\\ (\\text{km})', '\\text{mm}']}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f`, `x`, `y` | `[0, 3]`, `[0, 2]` | função e retângulo |
| `base` | `[3, 2]` | quadradinhos por lado com k = 1 |
| `k`, `kMax` | `1`, `6` | divisões iniciais e máximo do deslizante |
| `slider`, `choices`, `chart`, `rotate`, `showSum` | `true` | deslizante, botões do ponto, gráfico das somas, arrasto, painel |
| `sample` | `'c'` | ponto inicial: `'sw'`, `'c'`, `'ne'`, `'rnd'` |
| `choiceLabels` | genéricos | rótulos dos botões (objeto parcial) |
| `exact`, `digits`, `unit` | | valor exato (linha no painel e reta no gráfico), casas, unidade em LaTeX |
| `animate` | `false` | na entrada, k sobe de 1 até `k`, com botão "Ver de novo" |
| `view`, `aspect`, `z` | `[35, 28]`, `[1.5, 1, 0.8]`, automático | vista, proporções, faixa de altura (sempre inclui 0) |
| `ticks`, `axisLabels` | | `{x, y, z}` e nomes das réguas (LaTeX); evite o tique y = 0, que cai no canto da régua de altura |
| `dots` | até 54 caixas | ponto lido em cima de cada caixa |
| `tone`, `negTone` | `1`, `2` | tons das caixas acima e abaixo do chão |
| `explorer` | `'integral-dupla-prismas'` | `data-explorer` |

Com `slider`, `choices`, `rotate` e `animate` desligados, a figura é estática
(sem moldura). `CLIQUES`: botões por texto (`button:has-text('centro')`),
deslizante `input[type=range]`. Exporta também `riemannSum(f, x, y, m, n, modo)`.

## IteradasFatia

A fatia varrendo o sólido (9.44, integrais iteradas). À esquerda, o sólido
embaixo de $z = f(x, y)$ sobre um retângulo, em projeção ortogonal fixa
(sem giro). Um plano vertical corta o sólido em $u = s$ ($u$ é $x$ com
`cut="x"` e $y$ com `cut="y"`): a parte já varrida ($u \le s$) sai cheia, no
tom 1 (topo sombreado pela luz, paredes num meio-tom); a face do corte, no
tom 2, com a curva da fatia em destaque e o rótulo $A(s)$; a parte que falta
varrer, só com as arestas tracejadas. À direita, um painel opcional:

- `panel="fatia"`: a face do corte vista de frente (a curva $v \mapsto f$ e a
  área embaixo dela), com as fatias das duas pontas tracejadas;
- `panel="area"`: o gráfico da área da fatia, $A(u)$; a região embaixo dele,
  de $u_0$ até o corte, sai no tom 1 (o volume varrido), e a altura $A(s)$ no
  tom 2.

As áreas e o volume varrido são calculados por Simpson e passados ao
`readout`. Com `from`, a figura anima o corte de `from` até `at` (botão “Ver
de novo”), em passos do deslizante (1/40 do lado), para os números do painel
ficarem exatos; depois o aluno arrasta. Sem `from`, a figura é estática ou só
com deslizante. Com `showSlice={false}`, desenha o sólido inteiro, sem corte
(figura de motivador).

```mdx
import IteradasFatia, {eqs} from '@site/src/components/IteradasFatia';
import {num} from '@site/src/components/mathviz/projection';

<IteradasFatia
  explorer="baia-varredura"
  f={(x, y) => 1 + 0.2 * x * y * (3 - y)}
  x={[0, 4]}
  y={[0, 3]}
  zMax={3}
  from={0}
  at={4}
  panel="area"
  ticks={{x: [4], y: [3]}}
  areaTicks={[3, 6]}
  readout={(s, A, V) => [`A(${num(s)}) = ${num(A, 3)}`, `\\text{volume} = ${num(V, 3)}`]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f` | (obrigatória) | `(x, y) => número`, positiva no retângulo |
| `x`, `y` | `[0, 4]`, `[0, 3]` | o retângulo |
| `zMax` | 1,15 × o máximo amostrado | altura da caixa desenhada e escala do painel `fatia` |
| `cut` | `'x'` | direção do corte: planos $x = s$ (fatia em $y$) ou $y = s$ (fatia em $x$) |
| `at` | fim do lado | posição do corte (final da animação) |
| `from` | | início da animação; sem ele, não anima |
| `duration` | `4` | segundos |
| `slider` | `true` | deslizante “Posição do corte” |
| `panel` | `'fatia'` | `'fatia'`, `'area'` ou `'none'` |
| `showSlice` | `true` | `false`: sólido inteiro, sem corte, sem painel |
| `view` | `[22, 26]` (`cut="x"`), `[62, 26]` (`cut="y"`) | azimute e elevação em graus; a câmera precisa ficar do lado $+x$, $+y$ |
| `aspect` | proporções reais | `[x, y, z]` da caixa (use quando a altura é muito maior que os lados) |
| `axisLabels` | `['x', 'y', 'z']` | nomes dos eixos (LaTeX) |
| `ticks` | `{}` | `{x: [...], y: [...], z: [...]}`: no 3D, marcas no fim dos eixos $x$ e $y$; `z` só no painel `fatia` |
| `areaTicks` | `[]` | marcas do eixo vertical do painel `area` |
| `name` | `'A'` | nome da área da fatia ($A$, $B$) |
| `faceLabel` | `name(s)` | rótulo da face (LaTeX ou função de `s`) |
| `readout` | linhas genéricas | `(s, A, V) => [LaTeX, ...]`; `eqs(v, casas)` (exportado) devolve `=` ou `\approx` |
| `cells` | `[16, 12]` | malha do topo |
| `width` | `420` | largura da cena 3D |
| `caption`, `explorer`, `ariaLabel` | | legenda, `data-explorer`, leitor de tela |

Cuidados: o desenho usa o algoritmo do pintor com as paredes por cima do
topo, o que é correto para um sólido sob um gráfico visto de cima com a
câmera no quadrante $+x$, $+y$. Superfícies com dobras fortes (um pico atrás
de um vale) podem sair com células na ordem errada: confira a captura.

## RegioesGeraisFatia

A fatia que percorre uma região do plano (9.45). Vista de cima de uma região
$R$; uma reta vertical (ou horizontal) varre $R$ de uma ponta à outra e deixa
faixas finas para trás (animação, “Ver de novo”), e para numa posição que o
aluno move pelo deslizante. O painel diz onde a reta entra e sai de $R$
(fórmula e número), o comprimento do pedaço dentro de $R$ e, se pedido, o
valor da integral de dentro. Com as duas descrições, botões trocam entre
fatias verticais e horizontais.

```mdx
import RegioesGeraisFatia from '@site/src/components/RegioesGeraisFatia';

<RegioesGeraisFatia
  x={[-1.6, 2.6]}
  y={[-0.6, 4.6]}
  vertical={{a: -1, b: 2, lo: (x) => x * x, hi: (x) => x + 2, loTex: 'x^2', hiTex: 'x + 2', start: 0.5, step: 0.05}}
  horizontal={{c: 0, d: 4, lo: (y) => (y < 1 ? -Math.sqrt(y) : y - 2), hi: (y) => Math.sqrt(y), loTex: (y) => (y < 1 ? '-\\sqrt{y}' : 'y - 2'), hiTex: '\\sqrt{y}'}}
  labels={[{at: [1.8, 1.9], math: 'y = x^2', anchor: 'start'}]}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `x`, `y` | `[-1.5, 2.5]`, `[-0.5, 4.5]` | janela (escalas iguais) |
| `vertical` | | `{a, b, lo(x), hi(x), loTex, hiTex, start, step, inner}`: $R = \{a \le x \le b,\ lo \le y \le hi\}$ |
| `horizontal` | | `{c, d, lo(y), hi(y), loTex, hiTex, start, step, inner}`: $R = \{c \le y \le d,\ lo \le x \le hi\}$ |
| `loTex`, `hiTex` | | LaTeX da borda, ou função da posição que devolve o LaTeX (borda que troca de fórmula) |
| `inner` | | `{f(pos), tex(pos)}`: linha extra no painel com o valor da integral de dentro |
| `mode` | o primeiro dado | modo inicial, `'vertical'` ou `'horizontal'` |
| `labels` | `[]` | `{at, math, tone (1), anchor, dx, dy, fontSize}` |
| `tick`, `strips`, `width` | `1`, `12`, `380` | passo dos números, faixas deixadas pela varredura, largura |
| `caption`, `explorer` | | legenda; `data-explorer` (padrão `regioes-gerais-fatia`) |

A região sombreada é desenhada pela descrição `vertical` quando ela existe.
Ordem para o `CLIQUES`: deslizante da posição; botões de modo, depois “Ver de
novo”.

## RegioesGeraisGrade

A soma de Riemann numa região que não é retângulo (9.45). A região $R$ fica
dentro de um retângulo $Q$ (tracejado) dividido em $n \times n$ células; as
células com o centro em $R$ são pintadas (mais forte onde $f$ é maior) e
entram com $f(\text{centro}) \times \Delta A$, as outras com zero. As células
cortadas pela borda (teste de 7 × 7 pontos) ficam contornadas em laranja, e o
painel dá a soma, o valor exato e a área dessas células, que cai pela metade
quando $n$ dobra. Deslizante de $n$.

```mdx
import RegioesGeraisGrade from '@site/src/components/RegioesGeraisGrade';

<RegioesGeraisGrade
  f={(x, y) => 0.2 + 0.1 * y}
  inside={(x, y) => y >= x * x && y <= x + 2}
  q={{x: [-1, 2], y: [0, 4]}}
  border={{a: -1, b: 2, lo: (x) => x * x, hi: (x) => x + 2}}
  exact={1.62}
  unit={'\\text{m}^3'}
  areaUnit={'\\text{m}^2'}
  caption="..."
/>
```

| Prop | Padrão | O que faz |
|---|---|---|
| `f`, `inside` | (obrigatórias) | a função e o teste “o ponto está em $R$” |
| `q` | (obrigatória) | `{x: [x0, x1], y: [y0, y1]}`, o retângulo $Q$ |
| `border` | (obrigatória) | `{a, b, lo, hi}`: a borda de $R$ desenhada como região do tipo I |
| `ns`, `initial` | `[3, 6, 12, 24, 48]`, `1` | valores de $n$ e o índice inicial |
| `exact`, `unit`, `areaUnit` | | valor exato e unidades (LaTeX; use `{'\\text{m}^3'}`, não aspas duplas) |
| `margin`, `width` | `0.4`, `380` | folga em volta de $Q$, largura |

Com $n \le 6$, os centros aparecem (cheio dentro, vazado fora). No lago da
9.45: $n = 3$ dá $\approx 1{,}956$; $n = 12$, $\approx 1{,}632$; $n = 24$,
$\approx 1{,}620$ (exato 1,62).

## PolaresCelula

Lição 9.46. Animação (5 s, `useAnimation`): uma célula polar em volta de
$r = 2$, $\theta = \frac{\pi}{2}$ encolhe de $\Delta r = 2$,
$\Delta\theta = \frac{\pi}{2}$ até $\Delta r = 0{,}0625$,
$\Delta\theta = \frac{\pi}{64}$. À esquerda, o plano com a célula no
tamanho real e um círculo tracejado em volta; à direita, uma lupa que mostra
a célula sempre do mesmo tamanho, com os arcos $r_1\,\Delta\theta$ e
$r_2\,\Delta\theta$ (tom 2) e os lados $\Delta r$ (tom 1). Painel: razão
entre os arcos, área $\bar{r}\,\Delta r\,\Delta\theta$ e
$\Delta r \times \Delta\theta$. Depois da animação, o deslizante escolhe o
tamanho (6 posições); “Ver de novo” repete. Props: `caption`, `explorer`.

```mdx
<PolaresCelula explorer="polares-celula" caption="..." />
```

## PolaresGauss

Lição 9.46. O sanduíche da integral de Gauss, visto de cima: o sino
$e^{-x^2 - y^2}$ como gradiente radial (tom 1), o quadrado
$[-a, a] \times [-a, a]$ (tom 1), o disco de raio $a$ (tom 3, tracejado) e o
disco de raio $a\sqrt{2}$ (tom 2). Deslizante de $a$ (0,5 a 3, passo 0,25);
painel com $\pi(1 - e^{-a^2})$, $I(a)^2$ (por Simpson, `gaussI`) e
$\pi(1 - e^{-2a^2})$. Props: `initial` (padrão 1), `caption`, `explorer`.

```mdx
<PolaresGauss explorer="gauss-sanduiche" initial={1} caption="..." />
```

## PolaresPonto

Lição 9.46. Um ponto $P$ arrastável sobre a grade polar (círculos de $r$
constante e raios de $\theta$ constante), com o segmento $r$ (tom 1), o arco
$\theta$ (tom 2) e o painel das duas descrições. Tocar no plano também
move $P$; há deslizantes para quem usa o teclado. Na origem, o painel diz que
nenhum ângulo é o certo. As ferramentas comuns às figuras da 9.46 (`num`,
`pairTex`, `sectorPath`, `arcPts`, `piTex`, `gaussI`) moram em
`src/components/PolaresPonto/polares.js`.

```mdx
<PolaresPonto explorer="polares-sistema" mode="sistema" initial={[1.732, 1]} caption="..." />
<PolaresPonto explorer="polares-conversao" mode="conversao" initial={[-1, -1]} presets={[[1, 1], [-1, 1], [-1, -1]]} caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `mode` | `'sistema'` | `'sistema'`: o arrasto anda na grade polar ($r$ de 0,5 em 0,5, $\theta$ de 15° em 15°), deslizantes de $r$ e $\theta$, painel com $(r,\ \theta)$ e a ida $x = r\cos\theta$. `'conversao'`: arrasto na grade cartesiana de 0,5, deslizantes de $x$ e $y$, painel com $r = \sqrt{x^2 + y^2}$, $\arctg\frac{y}{x}$, a meia volta quando $x < 0$, o `atan2(y, x)` e a conferência; seta laranja tracejada no ângulo do arco tangente quando ele erra |
| `initial` | `[2, 1]` | ponto inicial `[x, y]` (arredondado para a grade do modo) |
| `presets` | `[]` | botões com pontos `[x, y]` |
| `caption`, `explorer` | | legenda e `data-explorer` |

## PolaresRadar

Lição 9.46. O disco de 4 km de um radar meteorológico, cortado em $n$ anéis e
$m$ fatias (células polares), cada célula pintada pela chuva
$16 - r^2$ no centro dela (tom 1, mais forte onde chove mais). A função e o
raio são fixos no componente.

```mdx
<PolaresRadar explorer="radar-pergunta" caption="..." />
<PolaresRadar explorer="radar-soma" mode="soma" initial={4} exact="128\pi \approx 402{,}12" caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `mode` | `'pergunta'` | `'pergunta'`: 4 anéis, 8 fatias, células A (0 a 1 km) e B (3 a 4 km) contornadas em tom 2. `'soma'`: deslizante de $n$ (1 a 16, com $m = \max(8, 2n)$) e painel com a soma com o fator $\bar{r}$, a soma sem ele e as áreas da célula de dentro e da borda |
| `initial` | `4` | número de anéis inicial (modo soma) |
| `exact` | | LaTeX do valor da integral, numa linha do painel (tom 3) |
| `caption`, `explorer` | | legenda e `data-explorer` |

## PolaresRegiao

Lição 9.46. A mesma região em dois desenhos lado a lado: o plano $(r,\ \theta)$
(r na horizontal, até 2,6; $\theta$ na vertical, de 0 a $2\pi$) e o plano
$(x,\ y)$ (de $-2{,}4$ a $2{,}4$). Lados de $r$ constante em tom 2 (viram
arcos), lados de $\theta$ constante em tom 3 (viram pedaços de raio). Com
$a = 0$, o lado $r = 0$ sai tracejado à esquerda e vira um ponto à direita;
na volta inteira, o lado $\theta = 2\pi$ sai tracejado sobre o $\theta = 0$.
Botões trocam a região; o painel escreve a descrição (LaTeX) e uma nota.

```mdx
<PolaresRegiao
  explorer="polares-regioes"
  regions={[
    {name: 'anel', r: [1, 2], t: [0, 2 * Math.PI], tex: '1 \\le r \\le 2'},
    {name: 'quadrado (não é)', t: [0, Math.PI / 2], rHi: (t) => Math.min(1 / Math.cos(t), 1 / Math.sin(t)), tex: '...', note: '...'},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `regions` | lista de `{name, r: [a, b], t: [α, β], tex, note?}`, ou, para uma região que não é retângulo polar, `{name, t, rHi: (θ) => ..., tex, note?}` ($r$ de 0 até a curva) |
| `initial` | índice da região inicial (padrão 0) |
| `caption`, `explorer` | legenda e `data-explorer` |

## MudancaVarDensidade

A densidade que muda de variável (lição 9.47). 300 pontos sorteados (sempre
os mesmos, semente fixa) no quadrado [0, 1]², tracejado. Na animação, cada
ponto anda em linha reta até T(u, v). Os pontos do pedaço
A = [0,25; 0,5] × [0,5; 0,75] ficam no tom 1, e o contorno de A acompanha
até T(A). O painel conta os pontos de A (16 de 300), dá as áreas de A e de
T(A) e os pontos por unidade de área antes e depois.

```mdx
<MudancaVarDensidade />
```

| Prop | O que faz |
|---|---|
| `initialCase` | `'linear'` (T = (2u, u + v), det 2) ou `'curva'` (T = (u², v), det 2u, pontos amontoados perto de x = 0) |
| `caption`, `explorer` | legenda e nome para a captura |

## MudancaVarGrade

A grade das variáveis novas e a imagem dela (lição 9.47). Dois painéis lado a
lado (empilham em tela estreita): à esquerda S no plano uv (cada eixo na sua
escala), com n × n células e uma célula destacada (tom 3), e as setas Δu
(tom 1) e Δv (tom 2); à direita R = T(S) no plano xy (escalas iguais), com as
curvas da grade, a imagem da célula (tom 3), o paralelogramo tracejado (a
célula levada pela jacobiana no centro) e as setas Δu vezes a coluna 1 e Δv
vezes a coluna 2. A imagem de S é pintada de cinza; quando S tem faixas que se
sobrepõem (duas voltas), a parte coberta duas vezes fica mais escura. O painel
dá a área da célula e da imagem, a razão contra |det J| no centro e
Σ |det J| Δu Δv contra a área de R. Deslizante de n (2 a 32); clique em S
escolhe a célula.

```mdx
<MudancaVarGrade preset="bairro" />
<MudancaVarGrade preset="hiperbole" />
<MudancaVarGrade preset="duasVoltas" initial={2} />
<MudancaVarGrade preset="polar" initial={2} />
```

| Prop | O que faz |
|---|---|
| `preset` | em `MudancaVarGrade/mapas.js`: `'bairro'` ((u+v)/2, (u−v)/2) em [1, 3] × [−1, 1], det −1/2, área 2; `'hiperbole'` (√(u/v), √(uv)) em [1, 4]², det 1/(2v), área 3 ln 2; `'polar'` em [0, 2] × [0, 2π], área 4π; `'duasVoltas'` polares em [1, 2] × [0, 4π] (anel coberto duas vezes: a soma dá 6π, a área é 3π) |
| `ns`, `initial` | valores de n e o índice inicial (padrão `[2, 4, 8, 16, 32]`, `1`) |
| `caption`, `explorer` | legenda e nome para a captura (padrão `mudanca-grade-<preset>`) |

Na linear e nas polares a soma Σ |det J| Δu Δv é exata para todo n (o fator é
constante ou linear na variável que muda); na hipérbole, n = 4 dá ≈ 2,049 e
n = 32 dá ≈ 2,0789.

## MudancaVarReta

A substituição da 9.26 vista como esticamento (lição 9.47). Em cima, a reta u
com cinco marcas igualmente espaçadas; embaixo, a reta x na mesma régua. Na
animação, cada marca desce até x = g(u) ao longo de uma linha tracejada, e o
pedaço destacado (tom 1) estica. Com a figura parada, setas laranja (tom 2)
mostram o sentido do pedaço em u e em x; no caso decrescente, a de baixo
aponta para a esquerda. O painel dá Δu, Δx, Δx/Δu e g′ nas pontas (crescente)
ou |Δx| = |g′| Δu (decrescente). Deslizante: qual pedaço.

```mdx
<MudancaVarReta />
<MudancaVarReta initialCase="decrescente" initialPiece={1} explorer="mudanca-reta-decrescente" />
```

| Prop | O que faz |
|---|---|
| `initialCase` | `'quadrado'` (g = u², u de 1 a 3, passo 0,5) ou `'decrescente'` (g = 3 − 2u, u de 0 a 1, passo 0,25) |
| `initialPiece` | índice do pedaço destacado |
| `caption`, `explorer` | legenda e nome para a captura (use nomes diferentes com duas na página) |

## PartesChute

Conferir um chute de primitiva derivando (lição 9.49). Alvo x eˣ (tom 1) e a
derivada do chute (tom 2). Botões: o produto das primitivas, (x²/2) eˣ, com a
faixa que sobra pintada, ou a primitiva certa, (x − 1) eˣ, em que as curvas
coincidem. Deslizante no ponto x; o painel compara alvo, F′(x) e a sobra.

```mdx
<PartesChute />
```

| Prop | O que faz |
|---|---|
| `initial` | `'produto'` ou `'certo'` |
| `initialX` | ponto inicial do deslizante (padrão 1) |
| `caption`, `explorer` | legenda e nome para a captura |

## PartesRetangulo

A integração por partes como área (lição 9.49). No plano u × v, a curva
(u(x), v(x)) vai de P(a) a P(b). O retângulo grande de lados u(b) e v(b),
menos o pequeno (cinza) de lados u(a) e v(a), fica dividido pela curva na
região à esquerda (tom 1, ∫ u dv) e na de baixo (tom 2, ∫ v du). A animação
percorre a curva e o retângulo tracejado do ponto cresce pelo L da regra do
produto (9.10). O painel dá o colchete, ∫ v du e ∫ u dv = colchete − ∫ v du.
Deslizantes nas duas pontas (distância mínima 0,3). O desenho vale para u e v
positivas e crescentes.

```mdx
<PartesRetangulo sliders={false} explorer="partes-l" />
<PartesRetangulo initialA={0.5} initialB={1.5} explorer="partes-pontas" />
<PartesRetangulo caso="ln" explorer="partes-ln" />
```

| Prop | O que faz |
|---|---|
| `caso` | `'exp'` (u = x, v = eˣ, x de 0 a 1,5) ou `'ln'` (u = ln x, v = x, x de 1 a 4,4; mesma curva v = eᵘ) |
| `initialA`, `initialB` | pontas iniciais (padrão 0 e 1; no `'ln'`, 1 e e) |
| `sliders` | mostra os deslizantes das pontas (padrão `true`) |
| `caption`, `explorer` | legenda e nome para a captura |

## PartesTabela

A tabela das partes repetidas (lição 9.49). Coluna “derive” com u e as
derivadas sucessivas, coluna “integre” com v′ e as primitivas sucessivas,
coluna de sinais +, −, + (tons 1 e 2 alternados). Cada seta diagonal é o
termo u v de uma rodada. A animação acende uma linha e uma seta de cada vez;
no fim, o painel mostra o resultado. Três finais: `'zero'` (a derivada chega a
0), `'uma'` (seta horizontal com ∫: a integral que sobra) e `'volta'` (a seta
horizontal devolve a integral do começo, para resolver como equação).

```mdx
<PartesTabela caso="x2ex" />
<PartesTabela
  rows={[['x^3', 'e^{-x}'], ['3x^2', '-e^{-x}'], ['6x', 'e^{-x}'], ['6', '-e^{-x}'], ['0', 'e^{-x}']]}
  end="zero"
  start="\\int x^3\\,e^{-x}\\,dx"
  result="\\int x^3 e^{-x}\\,dx = -(x^3 + 3x^2 + 6x + 6)\\,e^{-x} + C"
  explorer="tabela-x3"
/>
```

| Prop | O que faz |
|---|---|
| `caso` | tabela pronta: `'xex'`, `'xex-uma'`, `'xex-ruim'`, `'x2ex'`, `'exsen'`, `'vendas'`, `'x2sen'` |
| `rows` | lista de pares `[derivada, primitiva]` em LaTeX (barra dupla na MDX); substitui o `caso` |
| `end` | `'zero'`, `'uma'` ou `'volta'` |
| `start`, `result` | integral do começo (rótulo acessível) e linha do painel, em LaTeX |
| `caption`, `explorer` | legenda e nome para a captura (padrão `partes-tabela-<caso>`) |

Até 5 linhas cabem bem a 390 px.

## PartesVendas

As vendas do produto lançado (lição 9.49): taxa v(t) = t e^(−t/2) mil
unidades por mês, área de 0 a T (tom 1) varrida na animação, deslizante no
prazo T (até 10 meses). `mode="problema"`: barras de um mês com a taxa do meio
do mês (tom 2) e a soma da planilha no painel, valor exato em aberto.
`mode="solucao"`: o painel dá 4 − 2(T + 2) e^(−T/2).

```mdx
<PartesVendas mode="problema" />
<PartesVendas mode="solucao" />
```

| Prop | O que faz |
|---|---|
| `mode` | `'problema'` (T inteiro, de 1 a 10) ou `'solucao'` (T de 0,5 em 0,5) |
| `initialT` | prazo inicial (padrão 6) |
| `caption`, `explorer` | legenda e nome para a captura (padrão `partes-vendas-<mode>`) |

## ImpropriaArea

Lições 9.50 e 9.51. A figura das integrais impróprias, genérica: a função, o
intervalo, a janela e a régua vêm por props. Desenha a área (com sinal: a
parte acima do eixo cheia, a parte abaixo hachurada) de uma ponta fixa até
uma ponta que anda, com deslizante na ponta que anda. Embaixo de cada
desenho, uma **régua** horizontal com o valor da integral (barra no tom da
curva, seta na ponta quando o valor passa da régua) e o traço do limite,
quando ele é finito. O painel escreve
$\int_{\text{lo}}^{\text{hi}} f\,dx = \text{forma fechada} \approx \text{valor}$,
com as pontas já trocadas por números. Quando a ponta que anda sai da janela,
um rótulo “$b = 250 \to$” fica no canto do desenho.

O valor vem da primitiva `F` quando ela é dada (`F(hi) − F(lo)`); sem ela,
Simpson composto com 600 fatias (nós em escala geométrica quando a ponta de
baixo é positiva e o intervalo é longo). Para integrandos sem primitiva
elementar, como $e^{-x^2}$ ou $x^n e^{-x}$, omita `F`.

```mdx
import ImpropriaArea, {texNum} from '@site/src/components/ImpropriaArea';

export const umSobreX2 = {
  f: (x) => (x > 0 ? 1 / (x * x) : NaN), F: (x) => -1 / x,
  tex: '\\frac{1}{x^2}', formTex: (lo, hi) => `1 - \\frac{1}{${hi}}`,
  tone: 1, limit: 1, limitTex: '1', labelAt: [2.4, 0.62], label: 'y = \\frac{1}{x^2}',
};

{/* tipo 1, uma curva, deslizante logarítmico em b */}
<ImpropriaArea explorer="..." curves={[umSobreX2]} fixed={1} range={[1, 1000]} log initial={10}
  window={{xMin: 0, xMax: 12, yMin: 0, yMax: 1.25, xStep: 2, yStep: 0.5}}
  gauge={{min: 0, max: 1.2}} presets={[2, 10, 100, 1000]} caption="..." />

{/* duas curvas lado a lado, mesma ponta; anima b de 1 a 1000 ao entrar na tela */}
<ImpropriaArea layout="side" curves={[umSobreX2, umSobreX]} ... animate={{from: 1, duration: 5}} />

{/* tipo 2: a ponta de baixo encosta no 0 */}
<ImpropriaArea curves={[raizInv]} moving="lower" fixed={1} range={[0.0001, 1]} log initial={0.0001} ... />

{/* duas pontas soltas, cada uma com o seu deslizante */}
<ImpropriaArea curves={[retaX, arcoTg]} layout="side" moving="both" rangeLeft={[-10, 0]} rangeRight={[0, 10]}
  initial={[-5, 5]} presets={[[-5, 5], [-5, 10]]} ... />

{/* família com parâmetro: f(x, p), F(x, p), tex(p), limit(p), ... */}
<ImpropriaArea curves={[fronteira, potencia]} param={{tex: 'p', label: 'Expoente', min: 0.5, max: 3, step: 0.1, initial: 1.5}} ... />
```

**Para a 9.51 (duas curvas, uma por cima da outra):** `layout="overlay"` (o
padrão) com duas curvas desenha as duas áreas no mesmo plano, a primeira da
lista por baixo (opacidade menor) e a segunda por cima, e põe **duas réguas**
empilhadas na mesma escala, uma por curva, cada uma no seu tom. Passe a curva
de cima primeiro, para que a de baixo fique visível por cima dela. Exemplo:
`curves={[{f: (x) => Math.exp(-x), F: (x) => -Math.exp(-x), tex: 'e^{-x}', tone: 2, name: 'Por cima', limit: Math.exp(-1)}, {f: (x) => Math.exp(-x * x), tex: 'e^{-x^2}', tone: 1, name: 'Por baixo'}]}`
com `fixed={1}`. Use `name` para identificar cada linha do painel.

| Prop | Padrão | O que faz |
|---|---|---|
| `curves` | | 1 ou 2 curvas (objetos abaixo) |
| `layout` | `'overlay'` | `'overlay'`: todas no mesmo desenho, réguas empilhadas. `'side'`: um desenho e uma régua por curva, lado a lado (empilhados abaixo de 640 px), com as mesmas pontas |
| `moving` | `'upper'` | qual ponta anda: `'upper'` (de `fixed` até `b`), `'lower'` (de `ε` até `fixed`), `'both'` (duas pontas soltas, dois deslizantes) |
| `fixed` | `0` | a ponta que não anda (`upper` e `lower`) |
| `range` | `[1, 100]` | limites do deslizante da ponta que anda |
| `rangeLeft`, `rangeRight` | `[-10, 0]`, `[0, 10]` | limites dos dois deslizantes, com `moving="both"` |
| `initial` | ponta do `range` | valor inicial da ponta (par `[a, b]` com `both`) |
| `log` | `false` | deslizante em escala logarítmica (valores com 3 algarismos significativos); use para ir de 1 a 1 000 ou de 0,0001 a 1 |
| `step` | 1/100 do `range` | passo do deslizante linear (e dos dois de `both`, padrão 0,5) |
| `symbol` | `'b'`, `'\\varepsilon'` ou `['a', 'b']` | LaTeX do nome da ponta que anda, no desenho, no painel e nos botões |
| `endLabels` | “Ponta de cima” etc. | textos dos deslizantes |
| `variable` | `'x'` | variável de integração (`'t'` dá `dt`) |
| `axisLabels` | `['x', 'y']` | rótulos dos eixos |
| `window` | `{xMin: 0, xMax: 10, yMin: 0, yMax: 1.2}` | janela: `xMin`…`yMax`, `xStep`, `yStep` (malha e números), ou `xTicks`/`yTicks` `[{at, label}]` com rótulo em LaTeX (para $\pi$, horas). O que passa de `yMax` é cortado |
| `width`, `height` | 380×240 (lado a lado: 300×220) | tamanho de cada desenho, em pixels do viewBox |
| `gauge` | `{min: 0, max: 2}` | escala da régua; `false` tira a régua |
| `digits` | `4` | casas do valor no painel (`=` quando o valor é exato nessas casas, `≈` quando não) |
| `unit` | `''` | unidade depois do valor (texto: `'mg·h/L'`) |
| `param` | | `{tex, label, min, max, step, initial}`: um deslizante a mais; cada função da curva recebe o valor como último argumento |
| `presets` | `[]` | botões que levam a ponta a valores (pares `[a, b]` com `both`) |
| `animate` | | `{from, duration}`: ao entrar na tela, a ponta anda de `from` até `initial` (em escala log se `log`), com botão “Ver de novo”. Não vale com `both` |
| `caption`, `explorer` | | legenda e `data-explorer` (o `explorer` também faz os ids dos recortes: use um por figura na página) |

Cada curva:

| Campo | O que faz |
|---|---|
| `f(x, p)` | o integrando; devolva `NaN` fora do domínio (o traço é interrompido ali) |
| `F(x, p)` | primitiva opcional, para o valor exato |
| `tex` | LaTeX do integrando no painel (texto ou função de `p`) |
| `formTex(loTex, hiTex, p)` | forma fechada opcional, com as pontas já como LaTeX: `` (lo, hi) => `1 - \\frac{1}{${hi}}` `` |
| `tone` | 1, 2 ou 3 (padrão: a posição na lista) |
| `limit`, `limitTex` | número (ou função de `p`) do traço na régua e o rótulo dele; `limitTex: false` esconde o rótulo. Sem `limit`, não há traço (útil no motivador, antes de a lição dar o valor) |
| `limitText` | frase opcional embaixo da linha do painel (texto ou função de `p`); trechos entre `$...$` saem em KaTeX |
| `name` | texto no tom da curva antes da linha do painel |
| `labelAt`, `label`, `labelAnchor` | rótulo LaTeX da curva no desenho, em coordenadas do plano |
| `window`, `gauge` | substituem os da figura para esta curva (com `layout="side"`, cada desenho pode ter a sua janela) |

Exporta também `texNum(v, casas)` (número em LaTeX com vírgula e milhar com
espaço fino) e `endNum(v)` (três algarismos significativos).

Cuidados: na régua, o rótulo do traço do limite fica na linha dos números da
escala; um limite muito perto de `min` ou `max` encosta no número da ponta
(escolha `gauge.max` com folga, como 4 para $\pi$). Com o eixo $y$ no meio do
desenho (janela com `xMin < 0`), os números do eixo $y$ ficam à esquerda dele
e podem encostar numa curva alta perto de $x = 0$: use `yStep` maior.

## GamaTempoMedio

Lição 9.51. O tempo médio do remédio (meia-vida de 6 h,
$c(t) = 10\,e^{-kt}$, $k = \frac{\ln 2}{6}$). A área de 0 a $b$ (tom 1) é
uma placa; o triângulo cheio (tom 2) embaixo do eixo é o ponto onde ela se
equilibra, $\bar{t}_b$. A linha tracejada (tom 3) marca a meia-vida. O
painel mostra $\int_0^b t\,c(t)\,dt$, $\int_0^b c(t)\,dt$ e o quociente. Ao
entrar na tela, $b$ anda de 1 até `initial`, com botão “Ver de novo”.

```mdx
<GamaTempoMedio mode="problema" initial={24} caption="..." />
<GamaTempoMedio mode="solucao" initial={72} caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `mode` | `'problema'` | `'problema'`: o limite fica em aberto. `'solucao'`: um triângulo vazado marca $\frac{1}{k} \approx 8{,}66$ h e o painel dá o valor exato |
| `initial` | `24` | valor inicial de $b$ (1 a 72 h) |
| `caption`, `explorer` | | legenda e `data-explorer` (padrão `gama-tempo-medio-<mode>`) |

Os números do remédio estão fixos no componente: meia-vida de 6 h,
$k = \frac{\ln 2}{6}$ e $c_0 = 10$ mg/L, os mesmos da 9.50 à 9.53.

## SequenciasDoses

Lição 9.52 (animado). O remédio em doses repetidas: 200 mg a cada 6 horas,
meia-vida de 6 horas ($r = \frac{1}{2}$). A curva cai pela metade a cada 6
horas e salta 200 mg em cada dose; os picos $a_n$ (200, 300, 350, 375, ...)
são pontos laranjas, com rótulo $a_1$ a $a_4$. A animação desenha o tempo
passando, com “Ver de novo”. Com `equilibrio`, retas tracejadas em 400 mg
(tom 3) e 200 mg (cinza). A função `termosDose(n)` é exportada.

```mdx
<SequenciasDoses doses={4} explorer="sequencias-doses-motivador" caption="..." />
<SequenciasDoses doses={10} equilibrio explorer="sequencias-doses-equilibrio" caption="..." />
```

| Prop | O que faz |
|---|---|
| `doses` | número de doses desenhadas (eixo de 0 a 6 × doses horas) |
| `equilibrio` | mostra as retas de 400 e 200 mg |
| `rotulos` | quantos picos ganham rótulo $a_n$ (padrão 4) |
| `explorer` | valor de `data-explorer` (use um por figura na página) |
| `caption` | legenda |

## SequenciasFaixa

Lição 9.52 (interativo). A definição de limite de sequência com
$\varepsilon$ e $N$: pontos $(n, a_n)$, faixa de raio $\varepsilon$ em volta
do candidato $L$ (tom 1), reta tracejada no menor $N$ (tom 3); termo dentro
da faixa em verde, fora em laranja. Botões trocam a sequência: `dose`
(remédio, $L = 400$), `alternada` ($1 + \frac{(-1)^n}{n}$, $L = 1$) e
`oscila` ($(-1)^n$ com candidato 1, em que nenhum $N$ serve). Deslizante de
$\varepsilon$; painel com $N$, $a_N$ e a distância até $L$.

```mdx
<SequenciasFaixa inicial="dose" caption="..." />
```

| Prop | O que faz |
|---|---|
| `inicial` | `'dose'`, `'alternada'` ou `'oscila'` |
| `epsInicial` | $\varepsilon$ inicial da sequência inicial |
| `caption` | legenda |

## SequenciasFatorial

Lição 9.52 (interativo). O fatorial vence a potência: barras de
$\frac{x^n}{n!}$ para $n = 0$ a 30, com altura relativa ao maior termo.
Barras que crescem em laranja (tom 2), que encolhem em azul (tom 1); reta
tracejada (tom 3) na primeira ordem com $n + 1 \ge 2x$, a partir da qual o
fator $\frac{x}{n + 1}$ é no máximo $\frac{1}{2}$. Deslizante de $x$ de
$0{,}5$ a 12. Painel: $a_{n+1} = a_n \times \frac{x}{n+1}$, o maior termo e
$a_{30}$. A função `texNumero(v)` (milhar com espaço fino, notação
científica abaixo de 0,001) é exportada.

```mdx
<SequenciasFatorial inicial={10} caption="..." />
```

| Prop | O que faz |
|---|---|
| `inicial` | valor inicial de $x$ |
| `caption` | legenda |

## SequenciasPaineis

Lição 9.52 (estático, só leiaute). Põe dois ou três gráficos lado a lado
(em geral `CartesianPlane`, cada um com legenda curta), com uma legenda
comum embaixo; no celular, um embaixo do outro.

```mdx
<SequenciasPaineis colunas={3} caption="...">
  <CartesianPlane ... />
  <CartesianPlane ... />
  <CartesianPlane ... />
</SequenciasPaineis>
```

| Prop | O que faz |
|---|---|
| `colunas` | `2` (padrão) ou `3` |
| `caption` | legenda comum |

## SequenciasPotencia

Lição 9.52 (interativo). O destino de $r^n$: pontos $(n, r^n)$ para
$n = 0$ a 16, numa janela de $-3$ a $3$, com tracejados em $\pm 1$.
Deslizante de $r$ de $-1{,}5$ a $1{,}5$ e botões
$0{,}5;\ -0{,}5;\ 0{,}9;\ 1;\ -1;\ 1{,}2;\ -1{,}2$. Painel: $r^1$ a $r^6$ e o
comportamento (tende a 0, constante, alterna sem limite, cresce sem limite,
alterna crescendo), com a ordem em que os termos saem da janela.

```mdx
<SequenciasPotencia inicial={0.5} caption="..." />
```

| Prop | O que faz |
|---|---|
| `inicial` | valor inicial de $r$ |
| `caption` | legenda |

## SerieGeoDeslocada

A conta S_n − r S_n da soma finita da PG (9.53). Em cima, as parcelas de S_n em caixas (tom 1); embaixo, as de r S_n (tom 3). Na animação, a fila de baixo desliza uma casa, as duplas iguais ficam marcadas com sinal de igual e se riscam; sobram a primeira de cima e a última de baixo (tom 2), e aparece S_n − r S_n = a − ar^n. Painel: (1 − r) S_n e o valor de S_n.

```mdx
<SerieGeoDeslocada />
<SerieGeoDeslocada a={1} r={2} rTex="2" n={4} explorer="deslocada-2" />
```

| Prop | O que faz |
|---|---|
| `a`, `r`, `n` | primeiro termo, razão e número de termos (padrão 200, 1/2, 4) |
| `rTex` | a razão em LaTeX, para os rótulos |
| `caption`, `explorer` | legenda e nome para a captura |

## SerieGeoDoseCamadas

A quantidade logo depois de cada dose, separada pela dose de origem (9.53). Cada barra é uma pilha: embaixo o que resta da primeira dose, em cima a dose nova; as camadas alternam os tons 1 e 3. Na animação, cada barra nasce da anterior: as camadas caem à metade e uma camada nova de 200 mg entra por cima. Rótulos: o valor de cada camada (as de 25 mg ou mais) e o total no topo (200, 300, 350, 375, 387,5).

```mdx
<SerieGeoDoseCamadas />
```

| Prop | O que faz |
|---|---|
| `doses` | número de barras (padrão 5) |
| `caption`, `explorer` | legenda e nome para a captura |

## SerieGeoDoseSerra

A dose repetida (9.52, 9.53): 200 mg de um remédio com meia-vida de 6 horas, tomado a cada T horas, nas primeiras 48 horas. A quantidade salta 200 mg em cada dose e decai entre doses, desenhando uma serra (tom 1), animada da esquerda para a direita. Sem `equilibrio`, os quatro primeiros picos têm rótulo (200, 300, 350, 375). Com `equilibrio`, duas linhas tracejadas (tom 2) marcam d/(1 − r) e r·d/(1 − r), e o painel dá r = (1/2)^(T/6) e os dois níveis. Com `intervalos`, botões de 3, 6 e 9 horas (escala vertical fixa até 750 mg). Na 9.53 só a versão com `equilibrio` e `intervalos` é usada; a serra simples é a `SequenciasDoses` da 9.52, que este componente complementa com a troca de intervalo e o painel de d/(1 − r).

```mdx
<SerieGeoDoseSerra />
<SerieGeoDoseSerra equilibrio intervalos explorer="dose-serra-equilibrio" />
```

| Prop | O que faz |
|---|---|
| `equilibrio` | mostra as linhas e o painel dos níveis de equilíbrio |
| `intervalos` | botões de intervalo entre doses (3, 6, 9 h) |
| `intervaloInicial` | intervalo inicial em horas (padrão 6) |
| `yMax` | topo da escala em mg (padrão 450, ou 750 com `intervalos`) |
| `caption`, `explorer` | legenda e nome para a captura |

## SerieGeoEscada

A soma de Gauss pela escada dobrada (9.53). A escada 1 + 2 + … + n (tom 1) e uma cópia de cabeça para baixo (tom 2) que desliza e encaixa por cima, formando um retângulo de n por n + 1, com as medidas marcadas. Painel: 2 × (1 + … + n) = n × (n + 1) e a soma. Deslizante: n de 1 a 8.

```mdx
<SerieGeoEscada />
```

| Prop | O que faz |
|---|---|
| `nInicial` | número de degraus inicial (padrão 4) |
| `caption`, `explorer` | legenda e nome para a captura |

## SerieGeoQuadrado

O quadrado de área 1 preenchido por metades (9.53). Cada pedaço é metade do que ainda está vazio, cortando alternadamente na vertical e na horizontal; os pedaços alternam os tons 1 e 3 e têm rótulo 1/2, 1/4, … enquanto cabem. O vazio, tracejado (tom 2), tem área (1/2)^n. Animação: os pedaços aparecem um a um. Painel: S_n = 1 − 1/2^n e o que falta. Deslizante: n de 1 a 10.

```mdx
<SerieGeoQuadrado />
```

| Prop | O que faz |
|---|---|
| `nInicial` | número de pedaços inicial (padrão 6) |
| `caption`, `explorer` | legenda e nome para a captura |

## SerieGeoSomas

Termos e somas parciais de uma série (lição 9.53). Eixo horizontal: quantos termos já foram somados (n). Cada barra (tom 3) é o termo que acabou de entrar; cada ponto (tom 1), a soma parcial S_n. Com `limite`, uma linha tracejada (tom 2) marca o limite, com rótulo na ponta direita. Os pontos aparecem um a um (animação, botão “Somar de novo”). Valor fora da janela vira seta na borda. Com `rSlider`, um deslizante troca a razão e a soma recomeça. O painel dá S_N e se as somas têm limite. Exporta também `fmt.js` (`texNum`, `reais`, `txtNum`).

```mdx
<SerieGeoSomas
  termo={(k, r) => r ** k}
  r={0.5}
  rSlider={[-1.1, 1.1, 0.1]}
  N={15}
  y={[-2, 12]}
  termoTex={(r) => `(${texNum(r, 2)})^k`}
  limite={(r) => (Math.abs(r) < 1 ? 1 / (1 - r) : null)}
/>
```

| Prop | O que faz |
|---|---|
| `termo` | função (k, r) → termo de índice k |
| `inicio` | primeiro índice (0 ou 1) |
| `r` | razão inicial |
| `rSlider` | [mín, máx, passo] do deslizante de r; sem ele, r fixo |
| `limite` | função (r) → limite das somas parciais, ou null quando diverge |
| `limiteTex` | função (r) → rótulo LaTeX da linha do limite |
| `N` | número de termos |
| `y` | janela vertical [mín, máx]; sem ela, automática |
| `xStep` | passo dos números do eixo horizontal (padrão 1, 5 ou 10, conforme `N`) |
| `termoTex` | função (r) → LaTeX do termo geral, para o painel |
| `semLimite` | frase do painel quando não há limite |
| `comLimite` | função (r) → conteúdo do painel quando há limite (padrão: “as somas parciais se aproximam de ...”) |
| `valor` | função (v) → LaTeX de cada valor no painel (padrão: `texNum(v, digits)`) |
| `digits` | casas decimais do painel |
| `caption`, `explorer` | legenda e nome para a captura |

## ConvergenciaBlocos

Lição 9.54. Barras de altura $\frac{1}{k}$ para $k = 1$ a 16 (contorno, tom
3), agrupadas em $\{1\}, \{2\}, \{3, 4\}, \{5, \ldots, 8\}, \{9, \ldots, 16\}$.
Na animação (4 s), cada barra desce até o menor termo do seu bloco; a barra
rebaixada fica cheia, em tons 1 e 2 alternados por bloco. No fim, uma chave
embaixo de cada bloco diz “$\ge \frac{1}{2}$”. O painel escreve o
agrupamento e $S_{16} \ge 3$ (com $S_{16} \approx 3{,}3807$). Sem props além
de `caption` e `explorer`.

```mdx
<ConvergenciaBlocos caption="..." />
```

## ConvergenciaComparacao

Lição 9.54. Duas faixas: em cima, os termos (série conhecida em barra larga e
clara, tom 2; série a decidir em barra estreita e cheia, tom 1); embaixo, as
somas parciais das duas para $n = 1$ a 20, que aparecem uma a uma (3 s). Com
teto, linha tracejada no tom 2. Três casos fixos nos botões:
$\frac{1}{k\,2^k}$ abaixo de $\frac{1}{2^k}$ (teto 1);
$\frac{1}{\sqrt{k}}$ acima de $\frac{1}{k}$; $\frac{1}{k^2}$ abaixo de
$\frac{1}{k}$ (não se conclui nada). O painel dá as duas somas de 20 termos e
a frase do caso (as frases dizem “azul” e “laranja”).

```mdx
<ConvergenciaComparacao caption="..." />
```

| Prop | O que faz |
|---|---|
| `casoInicial` | `'abaixo'` (padrão), `'acima'` ou `'inutil'` |
| `caption`, `explorer` | legenda e `data-explorer` |

## ConvergenciaIntegral

Lição 9.54. Curva $y = \frac{1}{x^p}$ (tom 1) e os $n$ primeiros termos como
retângulos de base 1 (tom 2), em dois modos (botões):

- **por cima:** o termo $k$ ocupa $[k, k + 1]$; a área sombreada embaixo da
  curva vai de 1 a $n + 1$, e o painel dá $S_n \ge \int_1^{n+1}$;
- **por baixo:** o termo $k$ ocupa $[k - 1, k]$ e cabe embaixo da curva; o
  termo 1 (tom 3, de 0 a 1) fica fora da comparação; o painel dá
  $S_n \le 1 + \int_1^n$ e, com $p > 1$, o teto $1 + \frac{1}{p - 1}$.

Deslizante de $n$ (1 a `nMax`) e, com `pSlider`, de $p$.

```mdx
<ConvergenciaIntegral explorer="integral-harmonica" caption="..." />
<ConvergenciaIntegral pSlider={[0.5, 3, 0.1]} pInicial={2} modoInicial="baixo" nInicial={8} explorer="integral-serie-p" caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `pInicial` | 1 | expoente $p$ |
| `pSlider` | | [mín, máx, passo] do deslizante de $p$; sem ele, $p$ fixo |
| `nInicial`, `nMax` | 5, 12 | número de termos inicial e máximo (a janela vai até `nMax + 1,3`) |
| `modoInicial` | `'cima'` | `'cima'` ou `'baixo'` |
| `caption`, `explorer` | | legenda e `data-explorer` |

## ConvergenciaLivros

Lição 9.54. Livros iguais de comprimento 1, um por andar; o livro de número
$k$ (contando de cima) avança $\frac{1}{2k}$ sobre o de baixo. Livros no tom 1,
o de cima no tom 2, com a chave do avanço total (tom 2). Régua embaixo com 0,
1 e 2 livros a partir da borda da mesa (tracejada). A animação monta a pilha
por baixo: cada livro novo entra embaixo e a pilha desliza
$\frac{1}{2n}$ para a direita (4 s). Com até 6 livros, cada livro mostra o
seu avanço $\frac{1}{2k}$. Deslizante de 1 a 31 livros e botões 1, 4, 10, 31
(mostrados direto, sem animação; “Empilhar de novo” anima). O painel dá a soma
e diz se o avanço passou de 1 ou de 2 livros.

```mdx
<ConvergenciaLivros explorer="livros-motivador" caption="..." />
```

| Prop | O que faz |
|---|---|
| `nInicial` | número de livros inicial (padrão 4) |
| `caption`, `explorer` | legenda e `data-explorer` |

## ConvergenciaRazao

Lição 9.54. Para $k$ de 1 a 20 (de 0 a 19 em $\frac{x^k}{k!}$), o ponto
$\left(k, \frac{\lvert a_{k+1} \rvert}{\lvert a_k \rvert}\right)$ (tom 1);
linha cheia no 1 (tom 3) e tracejada no limite $L$ (tom 2), com o rótulo à
esquerda, do lado em que os pontos não estão (sem rótulo quando $L = 0$, que
é o eixo). Janela de 0 a 2,5; ponto acima vira seta na borda. Cinco séries
nos botões: $\frac{k}{2^k}$ ($L = \frac{1}{2}$), $\frac{x^k}{k!}$ ($L = 0$,
deslizante de $x$ de $-10$ a 10; com $x = 0$ o painel diz que o teste não se
aplica), $\frac{2^k}{k}$ ($L = 2$), $\frac{1}{k}$ e $\frac{1}{k^2}$
($L = 1$, o teste não decide). O painel dá o termo, a divisão simplificada, o
$L$ e o veredito.

```mdx
<ConvergenciaRazao caption="..." />
```

| Prop | O que faz |
|---|---|
| `serieInicial` | `'metade'` (padrão), `'fatorial'`, `'dobro'`, `'harmonica'` ou `'quadrado'` |
| `xInicial` | $x$ inicial de $\frac{x^k}{k!}$ (padrão 5) |
| `caption`, `explorer` | legenda e `data-explorer` |

## TaylorCurva

Lição 9.55 (interativo). Polinômio de Taylor $T_n$ em $a = 0$ sobre a função,
para `exp` ($e^x$), `sen` ($\sen x$) ou `ln` ($\ln(1 + x)$). A curva vai na cor
do texto, $T_n$ em azul (tom 1). Uma faixa verde (tom 3) no eixo horizontal
marca o trecho em volta de 0 em que o erro fica abaixo de 0,01; ela cresce com
$n$ e, em `ln`, nunca passa de $x = 1$ (linhas tracejadas em $x = -1$ e
$x = 1$). Com `ponto`, um ponto laranja (tom 2) em $T_n$ e um vazado na curva,
com $f$, $T_n$ e o erro no painel. Painel: a escrita de $T_n$ (até cinco
parcelas por extenso, depois com reticências) e a faixa. Deslizante em $n$, ou
$n$ fixo com `fixo`.

```mdx
<TaylorCurva funcao="exp" n={1} nMax={10} ponto={2} caption="..." />
<TaylorCurva funcao="exp" n={1} fixo semFaixa ponto={0.3}
  janela={{x0: -0.3, x1: 0.8, y0: 0.6, y1: 2.3}} marcas={[0.3, 0.6]}
  rotulo={[-0.27, 2.12]} explorer="taylor-motivador" caption="..." />
```

| Prop | O que faz |
|---|---|
| `funcao` | `'exp'`, `'sen'` ou `'ln'` |
| `n`, `nMax` | ordem inicial e máxima do deslizante |
| `fixo` | esconde o deslizante |
| `ponto` | $x$ em que se comparam $f$ e $T_n$ |
| `janela` | `{x0, x1, y0, y1}`; sem ela, a janela padrão da função |
| `semFaixa` | esconde a faixa do erro menor que 0,01 |
| `marcas` | lista das marcas do eixo horizontal |
| `rotulo` | `[x, y]` dos rótulos $f(x)$ e $T_n(x)$, em coordenadas do gráfico |
| `explorer`, `caption` | nome para a captura (padrão `taylor-<funcao>`) e legenda |

## TaylorDerivadas

Lição 9.55 (animado, `useAnimation`, botão “Ver de novo”). De onde vem o
$k!$ do coeficiente de Taylor: $p(x) = c_0 + c_1x + c_2x^2 + c_3x^3$ e as suas
três primeiras derivadas, uma por linha. A cada derivada, cada parcela desce
uma linha e anda uma coluna para a esquerda, com o expoente multiplicando o
coeficiente; a constante desce virando 0 e some. No quadro final, em $x = 0$,
as parcelas com $x$ se apagam e a constante de cada linha fica laranja
(tom 2), com a coluna da direita $c_0$, $c_1$, $2c_2 = 2!\,c_2$,
$6c_3 = 3!\,c_3$. Sem props além da legenda.

```mdx
<TaylorDerivadas caption="..." />
```

| Prop | O que faz |
|---|---|
| `caption` | legenda |

## TaylorResto

Lição 9.55 (interativo). O erro de $T_n(x)$ para $e^x$ em $a = 0$ e o
limitante do resto de Lagrange, para $n = 0$ a 14, em escala logarítmica
(grade de $1$ a $10^{-14}$). Barra azul (tom 1): erro de verdade
$e^x - T_n(x)$; barra laranja (tom 2): $\frac{M\,x^{n+1}}{(n+1)!}$, com
$M = 2$ para $x \le 0{,}5$ ($e^c < \sqrt{e} < 2$), $M = 3$ para $x \le 1$ e
$M = 9$ para $x \le 2$. Linha verde tracejada (tom 3): tolerância $10^{-6}$.
Painel: o $M$ e o porquê, a primeira ordem com limitante abaixo de $10^{-6}$,
e $T_n(x)$ contra $e^x$ nessa ordem. Deslizante de $x$ de 0,1 a 2.

```mdx
<TaylorResto inicial={0.3} caption="..." />
```

| Prop | O que faz |
|---|---|
| `inicial` | valor inicial de $x$ |
| `caption` | legenda |

## probabilidade/sorteio.js e probabilidade/distribuicoes.js

Módulos dos componentes-base da Probabilidade, para quem cria uma figura
própria de uma lição do capítulo 12.

**Nunca use `Math.random` numa figura**: o HTML do build e a página no
navegador sairiam diferentes (erro de hidratação), e a captura não seria a
figura que o aluno vê. Use o gerador com semente:

```js
import {criarSorteio, misturarSemente} from '@site/src/components/probabilidade/sorteio';

const s = criarSorteio(7);   // mesma semente, mesma sequência, em todo lugar
s.uniforme();                // em [0, 1)
s.uniforme(2, 5);            // em [2, 5)
s.inteiro(1, 6);             // 1 a 6, cada um com chance 1/6
s.discreto([1, 2, 7]);       // índice 0, 1 ou 2, com chances 1/10, 2/10, 7/10
s.escolha(['a', 'b'], [0.9, 0.1]);
s.bernoulli(0.3);            // 1 com chance 0,3
s.exponencial(2);            // Exp(λ = 2), pela TAXA
s.normal(500, 4);            // média 500 e DESVIO 4 (não variância)
criarSorteio(misturarSemente(7, j));  // trajetória j, sem parentesco com a j + 1
```

Para “sortear de novo”, guarde a semente no estado e some 1. Gere os pontos
num `useMemo` que depende da semente.

`distribuicoes.js` exporta, entre outras: `numTex(v, casas, fixo)` (número em
LaTeX com vírgula), `igualOuAprox(v, casas)` (`'='` ou `'\\approx'`),
`pctTex`, `binomialPmf`, `poissonPmf`, `geometricaPmf`,
`distribuicao({familia, ...})`, `probEvento`, `erf`, `Phi`, `phi`,
`simpson`, `densidade({familia, ...})`, `probIntervalo`. A `erf` é exata a
$10^{-15}$ (conferida contra o scipy).

## ProbabilidadeArea

Componente-base da Probabilidade (12.2 a 12.5). O quadrado tem área 1 e cada
evento é uma região dentro dele: a chance do evento é a área. Os eventos são
**retângulos** (ou uniões de retângulos), em coordenadas do quadrado unitário
(`[x0, x1, y0, y1]`, com $y$ para cima). As áreas são exatas: o quadrado é
cortado nas bordas de todos os retângulos, e o painel soma os pedaços.

Cores: o primeiro evento no tom 1, o segundo no tom 3, o terceiro cinza
tracejado; a região destacada no tom 2 (`tomDestaque`).

Quatro modos:

- **`eventos`** (padrão, estático): `destaque` é uma expressão em LaTeX com
  nomes de eventos, `\cap`, `\cup`, `^c` (ou `^{c}`) e parênteses:
  `'A \\cap B'`, `'A^c'`, `'A \\cup B \\cup C'`, `'(A \\cup B)^c'`,
  `'A \\cap B^c'`. `\cap` vale antes de `\cup`.
- **`condicional`** (animado): o evento `dado` (padrão `'B'`, **um
  retângulo só**) cresce até ocupar o quadrado todo, levando $A \cap B$ junto;
  o resto some. O quadro final (o que ensina) é o quadrado inteiro valendo
  $B$, com $A \cap B$ ocupando a fração $P(A \mid B)$. Painel:
  $P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ com os números. Botão “Ver de novo”.
- **`independencia`** (interativo com `deslizantes`): $A$ é a faixa vertical
  de largura `pA`, $B$ a faixa horizontal de altura `pB`; a interseção é o
  retângulo de área $P(A)P(B)$. A `torcao` (de $-1$ a $1$) entorta $B$: mais
  alto dentro de $A$ e mais baixo fora (ou o contrário), **sem mudar** $P(B)$.
  Painel: $P(A \cap B)$ contra $P(A)P(B)$, $P(B \mid A)$ e $P(B \mid A^c)$, e
  a frase “independentes” ou “não independentes”.
- **`grade`** (estático): uma população em quadradinhos, preenchida linha a
  linha na ordem dos `grupos`, com legenda e contagens; `razao` escreve uma
  divisão de contagens no painel.

```mdx
import ProbabilidadeArea from '@site/src/components/ProbabilidadeArea';

<ProbabilidadeArea
  eventos={[
    {nome: 'A', ret: [0, 0.3, 0, 0.4]},
    {nome: 'B', ret: [0.2, 0.45, 0, 0.2], rotulo: [0.33, 0.15]},
  ]}
  destaque={'A \\cup B'}
  caption="..."
/>

<ProbabilidadeArea
  modo="condicional"
  eventos={[
    {nome: 'A', ret: [0, 0.6, 0.3, 1]},
    {nome: 'B', ret: [0.3, 1, 0, 0.5]},
  ]}
  caption="..."
/>

<ProbabilidadeArea modo="independencia" pA={0.4} pB={0.5} torcao={0.5} deslizantes caption="..." />

<ProbabilidadeArea
  modo="grade"
  grupos={[
    {nome: 'doentes com teste positivo', n: 99, tone: 1},
    {nome: 'doentes com teste negativo', n: 1, tone: 1, claro: true},
    {nome: 'saudáveis com teste positivo', n: 495, tone: 2},
    {nome: 'saudáveis com teste negativo', n: 9405},
  ]}
  razao={{tex: 'P(\\text{doente} \\mid +)', num: [0], den: [0, 2]}}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `modo` | `'eventos'` (padrão), `'condicional'`, `'independencia'` ou `'grade'` |
| `eventos` | `[{nome, ret: [x0, x1, y0, y1]}]` ou `{nome, retangulos: [[...], [...]]}`; opcionais `tone`, `tex` (nome em LaTeX, como `'A_1'`) e `rotulo: [x, y]` (posição do nome; padrão: canto de cima à esquerda do primeiro retângulo) |
| `destaque` | expressão em LaTeX da região pintada no tom 2; no condicional o padrão é `'A \\cap B'` |
| `tomDestaque` | tom da região destacada (padrão 2) |
| `rotuloDestaque` | no modo `eventos`, `[x, y]` ou `[x, y, 'LaTeX']`: escreve a expressão dentro da região; no condicional, só o texto |
| `dado` | nome do evento que cresce no condicional (padrão `'B'`) |
| `pA`, `pB`, `torcao`, `deslizantes` | modo `independencia`: valores iniciais e os três deslizantes |
| `grupos` | modo `grade`: `[{nome, n, tone, claro}]`; sem `tone`, cinza claro; `claro` deixa o tom mais fraco |
| `colunas` | quadradinhos por linha na grade (padrão 100: 10 000 pessoas viram um quadrado) |
| `unidade` | texto do rótulo em cima da grade, depois de “N quadradinhos,” (padrão `'um por pessoa'`; `'um por lote'`, por exemplo) |
| `destaqueGrupos` | índices dos grupos que ficam fortes; os outros apagam |
| `razao` | `{tex, num: [índices], den: [índices]}`: escreve $\frac{\text{soma de num}}{\text{soma de den}}$ |
| `casas` | casas decimais do painel (padrão 4) |
| `denominador` | escreve cada chance também como fração com esse denominador (`1000` numa tabela de 1 000 clientes) |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: só retângulos (um círculo ou uma região torta não entram); no
condicional, o evento dado precisa ser um retângulo só. Na grade, 10 000
quadradinhos ficam com cerca de 3 pixels: o grupo pequeno (99) aparece como
uma linha fina, e é essa a ideia (os falsos positivos são cinco linhas).

Quando usar: 12.2 (axiomas, união, complemento), 12.3 (condicional animado),
12.4 (independência interativa), 12.5 (Bayes na grade).

## ArvoreProbabilidades

Componente-base da Probabilidade (12.3, 12.5, 12.9). A raiz fica à esquerda;
cada ramo leva a sua chance em KaTeX, e cada folha mostra o produto das
chances do caminho: `P(D ∩ +) = 0,0099`. Os caminhos de `destaque` saem no
tom 2 (ramos, nomes e folhas) e os outros apagam; com `somaDestaque`, o painel
soma as folhas destacadas.

A chance de um ramo é um número (`0.99`) ou uma fração `[n, d]` (`[7, 9]`).
Quando todas as chances de um caminho são frações, a folha sai como fração
simplificada ($\frac{3}{10} \times \frac{2}{9} = \frac{1}{15}$). **Depois do
primeiro nível, as chances escritas nos ramos são condicionais**: quem monta
a árvore escreve, em cada ramo, a chance dado o caminho até ali.

A árvore vem explícita (`arvore`) ou repetida (`ramos` e `niveis`), como nos
ensaios independentes da binomial.

```mdx
import ArvoreProbabilidades from '@site/src/components/ArvoreProbabilidades';

<ArvoreProbabilidades
  arvore={{filhos: [
    {rotulo: 'D', p: 0.01, filhos: [{rotulo: '+', p: 0.99}, {rotulo: '-', p: 0.01}]},
    {rotulo: 'D^c', p: 0.99, filhos: [{rotulo: '+', p: 0.05}, {rotulo: '-', p: 0.95}]},
  ]}}
  destaque={[['D', '+'], ['D^c', '+']]}
  somaDestaque
  somaTex="P(+)"
  caption="..."
/>

<ArvoreProbabilidades
  ramos={[{rotulo: 'S', p: [1, 2]}, {rotulo: 'F', p: [1, 2]}]}
  niveis={3}
  juntar=""
  destaque={(r) => r.filter((x) => x === 'S').length === 2}
  somaDestaque
  somaTex="P(X = 2)"
  caption="..."
/>

<ArvoreProbabilidades
  arvore={{filhos: [
    {rotulo: 'D_1', p: [3, 10], filhos: [{rotulo: 'D_2', p: [2, 9]}, {rotulo: 'B_2', p: [7, 9]}]},
    {rotulo: 'B_1', p: [7, 10], filhos: [{rotulo: 'D_2', p: [3, 9]}, {rotulo: 'B_2', p: [6, 9]}]},
  ]}}
  produtos="contas"
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `arvore` | `{filhos: [{rotulo, p, filhos, pTex, tex}]}`; `rotulo` é LaTeX e também a chave do destaque; `pTex` troca a escrita da chance; `tex` troca a escrita do nome |
| `ramos`, `niveis` | em vez de `arvore`: os mesmos ramos repetidos em cada nível |
| `juntar` | o que vai entre os nomes do caminho na folha (padrão `' \\cap '`; `''` dá `SSF`) |
| `nomes` | `false` tira o `P(...)` da folha e deixa só o produto |
| `produtos` | `'valor'` (padrão) ou `'contas'`: a folha mostra a multiplicação inteira |
| `casas` | casas decimais (padrão 4) |
| `destaque` | lista de caminhos (`[['D', '+'], ...]`, pelos rótulos) ou função que recebe a lista de rótulos do caminho e devolve verdadeiro ou falso |
| `somaDestaque`, `somaTex` | painel com a soma das folhas destacadas, e o que vem antes do `=` |
| `passo` | distância vertical entre folhas (padrão 38; 34 com mais de 6 folhas) |
| `explorer`, `caption` | nome para a captura e legenda |

A 390 px, a árvore de três níveis (8 folhas) fica legível, mas pequena;
quatro níveis não cabem.

Quando usar: 12.3 (regra do produto, retiradas sem reposição), 12.5 (as duas
leituras do teste), 12.9 (caminhos com o mesmo número de sucessos). A
`ChoiceTree` da combinatória conta caminhos e não põe chance nos ramos.

## DistribuicaoBarras

Componente-base da Probabilidade (12.6 a 12.10, 12.17). Barras de
$p(x) = P(X = x)$ no tom 1. Opcionais:

- **evento** (`evento`): as barras dele no tom 2, as outras apagadas, e
  $P(\text{evento})$ no painel com quatro casas;
- **esperança** (`esperanca`): linha tracejada em $\mathbb{E}[X]$, com o
  valor em cima, e no painel $\mathbb{E}[X]$, $\operatorname{Var}(X)$, $\sigma$;
- **faixa** (`faixaSigma`): faixa cinza de $\mu - k\sigma$ a $\mu + k\sigma$
  (`true` é $k = 1$);
- **acumulada** (`acumulada`): um segundo gráfico embaixo, com a escada de
  $F(x)$ definida para todo $x$ (bolinha cheia no valor, vazada no limite pela
  esquerda: contínua à direita);
- **segunda distribuição** (`sobrepor`, tom 3): outra distribuição discreta
  como marcas de altura em cima das barras, ou `'normal'`, a curva normal com
  a mesma média e a mesma variância (multiplicada pela largura entre barras,
  para ficar na escala das barras); com `evento`, o painel dá a chance do
  evento nas duas;
- **correção de meio ponto** (`correcao`, com `sobrepor="normal"` e um
  evento por intervalo): o painel dá a normal sem e com a correção;
- **deslizantes** nos parâmetros (`n`, `p`, `lambda`).

Famílias (convenções do plano): `binomial` ($n$, $p$; com `lambda` em vez de
`p`, $p = \frac{\lambda}{n}$, para a binomial que vira Poisson), `bernoulli`,
`geometrica` (**tentativas** até o primeiro sucesso: $1, 2, 3, \ldots$),
`poisson` ($\lambda$), `soma` (soma de $n$ parcelas independentes com a
distribuição `parcela`, por convolução exata; valores inteiros). Ou uma lista
(`valores`, `probs`). Distribuições com infinitos valores são calculadas até a
massa que falta ficar abaixo de $10^{-13}$; o desenho mostra até onde a
acumulada passa de 0,9995 (ou a janela `x`).

Os valores do painel foram conferidos com o scipy:
$\operatorname{Bin}(20;\ 0{,}05)$, $P(X \ge 2) = 0{,}2642$;
$\operatorname{Poisson}(4)$, $P(X = 0) = 0{,}0183$;
$\operatorname{Bin}(1000, \frac{4}{1000})$, $P(X = 0) = 0{,}0182$;
$\operatorname{Bin}(100;\ 0{,}5)$, $P(X \le 55) = 0{,}8644$, normal
$0{,}8413$ sem correção e $0{,}8643$ com ela.

```mdx
import DistribuicaoBarras from '@site/src/components/DistribuicaoBarras';

<DistribuicaoBarras familia="binomial" n={20} p={0.05} evento={{de: 2}}
  esperanca faixaSigma deslizantes={['n', 'p']} x={[0, 8]} caption="..." />

<DistribuicaoBarras familia="soma" n={2}
  parcela={{valores: [1, 2, 3, 4, 5, 6], probs: [1/6, 1/6, 1/6, 1/6, 1/6, 1/6]}}
  rotulos={['\\tfrac{1}{36}', '\\tfrac{2}{36}', '\\tfrac{3}{36}', '\\tfrac{4}{36}', '\\tfrac{5}{36}', '\\tfrac{6}{36}',
            '\\tfrac{5}{36}', '\\tfrac{4}{36}', '\\tfrac{3}{36}', '\\tfrac{2}{36}', '\\tfrac{1}{36}']}
  acumulada esperanca caption="..." />

<DistribuicaoBarras familia="binomial" n={10} lambda={4}
  sobrepor={{familia: 'poisson', lambda: 4}} evento={{de: 0, ate: 0}}
  deslizantes={['n']} faixas={{n: [5, 1000, 1]}} x={[0, 12]} yMax={0.3} caption="..." />

<DistribuicaoBarras familia="binomial" n={100} p={0.5} sobrepor="normal"
  evento={{ate: 55}} correcao x={[30, 70]} caption="..." />

<DistribuicaoBarras valores={[0, 50, 500]} probs={[0.9, 0.08, 0.02]} categorias rotulos
  rotulosX={['R\\$\\,0', 'R\\$\\,50', 'R\\$\\,500']} caption="..." />
```

| Prop | O que faz |
|---|---|
| `familia` | `'binomial'`, `'bernoulli'`, `'geometrica'`, `'poisson'` ou `'soma'`; sem ela, `valores` e `probs` |
| `n`, `p`, `lambda` | parâmetros (valores iniciais, se houver deslizante) |
| `parcela` | `{valores, probs}` da parcela na família `soma` |
| `valores`, `probs` | distribuição dada por lista |
| `tex` | LaTeX da distribuição no painel (`X \sim ...`); padrão: o da família; `null` tira a linha |
| `nome` | nome da variável (padrão `'X'`) |
| `x` | janela `[primeiro, último]` dos valores mostrados; **passe `x` e `yMax` quando houver deslizante**, para a escala não mudar e a mudança aparecer |
| `yMax` | topo do eixo vertical |
| `categorias` | barras igualmente espaçadas, uma por valor (para valores como R\$ 0, 50, 500); sem esperança nem faixa |
| `rotulos` | `true`: a chance em cima de cada barra (até 16 barras, `casas` casas); ou lista de LaTeX, **na ordem de todos os valores da distribuição** (na soma de dois dados, começa no valor 2) |
| `rotulosX` | lista de LaTeX para os nomes dos valores no eixo (mesma ordem) |
| `acumulada` | segundo gráfico com a escada de $F(x)$ |
| `esperanca` | linha e valor de $\mathbb{E}[X]$; painel com esperança, variância e desvio |
| `faixaSigma` | `true` ou o $k$ da faixa $\mu \pm k\sigma$ |
| `evento`, `eventoTex` | `{de, ate}` (qualquer um pode faltar), lista de valores ou função; o LaTeX do evento sai sozinho (`P(X \ge 2)`) ou vem em `eventoTex` |
| `sobrepor` | `{familia, ...}` (outra distribuição discreta), `'poisson'` (com $\lambda$ igual à média) ou `'normal'` (ou `{familia: 'normal', media, variancia, tex}`) |
| `correcao` | com a normal e um evento `{de, ate}`: painel com a normal sem e com a correção de meio ponto |
| `deslizantes`, `faixas` | lista dos parâmetros com deslizante (`['n', 'p']`) e `{n: [mín, máx, passo]}` |
| `legenda` | `false` tira a legenda embaixo |
| `casas` | casas dos números em cima das barras (padrão 3) |
| `explorer`, `caption` | nome para a captura e legenda |

Quando usar: 12.6 (barras e escada), 12.7 e 12.8 (esperança, faixa), 12.9
(binomial com deslizantes), 12.10 (geométrica, Poisson, binomial virando
Poisson), 12.17 (soma de dados com a normal por cima, correção de meio
ponto). A régua equilibrada da 12.7 e os quadrados dos desvios da 12.8 não
estão aqui: são figuras da lição.

## DensidadeArea

Componente-base da Probabilidade (12.11, 12.12, 12.17). A curva $p(x)$ na cor
do texto, a área entre $a$ e $b$ no tom 1, e no painel
$P(a \le X \le b)$ com quatro casas. As três famílias seguem as convenções do
plano: `uniforme` ($\mathcal{U}$ de `inicio` a `fim`), `exponencial` pela
**taxa** $\lambda$ (`taxa`), `normal` pela **variância** (`variancia`; ou
`desvio`). A probabilidade sai da fórmula fechada (a normal por uma erf com
erro abaixo de $10^{-15}$, conferida com o scipy); numa função dada, por
Simpson com 4 000 faixas. $a$ e $b$ podem ser $-\infty$ e $+\infty$
(`-Infinity`, `Infinity`): o painel escreve $P(X \le b)$ ou $P(X \ge a)$.

Valores conferidos: $\mathcal{N}(0, 1)$, $P(-1 \le X \le 1) = 0{,}6827$;
$\operatorname{Exp}(\frac{1}{1000})$, $P(T \ge 2000) = 0{,}1353$;
$\mathcal{N}(500, 16)$, $P(X \le 492) = \Phi(-2) = 0{,}0228$;
faixas 68,27%, 95,45% e 99,73%.

Opcionais: `faixasDesvio` (chaves embaixo do eixo de $\mu - k\sigma$ a
$\mu + k\sigma$, com a porcentagem de cada uma e linhas pontilhadas até a
curva); `padronizar` (na normal, o painel continua com
$P(Z \le z) = \Phi(z)$); `sobrepor` (segunda curva tracejada no tom 2, de uma
família ou função); `parametros` (deslizantes genéricos para uma função
dada).

```mdx
import DensidadeArea from '@site/src/components/DensidadeArea';

<DensidadeArea familia="normal" media={0} variancia={1} a={-1} b={1}
  faixasDesvio deslizantes={['a', 'b', 'media', 'desvio']} yMax={0.5} caption="..." />

<DensidadeArea familia="exponencial" taxa={0.001} a={2000} rotulo="p(t)" nome="T" caption="..." />

<DensidadeArea familia="uniforme" inicio={0} fim={0.5} a={0.1} b={0.3} deslizantes={['a', 'b']} caption="..." />

<DensidadeArea familia="normal" media={500} variancia={16} b={492} padronizar caption="..." />

<DensidadeArea funcao={(x) => 1 / (Math.PI * (1 + x * x))} funcaoTex={'\\frac{1}{\\pi(1 + x^2)}'}
  sobrepor={{familia: 'normal', media: 0, variancia: 1}} x={[-6, 6]} a={-1} b={1} caption="..." />
```

Função com parâmetro (a soma padronizada de $n$ parcelas no teorema central
do limite, por exemplo): `funcao={(x, par) => ...}` e
`parametros={{n: {min: 1, max: 30, passo: 1, valor: 1, tex: 'n'}}}`; o
`sobrepor` também pode ser `(x, par) => ...`.

| Prop | O que faz |
|---|---|
| `familia` | `'uniforme'`, `'exponencial'` ou `'normal'`; sem ela, `funcao` |
| `inicio`, `fim` | os extremos da uniforme |
| `taxa` | $\lambda$ da exponencial (média $\frac{1}{\lambda}$) |
| `media`, `variancia`, `desvio` | parâmetros da normal (dê a variância ou o desvio) |
| `funcao`, `funcaoTex` | densidade dada, `(x, par) => número`, e o LaTeX dela para o painel |
| `parametros` | `{nome: {min, max, passo, valor, tex}}`: deslizantes que chegam à função em `par` |
| `a`, `b` | o intervalo pintado (padrão $-\infty$ e $+\infty$) |
| `deslizantes`, `faixas` | lista entre `'a'`, `'b'`, `'media'`, `'desvio'`, `'taxa'`, `'inicio'`, `'fim'`, e `{a: [mín, máx, passo]}`; o deslizante de $a$ não passa de $b$ |
| `x` | janela horizontal `[início, fim]`; padrão pela família com os parâmetros **iniciais** (fica fixa quando o aluno mexe) |
| `yMax` | topo do eixo vertical; com deslizante em $\sigma$ ou $\lambda$, passe um valor que caiba a curva mais alta |
| `marcasX` | lista das marcas do eixo horizontal |
| `faixasDesvio` | `true` (1, 2 e 3 desvios) ou lista de $k$ |
| `padronizar` | na normal, o painel mostra a conta por $Z$ e $\Phi$ |
| `sobrepor`, `sobreporTex` | segunda curva tracejada (tom 2): `{familia, ...}` ou função, e o rótulo dela |
| `nome`, `rotulo`, `rotuloEm` | nome da variável (padrão `X`), rótulo da curva (padrão `'p(x)'`) e posição `[x, y]` dele |
| `casas` | casas do painel (padrão 4) |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: com `funcao`, a integral é cortada nas bordas da janela `x` (um $a$
igual a $-\infty$ vira o início da janela); escolha a janela larga o
bastante. As faixas de desvio só existem nas três famílias.

Quando usar: 12.11 (área como probabilidade, uniforme, exponencial e a peça
da 9.50), 12.12 (normal, deslizantes em $\mu$ e $\sigma$, regra 68, 95 e
99,7, garrafas), 12.17 (normal por cima de uma densidade de soma).

## SimulacaoMedia

Componente-base da Probabilidade (12.2 e 12.16). Cada trajetória é uma
sequência de sorteios com a sua semente; o gráfico mostra
$\overline{X}_n$ (ou a frequência do evento) em função de $n$. Trajetórias
nos tons 1, 2 e 3 (da quarta em diante, cinza), $\mu$ tracejada, e a faixa
cinza opcional $\mu \pm \frac{k\sigma}{\sqrt{n}}$, que se estreita.

A figura estática (build, captura, menos movimento) **já mostra `inicial`
sorteios**: é o quadro que ensina. Com movimento, as trajetórias crescem até
lá quando a figura entra na tela. Botões: “+1 sorteio”, “+10”, “+100”,
“Recomeçar” (volta a zero, com os mesmos sorteios) e “Sortear de novo” (troca
a semente e volta a `inicial`). O eixo de $n$ cresce com os sorteios (10, 20,
50, 100, ...), ou fica em escala logarítmica (`escala="log"`).

Todo sorteio usa semente (`seed`, padrão 1): a figura é a mesma no build, na
captura e no celular. **Os números do painel vêm da simulação**: o texto da
lição só cita os que o painel mostra, e os valores teóricos ($\mu$, $\sigma$)
conferidos em `python3`.

```mdx
import SimulacaoMedia from '@site/src/components/SimulacaoMedia';

<SimulacaoMedia fonte="dado" trajetorias={3} faixa={2} inicial={500} caption="..." />

<SimulacaoMedia fonte="moeda" escala="log" inicial={2000} trajetorias={2} faixa={2} caption="..." />

<SimulacaoMedia fonte="dado" evento={[6]} inicial={600} caption="Frequência do 6." />

<SimulacaoMedia fonte="uniforme" g={(u) => Math.exp(-u * u)} inicial={1000} faixa={2} y={[0.6, 0.9]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `fonte` | `'dado'`, `'moeda'` (1 = cara), `'bernoulli'` (com `p`), `'uniforme'` em $[0, 1)$, `'exponencial'` (com `taxa`), `'normal'` (com `media` e `desvio`), ou `{valores, probs}` |
| `p`, `taxa`, `media`, `desvio` | parâmetros da fonte |
| `g` | com `'uniforme'`: sorteia $g(U)$ (Monte Carlo de $\int_0^1 g(x)\,dx$); $\mu$ e $\sigma$ saem por Simpson |
| `evento` | lista de valores de uma fonte discreta: o gráfico passa a ser a frequência desse evento, com $\mu = P(\text{evento})$ |
| `mu`, `sigma` | trocam a esperança e o desvio calculados |
| `trajetorias` | quantas sequências (padrão 1) |
| `seed` | semente inicial (padrão 1) |
| `inicial` | sorteios da figura estática (padrão 100) |
| `nMax` | máximo de sorteios por trajetória (padrão 10 000) |
| `faixa` | o $k$ da faixa $\mu \pm \frac{k\sigma}{\sqrt{n}}$ (0 tira a faixa) |
| `escala` | `'linear'` (padrão) ou `'log'` |
| `y` | janela vertical `[mín, máx]`; padrão pela fonte |
| `rotuloY`, `rotuloMu` | LaTeX do nome do eixo vertical e do rótulo da linha de $\mu$ |
| `animar` | `false` desliga a animação de entrada |
| `explorer`, `caption` | nome para a captura e legenda |

Quando usar: 12.2 (a frequência oscila e se acomoda; a definição não é ela),
12.16 (lei dos grandes números, faixa de Chebyshev ou do desvio, Monte Carlo).
A média de Cauchy (a lei falhando) não está entre as fontes.

## NuvemDePontos

Componente-base da Probabilidade (12.14 e 12.15). Os pontos são
$\mathbf{x} = \boldsymbol{\mu} + A\mathbf{z}$, com $\mathbf{z}$ formado por
duas normais padrão independentes, sorteadas com semente fixa (`seed`). $A$ é
a matriz dada (`matriz`) ou, no modo de correlação, a fatoração de Cholesky
de $\Sigma$ (desvios `desvios` e correlação `rho`). As duas escalas são
iguais: a elipse tem a forma certa e os autovetores saem perpendiculares.

Opcionais:

- `elipse`: as curvas de nível, que são a imagem por $A$ dos círculos de raio
  $k$ (padrão $k = 1$ e $2$, tom 3); com $\Sigma$ não invertível, a elipse
  vira um segmento e a nuvem cai numa reta;
- `autovetores`: os eixos da elipse, nos autovetores de $\Sigma = AA^{\mathsf{T}}$,
  com meio comprimento $k\sqrt{\lambda}$, rotulados $\mathbf{v}_1$ e $\mathbf{v}_2$;
- `marginais`: histogramas de $x$ (em cima) e de $y$ (à direita), com a
  densidade normal da marginal por cima;
- `quadrantes`: os quatro quadrantes em volta das médias pintados pelo sinal
  de $(x - \mu_X)(y - \mu_Y)$ (positivo no tom 1, negativo no tom 2), os
  pontos na cor do quadrante e a contagem no painel;
- `animar`: a nuvem circular de $\mathbf{z}$ vai para a nuvem elíptica (a
  matriz passa de $I$ a $A$ em linha reta, e o centro de $\mathbf{0}$ a
  $\boldsymbol{\mu}$); botão “Ver de novo”.

Painel: no modo de correlação, $\rho$ e $\Sigma$; no modo de matriz, $A$,
$\Sigma = AA^{\mathsf{T}}$, $\det \Sigma$, $\lambda_1$ e $\lambda_2$. Nos dois,
a correlação $r$ **dos pontos sorteados** (número de simulação: o texto só o
cita porque o painel mostra). Botão “Sortear de novo” (troca a semente).

```mdx
import NuvemDePontos from '@site/src/components/NuvemDePontos';

<NuvemDePontos rho={0.6} deslizante quadrantes marginais caption="..." />

<NuvemDePontos matriz={[[2, 0.5], [1, 1]]} medias={[1, 1]} elipse autovetores animar deslizante caption="..." />

<NuvemDePontos matriz={[[1, 2], [0.5, 1]]} elipse caption="Sigma não invertível: a nuvem cai numa reta." />
```

| Prop | O que faz |
|---|---|
| `rho`, `desvios`, `medias` | correlação inicial, `[σx, σy]` (padrão `[1, 1]`) e `[μx, μy]` (padrão `[0, 0]`) |
| `matriz` | `[[a11, a12], [a21, a22]]`: usa $A$ dada em vez de $\rho$ |
| `deslizante` | modo de correlação: deslizante em $\rho$ de $-1$ a $1$; modo de matriz: quatro deslizantes nas entradas de $A$ |
| `faixaMatriz` | `[mín, máx, passo]` dos deslizantes da matriz (padrão `[-2, 2, 0.1]`) |
| `n`, `seed` | número de pontos (padrão 400) e semente (padrão 1) |
| `elipse` | `true` ($k = 1$ e $2$) ou lista de $k$ |
| `autovetores`, `marginais`, `quadrantes`, `animar` | ver acima |
| `janela` | `[x0, x1, y0, y1]`; vira quadrada (o lado maior vale para os dois); padrão: $3{,}3$ desvios em volta da média (com a origem incluída, se animar) |
| `nomes` | nomes dos eixos (padrão `['x', 'y']`) |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: na animação, a matriz anda em linha reta de $I$ a $A$; se
$\det A < 0$, ela passa por uma matriz não invertível no meio do caminho (a
nuvem se achata numa reta por um instante). Para mostrar rotação e
esticamento em etapas, a lição precisa de uma figura própria.

Quando usar: 12.13 (pontos de duas normais padrão independentes, com
`rho={0}`), 12.14 (correlação e o sinal dos produtos), 12.15 (normal
multivariada, $A$, elipses e autovetores, $\Sigma$ não invertível).

## OperacoesComEventos

Lição 12.2. Quatro quadrados pequenos em grade 2 por 2, cada um o espaço
amostral inteiro, com os eventos $A$ (contorno no tom 1) e $B$ (contorno no
tom 3) como retângulos. A região pintada (tom 2) é a do título:
$A \cup B$ (“A ou B, ou os dois”), $A \cap B$ (“A e B”), $A^{c}$ (“não A”). O
quarto quadrado mostra $A$ e $B$ separados, com o título
$A \cap B = \varnothing$ (disjuntos). Sem props de conteúdo: a figura é fixa.

```mdx
import OperacoesComEventos from '@site/src/components/OperacoesComEventos';

<OperacoesComEventos caption="..." />
```

| Prop | O que faz |
|---|---|
| `explorer`, `caption` | nome para a captura e legenda |

Para uma região com números (áreas exatas no painel), use a
`ProbabilidadeArea`.

## PesosDaProbabilidade

Lição 12.2. Duas barras de comprimento 1, cortadas em uma faixa por
resultado. Na de cima, as faixas são iguais ($\frac{1}{n}$ cada: o modelo
equiprovável da 10.10, “contar nomes”). Na de baixo, cada faixa tem o
comprimento do seu peso. A animação começa com a barra de baixo igual à de
cima e alarga ou estreita cada faixa até o peso; o quadro final mostra as duas
barras. As faixas do evento ficam no tom 1; as outras, cinza. O nome do
resultado vai dentro da faixa quando cabe, e embaixo dela quando não cabe; o
peso vai sempre embaixo. Painel: $P(E)$ contando nomes ($\frac{n(E)}{n}$) e
somando pesos. Botão “Ver de novo”.

```mdx
import PesosDaProbabilidade from '@site/src/components/PesosDaProbabilidade';

<PesosDaProbabilidade
  resultados={[
    {nome: 'celular', peso: 0.62},
    {nome: 'computador', peso: 0.31},
    {nome: 'tablet', peso: 0.07},
  ]}
  evento={[0, 2]}
  eventoTex="\text{móvel}"
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `resultados` | `[{nome, peso, tex}]`: o nome em texto, o peso (soma 1) e, opcional, o peso em LaTeX (padrão: o número com vírgula) |
| `evento` | índices dos resultados do evento (pintados no tom 1) |
| `eventoTex` | nome do evento em LaTeX, para o painel |
| `rotuloIguais`, `rotuloPesos` | títulos das duas barras (texto) |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: pensado para 2 a 6 resultados; com faixas muito estreitas vizinhas,
os rótulos de baixo podem se encostar.

## PrimeiraCaraQuadrado

Lição 12.2. O espaço amostral $\Omega = \{1, 2, 3, \ldots\}$ da moeda lançada
até a primeira cara, desenhado no quadrado de área 1 com os mesmos cortes da
`SerieGeoQuadrado` (9.53): cada pedaço é metade do que ainda está vazio. O
pedaço $k$ é o resultado “a primeira cara sai no lançamento $k$”, com rótulo
$k$ e área $\frac{1}{2^k}$ (enquanto cabem). Os pedaços pares (evento
“lançamento par”) ficam no tom 2; os ímpares, no tom 1 claro; o vazio,
tracejado. Animação: os pedaços aparecem um a um. Painel: a área desenhada,
$1 - \frac{1}{2^n}$, e a soma dos pedaços pares desenhados, com o limite
$\frac{1}{3}$. Deslizante: de 1 a 12 pedaços.

```mdx
import PrimeiraCaraQuadrado from '@site/src/components/PrimeiraCaraQuadrado';

<PrimeiraCaraQuadrado caption="..." />
```

| Prop | O que faz |
|---|---|
| `nInicial` | pedaços desenhados de início (padrão 8) |
| `explorer`, `caption` | nome para a captura e legenda |

## IndependenciaGrade

Figuras da 12.4 Independência. Um espaço de resultados igualmente prováveis
desenhado como grade: a coluna é o primeiro sorteio, a linha é o segundo
(linha 0 embaixo). Até três eventos, cada um dado por `pertence(c, l)` com
índices a partir de 0: o primeiro preenchido no tom 1, o segundo contornado
no tom 3, o terceiro contornado em cinza tracejado. A interseção dos eventos
de `destaque` sai no tom 2. A legenda conta as casas de cada evento.

Painel: $P(\text{interseção})$ como fração (simplificada), o produto
$P(A)\,P(B)\ldots$ com os fatores, e, com dois eventos,
$P(B \mid A) = \frac{n(A \cap B)}{n(A)}$ contra $P(B)$; depois a frase
“Iguais: … independentes” ou “Diferentes: …”. Com três eventos, a frase fala
do produto dos três.

```mdx
import IndependenciaGrade from '@site/src/components/IndependenciaGrade';

export const faces = ['1', '2', '3', '4', '5', '6'];
export const dadoA = {nome: 'A', descricao: 'o primeiro dado é par', pertence: (c, l) => (c + 1) % 2 === 0};
export const dadoB = {nome: 'B', descricao: 'a soma é 7', pertence: (c, l) => c + l + 2 === 7};

<IndependenciaGrade
  explorer="independencia-dados"
  colunas={faces}
  linhas={faces}
  tituloColunas="\text{primeiro dado}"
  tituloLinhas="\text{segundo dado}"
  cenarios={[
    {botao: 'A e B (soma 7)', eventos: [dadoA, dadoB], destaque: ['A', 'B']},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `colunas`, `linhas` | rótulos em LaTeX (linhas de baixo para cima) |
| `tituloColunas`, `tituloLinhas` | títulos dos eixos, em LaTeX |
| `eventos` | `[{nome, tex, descricao, pertence: (c, l) => bool}]`, até três |
| `cenarios` | `[{botao, eventos, destaque: ['A', 'B']}]`; sem `eventos`, usa os de `eventos`; sem `cenarios`, um só com todos os eventos destacados |
| `inicial` | índice do cenário inicial |
| `celula` | opcional: `(c, l) => 'LaTeX'` escrito em cada casa |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: só resultados igualmente prováveis (as chances são contagens); a
grade fica com no máximo 240 px de lado (casa de até 90 px).

## IndependenciaServidores

Motivador da 12.4 Independência. A linha do tempo de 1 000 horas está quebrada
em 10 linhas de 100 horas; em cada linha, a faixa de cima é o servidor 1 e a
de baixo, o servidor 2. Horas com só o servidor 1 fora no tom 1, só o 2 no
tom 3, os dois juntos no tom 2 (nas duas faixas). Os dados são fixos, não
sorteados: cada servidor fica fora 10 horas nos dois cenários. Com energias
separadas, nenhuma hora conjunta; com a mesma energia, 8 horas conjuntas
(as quedas de energia em 112, 430 e 781). Painel: $P(S_1)$, $P(S_2)$, horas
com os dois fora e “nas 10 horas com o servidor 1 fora, o 2 também estava
fora em …”.

```mdx
import IndependenciaServidores from '@site/src/components/IndependenciaServidores';

<IndependenciaServidores caption="..." />
```

| Prop | O que faz |
|---|---|
| `inicial` | cenário inicial: `0` energias separadas (padrão), `1` mesma energia |
| `explorer`, `caption` | nome para a captura (padrão `independencia-servidores`) e legenda |

A 390 px, uma hora tem cerca de 3 pixels: as quedas de 2 a 4 horas aparecem
como marcas pequenas, mas visíveis.

## BayesTaxaDeBase

Da lição 12.5. Gráfico de
$P(D \mid +) = \frac{p\,s}{p\,s + (1 - p)(1 - e)}$ para a prevalência $p$ de
0 a 20%, com o ponto da prevalência escolhida e o valor ao lado. Embaixo,
uma barra com os positivos de 1 000 000 de pessoas: doentes (tom 1) e
saudáveis (tom 2), com as contagens na legenda. Painel com a conta em
números. Deslizantes: prevalência (0,1% a 20%, passo 0,1%), sensibilidade
(50% a 100%, passo 1%), especificidade (80% a 99,9%, passo 0,1%); com esses
passos, as contagens em 1 000 000 saem inteiras.

```mdx
import BayesTaxaDeBase from '@site/src/components/BayesTaxaDeBase';

<BayesTaxaDeBase prevalencia={0.01} sensibilidade={0.99} especificidade={0.95} caption="..." />
```

| Prop | O que faz |
|---|---|
| `prevalencia`, `sensibilidade`, `especificidade` | valores iniciais (padrão 0,01, 0,99 e 0,95, o teste médico da 12.5) |
| `explorer`, `caption` | nome para a captura e legenda |

## ProbabilidadeTotalBayes

Da lição 12.5. O quadrado de área 1 é cortado em faixas verticais, uma por
causa: a largura é $P(B_i)$, e o pedaço de baixo, de altura $P(A \mid B_i)$,
é $A \cap B_i$. A animação transforma cada pedaço numa faixa de altura 1 com
a mesma área e encosta as faixas a partir da esquerda: juntas, têm largura
$P(A)$ (probabilidade total, com uma chave embaixo). Com `ate="bayes"`, o
retângulo de largura $P(A)$ se estica até ocupar o quadrado todo, e cada
faixa termina com largura $P(B_i \mid A)$ (valores embaixo). Painel: a soma
dos pedaços; no Bayes, a fórmula para a causa `pergunta` e todas as
posterioris. Cores: tons 1, 3 e 2 para as três primeiras causas.

```mdx
import ProbabilidadeTotalBayes from '@site/src/components/ProbabilidadeTotalBayes';

<ProbabilidadeTotalBayes
  causas={[
    {nome: 'S', p: 0.6, pA: 0.1},
    {nome: 'N', p: 0.25, pA: 0.2},
    {nome: 'C', p: 0.15, pA: 0.5},
  ]}
  ate="bayes"
  pergunta={2}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `causas` | `[{nome, p, pA, tex, tone}]`: chance da causa, chance de A dada a causa; `tex` troca a escrita do nome |
| `evento` | nome do evento em LaTeX (padrão `'A'`) |
| `ate` | `'total'` (para nas faixas encostadas) ou `'bayes'` (padrão: estica até o quadrado) |
| `pergunta` | índice da causa cuja posteriori sai em destaque no painel |
| `casas`, `explorer`, `caption` | casas decimais (padrão 4), nome para a captura, legenda |

Limites: os pedaços precisam ter altura visível (chances condicionais de uns
5% para cima); com 1% de prevalência, como no teste médico, use a grade do
`ProbabilidadeArea`. Com mais de três causas, os tons se repetem.

## AcumuladaDeslizante

Lição 12.6. Em cima, as barras de $p$; as dos valores $\le x$ ficam no tom
2 (a do próprio $x$ entra). Embaixo, a escada de $F$, definida para todo $x$
real, com bolinha cheia no nível de cima de cada degrau e vazada no de
baixo. Uma linha tracejada no tom 2 marca o $x$ do deslizante nos dois
gráficos, e um ponto marca $(x, F(x))$. O painel dá
$F(x) = P(X \le x)$, $P(X < x)$ e, quando $x$ é valor possível, o degrau
$P(X = x) = F(x) - P(X < x)$ (senão, “sem degrau”). Com `denominador`, as
chances saem como frações com esse denominador.

Serve para mostrar que $F$ existe entre os valores ($F(6{,}5) = F(6)$), que
ela só muda ao passar por um valor possível, e que no próprio valor ela já
está no nível de cima (contínua à direita), com $P(X < b) = F(b) - p(b)$.

```mdx
import AcumuladaDeslizante from '@site/src/components/AcumuladaDeslizante';

<AcumuladaDeslizante valores={[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}
  probs={[1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((c) => c / 36)}
  denominador={36} nome="S" x={7} janela={[0, 13]} passo={0.25} caption="..." />
```

| Prop | O que faz |
|---|---|
| `valores`, `probs` | a distribuição (valores em ordem crescente) |
| `denominador` | escreve as chances como $\frac{k}{\text{denominador}}$; sem ele, decimais |
| `nome` | nome da variável (padrão `'X'`) |
| `x` | valor inicial do deslizante |
| `janela` | `[início, fim]` do eixo e do deslizante |
| `passo` | passo do deslizante (padrão 0,25) |
| `explorer`, `caption` | nome para a captura e legenda |

## MapaDeValoresVA

Lição 12.6. À esquerda, uma lista de itens em caixas, cada um com a sua
chance (tom 1) ao lado. À direita, os valores de uma variável. De cada item
sai **uma** seta até o seu valor (animado, uma de cada vez), e depois cresce,
ao lado de cada valor da direita, uma barra horizontal com a soma das
chances que chegaram nele, com o rótulo dado em `rotulosDir`.

Dois modos:

- `mapa`: uma regra só (ex.: $D = \lvert S - 7 \rvert$, em que 6 e 8 vão
  para 1). `destaqueDir` pinta no tom 2 um valor da direita e as setas que
  chegam nele;
- `alternativas`: várias regras sobre a mesma coluna da esquerda, trocadas
  por botões (ex.: a face de cima $X$ e a de baixo $7 - X$ de um dado). As
  barras ficam paradas e só as setas animam: as setas mudam, as barras não.

```mdx
import MapaDeValoresVA from '@site/src/components/MapaDeValoresVA';

export const faces = [1, 2, 3, 4, 5, 6].map((k) => ({tex: `${k}`, p: '\\tfrac{1}{6}'}));
export const cimaBaixo = [
  {botao: 'X (face de cima)', titulo: 'X\\ (\\text{face de cima})', mapa: [0, 1, 2, 3, 4, 5]},
  {botao: '7 − X (face de baixo)', titulo: '7 - X\\ (\\text{face de baixo})', mapa: [5, 4, 3, 2, 1, 0]},
];

<MapaDeValoresVA esquerda={faces} pesos={[1/6, 1/6, 1/6, 1/6, 1/6, 1/6]}
  direita={['1', '2', '3', '4', '5', '6']} rotulosDir={[...]}
  alternativas={cimaBaixo} tituloEsq="\text{face que sai em cima}" caption="..." />

<MapaDeValoresVA esquerda={valoresS} pesos={probsSoma}
  direita={['0', '1', '2', '3', '4', '5']} rotulosDir={rotDistancia}
  mapa={distancia} destaqueDir={1}
  tituloEsq="\text{valores de } S" tituloDir="D = \lvert S - 7 \rvert" caption="..." />
```

| Prop | O que faz |
|---|---|
| `esquerda` | `[{tex, p}]`: rótulo LaTeX de cada item e a chance (LaTeX) escrita ao lado |
| `pesos` | chance numérica de cada item da esquerda (para o comprimento das barras) |
| `direita` | rótulos LaTeX dos valores da direita |
| `rotulosDir` | chance (LaTeX) de cada valor da direita, ao lado da barra |
| `mapa` | índice da direita para cada item da esquerda |
| `alternativas` | `[{botao, titulo, mapa}]`: botão em texto simples, título da coluna da direita em LaTeX |
| `tituloEsq`, `tituloDir` | títulos LaTeX das colunas (em prop de texto, barra simples) |
| `destaqueDir` | índice da direita destacado no tom 2 |
| `explorer`, `caption` | nome para a captura e legenda |

Cabem até uns 12 itens à esquerda (linhas de 28 px); a coluna da direita se
espalha na mesma altura.

## SomaDoisDadosSetas

Lição 12.6. Em cima, os 36 resultados $(a,\ b)$ de dois dados numa grade
6 por 6 (linha = dado A, coluna = dado B), com a soma $S(\omega) = a + b$
escrita em cada casa. Embaixo, o eixo dos valores 2 a 12. Três etapas:

- `'resultados'`: só a grade e o eixo, com “?” em tom 2 em cima de cada
  valor (problema motivador; estático);
- `'setas'`: de cada casa sai **uma** seta até o ponto do seu valor no eixo
  (animado, ~3,4 s): a variável aleatória como função de $\Omega$ em
  $\mathbb{R}$;
- `'barras'` (padrão): as setas, e depois cada casa desce pela sua seta e se
  empilha em cima do seu valor, uma casinha de $\frac{1}{36}$ por resultado;
  no fim aparecem as frações $\frac{k}{36}$ em cima das pilhas (animado,
  ~5,2 s).

`destaque` (2 a 12) pinta no tom 2 as casas, as setas e a pilha desse valor.
Com `interativo` (precisa de `destaque`), um deslizante troca o valor, e o
painel lista o evento $\{S = s\}$ e $P(S = s)$.

```mdx
import SomaDoisDadosSetas from '@site/src/components/SomaDoisDadosSetas';

<SomaDoisDadosSetas etapa="resultados" caption="..." />
<SomaDoisDadosSetas etapa="setas" destaque={7} caption="..." />
<SomaDoisDadosSetas etapa="barras" destaque={7} interativo caption="..." />
```

| Prop | O que faz |
|---|---|
| `etapa` | `'resultados'`, `'setas'` ou `'barras'` |
| `destaque` | valor da soma destacado no tom 2 (ou `null`) |
| `interativo` | deslizante do valor destacado e painel com o evento |
| `explorer`, `caption` | nome para a captura e legenda |

## CartasDevolvidas

Figura da 12.7 (Esperança). Uma linha por ordem de entrega ($n!$ linhas),
uma coluna por pessoa; a célula mostra o número da carta recebida e fica
pintada (tom 1) quando é a própria. À direita, $X(\omega)$ (soma da linha);
embaixo, a soma de cada coluna (tom 2), $(n - 1)!$. O painel faz as duas
contas: por linhas, agrupadas pelo valor de $X$, e por colunas,
$n \times \frac{(n-1)!}{n!} = 1$. Botões para 3 e 4 pessoas.

```mdx
import CartasDevolvidas from '@site/src/components/CartasDevolvidas';

<CartasDevolvidas caption="..." />
```

| Prop | O que faz |
|---|---|
| `n` | número inicial de pessoas (padrão 3) |
| `opcoes` | botões (padrão `[3, 4]`; 5 já dá 120 linhas) |
| `explorer`, `caption` | nome para a captura e legenda |

## EsperancaFaixas

Figura da 12.7 (Esperança). Cada resultado é uma faixa de largura igual à
chance (as larguras somam 1) e altura igual ao valor da variável: a área
total é $\sum_\omega X(\omega)\,P(\{\omega\}) = \mathbb{E}[X]$.

- `modo="agrupar"` (padrão): as faixas começam na ordem dada e deslizam até
  ficarem ordenadas pela altura; as de mesma altura formam um retângulo de
  largura $p(x)$, com o valor escrito em cima. Com valores 0 e 1 é a
  indicadora: a área é a chance do evento. Um tracinho embaixo marca cada
  faixa (até 40 faixas), inclusive as de altura 0.
- `modo="soma"`: cada faixa tem $X(\omega)$ embaixo (tom 1) e $Y(\omega)$ em
  cima (tom 2), que crescem uma depois da outra; nome e chance de cada
  resultado embaixo; painel com $\mathbb{E}[X]$, $\mathbb{E}[Y]$ e
  $\mathbb{E}[X + Y]$ calculados. Valores não negativos.

```mdx
import EsperancaFaixas from '@site/src/components/EsperancaFaixas';

export const faces = [1, 2, 3, 4, 5, 6];
export const doisDados = faces.flatMap((a) => faces.map((b) => ({x: a + b, p: 1 / 36})));

<EsperancaFaixas modo="agrupar" resultados={doisDados}
  linhas={[{tex: '\\text{por resultados: } \\tfrac{252}{36} = 7'}]} caption="..." />

<EsperancaFaixas modo="soma" rotuloY="\text{reais}" resultados={[
  {nome: '\\text{sol}', p: 0.5, x: 500, y: 0},
  {nome: '\\text{nublado}', p: 0.3, x: 300, y: 100},
  {nome: '\\text{chuva}', p: 0.2, x: 100, y: 400},
]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `modo` | `'agrupar'` ou `'soma'` |
| `resultados` | `[{p, x}]` (agrupar) ou `[{nome, p, x, y, pTex}]` (soma); `nome` e `pTex` em LaTeX |
| `nome`, `nomeY` | LaTeX das variáveis no painel automático |
| `yMax`, `rotuloY` | topo do eixo vertical e nome dele |
| `valorTex` | função que escreve os números (padrão: vírgula decimal) |
| `linhas` | painel próprio: `[{tex, tom}]`; sem ele, o painel é calculado |
| `explorer`, `caption` | nome para a captura e legenda |

## EsperancaRegua

A régua equilibrada da 12.7 (Esperança). Cada valor $x$ é um bloco (tom 1)
de altura proporcional a $p(x)$, em pé sobre uma régua com os valores
escritos nela. O apoio (triângulo cheio, tom 2) fica em $c$. A soma das
forças de giro é $\sum (x - c)\,p(x) = \mathbb{E}[X] - c$, e a régua inclina
para esse lado (inclinação proporcional, limitada para a ponta não passar do
chão: é um indicador do lado, não uma simulação física). Sem `apoioLivre`, o
apoio fica sempre na esperança e o rótulo diz o valor.

- `apoioLivre`: deslizante da posição do apoio, triângulo tracejado em
  $\mathbb{E}[X]$, linha do painel com $\sum (x - c)\,p(x)$ e o lado para onde
  a régua pende, botão “Pôr o apoio na esperança” (animado);
- `ajustavel`: índice de um valor com deslizante na chance; as outras chances
  são reescaladas na mesma proporção (a soma continua 1). Passe `pMax` para a
  altura dos blocos não mudar de escala;
- `marca`: `{x, tex}`, losango no chão (tom 3) com rótulo, por exemplo
  $(\mathbb{E}[X])^2$ ao lado de $\mathbb{E}[X^2]$.

```mdx
import EsperancaRegua from '@site/src/components/EsperancaRegua';

<EsperancaRegua valores={[0, 1, 2, 3, 4]} probs={[0.3, 0.35, 0.2, 0.1, 0.05]}
  apoio={2} apoioLivre faixaApoio={[0, 4, 0.05]} ajustavel={4}
  faixaPeso={[0.01, 0.6, 0.01]} pMax={0.6} caption="..." />

<EsperancaRegua valores={[0, 1200]} probs={[0.92, 0.08]} valoresTex={['0', '1\\,200']}
  probsTex={['0{,}92', '0{,}08']} marcasRegua={[0, 200, 400, 600, 800, 1000, 1200]} caption="..." />

<EsperancaRegua valores={[1, 4, 9, 16, 25, 36]} probs={[1/6, 1/6, 1/6, 1/6, 1/6, 1/6]}
  janela={[0, 36]} nome="X^2" marca={{x: 12.25, tex: '(\\mathbb{E}[X])^2 = 12{,}25'}} caption="..." />
```

| Prop | O que faz |
|---|---|
| `valores`, `probs` | a distribuição (finita) |
| `valoresTex`, `probsTex` | LaTeX dos valores (na régua e no painel) e das chances (em cima dos blocos); `probsTex` é ignorado com `ajustavel` |
| `marcasRegua` | posições das marcas escritas na régua (padrão: os valores); 4 algarismos ganham o espaço fino |
| `janela` | `[mín, máx]` da régua (padrão: menor e maior valor) |
| `nome` | LaTeX da variável no painel e nos rótulos (padrão `'X'`) |
| `apoio`, `apoioLivre`, `faixaApoio` | posição inicial do apoio (padrão: a esperança), deslizante e `[mín, máx, passo]` |
| `ajustavel`, `faixaPeso`, `pMax` | índice do valor com chance ajustável, `[mín, máx, passo]`, altura de referência dos blocos |
| `marca` | `{x, tex}` losango e rótulo no tom 3 |
| `explorer`, `caption` | nome para a captura e legenda |

## AplicacoesMesmoRetorno

Lição 12.8 Variância e desvio-padrão. Os dados são fixos, os do motivador:
retorno em % no ano, com chances $0{,}05$, $0{,}3$, $0{,}3$, $0{,}3$,
$0{,}05$; a aplicação A vale 4, 5, 6, 7 ou 8 ($\sigma = 1$), e a B vale
$-14$, $-4$, 6, 16 ou 26 ($\sigma = 10$, $B = 10A - 54$). As duas têm
esperança 6.

- `modo="comparar"` (padrão): A (tom 1) e B (tom 3) uma embaixo da outra, na
  mesma régua de $-17$ a $29$, com a esperança tracejada; com `faixa`, a
  faixa $\mu \pm \sigma$ de cada uma no tom 2 e os desvios-padrão no painel.
- `modo="regua"`: uma aplicação por vez (botões), com duas réguas alinhadas,
  a do retorno e a de $z = \frac{x - 6}{\sigma}$; as barras são as mesmas nas
  duas aplicações.

```mdx
import AplicacoesMesmoRetorno from '@site/src/components/AplicacoesMesmoRetorno';

<AplicacoesMesmoRetorno caption="..." />
<AplicacoesMesmoRetorno faixa caption="..." />
<AplicacoesMesmoRetorno modo="regua" caption="..." />
```

| Prop | O que faz |
|---|---|
| `modo` | `'comparar'` (padrão) ou `'regua'` |
| `faixa` | no modo `comparar`, a faixa $\mu \pm \sigma$ |
| `inicial` | no modo `regua`, 0 para A e 1 para B |
| `explorer`, `caption` | nome para a captura e legenda |

## MarkovEmpurrar

Lição 12.8 Variância e desvio-padrão. Barras de uma distribuição de
$X \ge 0$. A animação troca $X$ por $Y = a\,\mathbf{1}_{\{X \ge a\}}$: as
barras com valor a partir de $a$ (tom 2) deslizam até $a$, as de baixo
(tom 1) deslizam até 0, empilhando-se; contornos tracejados guardam as barras
originais, e um triângulo embaixo do eixo leva a esperança de
$\mathbb{E}[X]$ até $\mathbb{E}[Y] = a\,P(X \ge a)$. O painel dá
$P(X \ge a)$, $\mathbb{E}[Y] \le \mathbb{E}[X]$ e o teto de Markov. Mover o
deslizante mostra direto o quadro final; “Ver de novo” repete.

```mdx
import MarkovEmpurrar from '@site/src/components/MarkovEmpurrar';

<MarkovEmpurrar valores={[0, 1, 2, 3, 4, 5, 6]} probs={[0.2, 0.26, 0.2, 0.15, 0.1, 0.05, 0.04]}
  a={4} caption="..." />
```

| Prop | O que faz |
|---|---|
| `valores`, `probs` | a distribuição (valores $\ge 0$) |
| `a` | valor inicial de $a$ |
| `faixaA` | `[mín, máx, passo]` do deslizante (padrão `[1, 6, 1]`) |
| `nome` | nome da variável (padrão `'X'`) |
| `explorer`, `caption` | nome para a captura e legenda |

## QuadradosDosDesvios

Lição 12.8 Variância e desvio-padrão. Em cima, as barras de $p(x)$ (tom 3)
sobre a reta dos valores, com a chance em cima e o valor embaixo de cada
barra; a esperança $\mu$ tracejada atravessa a figura. Embaixo, uma segunda
reta com $\mu$ no meio e, conforme o modo:

- `modo="desvios"`: uma seta de $\mu$ até cada valor, uma por linha (tom 1
  para a direita, tom 2 para a esquerda), com o desvio na ponta; a tabela do
  painel pesa cada desvio, e a soma $\mathbb{E}[X - \mu]$ dá 0;
- `modo="quadrados"` (padrão): o quadrado de cada desvio, com um lado sobre a
  reta, de $\mu$ até o valor (tom 1), e a área no canto; no fim, o quadrado
  médio, de área $\operatorname{Var}(X)$ e lado $\sigma$, tracejado no tom 2
  dos dois lados de $\mu$ (o lado de cima dos dois é a faixa $\mu \pm \sigma$).
  Animado: cada segmento desce e vira o quadrado, e o quadrado médio vem no
  fim; botões trocam a distribuição e repetem a animação.

Com `escala`, a figura mostra $Y = aX + b$ com deslizantes em $a$ e $b$, sem
animação. A reta fica centrada na esperança de $Y$ e na mesma escala para
todo $a$ dos deslizantes: mudar $b$ só troca os números da régua, mudar $a$
estica os lados por $\lvert a \rvert$ e as áreas por $a^2$. Valores iguais se
juntam numa barra (com $a = 0$, uma barra de chance 1).

```mdx
import QuadradosDosDesvios from '@site/src/components/QuadradosDosDesvios';

export const dado = {botao: 'Dado', valores: [1, 2, 3, 4, 5, 6], probs: [1/6, 1/6, 1/6, 1/6, 1/6, 1/6],
  probsTex: ['\\tfrac{1}{6}', '\\tfrac{1}{6}', '\\tfrac{1}{6}', '\\tfrac{1}{6}', '\\tfrac{1}{6}', '\\tfrac{1}{6}']};

<QuadradosDosDesvios modo="desvios" distribuicoes={[aplicA, aplicB, dado]} caption="..." />
<QuadradosDosDesvios distribuicoes={[aplicA, aplicB, dado]} caption="..." />
<QuadradosDosDesvios escala distribuicoes={[dado]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `distribuicoes` | lista de `{botao, valores, probs, probsTex?}`; com mais de uma, aparecem botões |
| `inicial` | índice da distribuição inicial |
| `modo` | `'quadrados'` (padrão) ou `'desvios'` |
| `escala` | deslizantes em $a$ e $b$, figura de $Y = aX + b$ (usa a primeira distribuição) |
| `faixas` | `{a: [mín, máx, passo], b: [...]}`; padrão `a` de $-2$ a $2$ e `b` de $-3$ a $3$, passo $0{,}5$ |
| `nome` | nome da variável (padrão `'X'`) |
| `explorer`, `caption` | nome para a captura e legenda |

Os rótulos de área só aparecem em quadrados com lado de pelo menos 26 px.

## BinomialCaminhos

12.9 Distribuição binomial. Envolve a `ArvoreProbabilidades` (componente-base)
com três níveis de ramos repetidos (sucesso com chance `p`, fracasso com
$1 - p$) e quatro botões, um para cada número $k$ de sucessos. O botão $k$
destaca os caminhos com exatamente $k$ sucessos; a árvore soma as folhas
destacadas (`P(X = k) = ...`), e uma linha a mais escreve a mesma soma como
número de caminhos vezes a chance de um:
$\binom{3}{k} \times p^k \times (1 - p)^{3-k} = \binom{3}{k} \times (\text{folha})$.
A árvore interna vai com `explorer={null}` (sem `data-explorer`), para a
captura pegar o conjunto uma vez só, e um CSS local tira a moldura dela.

```mdx
import BinomialCaminhos from '@site/src/components/BinomialCaminhos';

<BinomialCaminhos p={0.05} sucesso="D" fracasso="N" caption="..." />
```

| Prop | O que faz |
|---|---|
| `p` | chance de sucesso em cada ensaio (padrão 0,05) |
| `sucesso`, `fracasso` | rótulos LaTeX dos ramos (padrão `D` e `N`, defeituosa e não defeituosa, como na 12.3) |
| `nomesBotoes` | textos dos quatro botões (padrão “nenhuma defeituosa”, “1 defeituosa”, …) |
| `inicial` | $k$ destacado ao abrir (padrão 1) |
| `casas` | casas decimais (padrão 6: com $p = 0{,}05$, todas as folhas são exatas) |
| `explorer`, `caption` | nome para a captura e legenda |

## BinomialLote

Motivador da 12.9 Distribuição binomial. Em cima, o último lote fabricado:
peças boas no tom 1 (contorno), defeituosas no tom 2 (cheias, com uma
rachadura). Embaixo, a fração dos lotes já fabricados com 0, 1, …,
`maxBarra - 1` e “`maxBarra`+” defeituosas, com as barras dos lotes
recusados no tom 2 (eixo de 0 a 0,6). O painel dá o número de lotes e a
fração dos recusados. Sorteio com semente (`probabilidade/sorteio.js`): o
lote $i$ usa `misturarSemente(semente, i)`; com a semente 14 e 100 lotes
iniciais, o último lote tem 2 defeituosas e 25 dos 100 são recusados. O
texto da lição não cita esses números: cita o valor teórico, $0{,}2642$.

```mdx
import BinomialLote from '@site/src/components/BinomialLote';

<BinomialLote n={20} p={0.05} limite={2} caption="..." />
```

| Prop | O que faz |
|---|---|
| `n`, `p` | peças por lote e chance de defeito de cada uma (padrão 20 e 0,05) |
| `limite` | número de defeituosas a partir do qual o lote é recusado (padrão 2) |
| `semente`, `inicial` | semente do sorteio (padrão 14) e lotes já fabricados ao abrir (padrão 100) |
| `maxBarra` | a última barra junta “`maxBarra` ou mais” (padrão 5) |
| `explorer`, `caption` | nome para a captura e legenda |

Botões: “Fabricar mais um lote”, “Fabricar mais 100 lotes”, “Sortear tudo de
novo” (troca a semente e volta a `inicial` lotes). O desenho do lote foi
feito para $n \le 20$ (duas filas de 10).

## ChamadasNaHora

Lição 12.10. Chegadas sorteadas com semente (esperas exponenciais com a taxa
dada, o modelo de Poisson), por `probabilidade/sorteio.js`.

- **modo `horas`** (padrão): `horas` linhas, uma por hora, cada chamada como
  um ponto no minuto em que chegou e o total à direita (zero no tom 2). Um
  cursor varre a hora e os pontos aparecem quando ele passa. Com `grupo={2}`,
  cada chegada traz duas chamadas (dois pontos empilhados, tom 3), com a
  mesma média por hora: o caso em que a Poisson falha. Painel: média da
  amostra e horas sem chamada. Botões “ver de novo” e “sortear outras horas”.
- **modo `pedacos`**: uma hora cortada em $n$ pedaços (deslizante sobre
  `opcoesN`); pedaço com uma chamada no tom 2, com duas ou mais no tom 3.
  Acima de 60 pedaços, as divisas não são desenhadas e o pedaço com chamada
  ganha 3 px de largura mínima. Painel: chamadas e pedaços com chamada da
  amostra, a chance $\frac{\lambda}{n}$ por pedaço e
  $(1 - \frac{\lambda}{n})^n$ contra $e^{-\lambda}$.

Os números da amostra só aparecem no painel; o texto cita os teóricos.
Sementes usadas na 12.10: 4 (horas: totais 1, 3, 5, 2, 3, 5, 5, 8, 4, 4),
7 com `grupo={2}` (duas horas vazias), 14 no modo `pedacos` (7 chamadas,
duas no mesmo minuto: só os pedaços de 15 s separam todas).

```mdx
import ChamadasNaHora from '@site/src/components/ChamadasNaHora';

<ChamadasNaHora semente={4} caption="..." />
<ChamadasNaHora grupo={2} semente={7} caption="..." />
<ChamadasNaHora modo="pedacos" semente={14} nInicial={12} caption="..." />
```

| Prop | O que faz |
|---|---|
| `modo` | `'horas'` (padrão) ou `'pedacos'` |
| `taxa` | chamadas por hora em média (padrão 4) |
| `horas` | linhas no modo `horas` (padrão 10) |
| `grupo` | chamadas por chegada (padrão 1); a taxa de chegadas vira `taxa / grupo` |
| `semente` | semente inicial do sorteio |
| `opcoesN`, `nInicial` | valores do deslizante de pedaços (padrão `[6, 12, 30, 60, 240, 3600]`) e o inicial |
| `explorer`, `caption` | nome para a captura e legenda |

## GeometricaSemMemoria

Lição 12.10. Barras de $\operatorname{Geom}(p)$ (tentativas $1, 2, 3, \ldots$),
com o contorno tracejado da distribuição original. A animação faz as três
passagens da condicional $P(X = m + j \mid X > m)$: as barras $k \le m$
somem; as barras $k > m$ (tom 2) andam $m$ casas para a esquerda (o eixo
passa a ser $j = k - m$); todas crescem pelo fator $\frac{1}{(1 - p)^m}$. No
quadro final, as barras caem exatamente sobre o contorno. Painel:
$P(X > m)$, a conta da condicional e o fator. Deslizante em $m$, de 1 a
`mMax`; mudar $m$ roda a animação de novo.

```mdx
import GeometricaSemMemoria from '@site/src/components/GeometricaSemMemoria';

<GeometricaSemMemoria p={0.2} mInicial={3} caption="..." />
```

| Prop | O que faz |
|---|---|
| `p` | chance de sucesso (padrão 0,2) |
| `mInicial`, `mMax` | fracassos já ocorridos, inicial e máximo do deslizante (padrão 3 e 8) |
| `K` | número de barras mostradas (padrão 16) |
| `explorer`, `caption` | nome para a captura e legenda |

## VidaDaPeca

Lição 12.11. A vida $T$ (horas) de uma peça $\operatorname{Exp}(\lambda)$, com
$\lambda = \frac{1}{1\,000}$ por padrão. Quatro modos:

- `histograma`: `amostras` vidas sorteadas com `semente` (sorteio.js),
  agrupadas em faixas de cada largura de `larguras` (animação: uma largura por
  segundo; termina na última). `altura="fracao"`: altura = fração (as barras
  afundam). `altura="densidade"`: altura = fração ÷ largura, e a curva
  $p(t)$ aparece no último quadro. A faixa que começa em `destaque` fica no
  tom 2; o painel dá a fração dela (e a fração por hora). Botões: “Ver de
  novo”, um por largura (“faixas de 500 h”), “Sortear outras peças”.
- `esperanca`: faixas com a chance **exata** (sem sorteio), altura chance ÷
  largura, triângulo no tom 2 no ponto de equilíbrio
  $\sum (\text{meio}) \times (\text{chance})$ (1 081,98; 1 020,75; 1 005,20;
  1 000,83 para 1 000, 500, 250, 100 h), linha tracejada em
  $\mathbb{E}[T]$. Animado, com botões por largura.
- `acumulada`: em cima, a densidade com a área até `x` (tom 1); embaixo,
  $F(t)$ com o ponto $(x, F(x))$ e a tangente (tom 2) de inclinação $p(x)$.
  Deslizante em $x$ de $-500$ a 5 000; em $x = 0$ o painel avisa do bico.
- `memoria`: a cauda a partir de `m` (tom 1) é copiada (tracejado no tom 2),
  deslocada $m$ horas e esticada por $e^{\lambda m}$, caindo sobre a curva.
  Deslizante em $m$ de 0 a 3 000, botão “Ver de novo”.

```mdx
import VidaDaPeca from '@site/src/components/VidaDaPeca';

<VidaDaPeca modo="histograma" altura="fracao" larguras={[500]} explorer="..." caption="..." />
<VidaDaPeca modo="histograma" altura="densidade" explorer="..." caption="..." />
<VidaDaPeca modo="esperanca" larguras={[1000, 500, 250, 100]} explorer="..." caption="..." />
<VidaDaPeca modo="acumulada" x={1000} explorer="..." caption="..." />
<VidaDaPeca modo="memoria" m={1000} explorer="..." caption="..." />
```

| Prop | Padrão | O que faz |
|---|---|---|
| `modo` | `'histograma'` | `'histograma'`, `'esperanca'`, `'acumulada'`, `'memoria'` |
| `altura` | `'densidade'` | no histograma: `'fracao'` ou `'densidade'` |
| `larguras` | `[1000, 500, 250, 100, 50]` | larguras das faixas, em ordem de animação (divisores de `destaque`) |
| `amostras`, `semente` | 50 000, 11 | sorteio do histograma |
| `taxa` | 0,001 | $\lambda$ |
| `janela` | `[0, 5000]` | trecho do eixo do tempo (histograma e esperança) |
| `destaque` | 1 000 | início da faixa no tom 2 |
| `yMax` | 0,7 ou 0,0012 | topo do eixo no histograma |
| `x`, `m` | 1 000 | valores iniciais dos deslizantes |
| `explorer`, `caption` | | captura e legenda |

Limites: as marcas e rótulos dos eixos estão fixos para a peça (0 a 5 000 h,
densidade até 0,0012); outra taxa pede ajustar o código. Números de sorteio
só no painel: o texto cita os teóricos.

## GarrafasNormal

Lição 12.12 (garrafas de 500 ml, desvio 4 ml). Sorteia `n` valores de
$\mathcal{N}$(`media`, `desvio`$^2$) com semente fixa (`sorteio.js`), em faixas
de 1 unidade de $\lfloor \mu - 4{,}5\sigma \rfloor$ a $\lceil \mu + 4{,}5\sigma \rceil$.
As faixas abaixo de `limite` ficam no tom 2, as outras no tom 1; linha
tracejada no limite. O painel conta os sorteios abaixo do limite (número de
simulação: o texto só o cita porque o painel o mostra). Com `curva`, desenha
$n \times \mathcal{N}(x; \mu, \sigma^2)$, o número esperado por faixa. Botão
“Sortear outras” troca a semente. Com `semente={6}` e os padrões, 46 de 2 000
abaixo de 492 (o modelo espera 45,5).

```mdx
import GarrafasNormal from '@site/src/components/GarrafasNormal';

<GarrafasNormal semente={6} caption="..." />
<GarrafasNormal semente={6} curva caption="..." />
```

| Prop | O que faz |
|---|---|
| `media`, `desvio` | parâmetros da normal (o **desvio**, não a variância); padrão 500 e 4 |
| `n` | número de sorteios (padrão 2 000) |
| `limite` | faixas abaixo dele no tom 2 (padrão 492) |
| `semente` | semente inicial |
| `curva` | desenha a densidade vezes $n$ por cima |
| `explorer`, `caption` | nome para a captura e legenda |

## SinoNormal

Lição 12.12. Quatro figuras da curva normal, escolhidas por `modo`:

- `normalizar` (animado): $e^{-z^2/2}$, de altura 1 e área $\sqrt{2\pi}$,
  encolhe na vertical até $\varphi(z)$, de área 1; o tracejado guarda a curva
  do começo;
- `esticar` (animado, botões): $\varphi$ vira $\mathcal{N}(x; \mu, \sigma^2)$
  em três etapas (largura vezes $\sigma$, altura dividida por $\sigma$, centro
  em $\mu$). Uma faixa de $z = 0{,}5$ a $1{,}5$ acompanha a curva; o painel
  mostra a largura e a área da faixa e a área total ($\frac{\text{largura}}{\text{altura}}$);
- `momentos` (deslizante $b$, botões): $z\,\varphi(z)$ (metades nos tons 1 e
  2, com sinais opostos) ou $z^2\varphi(z)$, áreas de $-b$ a $b$ no painel;
- `caudas` (deslizante $z$): as duas caudas de $\varphi$ no tom 2, com
  $\Phi(-z)$ e $1 - \Phi(z)$ no painel.

```mdx
import SinoNormal from '@site/src/components/SinoNormal';

<SinoNormal modo="normalizar" caption="..." />
<SinoNormal modo="esticar" casos={[{mu: 3, sigma: 2}, {mu: -2, sigma: 0.5}]} caption="..." />
<SinoNormal modo="momentos" b={4} caption="..." />
<SinoNormal modo="caudas" z={1} caption="..." />
```

| Prop | O que faz |
|---|---|
| `modo` | `'normalizar'`, `'esticar'`, `'momentos'` ou `'caudas'` |
| `casos` | no `esticar`, lista de `{mu, sigma}`, um botão cada (janela fixa de $-7$ a $11$, altura até $0{,}9$: $\sigma \ge 0{,}45$) |
| `b`, `z` | valor inicial do deslizante em `momentos` e `caudas` |
| `explorer`, `caption` | nome para a captura e legenda |

## ConjuntaPlano

Lição 12.13. O quadrado $[0, 1] \times [0, 1]$ visto de cima, com a densidade
marginal de $X$ desenhada em cima e a de $Y$ à direita (com uma linha
pontilhada de referência na densidade 1).

- `cenarios`: `[{botao, tipo, painel}]` com `tipo` `'independentes'`,
  `'iguais'` ($Y = X$) ou `'opostos'` ($Y = 1 - X$): `n` pontos sorteados com
  `semente` (sorteio.js) e botão “Sortear de novo”. As marginais saem como
  histogramas dos pontos (10 faixas, em densidade), com `margX`/`margY`
  tracejadas por cima (tom 3). `painel` é uma lista de linhas LaTeX. Com uma
  `regiao`, o painel conta os pontos dentro dela.
- `regioes`: `[{botao, poligono: [[x, y], ...], tex, at, painel}]`, sombreadas
  no tom 2; com mais de uma, botões.
- `suporte`: polígono onde a densidade é positiva (tom 1 claro).
- `margX`, `margY`, `margMax`, `margXTex`, `margYTex`: densidades marginais
  (funções), topo da escala e rótulos.
- `faixa`: `{y0, a, hMin, hMax, razao: (h) => número, tex, limiteTex}`. A
  faixa $y_0 \le y \le y_0 + h$ encolhe de `hMax` a `hMin` na entrada (3,2 s)
  e tem deslizante em $h$; a parte dentro do `suporte` fica no tom 2, a parte
  com $x \le a$ mais forte, e a reta $x = a$ tracejada no tom 3. O painel
  escreve `tex` e o valor de `razao(h)` (a condicional na faixa, calculada
  pela lição).
- `pontos`: `[{at, tex, tone, dx, dy, anchor}]`; `guias`:
  `[{from: [x, y], ate: 'margX' | 'margY', tex, tone}]`, tracejado do ponto
  até a curva da marginal, com bolinha e valor.

```mdx
import ConjuntaPlano from '@site/src/components/ConjuntaPlano';

<ConjuntaPlano
  cenarios={[{botao: 'Sem ligação', tipo: 'independentes', painel: ['...']}, {botao: 'Y = X', tipo: 'iguais'}]}
  regioes={[{poligono: [[0, 0], [0.5, 0], [0, 0.5]], tex: 'x + y \\le 0{,}5', at: [0.42, 0.36]}]}
  margX={() => 1} margY={() => 1} margMax={1.6} caption="..." />

<ConjuntaPlano suporte={[[0, 0], [1, 0], [1, 1]]}
  faixa={{y0: 0.4, a: 0.7, hMax: 0.3, hMin: 0.005, razao: (h) => (0.6 - h) / (1.2 - h), tex: 'P(X \\le 0{,}7 \\mid 0{,}4 \\le Y \\le 0{,}4 + h)'}}
  margX={(x) => 2 * x} margY={(y) => 2 * (1 - y)} margMax={2.2} caption="..." />
```

Limitações: só o quadrado unitário; regiões e suporte são polígonos; o
número da faixa vem da função `razao` da lição (o componente não integra).

## ConjuntaTabela

Lição 12.13. Tabela conjunta $p(x, y)$ de duas variáveis discretas: linhas
são os valores de $X$ (`xs`, de cima para baixo), colunas os de $Y$ (`ys`).
Cada célula é pintada no tom 1, mais forte quanto maior a chance. As margens
ficam no tom 2 ($p_X(x)$, à direita) e no tom 3 ($p_Y(y)$, embaixo).

Modos:

- `'tabela'`: só a tabela, sem margens (estática);
- `'margens'`: animação; os valores deslizam para a direita e as somas das
  linhas aparecem, depois deslizam para baixo e aparecem as somas das
  colunas; botão “Ver de novo”;
- `'condicional'`: botões $Y = y$ destacam uma coluna (contorno tom 2) e
  apagam as outras; embaixo, barras da coluna (tom 1) crescem até a coluna
  dividida por $p_Y(y)$ (contorno tom 2); o painel escreve
  $P(X = x \mid Y = y) = \frac{p(x, y)}{p_Y(y)}$;
- `'comparar'`: cada célula com $p(x, y)$ e, embaixo, $p(x)\,p(y)$; contorno
  cheio tom 2 quando iguais, tracejado tom 3 quando diferentes; painel conta
  as células iguais; botões trocam a tabela (`tabelas`);
- `'soma'`: deslizante em $s$ pinta a diagonal $x + y = s$ (tom 2) e o painel
  soma as células, $P(X + Y = s)$; botões trocam a tabela.

```mdx
import ConjuntaTabela from '@site/src/components/ConjuntaTabela';

<ConjuntaTabela modo="margens" xs={[0, 1, 2]} ys={[0, 1, 2]}
  p={[[0.40, 0.15, 0.05], [0.08, 0.12, 0.10], [0.02, 0.03, 0.05]]}
  tituloColunas="\text{multas } y" tituloLinhas="\text{sinistros } x" caption="..." />

<ConjuntaTabela modo="comparar" xs={[0, 1, 2]} ys={[0, 1, 2]}
  tabelas={[{botao: 'Tabela dos segurados', p: seguro}, {botao: 'Produto das margens', p: seguroProduto}]}
  caption="..." />

<ConjuntaTabela modo="soma" xs={faces} ys={faces} denominador={36} sInicial={7} celula={40}
  tabelas={[{botao: 'Dois dados separados', p: dadosSeparados}, {botao: 'Face de cima e face de baixo', p: cimaEBaixo}]}
  caption="..." />
```

| Prop | O que faz |
|---|---|
| `xs`, `ys` | valores de $X$ (linhas) e de $Y$ (colunas) |
| `p` | matriz `linhas × colunas` das chances; ou `tabelas` |
| `tabelas` | `[{botao, p}]`: várias tabelas com botões (modos `comparar` e `soma`) |
| `modo` | `'tabela'`, `'margens'`, `'condicional'`, `'comparar'`, `'soma'` |
| `nomeX`, `nomeY` | nomes das variáveis (padrão `X`, `Y`) |
| `tituloLinhas`, `tituloColunas` | LaTeX dos títulos (o das linhas fica à esquerda dos valores das colunas) |
| `denominador` | escreve os valores como frações simplificadas de `k/denominador` (dados: 36) |
| `casas` | casas decimais fixas sem `denominador` (padrão 2) |
| `celula` | lado da célula em px (padrão 66, ou 40 com mais de 4 colunas) |
| `colunaInicial`, `sInicial` | coluna inicial (condicional) e soma inicial (soma) |
| `explorer`, `caption` | `data-explorer` e legenda |

Cuidados: no modo `comparar`, o produto embaixo usa as mesmas `casas`; com
produtos de mais casas, passe `casas` maior. A 390 px, uma tabela 6 por 6 com
frações fica pequena, mas legível.

## CamadaVarianciaSoma

Lição 12.14 Covariância e correlação, seção da camada de rede neural. Cada
ponto é a saída $z = \sum_{i=1}^{n} w_ix_i$ de um neurônio sorteado
(semente fixa), com entradas normais de esperança 0 e variância 1 e pesos
normais de esperança 0 e variância $\operatorname{Var}(w)$, todos
independentes. Os pontos ficam na reta de $z$, com um espalhamento vertical
só para não se cobrirem. A faixa (tom 3) vai de $-\sigma$ a $\sigma$, com o
$\sigma$ da teoria. Deslizante em $n$ (1 a 400); botões “Var(w) = 1”,
“Var(w) = 1/n” e “Sortear de novo”. O painel mostra
$\operatorname{Var}(z) = n\operatorname{Var}(w)\operatorname{Var}(x)$ e o
desvio-padrão dos neurônios sorteados (número de simulação); pontos fora da
janela ficam presos na borda (tom 2) e são contados.

```mdx
import CamadaVarianciaSoma from '@site/src/components/CamadaVarianciaSoma';

<CamadaVarianciaSoma caption="..." />
```

| Prop | O que faz |
|---|---|
| `n` | número inicial de entradas (padrão 100) |
| `normalizar` | começa com $\operatorname{Var}(w) = 1/n$ (padrão `false`) |
| `neuronios`, `seed` | pontos e semente (padrões 300 e 5) |
| `janela` | meia largura da reta (padrão 60) |
| `explorer`, `caption` | nome para a captura e legenda |

## CarteiraDuasAcoes

Lição 12.14 Covariância e correlação, problema motivador. Em cima, `anos`
anos sorteados (semente fixa): em cada um, a barra do retorno da ação A
(tom 1), da ação B (tom 2) e da carteira, a média das duas (tom 3), com a
linha tracejada do retorno esperado. Os retornos são $A = m + s z_1$ e
$B = m + s(\rho z_1 + \sqrt{1 - \rho^2}\,z_2)$, com $z_1$, $z_2$ normais
padrão independentes. Embaixo, a curva do desvio da carteira,
$s\sqrt{(1 + \rho)/2}$, com a marca no $\rho$ do deslizante e os pontos de
referência rotulados. Botão “Sortear outros anos”.

```mdx
import CarteiraDuasAcoes from '@site/src/components/CarteiraDuasAcoes';

<CarteiraDuasAcoes caption="..." />
```

| Prop | O que faz |
|---|---|
| `rho` | correlação inicial (padrão 0,5) |
| `media`, `desvio` | retorno esperado e desvio de cada ação, em % (padrões 8 e 20) |
| `anos`, `seed` | número de anos e semente (padrões 10 e 3) |
| `referencias` | valores de $\rho$ marcados na curva (padrão `[0.5, 0, -0.5]`) |
| `explorer`, `caption` | nome para a captura e legenda |

Limite: as barras são cortadas na janela de −50% a 70%.

## GradeDeCovariancias

Lição 12.14 Covariância e correlação. Grade $n$ por $n$: a célula $(i, j)$
guarda $\operatorname{Cov}(X_i, X_j)$. Diagonal no tom 3 (as variâncias);
fora dela, tom 1 se a covariância é positiva, tom 2 se negativa, sem cor se
0. O painel soma a diagonal ($n$ células), o resto ($n(n - 1)$ células) e o
total, $\operatorname{Var}(X_1 + \ldots + X_n)$. Todas as células da
diagonal são iguais, e todas as de fora também.

```mdx
import GradeDeCovariancias from '@site/src/components/GradeDeCovariancias';

<GradeDeCovariancias
  cenarios={[
    {botao: 'Com reposição', n: 3, diag: 0.21, fora: 0},
    {botao: 'Sem reposição', n: 3, diag: 0.21, fora: -7 / 300, foraTex: '-\\tfrac{7}{300}'},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `cenarios` | lista de `{botao, n, diag, fora, diagTex?, foraTex?, nome?}` (`nome` padrão `X`) |
| `inicial` | índice do cenário inicial |
| `explorer`, `caption` | nome para a captura e legenda |

Limite: células diferentes entre si (covariâncias que variam de par para
par) não são suportadas. Uso previsto também na 12.15 (a matriz $\Sigma$) e
na 12.16 (média de $n$ independentes).

## ParabolaCovariancia

Lição 12.14 Covariância e correlação; a versão probabilística da
`CauchyParabola` da 11.2. Com $U = X - \mu_X$ e $V = Y - \mu_Y$, desenha
$q(t) = \operatorname{Var}(X) - 2t\operatorname{Cov}(X, Y) + t^2\operatorname{Var}(Y)$
(tom 1), o mínimo marcado (tom 2) e o ponto do $t$ do deslizante (tom 3). O
painel mostra a expressão com os números, $q(t)$, o discriminante
$4\operatorname{Cov}^2 - 4\operatorname{Var}(X)\operatorname{Var}(Y)$ e
$\rho$. Botões trocam o caso.

```mdx
import ParabolaCovariancia from '@site/src/components/ParabolaCovariancia';

<ParabolaCovariancia
  casos={[
    {botao: 'Banca de praia', varX: 24400, varY: 22900, cov: -22600},
    {botao: 'Faces opostas', varX: 35 / 12, varY: 35 / 12, cov: -35 / 12, tex: {varX: '\\tfrac{35}{12}', varY: '\\tfrac{35}{12}', cov: '-\\tfrac{35}{12}'}},
  ]}
  caption="..."
/>
```

| Prop | O que faz |
|---|---|
| `casos` | lista de `{botao, varX, varY, cov, nomes?, tMin?, tMax?, tInicial?, tex?: {varX, varY, cov}}`; janela de $t$ padrão $[-2{,}5;\ 1]$ |
| `inicial` | índice do caso inicial |
| `explorer`, `caption` | nome para a captura e legenda |

Limite: pede $\operatorname{Var}(Y) > 0$.

## RetangulosDosDesvios

Lição 12.14 Covariância e correlação. Cada resultado é um ponto $(x, y)$,
com o tamanho pela chance. A cruz tracejada passa por $(\mu_X, \mu_Y)$, e de
lá sai um retângulo até cada ponto, de lados $x - \mu_X$ e $y - \mu_Y$, com
escalas iguais nos dois eixos (a área desenhada é o produto). Tom 1 quando o
produto é positivo, tom 2 quando é negativo; o produto fica escrito no canto
(só quando o retângulo tem mais de 40 px de largura). Embaixo, a barra do
saldo: cada produto vezes a chance, positivos para a direita, negativos para
a esquerda, e o triângulo (tom 3) no saldo, que é a covariância. Animado: os
retângulos crescem um de cada vez, e o saldo vem no fim; botões trocam a
distribuição e repetem. O painel tem a tabela (chance, desvios, produto,
chance vezes produto) e $\mu_X$, $\mu_Y$, $\operatorname{Cov}$.

Com `escala`, deslizantes em $a$ e $b$ trocam $X$ por $X' = aX + b$, sem
animação. A figura fica centrada nas esperanças e na escala do maior
$\lvert a \rvert$: $b$ só troca os números da régua, e $a$ estica a largura
(e a área) por $a$, trocando o lado e o sinal quando $a < 0$.

```mdx
import RetangulosDosDesvios from '@site/src/components/RetangulosDosDesvios';

export const banca = {botao: 'Banca de praia', nomes: ['X', 'Y'], pontos: [
  {x: 500, y: 0, p: 0.5, pTex: '0{,}5', nome: 'sol'},
  {x: 300, y: 100, p: 0.3, pTex: '0{,}3', nome: 'nublado'},
  {x: 100, y: 400, p: 0.2, pTex: '0{,}2', nome: 'chuva'},
]};

<RetangulosDosDesvios distribuicoes={[banca]} caption="..." />
<RetangulosDosDesvios distribuicoes={[banca]} escala faixaA={[-2, 2, 0.1]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `distribuicoes` | lista de `{botao, nomes: [X, Y], pontos: [{x, y, p, pTex?, nome?}]}`; `nome` escreve “nome (chance)” junto do ponto |
| `inicial` | índice da distribuição inicial |
| `escala`, `faixaA`, `faixaB` | deslizantes de $a$ e $b$ (padrões `[-2, 2, 0.25]` e `[-200, 200, 50]`) |
| `casas` | casas dos números dos eixos e dos rótulos (padrão 2) |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: pontos com o mesmo $(x, y)$ não se juntam; com muitos pontos (mais
de uns 8) os rótulos se amontoam.

## CovarianciaProdutoExterno

12.15 Vetores aleatórios e normal multivariada. Um vetor aleatório de duas
coordenadas com poucos valores (`pontos`, chances `probs`, padrão iguais).
Primeiro desenho: os valores no plano, a cruz de $\boldsymbol{\mu}$ e a seta
até o cenário escolhido. Segundo desenho (ao lado, ou embaixo no celular): a
tabela do produto externo do desvio, casa $(i,\ j)$ com um retângulo de lados
$\lvert d_i \rvert$ e $\lvert d_j \rvert$ (tom 1 se o produto é positivo,
tom 2 se negativo); no modo Média, cada casa tem um quadrado de área
$\lvert \Sigma_{ij} \rvert$. Painel: a conta coluna vezes linha do cenário,
ou $\boldsymbol{\mu}$ e $\Sigma$.

```mdx
export const cenarios = [[-1, -1], [3, 5], [3, 1], [-1, 3]];

<CovarianciaProdutoExterno pontos={cenarios} nomes={['X_1', 'X_2']} caption="..." />

<CovarianciaProdutoExterno pontos={cenarios} nomes={['X_1', 'X_2']} nomesY={['Y_1', 'Y_2']}
  matriz={[[0.5, 0.5], [-1, 1]]} inicial="media" transformado caption="..." />
```

| Prop | O que faz |
|---|---|
| `pontos`, `probs` | valores `[x1, x2]` e chances (padrão: iguais) |
| `nomes`, `nomesY` | nomes das coordenadas antes e depois de $A$ |
| `matriz`, `deslocamento` | $A$ e $\mathbf{b}$; aparece o botão “Levar para y = Ax + b” (animado, 1,8 s) |
| `inicial` | índice do cenário inicial (padrão 0) ou `'media'` |
| `transformado` | começa já em $\mathbf{y}$ |
| `explorer`, `caption` | nome para a captura e legenda |

Limites: só duas coordenadas; a janela inclui os pontos antes e depois de
$A$, então uma $A$ que estica muito encolhe o desenho.

## NormaisSemNormalConjunta

12.15 Vetores aleatórios e normal multivariada. $X$ normal padrão, $S$ igual
a 1 ou $-1$ com chance $\frac{1}{2}$, independente, e $Y = SX$. Nuvem dos
pares (tom 1 na diagonal $y = x$, tom 2 na $y = -x$), histogramas de $X$ (em
cima) e de $Y$ (à direita) com a densidade normal padrão, e embaixo o
histograma de $X + Y$: a parte espalhada (com a densidade
$\frac{1}{4}\varphi(s/2)$) e uma seta no tom 2 em 0 com a contagem dos pontos
de soma 0. Painel: a correlação dos pontos sorteados e a contagem. Botão
“Sortear de novo”. A semente padrão (12) dá $r \approx 0{,}01$ e 201 de 400
pontos em 0.

```mdx
<NormaisSemNormalConjunta caption="..." />
```

| Prop | O que faz |
|---|---|
| `n`, `seed` | número de pontos (400) e semente (12) |
| `explorer`, `caption` | nome para a captura e legenda |

## VarianciaNaDirecao

12.15 Vetores aleatórios e normal multivariada. Pontos
$\mathbf{x} = \boldsymbol{\mu} + A\mathbf{z}$ ($A$ triangular com
$AA^{\mathsf{T}} = \Sigma$, semente fixa), em cinza. A reta pela média na
direção $\mathbf{u}$ (tom 1), as sombras de cada ponto sobre ela (tom 1) e o
segmento de $-\sigma_{\mathbf{u}}$ a $+\sigma_{\mathbf{u}}$ (tom 3), com
$\sigma_{\mathbf{u}}^2 = \mathbf{u}^{\mathsf{T}}\Sigma\mathbf{u}$. Painel:
$\theta$, $\mathbf{u}$, $\mathbf{u}^{\mathsf{T}}\Sigma\mathbf{u}$ exato, o
desvio, e a variância das sombras dos pontos sorteados (número de
simulação, que o painel mostra). Deslizante em $\theta$ de $0^\circ$ a
$175^\circ$, de 5 em 5; botão “Sortear de novo”.

```mdx
<VarianciaNaDirecao sigma={[[2, 1], [1, 2]]} angulo={0} caption="..." />

<VarianciaNaDirecao sigma={[[2, 1], [1, 2]]} angulo={30} histograma autovetores caption="..." />
```

| Prop | O que faz |
|---|---|
| `sigma`, `medias` | $\Sigma$ (simétrica, semidefinida) e $\boldsymbol{\mu}$ (padrão $\mathbf{0}$) |
| `angulo` | $\theta$ inicial, em graus |
| `histograma` | embaixo, o histograma de $\mathbf{u}^{\mathsf{T}}(\mathbf{x} - \boldsymbol{\mu})$ com a densidade $\mathcal{N}(0, \mathbf{u}^{\mathsf{T}}\Sigma\mathbf{u})$ (tom 3) |
| `autovetores` | retas tracejadas de $\mathbf{v}_1$ e $\mathbf{v}_2$ e os autovalores no painel |
| `n`, `seed`, `nomes` | pontos (400), semente (3), nomes dos eixos |
| `explorer`, `caption` | nome para a captura e legenda |

## ChanceDeErrarMedia

Lição 12.16 (Lei dos grandes números). Para cada $n$ de 1 a `nMax`, a chance
exata de a média de $n$ dados honestos ficar a $\varepsilon$ ou mais de
$3{,}5$ (tom 1, linha cheia), calculada pela distribuição exata da soma de
$n$ dados (convoluções repetidas) e pela simetria
$P(\lvert S_n - 3{,}5n \rvert \ge n\varepsilon) = 2P(S_n \le 3{,}5n - n\varepsilon)$;
e o teto de Chebyshev $\min\big(1, \frac{35/12}{n\varepsilon^2}\big)$ (tom 2,
tracejado). Legenda das duas linhas embaixo do gráfico. O painel dá os dois
números no $n$ marcado; quando a conta do teto passa de 1, ele diz “não diz
nada”.

**Nada aqui é simulação**: os números do painel podem ir para o texto
(conferidos em python3 com frações exatas: $\varepsilon = 0{,}5$, $n = 100$:
$0{,}0036$ e $0{,}1167$; $\varepsilon = 0{,}1$, $n = 200$: $0{,}4197$).

```mdx
import ChanceDeErrarMedia from '@site/src/components/ChanceDeErrarMedia';

<ChanceDeErrarMedia epsilon={0.5} nMarcado={100} caption="..." />
```

| Prop | O que faz |
|---|---|
| `epsilon` | $\varepsilon$ inicial (deslizante de $0{,}1$ a 1, passo $0{,}05$) |
| `nMarcado` | $n$ inicial da linha vertical e do painel |
| `nMax` | último $n$ do gráfico (padrão 300; o custo cresce como $n^2$) |
| `explorer`, `caption` | nome para a captura e legenda |

Com $\varepsilon$ pequeno, a curva exata desce em zigue-zague (a soma é
inteira, e a fronteira cai ora num valor possível, ora entre dois).

## ExcessoDeCaras

Lição 12.16 (Lei dos grandes números). Até três sequências de lançamentos de
uma moeda honesta (tons 1, 2 e 3, semente fixa), com o mesmo eixo linear de
$n$ nos dois gráficos. Em cima, o excesso de caras sobre a metade,
$S_n - \frac{n}{2}$, com a faixa cinza de dois desvios, $\pm\sqrt{n}$, que se
alarga. Embaixo, a frequência $\frac{S_n}{n}$, com a faixa
$\frac{1}{2} \pm \frac{1}{\sqrt{n}}$, que se estreita (janela vertical fixa
de $0{,}3$ a $0{,}7$). A figura estática mostra `inicial` lançamentos; com
movimento, as curvas crescem até lá. Botões: +100, +1 000, +10 000
lançamentos e sortear de novo. O painel dá, para cada sequência, o excesso e
a frequência, e as larguras das duas faixas.

**Os números do painel vêm da simulação**: o texto só cita os que o painel
mostra.

```mdx
import ExcessoDeCaras from '@site/src/components/ExcessoDeCaras';

<ExcessoDeCaras inicial={2000} caption="..." />
```

| Prop | O que faz |
|---|---|
| `trajetorias` | quantas sequências, até 3 (padrão 3) |
| `inicial` | lançamentos da figura estática (padrão 2 000) |
| `nMax` | máximo de lançamentos (padrão 20 000) |
| `seed` | semente inicial (padrão 1) |
| `animar` | `false` desliga a entrada animada |
| `explorer`, `caption` | nome para a captura e legenda |

## MonteCarloQuadrado

Lição 12.16 (Lei dos grandes números). Pontos $(u, v)$ uniformes e
independentes no quadrado $[0, 1] \times [0, 1]$, com semente fixa
(`probabilidade/sorteio.js`). Os pontos abaixo da curva ficam no tom 1, os de
cima em cinza; a área sob a curva fica levemente pintada. O painel dá quantos
pontos caíram abaixo da curva, a fração e o valor exato para comparar (no
círculo, também $4 \times$ fração e $\pi$). A figura estática mostra `inicial`
pontos; com movimento, eles aparecem aos poucos.

**Os números do painel vêm da simulação**: o texto só cita os que o painel
mostra.

```mdx
import MonteCarloQuadrado from '@site/src/components/MonteCarloQuadrado';

<MonteCarloQuadrado curva="gauss" inicial={500} caption="..." />
<MonteCarloQuadrado curva="circulo" inicial={1000} caption="..." />
```

| Prop | O que faz |
|---|---|
| `curva` | `'gauss'` ($y = e^{-x^2}$, área $\approx 0{,}746824$) ou `'circulo'` (quarto de círculo $x^2 + y^2 \le 1$, área $\frac{\pi}{4}$) |
| `inicial` | pontos da figura estática (padrão 500) |
| `nMax` | máximo de pontos (padrão 5 000; acima disso o SVG pesa) |
| `seed` | semente inicial (padrão 1) |
| `animar` | `false` desliga a entrada animada |
| `explorer`, `caption` | nome para a captura e legenda |

## HistogramaDeSomas

Figura da 12.17 Teorema central do limite. Sorteia `amostras` (padrão
5 000) somas $S_n = X_1 + \cdots + X_n$ com semente fixa e desenha o
histograma como densidade (área 1), no tom 1, com a curva normal de mesma
esperança e mesma variância na cor do texto. Três eixos: `'soma'` ($S_n$),
`'media'` ($\overline{X}_n$) e `'padronizada'`
($Z_n = \frac{S_n - \mathbb{E}[S_n]}{\text{desvio}(S_n)}$, janela de $-4$ a
$4$, curva $\varphi$). Parcelas discretas (dado) têm uma caixa por valor
possível da soma; contínuas, caixas de largura redonda.

Fontes: `'dado'`; `'uniforme'` em $[0, 1]$; `'exponencial'` de taxa 1;
`'tempo'` (20 ms mais exponencial de média 30 ms: média 50, desvio 30, em
ms); `'copias'` ($S_n = nX_1$, o mesmo dado somado $n$ vezes: sem
independência, variância $n^2\sigma^2$, e o padronizado é o próprio dado
padronizado em todo $n$).

Com deslizante, as escalas ficam fixas para a mudança aparecer: no eixo da
soma, a janela vai de 0 ao alcance de `nMax` e a altura é a da parcela (a
soma anda, se espalha e abaixa); no da média, a altura é a do `nMax` (a média
se concentra e sobe).

Os números do painel que vêm do sorteio (fração acima do `limite`) só são
citados no texto como “o painel mostra”; os teóricos ($\mu$, $\sigma$,
$\sigma\sqrt{n}$, $1 - \Phi(z)$) saem de fórmula.

```mdx
import HistogramaDeSomas from '@site/src/components/HistogramaDeSomas';

<HistogramaDeSomas fonte="tempo" n={100} escala="soma" limite={5500} parcela caption="..." />

<HistogramaDeSomas fonte="dado" n={5} deslizante nMax={30} escala="soma"
  escalas={['soma', 'padronizada']} caption="..." />

<HistogramaDeSomas fonte="exponencial" fontes={['dado', 'uniforme', 'exponencial']}
  n={1} deslizante nMax={50} escala="padronizada" parcela caption="..." />

<HistogramaDeSomas fonte="copias" fontes={['dado', 'copias']} n={10} deslizante escala="padronizada" caption="..." />
```

| Prop | O que faz |
|---|---|
| `fonte` | parcela inicial: `'dado'`, `'uniforme'`, `'exponencial'`, `'tempo'`, `'copias'` |
| `fontes` | lista de parcelas com botão para trocar |
| `n`, `deslizante`, `nMin`, `nMax` | número de parcelas e o deslizante (padrão de 1 a 30) |
| `escala`, `escalas` | eixo inicial (`'soma'`, `'media'`, `'padronizada'`) e a lista com botão |
| `amostras`, `semente` | quantas somas e a semente (botão “Sortear de novo” soma 1) |
| `curva` | `false` tira a normal |
| `parcela` | gráfico pequeno da parcela embaixo do histograma |
| `limite` | valor no eixo da soma: caixas acima no tom 2, linha tracejada, e no painel a fração da amostra acima e $1 - \Phi(z)$ |
| `rotuloX` | LaTeX do nome do eixo |
| `explorer`, `caption` | nome para a captura e legenda |

## CorrecaoMeioPonto

Figura da 12.17 Teorema central do limite. Um pedaço de
$\operatorname{Bin}(n, p)$ (janela `janela`), cada barra como retângulo de
$k - \frac{1}{2}$ a $k + \frac{1}{2}$ (contorno no tom 1 até `ate`; tracejado
cinza depois), a curva $\mathcal{N}(np, np(1 - p))$ na cor do texto, a área
embaixo da curva até `ate` no tom 2 e a faixa de `ate` a `ate` $+ \frac{1}{2}$
no tom 3. Painel: $P(X \le \text{ate})$ exata, a normal sem correção e com
correção. Valores conferidos com o scipy para $\operatorname{Bin}(100;\ 0{,}5)$,
até 55: $0{,}8644$, $0{,}8413$ e $0{,}8643$.

```mdx
import CorrecaoMeioPonto from '@site/src/components/CorrecaoMeioPonto';

<CorrecaoMeioPonto n={100} p={0.5} ate={55} janela={[44, 60]} caption="..." />
```

| Prop | O que faz |
|---|---|
| `n`, `p` | parâmetros da binomial |
| `ate` | o $k$ do evento $X \le k$ |
| `janela` | `[primeiro, último]` valor desenhado |
| `explorer`, `caption` | nome para a captura e legenda |
