# AGENTS.md

Este repositório é um curso de matemática e de deep learning em português,
publicado como site Docusaurus, escrito para um adulto autodidata que estuda
sozinho. O curso tem duas trilhas: `docs/matematica/` e `docs/deep-learning/`.
A segunda é construída em cima da primeira.

**As diretrizes didáticas — perfil do aluno, método de ensino, estrutura de
lição, exercícios e gabarito — estão na skill de projeto `tutor-matematica`**
(`.agents/skills/tutor-matematica/`). Use-a antes de escrever, revisar ou
explicar qualquer conteúdo de matemática. Antes de tocar numa página de
`docs/matematica/`, leia também `references/escrever-licao.md` dentro dessa
skill. Este arquivo cobre apenas o funcionamento técnico do repositório.

**A trilha de deep learning tem a skill de projeto `tutor-deep-learning`**
(`.agents/skills/tutor-deep-learning/`), que estende a `tutor-matematica` com
o que muda quando a lição tem código. Use as duas antes de escrever, revisar
ou explicar deep learning, e leia o `references/escrever-licao.md` das duas
antes de tocar numa página de `docs/deep-learning/`.

## Referência rápida

- **Idioma:** português com acentuação completa. Nomes de arquivo em ASCII.
- **O prefixo numérico do arquivo não faz parte do id.** `03-fracoes.md` tem o
  id `fracoes`.
- **`npm run build` precisa passar** antes de considerar qualquer tarefa pronta.
- **Toda conta e todo gabarito precisam ser conferidos por cálculo**, nunca de
  cabeça.

## Idioma e escrita

- Todo o texto visível é em **português com acentuação e cedilha completas**:
  "Múltiplos", "Exercícios", "Revisão", "função", "razão", "não".
- **Nomes de arquivo e ids** são ASCII, minúsculos, com hífen e sem acento:
  `05-decimais-e-porcentagem.md`, `expressoes-algebricas`.
- Aspas tipográficas (`“ ”`) são bem-vindas no texto.
- **Nada de travessão (`—`) nem meia-risca (`–`) no texto para o aluno**:
  lição, legenda, enunciado, gabarito e conversa. O aluno confunde o traço com
  o sinal de menos. Use dois-pontos, vírgula, parênteses ou um ponto final.
  Detalhes na seção Linguagem da skill `tutor-matematica`.

Dívida técnica conhecida: as lições `01`, `02`, `04` a `14` ainda estão em ASCII
sem acento, herdadas do início do projeto. Ao revisar qualquer uma delas por
outro motivo, corrija a acentuação da parte que você tocar. Não abra uma tarefa
só de acentuação sem o usuário pedir.

## Sistema do projeto

### Estrutura

- O curso tem duas trilhas, cada uma numa pasta, com a sua barra lateral e o
  seu item no menu do topo:
  - `docs/matematica/`: a matemática, com o roteiro em
    `docs/matematica/index.md`;
  - `docs/deep-learning/`: o deep learning, com o roteiro em
    `docs/deep-learning/index.md`, que lista a matemática de que cada parte
    depende.

  A numeração é própria de cada trilha: “11.7” é uma lição de matemática,
  e o deep learning recomeça no capítulo 1. Quando este arquivo cita uma
  lição sem pasta de trilha (`geometria/produto-escalar`), ela é da
  matemática.
- A matemática fica em `docs/matematica/`, organizada por capítulo
  (`historia/`, `numeros-e-operacoes/`, `algebra/`, `equacoes/`, `funcoes/`,
  `exponenciais-e-logaritmos/`, `geometria/`, `calculo/`,
  `analise-combinatoria/`, `algebra-linear/`, `probabilidade-e-estatistica/`),
  mais `revisao-geral.md`
  entre a geometria e o cálculo. Os vetores no plano e no espaço são o Módulo 8
  de `geometria/` (7.28 a 7.34) e a porta de entrada de `algebra-linear/`
  (capítulo 11); o plano dos dois blocos está em
  `planos/vetores-e-algebra-linear.md`.
- O capítulo de cálculo é dividido em cursos, um por pasta:
  `docs/matematica/calculo/calculo-1/` (uma variável, 9.1 a 9.27) e
  `calculo-2/` (várias variáveis, 9.28 a 9.47, plano em
  `planos/calculo-2.md`) e `calculo-3/` (integração por partes, integrais
  impróprias, sequências e séries até Taylor, 9.48 a 9.55, plano em
  `planos/calculo-3.md`); frações parciais, substituição trigonométrica,
  volumes e séries de potências em geral ficam para depois. Na barra lateral,
  “9. Cálculo” contém as categorias “Cálculo 1”, “Cálculo 2” e “Cálculo 3”,
  como os módulos da geometria.
- O capítulo 12, `docs/matematica/probabilidade-e-estatistica/`, também é
  dividido em cursos: `probabilidade/` (12.1 a 12.17, com o roteiro em
  `index.md`, plano em `planos/probabilidade.md`) e `estatistica/`, futura
  (verossimilhança, estimadores, intervalos, testes, inferência bayesiana).
  Na barra lateral, “12. Probabilidade e estatística” contém a categoria
  “Probabilidade”.
- **Endereços antigos redirecionam** (`plugin-client-redirects`, em
  `docusaurus.config.js`): a matemática morava na raiz do site, então
  `/algebra/<lição>` leva a `/matematica/algebra/<lição>`; e o Cálculo 1
  morava em `/calculo/<lição>`, que leva a
  `/matematica/calculo/calculo-1/<lição>`.
- `.md` para páginas de texto. `.mdx` apenas quando a página importa um
  componente React.
- Componentes visuais em `src/components/<Nome>/index.jsx`, documentados em
  `src/components/README.md` — leia esse arquivo antes de desenhar qualquer
  coisa numa lição.
- `docs/intro.md` é a raiz do site (`slug: /`): a página que apresenta as
  duas trilhas. Ela não está em nenhuma barra lateral.
- **Código das lições de deep learning:** Python, escrito dentro da própria
  lição, em blocos que rodam em ordem como um notebook. O ambiente fica em
  `.venv/` (fora do git), com as dependências em `requirements.txt` na raiz.
  Detalhes na seção Código das lições.

### Nomes de arquivo, ids e URLs

O Docusaurus **remove o prefixo numérico** ao gerar o id e a URL. Essa é a fonte
de erro mais comum neste repositório:

| Arquivo | id (usado na barra lateral) | URL |
|---|---|---|
| `docs/matematica/numeros-e-operacoes/04-fracoes.mdx` | `matematica/numeros-e-operacoes/fracoes` | `/matematica/numeros-e-operacoes/fracoes` |

Dois pontos que decorrem disso:

- **Nunca escreva o prefixo numérico na barra lateral** — o build quebra.
- **Não existe `/docs/` na URL.** O `routeBasePath` é `/`, então a página de
  frações é `http://localhost:3300/math-study/matematica/numeros-e-operacoes/fracoes`
  no `npm run ver` (o `/math-study` é o `baseUrl`).

O prefixo numérico serve só para manter os arquivos em ordem de leitura no
diretório.

### Frontmatter

Toda página começa com, no mínimo:

```md
---
title: Múltiplos, divisores e números primos
---
```

O `title` é o `<h1>` da aba e do SEO; repita-o como `# Título` na primeira linha
do corpo, **sem número**. O rótulo curto fica no arquivo da barra lateral.

**Não use `sidebar_label` no frontmatter.** Ele tem prioridade sobre o rótulo
da barra lateral, e a lição aparece sem o número na barra lateral, nos botões
Anterior/Próxima e no título — foi o defeito de sete lições do cálculo.

### Barra lateral

Cada trilha tem o seu arquivo de barra lateral, e o `sidebars.js` só junta os
dois:

| Trilha | Arquivo | id começa por |
|---|---|---|
| Matemática | `sidebars/matematica.js` | `matematica/` |
| Deep learning | `sidebars/deep-learning.js` | `deep-learning/` |

A barra lateral não é gerada automaticamente. Toda página nova precisa ser
adicionada ao arquivo da trilha dela, ou ela existe no site sem nenhum caminho
de navegação até ela.

Os rótulos seguem a numeração do capítulo: `'2.5 Frações'`, `'2.6 Decimais e
porcentagem'`. Esses números são escritos à mão e **não** têm relação com o
prefixo do arquivo — mantê-los sincronizados é responsabilidade de quem edita.

O número do rótulo é a **única** fonte da numeração. O título grande da página
o repete sozinho: `src/theme/MDXComponents.js` troca o `<h1>` do markdown por
`src/components/TituloNumerado`, que lê o rótulo da página na barra lateral e
põe o número na frente. Nunca escreva o número no `# Título`.

### Inserir uma lição no meio do capítulo

É uma operação de três partes; fazer só uma delas deixa o capítulo inconsistente:

1. renomear os arquivos seguintes para abrir o número (`git mv`, para preservar
   histórico);
2. renumerar os rótulos `2.x` no arquivo da barra lateral da trilha e
   inserir a entrada nova;
3. atualizar a lista numerada e os links do roteiro do capítulo (o
   `index.md` da pasta, como `docs/matematica/numeros-e-operacoes/index.md`).

### Links entre páginas

`onBrokenLinks` está em `'throw'`: um link errado **derruba o build**, não gera
apenas um aviso.

O formato é relativo e sem o prefixo numérico:

```md
[Frações](./fracoes)
[Funções](../funcoes/funcao-quadratica)
```

Um link de uma trilha para a outra sobe até `docs/` e desce pela outra pasta.
De uma lição dentro de um capítulo do deep learning:

```md
[11.7 Produto de matrizes](../../matematica/algebra-linear/produto-de-matrizes)
```

Nenhum link entre lições usa endereço absoluto (`/matematica/...`): o
relativo é o que continua valendo se uma pasta inteira mudar de lugar.

### Comandos

```bash
npm run build   # validação de verdade: links, MDX, sidebar (uns 15 s)
npm run ver     # build + site pronto em http://localhost:3300/math-study (e no celular, pela rede)
npm run clear   # limpa o cache quando o site sai com conteúdo velho
npm run quadro  # quadro branco do aluno em http://localhost:4123
npm run start   # servidor de desenvolvimento: evite (ver abaixo)
```

O build leva uns 15 segundos e usa no máximo uns 3 GB de memória, sem
`NODE_OPTIONS`. Duas coisas garantem isso; não desfaça nenhuma sem medir:

- **Rspack** no lugar do webpack (`future.faster` em `docusaurus.config.js`,
  pacote `@docusaurus/faster`);
- **fórmulas guardadas como texto** (seção Fórmulas e notação). Com o
  `rehype-katex`, cada fórmula entrava desenhada no código da página: 5 MB de
  lições viravam 113 MB de código, e o build chegava a 14 a 18 GB de memória
  num computador de 18 GB.

**Para mostrar ou conferir páginas, use `npm run ver`, não `npm run start`.**
O usuário escolheu assim: o site pronto, servido por um servidor de arquivos de
uns **120 MB**, em vez do servidor de desenvolvimento, que mantém o curso
compilado na memória (chegou a 17 GB; hoje fica perto de 1,6 GB). Depois de
cada edição, rode `npm run ver` de novo. Duas regras:

- nunca deixe um servidor rodando ao terminar a tarefa; pare-o assim que o
  usuário tiver visto a página;
- antes de subir outro, confira se já não há um no ar (`pgrep -fl docusaurus`).

## Caderno do aluno

`caderno/` é onde o aluno resolve exercícios — não é conteúdo do curso e não
participa do build. `npm run quadro` sobe um quadro branco local cujo botão
"Salvar para correção" grava PNGs em `caderno/imagens/` (pasta ignorada pelo
git). A correção dessas imagens é o trabalho da skill de projeto `corrigir`
(`.agents/skills/corrigir/`): ela lê a imagem mais recente, confere cada conta
com `python3` e responde no papel de tutor. Não edite nem apague os arquivos
do caderno — são o registro do aluno.

## Código das lições

As lições de deep learning têm código Python dentro da página. As regras de
didática do código estão na skill `tutor-deep-learning`; aqui fica o
funcionamento:

- os blocos ```` ```python ```` de uma página rodam em ordem, no mesmo espaço
  de nomes, como as células de um notebook;
- depois de um bloco que imprime, vem a saída real num bloco
  ```` ```text title="Saída" ````;
- ```` ```python nao-rodar ```` marca um bloco que não deve rodar, e
  ```` ```python erro-esperado ```` um que precisa dar erro;
- num exercício de código, ```` ```python exercicio=4.2 ```` marca o código do
  enunciado, que roda mas não mostra a saída, e ```` ```python gabarito=4.2 ````
  o do gabarito, seguido da saída; os dois rodam numa cópia das variáveis da
  lição;
- o ambiente é um `.venv/` na raiz (fora do git):

  ```bash
  python3 -m venv .venv
  .venv/bin/pip install -r requirements.txt
  ```

- **a saída mostrada ao aluno é conferida rodando**, como toda conta:

  ```bash
  .venv/bin/python scripts/conferir-codigo.py docs/deep-learning/
  ```

  O script roda os blocos de cada página e compara cada saída com o bloco
  “Saída” seguinte. Ele usa só a biblioteca padrão do Python, mas precisa ser
  chamado com o Python do `.venv`, porque é esse Python que roda o código da
  lição.

## Fórmulas e notação

Fórmulas usam LaTeX desenhado pelo KaTeX. O `remark-math` lê os `$...$` e
`$$...$$`; o plugin `src/rehype/formulas-como-texto.js` troca cada um por
`<Tex math="..." />`, e o componente `src/components/Tex` chama o KaTeX na hora
de gerar o HTML e no navegador. O código da página carrega só o texto da
fórmula, e é isso que mantém o build leve (seção Comandos).

**Uma fórmula que o KaTeX não consegue ler derruba o build**, como um link
quebrado: o erro `[formulas-como-texto]` lista o arquivo e a linha de cada
uma. Como o deploy roda o build, a produção não é atualizada enquanto a
fórmula não for corrigida. Antes, ela ia para o site em vermelho e o build
passava calado.

```md
Inline: $f(x) = x^2$

Bloco:

$$
f(x) = ax^2 + bx + c
$$
```

### Escapes obrigatórios

- **Valores em reais:** `R\$ 100`. Sem a barra, o cifrão abre um delimitador de
  fórmula e o texto seguinte vira matemática até o próximo `$`.
- **Em arquivos `.mdx`**, `{` e `<` no texto corrido são sintaxe JSX e quebram a
  compilação — escreva `\{` e `\<`. Dentro de `$...$` e `$$...$$` não há
  problema: `\frac{-b}{2a}` funciona normalmente.
- **Em `.mdx`, não quebre a linha do arquivo logo antes de um `-` ou `+`
  dentro de uma fórmula inline.** Uma linha que começa com “- ” ou “+ ” vira
  item de lista antes de o `$...$` ser lido, e a compilação falha com um erro
  do `acorn` que não aponta para a fórmula. Quebre a linha antes de outra
  palavra.
- **Nunca use `<` ou `>` num título (`##`), nem dentro de fórmula.** Aqui a
  exceção acima não vale: o Docusaurus copia o texto do título para o índice
  lateral **sem passar pelo KaTeX**, e o `<` cru chega ao minificador de HTML,
  que falha com um erro de parse difícil de ligar à causa. Um título como
  `## A cadeia $\sen x < x < \tg x$` derruba o build. Escreva a relação em
  palavras: "seno, arco e tangente em ordem".

### Notação da casa

Mantenha consistente entre as lições — o aluno não deve ter que decidir se dois
símbolos diferentes significam a mesma coisa:

- multiplicação: `\times` (padrão do repositório, ~275 usos), não `\cdot`;
- divisão: `\div`;
- MMC e MDC: `\operatorname{mmc}(12,18)` e `\operatorname{mdc}(48,60)`;
- continuação: `\ldots`;
- texto dentro de fórmula: `\text{área} = \text{lado} \times \text{lado}`;
- limite: `\lim_{x \to 2} f(x)`; limites laterais `x \to 2^{+}` e
  `x \to 2^{-}`; infinito sempre com sinal, `+\infty` e `-\infty`;
- derivada: `f'(x)` como notação principal, `\frac{dy}{dx}` quando a lição
  precisar dela (apresentada em `calculo/calculo-1/a-derivada`); segunda derivada
  `f''(x)`;
- integral: `\int_a^b f(x)\,dx`, com o `\,` antes de `dx`;
- integração por partes, impróprias e séries (Cálculo 3): avaliação
  `\Big[u\,v\Big]_a^b`; integral imprópria `\int_a^{+\infty} f(x)\,dx` e
  `\int_{-\infty}^{+\infty} f(x)\,dx`; função gama `\Gamma(s)`; sequência
  `(a_n)` e termo `a_n`; limite `\lim_{n \to +\infty} a_n`; soma parcial
  `S_n`; série `\sum_{k=0}^{+\infty} a_k`, com índice `k` e o `+\infty` com
  sinal também no somatório (a 9.53 avisa que fora do curso aparece sem
  sinal); derivada de ordem $n$ `f^{(n)}(a)`; polinômio de Taylor `T_n(x)` e
  resto `R_n(x)`;
- variação: `\Delta x` (introduzido em `funcoes/taxa-media-de-variacao`);
- várias variáveis (Cálculo 2): função `f(x, y)` e `f(x_1, \ldots, x_n)`;
  derivada parcial `\frac{\partial f}{\partial x}` (principal) e `f_x`
  (abreviada); gradiente `\nabla f`, que é vetor e por tradição vai **sem
  seta**, e `\nabla_{\vec{x}} f` quando há mais de uma entrada vetorial;
  derivada direcional `D_{\vec{u}} f`; jacobiana `J` (ou `J_f`); hessiana `H`
  (ou `H_f`); segunda ordem mista `\frac{\partial^2 f}{\partial x \partial y}`
  e `f_{xy}`; produto externo `\vec{u}\,\vec{v}^{\mathsf{T}}`; gradiente em
  relação a uma matriz `\frac{\partial L}{\partial W}`, do formato de `W`;
  integral dupla `\iint_R f(x, y)\,dA`; coordenadas polares `(r, \theta)`;
- vetor: `\vec{v}`; vetor entre pontos `\overrightarrow{AB}`; base
  `\vec{e}_1`, `\vec{e}_2`; coordenadas `(3,\ 4)`, e com decimal
  `(0{,}6;\ 0{,}8)` — ponto e vírgula quando alguma coordenada tem vírgula;
- módulo (norma) de vetor: `\lVert \vec{v} \rVert`, nunca barras simples —
  elas são do valor absoluto de número;
- produto escalar: `\vec{u} \cdot \vec{v}`. É a **única** exceção ao `\times`:
  o ponto aqui é outra operação (vetor com vetor dá número), e a lição
  `geometria/produto-escalar` diz isso ao aluno. Número vezes vetor e matriz
  vezes vetor vão por justaposição: `3\vec{v}`, `A\vec{v}`, `AB`;
- matrizes: `\begin{bmatrix} ... \end{bmatrix}`, entradas `a_{ij}`;
  transposta `A^{\mathsf{T}}`; identidade `I`; inversa `A^{-1}`; determinante
  `\det A`, nunca entre barras; espaços `\mathbb{R}^n`; autovalor `\lambda`;
- valor absoluto: `\lvert x \rvert`, **nunca** `|x|`. Com a barra crua o KaTeX
  não sabe que ela abre um delimitador e trata o sinal seguinte como operador
  binário: `$|-5|$` sai como “∣ − 5∣”, com um vão visível depois da barra.
  `\lvert`/`\rvert` produzem o espaçamento correto. A barra crua também quebra
  a célula quando a fórmula está dentro de uma tabela markdown.

- probabilidade (capítulo 12, plano em `planos/probabilidade.md`): espaço
  amostral `\Omega`; probabilidade `P(A)`; complementar `A^{c}`; `A \cap B`,
  `A \cup B`, `\varnothing`; condicional `P(A \mid B)`, **nunca** com a
  barra crua; variável aleatória em maiúscula ($X$) e valor em minúscula
  ($x$); a **notação é a dos artigos de pesquisa**: função de probabilidade
  e densidade com a mesma letra, `p(x)` (`p_X(x)` quando há mais de uma
  variável), conjunta `p(x, y)`, condicional `p(x \mid y)`, sorteio
  `x \sim p`, acumulada `F(x)`; indicadora
  `\mathbf{1}_A`; esperança `\mathbb{E}[X]`, com colchetes, e
  `\mathbb{E}_{x \sim p}[g(x)]`; variância
  `\operatorname{Var}(X)`, `\sigma^2`; `\operatorname{Cov}(X, Y)` e
  `\rho(X, Y)`; distribuições `X \sim \operatorname{Bin}(n, p)`,
  `\operatorname{Bernoulli}(p)`, `\operatorname{Geom}(p)` (conta
  **tentativas**, valores $1, 2, \ldots$), `\operatorname{Poisson}(\lambda)`,
  `\mathcal{U}(a, b)`, `\operatorname{Exp}(\lambda)` (pela taxa) e
  `\mathcal{N}(\mu, \sigma^2)` (o **segundo parâmetro é a variância**);
  normal padrão $Z$, `\varphi(z)`, `\Phi(z)`; vetor aleatório em negrito,
  como nos artigos, `\mathbf{x}`, médias `\boldsymbol{\mu}`, covariância
  `\Sigma`, `\mathcal{N}(\boldsymbol{\mu}, \Sigma)` e a densidade
  `\mathcal{N}(\mathbf{x}; \boldsymbol{\mu}, \Sigma)`;
  “i.i.d.”; média amostral `\overline{X}_n`.

### Notação da trilha de deep learning

Vale a notação da casa acima, mais estes símbolos, fixados no plano
`planos/deep-learning-modulo-1.md`:

- exemplo $i$ de $n$: $(x_i, y_i)$, com $i = 1, \ldots, n$; previsão
  $\hat{y}_i$ (“y chapéu”); erro $e_i = y_i - \hat{y}_i$ e perda de um
  exemplo $\ell_i$; na derivada, a ordem é previsto menos medido,
  $\hat{y}_i - y_i$, e a lição diz por quê;
- peso e viés: $w$ e $b$; taxa de aprendizado: $\eta$; parâmetro depois de
  $k$ passos: $w_k$;
- risco empírico (a média das perdas) como função do parâmetro: $L(w)$;
- vetor em negrito, $\mathbf{x}$, e matriz em maiúscula, $W$, como nos
  artigos. A primeira lição que usa o negrito mostra a tradução para a seta
  $\vec{x}$ da trilha de matemática;
- no código, os nomes seguem os símbolos: `x`, `y`, `y_chapeu`, `w`, `b`,
  `eta`, `perda`.

### Trigonometria: nomes em português

O KaTeX só traz os nomes em inglês (`\sin`, `\tan`, `\arcsin`). As macros do
site, em `src/katexMacros.js`, acrescentam os equivalentes em português:

| Escreva | Sai como | Já existia no KaTeX |
|---|---|---|
| `\sen` | sen | `\cos`, `\sec` |
| `\tg` | tg | `\arccos` |
| `\cotg` | cotg | |
| `\cossec` | cossec | |
| `\arcsen` | arcsen | |
| `\arctg` | arctg | |
| `\senh` | senh | `\cosh` |
| `\tgh` | tgh | |

O arquivo é a lista única das macros: o `components/Tex` e o plugin
`formulas-como-texto` o usam para as fórmulas do corpo do texto, e o
`mathviz/SvgMath.jsx` e o `mathviz/Formula.jsx`, para as fórmulas dentro dos
desenhos. Se cada um tivesse a sua lista, um rótulo de figura poderia quebrar
sem que nenhuma fórmula do texto quebrasse, um erro difícil de achar.

Ao acrescentar uma macro, basta editar `src/katexMacros.js`.

## Corretude numérica

Uma resposta errada no gabarito é a pior falha possível neste repositório — o
aluno não tem como saber que o erro é do material.

- **Confira toda conta calculando**, não de cabeça: fatorações, MMC, MDC,
  simplificações, potências, raízes, porcentagens e cada item do gabarito.
- Use `python3 -c "..."` para verificar. É rápido e elimina a classe inteira de
  erro.
- Confira também a **coerência interna**: se um exemplo é retomado adiante, os
  números têm que bater entre as duas passagens.
- Uma **afirmação imprecisa** no texto é falha do mesmo tamanho, e o `python3`
  não a encontra: hipótese omitida, implicação no sentido inverso, analogia que
  sugere uma propriedade falsa. A seção Precisão matemática da skill
  `tutor-matematica` diz como conferir.
- **No código, a saída mostrada é a saída real**: `scripts/conferir-codigo.py`
  (seção Código das lições). Uma afirmação de deep learning também diz se é
  teorema, resultado de experimento ou costume da área (seção Precisão em
  deep learning da skill `tutor-deep-learning`).

## Revisão de páginas existentes

- **Não renomeie títulos sem necessidade.** Cada `##` vira uma âncora, e outras
  páginas podem linkar para ela — com `onBrokenLinks: 'throw'`, isso quebra o
  build.
- **Diff mínimo.** Melhore a passagem problemática; não reescreva o que já está
  bom.

## Conferência das figuras

**Toda figura nova ou alterada precisa ser vista renderizada, com os olhos.**
Antes de publicar (push na `main` é deploy em produção), confira todas as
figuras das páginas que você tocou. O diff não mostra rótulo fora do lugar,
figura torta nem desenho que contradiz o texto — e o usuário já encontrou
vários desses defeitos em produção.

Como fazer:

1. Suba o site pronto: `npm run ver` (em segundo plano). Depois de corrigir
   uma figura, pare o servidor e rode `npm run ver` de novo. Não use
   `npm run start`: ele ocupa mais de 12 GB (seção Comandos).
2. Instale o Playwright sem tocar no `package.json` — `npm i --no-save playwright`
   — e capture as figuras, uma imagem por figura:
   `node scripts/capturar-figuras.js <pasta-fora-do-repo> matematica/geometria/angulos matematica/geometria/triangulos`.
   O `index.txt` da pasta liga cada imagem à legenda. Componente interativo
   (`data-explorer`) sai inteiro, com o painel de números. Animações saem no
   quadro final (o script pede “menos movimento” ao navegador); para ver
   quadros do meio, rode de novo com `MOTION=play WAIT=600` e com outro `WAIT`.
   O script também junta as imagens em pranchas de oito (`prancha-NN.png`),
   para a primeira passada, e captura estados que só aparecem depois de um
   clique ou de um deslizante movido, com `CLIQUES=<arquivo.json>` (o formato
   está no comentário do script).
3. Abra **cada** imagem e confira:
   - rótulo junto do elemento a que se refere, sem cobrir linha nem outro rótulo,
     sem corte na borda;
   - lado que deveria ser horizontal ou vertical está mesmo; ângulo reto é reto;
   - números, ângulos e proporções desenhados batem com o texto e a legenda —
     confira as coordenadas com `python3` (ângulos com `atan2`), não a olho;
   - arco do ângulo do lado certo;
   - tema escuro (`THEME=dark`) quando a figura usa cor, e celular (`WIDTH=390`)
     quando ela é larga;
   - numa animação, o quadro final é a figura que ensina, e nenhum quadro do
     meio pode ter rótulo atravessando o desenho.
4. Corrija nas props da figura (`labelRadius`, `offset`, `anchor`, `padding`,
   coordenadas), capture de novo e olhe outra vez.

Armadilhas conhecidas do `GeoFigure`: num ângulo de exatamente 180° o rótulo
cai em cima do vértice — use um rótulo solto (`labels`); `padding` baixo corta
o rótulo na borda; acento combinado na legenda (como “B̂”) sai deslocado.

## Antes de concluir

Toda entrega passa por esta lista:

- [ ] `npm run build` passa sem erro;
- [ ] página nova está na barra lateral da trilha (`sidebars/`), com o id
      **sem** prefixo numérico;
- [ ] links relativos resolvem, e a numeração `2.x` está coerente;
- [ ] fórmulas renderizam (confira no `npm run ver`, não só no código-fonte);
- [ ] nenhum servidor do site ficou rodando (`pgrep -fl docusaurus` vazio);
- [ ] cada figura das páginas tocadas foi capturada com
      `scripts/capturar-figuras.js` e conferida com os olhos (seção acima);
- [ ] valores em reais escritos como `R\$`;
- [ ] todas as contas e o gabarito conferidos por cálculo;
- [ ] numa página com código, `scripts/conferir-codigo.py` passou sem falha;
- [ ] acentuação completa no texto que você escreveu;
- [ ] o checklist didático da skill `tutor-matematica` foi aplicado, e, numa
      página de deep learning, também o da `tutor-deep-learning`.

Mensagens de commit em português, no imperativo, descrevendo o ganho pedagógico:
`Melhora a didática da lição de múltiplos, divisores e primos`.
