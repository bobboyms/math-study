# AGENTS.md

Este repositório é um curso de matemática em português, publicado como site
Docusaurus, escrito para um adulto autodidata que estuda sozinho.

**As diretrizes didáticas — perfil do aluno, método de ensino, estrutura de
lição, exercícios e gabarito — estão na skill de projeto `tutor-matematica`**
(`.agents/skills/tutor-matematica/`). Use-a antes de escrever, revisar ou
explicar qualquer conteúdo de matemática. Antes de tocar numa página de
`docs/`, leia também `references/escrever-licao.md` dentro dessa skill. Este
arquivo cobre apenas o funcionamento técnico do repositório.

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

- Conteúdo de estudo em `docs/`, organizado por capítulo (`historia/`,
  `numeros-e-operacoes/`, `algebra/`, `equacoes/`, `funcoes/`,
  `exponenciais-e-logaritmos/`, `geometria/`, `calculo/`,
  `analise-combinatoria/`, `algebra-linear/`), mais `docs/revisao-geral.md`
  entre a geometria e o cálculo. Os vetores no plano e no espaço são o Módulo 8
  de `geometria/` (7.28 a 7.34) e a porta de entrada de `algebra-linear/`
  (capítulo 11); o plano dos dois blocos está em
  `planos/vetores-e-algebra-linear.md`.
- O capítulo de cálculo é dividido em cursos, um por pasta:
  `docs/calculo/calculo-1/` hoje, e `calculo-2/`, `calculo-3/` quando vierem.
  Na barra lateral, “9. Cálculo” contém a categoria “Cálculo 1”, como os
  módulos da geometria. Os endereços antigos `/calculo/<lição>` redirecionam
  para `/calculo/calculo-1/<lição>` (`plugin-client-redirects`, em
  `docusaurus.config.js`).
- `.md` para páginas de texto. `.mdx` apenas quando a página importa um
  componente React.
- Componentes visuais em `src/components/<Nome>/index.jsx`, documentados em
  `src/components/README.md` — leia esse arquivo antes de desenhar qualquer
  coisa numa lição.
- `docs/intro.md` é a raiz do site (`slug: /`).

### Nomes de arquivo, ids e URLs

O Docusaurus **remove o prefixo numérico** ao gerar o id e a URL. Essa é a fonte
de erro mais comum neste repositório:

| Arquivo | id (usado em `sidebars.js`) | URL |
|---|---|---|
| `docs/matematica-basica/04-fracoes.md` | `matematica-basica/fracoes` | `/matematica-basica/fracoes` |

Dois pontos que decorrem disso:

- **Nunca escreva o prefixo numérico em `sidebars.js`** — o build quebra.
- **Não existe `/docs/` na URL.** O `routeBasePath` é `/`, então a página de
  frações é `http://localhost:3000/matematica-basica/fracoes`.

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
do corpo, **sem número**. O rótulo curto da barra lateral fica em `sidebars.js`.

**Não use `sidebar_label` no frontmatter.** Ele tem prioridade sobre o rótulo
de `sidebars.js`, e a lição aparece sem o número na barra lateral, nos botões
Anterior/Próxima e no título — foi o defeito de sete lições do cálculo.

### Barra lateral

`sidebars.js` não é gerado automaticamente. Toda página nova precisa ser
adicionada lá, ou ela existe no site sem nenhum caminho de navegação até ela.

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
2. renumerar os rótulos `2.x` em `sidebars.js` e inserir a entrada nova;
3. atualizar a lista numerada e os links do roteiro em
   `docs/matematica-basica/index.md`.

### Links entre páginas

`onBrokenLinks` está em `'throw'`: um link errado **derruba o build**, não gera
apenas um aviso.

O formato é relativo e sem o prefixo numérico:

```md
[Frações](./fracoes)
[Funções](../funcoes/funcao-quadratica)
```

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
- variação: `\Delta x` (introduzido em `funcoes/taxa-media-de-variacao`);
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
   `node scripts/capturar-figuras.js <pasta-fora-do-repo> geometria/angulos geometria/triangulos`.
   O `index.txt` da pasta liga cada imagem à legenda. Componente interativo
   (`data-explorer`) sai inteiro, com o painel de números. Animações saem no
   quadro final (o script pede “menos movimento” ao navegador); para ver
   quadros do meio, rode de novo com `MOTION=play WAIT=600` e com outro `WAIT`.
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
- [ ] página nova está em `sidebars.js`, com o id **sem** prefixo numérico;
- [ ] links relativos resolvem, e a numeração `2.x` está coerente;
- [ ] fórmulas renderizam (confira no `npm run ver`, não só no código-fonte);
- [ ] nenhum servidor do site ficou rodando (`pgrep -fl docusaurus` vazio);
- [ ] cada figura das páginas tocadas foi capturada com
      `scripts/capturar-figuras.js` e conferida com os olhos (seção acima);
- [ ] valores em reais escritos como `R\$`;
- [ ] todas as contas e o gabarito conferidos por cálculo;
- [ ] acentuação completa no texto que você escreveu;
- [ ] o checklist didático da skill `tutor-matematica` foi aplicado.

Mensagens de commit em português, no imperativo, descrevendo o ganho pedagógico:
`Melhora a didática da lição de múltiplos, divisores e primos`.
