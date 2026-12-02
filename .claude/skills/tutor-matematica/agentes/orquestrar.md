# Escrever um bloco de lições com agentes

Para um bloco de quatro ou mais lições (um capítulo, um curso como o
Cálculo 2). O orquestrador é você, na conversa principal: planeja, lança os
agentes, guarda a coerência entre as lições e fecha o bloco. Os agentes
seguem dois arquivos desta pasta:

- [regras-autor.md](regras-autor.md): quem escreve uma lição;
- [regras-revisao.md](regras-revisao.md): o revisor novo de cada lição.

Cada regra daqui já custou um defeito ou muitos tokens num bloco anterior.

## Antes de lançar o primeiro agente

1. **Plano aprovado** em `planos/<bloco>.md`, com: a tabela de arquivos
   (`NN-slug`) e números de lição; a notação nova; os pré-requisitos com o
   número de cada lição citada, conferido na barra lateral; e um bloco por
   lição (ideia central, motivador, o que reativar, **pontos de precisão**).
2. **Conversa nova para escrever.** A cada aviso de agente, o orquestrador
   relê a conversa inteira; uma conversa que já tem o plano, discussões e
   20 lições fica cara a cada aviso. Se a conversa em que o plano nasceu
   ficou longa, pare e proponha ao usuário abrir outra com o pedido
   “escreva o bloco de `planos/<bloco>.md` seguindo
   `.claude/skills/tutor-matematica/agentes/orquestrar.md`”. Num bloco muito
   grande, uma conversa por metade do bloco.
3. **Pasta de trabalho** no scratchpad, `AG=<scratchpad>/<bloco>`, com:
   - `$AG/venv` com numpy e sympy (o `.venv` do repositório não tem sympy):
     `python3 -m venv $AG/venv && $AG/venv/bin/pip install numpy sympy`;
   - `$AG/fatos.md`, os fatos já fixados (abaixo), começando com os números
     das lições de outros capítulos que o bloco cita;
   - `$AG/readme/`, onde cada agente deixa a entrada do README dos
     componentes que criou;
   - `$AG/livros/`, com os livros de referência da área do bloco já
     baixados e com o texto extraído (seção Preparo de
     [referencias.md](referencias.md)).
4. **Barra lateral e links:** acrescente a categoria do bloco em
   `sidebars/<trilha>.js` só com as páginas que já existem (um filtro
   temporário por `fs.existsSync`) e ponha `onBrokenLinks: 'warn'` enquanto o
   bloco é escrito. Ao fim, lista estática e `'throw'` de volta.

## Durante a escrita

- **No máximo 4 agentes ao mesmo tempo**, em fila contínua (lançar o próximo
  assim que um termina). Com 7, a API derrubou todos juntos.
- **`general-purpose`, não `fork`**: o fork herda o contexto do orquestrador,
  que já é grande.
- **Componentes-base primeiro**, num agente só, quando várias lições vão
  desenhar o mesmo tipo de figura (superfície, mapa de curvas de nível).
  Lições que não dependem deles começam junto.
- **Prompt do autor curto:** “Leia
  `.claude/skills/tutor-matematica/agentes/regras-autor.md`, com
  `AG=<pasta>`. Escreva a lição X.Y (arquivo `NN-slug`). Seu nome é `lNN`,
  sua porta é `34NN`.” e o que for específico da lição. As regras comuns ficam
  no arquivo, nunca repetidas no prompt.
- **Fatos já fixados:** quando uma lição fica pronta, leia o relatório e
  acrescente a `$AG/fatos.md` o que ela promete das vizinhas, os números e
  exemplos que outras vão retomar e as correções. Mande mensagem a um autor
  em andamento só quando um fato novo muda a lição dele.
- **Revisor novo por lição**, logo que o autor termina: `general-purpose`
  com `model: sonnet`, prompt “Leia
  `.claude/skills/tutor-matematica/agentes/regras-revisao.md`, com
  `AG=<pasta>`. Revise a lição X.Y. Seu nome é `rNN`, sua porta é `35NN`.”
  e os pontos de precisão específicos do assunto, mais os livros e capítulos
  de referência que servem para a lição ([referencias.md](referencias.md)).
  O revisor novo achou erro em quase toda lição de todos os blocos: não
  pule esta etapa.
- **Mensagens ao usuário só nos marcos** (onda lançada, metade do bloco,
  bloco pronto), não a cada agente.
- **Limite de uso da conta:** os arquivos em disco ficam; retome cada agente
  interrompido com `SendMessage`, que continua de onde parou.
- **Agente travado:** se o `.jsonl` dele em `subagents/` não muda há 15
  minutos, `TaskStop` e um agente novo “assuma a lição X a partir do que está
  em disco”.

## Ao fechar o bloco

1. Junte `$AG/readme/*.md` em `src/components/README.md` (a entrada no fim e
   uma linha na tabela “Qual usar”).
2. Barra lateral estática, `onBrokenLinks: 'throw'` e `npm run build`
   completo; conte `katex-error` no HTML gerado das páginas do bloco.
3. **Costura:** o roteiro do capítulo e da trilha, as lições anteriores que
   prometiam o assunto, o roteiro do deep learning (que lista a matemática de
   cada parte), e o `CLAUDE.md`/`AGENTS.md` (seções Estrutura e Notação).
   Cabe num agente Sonnet com a lista de arquivos.
4. **Referências cruzadas e numeração:** confira contra a barra lateral os
   números citados entre lições escritas ou revisadas por agentes diferentes.
   Dois revisores já desfizeram a promessa um do outro.
5. Conferência visual das figuras mexidas depois da revisão (seção
   Conferência das figuras do `CLAUDE.md`).
6. Commit e push só quando o usuário pedir: push na `main` é deploy.

## Custo de referência

Medido no Cálculo 2, com estas regras: autor cerca de 290 mil tokens por
lição, revisor Sonnet cerca de 140 mil. Um autor muito acima disso costuma
estar chamando subagente, repetindo a mesma conta em várias seções ou abrindo
cada figura inteira em vez das pranchas.

O custo se controla no trabalho do agente, nunca no tamanho da lição: não
peça a autor nem a revisor que corte “até caber” num número de linhas. No
Cálculo 3, um teto de 1 200 linhas nas regras e um pedido de corte do
orquestrador tiraram de duas lições uma “Previsão”, perguntas de
verificação e parte da revisão curta.
