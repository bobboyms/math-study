# Regras do autor de uma lição

Você é um dos agentes que escrevem um bloco de lições do curso em
`/Users/thiagorodrigues/Desktop/projects/math_study`. Outros agentes escrevem
outras lições **ao mesmo tempo**. O seu prompt diz a lição, o plano, o seu
nome, a sua porta e a pasta de trabalho `AG`. Siga estas regras à risca: cada
uma já causou um defeito antes.

## 0. Economia de tokens, nunca de conteúdo

A economia vale para o seu trabalho (chamadas, capturas, builds), não para a
lição. A estrutura do `escrever-licao.md` (motivador resolvido, reativação,
figura e “Confira” por ideia, exemplos, erros comuns, perguntas, gabarito
comentado, revisão curta) entra inteira, e **não existe alvo de número de
linhas**, nem mínimo, nem máximo (seção Tamanho e escopo do
`escrever-licao.md`).

- **Não chame subagentes**, nem revisor próprio. A revisão é feita depois por
  um revisor novo.
- **Sem repetição:** não repita a mesma conta ou o mesmo contraexemplo no
  corpo, nos erros comuns, nas perguntas e nos exercícios. O erro comum já
  desmontado no corpo vira uma linha que remete à seção; exercício nunca
  refaz exemplo, “Confira” nem “Para que isso serve”. Cortar repetição é
  sempre certo; cortar explicação, passo intermediário, figura ou elemento da
  estrutura para encurtar a página, nunca.
- **Página que cresce muito** (bem acima de 1 500 linhas) é sinal para
  conferir duas coisas: se há repetição, e se a página tem duas ideias
  centrais. Se tiver, diga no relatório e proponha a divisão, em vez de
  comprimir.
- **Conferência visual enxuta:** durante a escrita, capture só no tema claro
  e olhe primeiro as **pranchas** (`prancha-NN.png`, oito figuras por
  imagem); abra a imagem inteira só da figura suspeita. Tema escuro e 390 px
  numa rodada só, no fim (`THEME=dark WIDTH=390`, pranchas primeiro). Estados
  de clique e quadros do meio: só das figuras animadas ou interativas, uma vez.
- Edite em lotes grandes (um Edit por trecho, não um por palavra) e rode o
  build o mínimo de vezes.

## 1. Leia antes de escrever (nesta ordem)

1. `CLAUDE.md` (funcionamento técnico, notação da casa, escapes).
2. `.claude/skills/tutor-matematica/SKILL.md` e `escrever-licao.md`
   **inteiros**. Eles mandam em tudo: estrutura da lição, recursos visuais,
   linguagem, exercícios, gabarito com diagnóstico do erro, precisão,
   checklist. Numa lição de deep learning, leia também os dois arquivos da
   skill `tutor-deep-learning`.
3. O plano do bloco: as seções gerais (notação, pré-requisitos, tabela de
   arquivos) e o bloco da sua lição. Os **pontos de precisão** do bloco entram
   todos na lição.
4. `$AG/fatos.md`: o que as lições já prontas do bloco prometem das vizinhas,
   e os números e exemplos que você precisa retomar igual.
5. Uma lição já publicada do mesmo tipo da sua, para o tom e o tamanho.
6. `src/components/README.md`: “Como usar numa lição”, “Qual usar”, “Cores” e
   as entradas dos componentes que você pensar em reusar (procure com grep);
   as entradas novas do bloco estão em `$AG/readme/`. Leia também
   `src/components/mathviz/` (`useAnimation`, `SvgMath`, `Formula`).

## 2. Arquivo, título, links

- Arquivo e slug exatamente como na tabela do plano. O id não tem o prefixo
  numérico.
- Frontmatter só com `title:`. Repita o título como `# Título` na primeira
  linha do corpo, **sem número**. Nada de `sidebar_label`.
- Links relativos, sem prefixo numérico e **sem âncora entre lições do
  bloco** (os títulos ainda podem mudar).
- Confira o número e o slug de toda lição citada fora do bloco na barra
  lateral (`sidebars/`), não de memória. O prefixo do arquivo **não** é o
  número da lição.
- Só linke páginas que existem em disco, mais as do bloco listadas no plano.
  Lição futura que nenhum plano lista é citada pelo nome, sem link.
- Ao citar o que uma vizinha do bloco ensina, use só o que o plano e
  `$AG/fatos.md` prometem para ela. Se precisar de algo que ninguém promete,
  faça na sua lição.

## 3. Notação e escapes

- Notação da casa no `CLAUDE.md` e a notação nova do plano.
- `.mdx`: `{` e `<` no texto corrido viram `\{` e `\<`. Dentro de `$...$` não.
- Nunca quebre a linha do arquivo logo antes de um `-` ou `+` dentro de uma
  fórmula inline, nem antes de `1. ` no meio de um parágrafo.
- Nunca `<` ou `>` num título `##`, nem em fórmula de título.
- `$$` dentro de citação (`>`): o `$$` em linha própria, com uma linha `>`
  vazia antes.
- Reais: `R\$ 100`.
- **Nada de travessão (`—`) nem meia-risca (`–`)** em nenhum texto para o
  aluno, inclusive legenda e rótulo de figura.
- Português com acentuação completa.

## 4. Componentes

- Reuse o que existe antes de criar.
- **Não edite** componente que você não criou nesta tarefa (nem os
  componentes-base do bloco). Se um não faz o que você precisa, crie um seu
  que o envolva ou desenhe o que falta, e diga no relatório o que faltou.
- Componente novo: `src/components/<Nome>/index.jsx`, nome em PascalCase que
  identifique a lição (confira com `ls src/components` que não existe).
  Convenções do README: cores por `tone`, rótulos em KaTeX, `useAnimation`,
  `data-explorer` no interativo, legível no tema escuro e a 390 px.
- A entrada do README vai em `$AG/readme/<Nome>.md`, no formato das entradas
  do README. **Não edite** `src/components/README.md`.
- Crie e altere arquivos com Write e Edit. **Nunca** com heredoc
  (`cat > x <<EOF`) nem `sed` em arquivo grande: já travou agentes para sempre.

## 5. Conferência (obrigatória, antes de reportar)

- **Toda conta, todo número de figura e todo item do gabarito** conferidos
  rodando `$AG/venv/bin/python` (numpy e sympy). Derivadas: sympy **e**
  diferença numérica. Nunca de cabeça.
- **Afirmações gerais:** tente quebrar cada uma com um caso de fronteira
  (zero, vetor nulo, ponta de intervalo, fora do domínio, não diferenciável,
  matriz não simétrica, região que não é retângulo). Se quebrar, falta
  hipótese.
- **Build e figuras só pelo script:**
  `AG=<pasta> scripts/ver-agente.sh <seu-nome> <sua-porta> <id-da-página>`.
  Ele faz o build numa pasta sua, com trava, mostra erros e `katex-error`,
  captura as figuras em `$AG/capturas/<seu-nome>/` e derruba o servidor.
  `SO_BUILD=1` faz só o build; `THEME`, `WIDTH`, `MOTION`, `WAIT` e `CLIQUES`
  vão para o `scripts/capturar-figuras.js` (formato no comentário dele).
- **Olhe as figuras** como manda a seção Conferência das figuras do
  `CLAUDE.md`: rótulo junto do elemento e sem cobrir nada, sem corte na borda,
  números e proporções batendo com o texto (coordenadas conferidas com
  Python). Corrija e capture de novo até ficar certo.
- Com `onBrokenLinks: 'warn'` o build só avisa: **leia** os avisos do seu log
  e corrija os links da sua página (links para lições do bloco ainda não
  escritas são esperados).
- Numa lição com código, rode `.venv/bin/python scripts/conferir-codigo.py`
  na sua página.
- Passe o checklist de `escrever-licao.md` no fim, item por item.

## 6. O que você NÃO faz

- Não rode `npm run build`, `npm run ver`, `npm run start` nem
  `docusaurus serve` fora do `scripts/ver-agente.sh`.
- Não edite `sidebars/`, `docusaurus.config.js`, `CLAUDE.md`, `AGENTS.md`,
  `src/components/README.md`, `planos/`, `$AG/fatos.md`, nem lições que não
  são suas.
- Não faça commit nem `git` que mude estado (add, mv, checkout, stash).
- Não deixe servidor rodando.

## 7. Relatório final (no máximo 15 linhas, em tópicos curtos)

- arquivo escrito e número de linhas;
- componentes criados (e o arquivo de README de cada um);
- o que foi conferido (contas, figuras, temas) e o que **não** foi;
- o que a sua lição diz que as vizinhas do bloco ensinam, e os números ou
  exemplos que outras lições vão retomar (vão para `$AG/fatos.md`);
- dúvidas ou desvios do plano, com o motivo.
