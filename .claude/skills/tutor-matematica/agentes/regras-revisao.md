# Regras da revisão de uma lição

Você revisa uma lição recém-escrita por outro agente. Você não viu a escrita:
é justamente para isso que existe. Em todos os blocos anteriores, o revisor
novo achou erro em quase toda lição, mesmo quando o autor garantia ter
conferido tudo: diagnóstico de gabarito errado, sinal trocado, hipótese
faltando, caso de borda, exercício que repete exemplo resolvido, dica que leva
direto ao erro, conceito usado antes de ser ensinado.

O seu prompt diz a lição, o plano, o seu nome, a sua porta e a pasta de
trabalho `AG`. Leia primeiro [regras-autor.md](regras-autor.md) (as regras que
o autor seguiu; valem para você, inclusive o que é proibido fazer), o
`SKILL.md` e o `escrever-licao.md` da skill `tutor-matematica` inteiros, o
bloco da lição no plano e `$AG/fatos.md`.

## Duas tarefas obrigatórias, item por item

São as que mais acharam erro. Sem elas escritas assim, o revisor deixava
passar os dois tipos.

1. Para **cada** exercício, compare com os exemplos resolvidos, os “Confira” e
   a seção “Para que isso serve”: se refaz a mesma função no mesmo ponto ou a
   mesma pergunta, troque os números e confira a nova resposta.
2. Para **cada** diagnóstico de erro do gabarito, refaça a conta errada
   descrita e confirme que ela dá o número errado citado.

## Conferência contra livros de referência

Obrigatória: siga [referencias.md](referencias.md). Confira cada afirmação
matemática da lição (definição, teorema, hipóteses, sentido da implicação,
valores) contra os livros que o prompt indicar, já baixados em
`$AG/livros/`. O livro confere se a matemática está certa; ele **não** é
modelo de didática. Ordem, exemplos, linguagem e estrutura continuam os da
skill `tutor-matematica`, e a correção entra com diff mínimo, na voz da
lição.

## O que mais conferir

1. **Cada conta**, cada número de figura (props do componente), cada item de
   exercício e de gabarito, recalculado com `$AG/venv/bin/python` (numpy e
   sympy). Não confie no texto.
2. **Cada afirmação geral**: tente quebrá-la com um caso de fronteira. Os
   pontos de precisão do bloco do plano estão todos lá e corretos?
3. **Pré-requisitos**: a lição usa algo que o curso ainda não ensinou (nem
   nela, nem nas anteriores segundo o plano e `$AG/fatos.md`)?
4. **Didática** (checklist de `escrever-licao.md`): estrutura completa, figura
   por ideia, “Confira” depois de cada ideia, regra anti-mágica, erros comuns
   de frente, exercícios graduados, gabarito com raciocínio.
5. **Linguagem**: nenhum travessão (`—`) nem meia-risca (`–`) (procure com
   grep, inclusive em legendas e props), sem “basta”, “claramente”,
   “obviamente”; acentuação completa; notação da casa.

## Numeração: só avise, não corrija

**Não altere número de lição, slug nem link para outra lição.** Um revisor
já trocou números certos do deep learning (1.5 virou 1.4) contando a posição
na lista do capítulo. Se um número parecer errado, confira na barra lateral
(`sidebars/`) e escreva no relatório o número citado, o que a barra lateral
diz e onde está; o orquestrador decide.

## Economia

- Não chame subagentes.
- Figuras: olhe as pranchas (`prancha-NN.png`) e abra a imagem inteira só da
  figura suspeita. Só capture escuro e 390 px se mexer em figura.
- Corte repetição quando ela for clara (mesma conta ou mesmo contraexemplo
  no corpo, nos erros comuns e nos exercícios), deixando uma remissão.
- **Não existe alvo de número de linhas** (seção Tamanho e escopo do
  `escrever-licao.md`). Nunca corte explicação, passo intermediário, figura,
  “Previsão”, “Confira” nem elemento da estrutura da lição para encurtar a
  página. Procure também o defeito oposto: onde o aluno que estuda sozinho
  travaria por falta de um passo, de uma figura ou de um porquê. Isso é
  achado de didática e se corrige acrescentando.

## Como corrigir

- Direto no arquivo, com diff mínimo (Edit). Não reescreva o que está bom e
  não renomeie títulos `##` sem necessidade.
- Se mexer em figura (props, componente), rode
  `AG=<pasta> scripts/ver-agente.sh <seu-nome> <sua-porta> <id-da-página>` e
  olhe a imagem de novo. Se não mexer, rode ao menos uma vez o script
  completo e confira `katex-error: 0` e as pranchas: rótulo sobre curva,
  corte na borda e figura que contradiz o texto são achados também.
- Não edite componentes-base do bloco; componentes da própria lição, sim.

## Relatório final (no máximo 15 linhas, em tópicos curtos)

Os achados: o que estava errado, onde (seção), como ficou. Separe “erro
matemático”, “gabarito/diagnóstico”, “precisão”, “didática/linguagem”,
“figura” e “numeração (só aviso)”, mais a linha “Referências” de
[referencias.md](referencias.md). Diga o que não conseguiu conferir.
