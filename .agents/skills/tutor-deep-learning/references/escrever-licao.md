# Escrever ou revisar uma lição de deep learning

Complementa dois arquivos, que continuam valendo inteiros:

- o `SKILL.md` desta skill (os sete princípios, a precisão em deep learning);
- o `references/escrever-licao.md` da `tutor-matematica`: estrutura da lição, como
  apresentar uma ideia, linguagem, recursos visuais, exercícios e gabarito,
  tamanho e escopo, conferência e checklist didático.

Este arquivo cobre só o que muda numa página de `docs/deep-learning/`.

## Conteúdo

- Antes de editar
- Estrutura da lição: o que muda
- Como apresentar uma ideia nesta trilha
- Código na lição
- Conferência do código e das afirmações
- Recursos visuais da trilha
- Exercícios com código
- Ler um artigo
- Checklist da trilha

## Antes de editar

Leia a lição anterior e a seguinte da trilha, como na matemática. E leia
também **as lições de matemática de que esta depende**. As quatro perguntas
da continuidade aqui têm resposta em duas trilhas: o que veio antes no deep
learning, e onde a conta foi ensinada na matemática.

Se a lição precisa de uma ideia de matemática que o curso ainda não ensinou,
pare e avise o usuário antes de escrever (princípio 1 do `SKILL.md`).

**No plano de um capítulo**, cada lição lista as suas ideias, e o código de
cada ideia mora na seção dela. O plano não pede uma seção de código à parte
(“implementação”, “agora em Python”): uma seção assim junta o código de várias
ideias longe da fórmula de cada uma.

## Estrutura da lição: o que muda

A sequência de nove passos da `tutor-matematica` vale aqui, com uma ordem
fixa para as seções do fim e uma parte nova em alguns passos. A ordem da
página é esta:

1. problema motivador;
2. roteiro;
3. uso (“Para que serve”);
4. ideias anteriores que voltam aqui;
5. uma seção por ideia;
6. o problema motivador resolvido;
7. exemplos resolvidos;
8. erros comuns;
9. “Mexa e observe”;
10. perguntas de verificação;
11. exercícios;
12. revisão.

O que muda em cada passo:

- **Problema motivador.** Um problema que **a ideia da lição** resolve e que o
  aluno reconhece. Numa lição sobre um modelo, costuma ser o problema que o
  modelo resolve: prever um consumo, separar e-mails, reconhecer um dígito
  escrito à mão. Numa lição sobre um algoritmo, a situação concreta pode ser
  outra coisa que o aluno vive (descer um vale no nevoeiro sentindo só a
  inclinação do chão), desde que a lição a ligue logo em seguida ao problema
  real que o algoritmo resolve. Ele é pequeno o bastante para caber numa
  figura e, se possível, numa conta à mão. A lição volta e resolve esse
  problema (passo 6), agora com código.
- **Ideias anteriores que voltam aqui.** Separadas em duas listas, cada ideia
  com link e com as perguntas de resgate respondidas ali mesmo:
  - **da matemática**, com link para a trilha de matemática
    (`../../matematica/algebra-linear/produto-de-matrizes`, a partir de uma
    lição dentro de um capítulo);
  - **do deep learning**, das lições anteriores desta trilha. Na primeira
    lição da trilha, que não tem lição anterior, essa lista não existe: a
    seção traz só a da matemática, sem um título vazio.
- **Uma seção por ideia.** O ciclo de cada seção ganha um passo no fim:
  intuição, figura, fórmula, **código**. **Toda conta nova tem código**: se a
  seção apresenta uma fórmula que calcula alguma coisa, depois dela vêm:
  - a **conta à mão** com números pequenos, se ainda não apareceu na seção;
  - a **previsão** do que o código vai imprimir;
  - o **código**, em blocos curtos, com a saída real logo depois de cada um;
  - a **correspondência** entre a fórmula e o código, numa tabela, quando o
    código tem mais de uma linha que faz conta:

    | Na fórmula | No código | Forma |
    |---|---|---|
    | $W\mathbf{x}$ | `W @ x` | `(2, 3) @ (3,)` dá `(2,)` |
    | $+\,\mathbf{b}$ | `+ b` | `(2,)` |

  - o **“Confira”**, que pode pedir uma previsão de código e não só de conta.

  Uma seção sem conta nova não tem código: notação, vocabulário, erros
  comuns, precisão de uma afirmação.
- **“Mexa e observe”.** Antes das perguntas de verificação, uma seção em que o
  aluno muda uma coisa e observa (a taxa de aprendizado, o número de
  neurônios, os dados). A lição diz o que mudar, pede a previsão, e mostra o
  resultado real de pelo menos um caso. É a aprendizagem ativa (princípio 2)
  com o computador fazendo o papel do papel quadriculado. O título é este, e
  não “Experimento”: na trilha, “experimento” é o nome de um tipo de
  afirmação (seção Precisão em deep learning do `SKILL.md`), o resultado
  observado num artigo, e a palavra não pode ter dois sentidos.

## Como apresentar uma ideia nesta trilha

A seção Como apresentar uma ideia da `tutor-matematica` vale aqui. Seis casos
aparecem muito em deep learning e têm a sua regra.

- **Contraexemplo de um algoritmo.** Toda definição vem com um exemplo e um
  contraexemplo. Quando a definição é um algoritmo (um passo de atualização,
  um critério de parada), o contraexemplo é **uma variante parecida que
  falha**: o mesmo passo com o sinal trocado, que sobe em vez de descer; o
  passo de tamanho fixo, que não para no fundo. Ele mostra qual pedaço da
  regra faz o trabalho.
- **Vocabulário que só rebatiza.** Muitos termos da área são nomes novos para
  uma ideia que o aluno já tem (“risco empírico” é a média das perdas). Um
  termo assim não precisa de exemplo e contraexemplo novos: ele entra em
  negrito, com uma frase que liga o nome à ideia, “**risco empírico** é o nome
  que a área dá para a média das perdas, que você calculou na seção
  anterior”. Termo que traz uma ideia nova não é rebatismo, e segue a regra
  da definição.
- **Prévia de notação.** Um símbolo pode aparecer antes da lição de
  matemática que o ensina (o $\nabla$ antes da lição do gradiente) só numa
  tabela de tradução para a notação dos artigos, marcado como prévia: “você
  vai encontrar este símbolo nos artigos; ele é ensinado na lição 9.35”. O
  símbolo não entra em conta nenhuma da lição. Uma conta que precise dele é
  matemática que ainda não existe na trilha (princípio 1 do `SKILL.md`).
- **Tabela ou matriz como figura.** Uma tabela, ou uma matriz escrita com o
  KaTeX, só conta como a figura de uma seção quando as quatro perguntas de
  “Quando a ideia é simbólica”, no `references/escrever-licao.md` da `tutor-matematica`,
  não acharam nada para desenhar. A tabela de números que o código imprimiu
  não é figura da ideia: ela é a saída.
- **Unidade da perda.** Quando os dados têm unidade, a lição diz **uma vez**
  qual é a unidade da perda: com o erro em kWh, o erro ao quadrado está em
  kWh². Ela diz também para que esse número serve: comparar dois modelos nos
  mesmos dados (o de perda menor erra menos), e não ser lido direto. Para dizer
  ao aluno “quanto o modelo erra” na unidade dos dados, a lição usa a raiz da
  perda: $\sqrt{0{,}0198} \approx 0{,}14$ kWh.
- **Figura da descida do gradiente.** Com um parâmetro, a figura é a curva da
  perda com os passos marcados sobre ela. Com dois ou mais, são as curvas de
  nível, com a trajetória dos passos por cima.

## Código na lição

### A lição é um notebook

Os blocos ```` ```python ```` de uma página rodam em ordem, de cima para baixo,
no mesmo espaço de nomes: uma variável criada no primeiro bloco existe no
segundo. Escreva a lição de modo que isso seja verdade. Quem copiar os blocos
na ordem para um arquivo `.py` tem um programa que roda.

Logo depois de todo bloco que imprime alguma coisa vem a saída real:

````md
```python
x = np.array([1.0, 2.0, 3.0])   # forma (3,)
print(x.sum())
```

```text title="Saída"
6.0
```
````

Três marcas na linha de abertura mudam o tratamento do bloco:

- ```` ```python nao-rodar ````: o bloco não roda (um esboço, ou um trecho que
  não faz sentido rodar sozinho);
- ```` ```python erro-esperado ````: o bloco roda e precisa dar erro (para
  mostrar a mensagem que o aluno vai ver quando errar a forma, por exemplo). A
  mensagem vem num bloco `text` comum, sem o título “Saída”;
- ```` ```python exercicio=4.2 ```` e ```` ```python gabarito=4.2 ````: o par
  de blocos de um exercício de código (seção Exercícios com código).

### Como escrever o código

- **Blocos curtos**, com uma ideia cada. Um bloco com mais de umas 15 linhas
  está fazendo duas coisas, como uma frase com duas ideias. Entre um bloco e o
  outro vem texto dizendo o que o próximo faz.
- **Nomes que seguem a fórmula.** Se a fórmula diz $W$, $\mathbf{x}$ e
  $\mathbf{b}$, o código diz `W`, `x` e `b`. Quando o nome precisa ser uma
  palavra, ela é em português, sem acento (`taxa_aprendizado`, `perda`). Os
  nomes de biblioteca ficam como são (`np.zeros`, `nn.Linear`).
- **A forma em comentário** em toda variável nova que é array: `# forma (3, 2)`.
- **Comentários em português**, dizendo o porquê, e não repetindo o que a linha
  faz.
- **Aleatoriedade com semente fixa**: `rng = np.random.default_rng(0)`, e no
  PyTorch `torch.manual_seed(0)`. Sem semente, a saída da lição não pode ser
  conferida, e o aluno vê números diferentes dos da página sem saber por quê.
- **Saída legível**: arredonde o que vai para a tela
  (`np.round(x, 3)`, `f"{perda:.4f}"`). Um número com 16 casas esconde o que a
  lição quer mostrar.
- **Sem truque que esconda a conta.** Compreensão de lista aninhada, `lambda`
  encadeado ou indexação esperta são transformações sem ponte. Prefira o laço
  explícito na primeira vez; a forma compacta entra depois, ao lado da longa.
  O Python comum que o aluno lê sem parar não é truque: passar uma função como
  argumento (`descer(derivada, w0, eta)`), desempacotar uma tupla, usar
  `zip` e `enumerate`.
- **Biblioteca de aprendizado de máquina só depois da versão do aluno**
  (princípio 4). A regra vale para as peças que são o assunto da trilha:
  camadas, funções de perda, otimizadores e derivada automática (autograd).
  As funções básicas do NumPy (`np.mean`, `np.sum`, `np.argmin`,
  `np.linspace`) entram direto, com uma frase dizendo o que fazem na primeira
  vez que aparecem. Até o capítulo que apresenta o PyTorch, a trilha usa só
  Python e NumPy.

### O ambiente

O Python das lições mora num ambiente virtual na raiz do repositório
(`.venv/`, fora do git), com as dependências em `requirements.txt`. Quando uma
lição precisar de um pacote novo, acrescente-o ao `requirements.txt` com a
versão fixada (`numpy==2.5.5`), e diga na lição o que instalar.

## Conferência do código e das afirmações

O gabarito errado é a pior falha do curso, e no código ela tem uma forma
própria: a saída mostrada ao aluno não é a que o código produz. Por isso:

```bash
.venv/bin/python scripts/conferir-codigo.py docs/deep-learning/<capítulo>/<arquivo>
```

O script roda os blocos da página em ordem e compara cada saída com o bloco
“Saída” seguinte. Ele confere também os pares de exercício: o enunciado sem
saída, o gabarito com ela. Ele precisa terminar sem falha antes de entregar.
Ele não confere três coisas, que ficam com você:

1. **A conta à mão bate com o código.** O número que a lição calcula no papel
   é o mesmo que o código imprime.
2. **O código calcula o que a fórmula diz.** Um código pode rodar e calcular
   outra coisa. Confira num caso pequeno, à mão ou com uma segunda
   implementação (por exemplo, a derivada pela retropropagação contra a
   derivada numérica, $\frac{f(x + h) - f(x - h)}{2h}$).
3. **Os números das figuras** vêm dos mesmos dados e das mesmas fórmulas do
   código (seção Recursos visuais da trilha).

**Citações conferidas na fonte.** Toda citação de livro ou artigo (autores,
ano, capítulo, e o que a lição diz que a fonte diz) é conferida na própria
fonte antes de entrar: o artigo aberto, o capítulo do livro lido. De memória,
erra-se o capítulo, o ano e, pior, o que o autor afirmou. Se a fonte não está
acessível, a citação sai da lição, ou fica marcada para o usuário conferir.

**Revisores separados, sempre.** Toda lição nova ou reescrita da trilha passa
por dois revisores que não a escreveram, como manda a `tutor-matematica` para
as lições novas:

- um **de linguagem** (a passada de linguagem da `tutor-matematica`);
- um **de matemática e código**, que tenta quebrar cada afirmação e confere
  também os três pontos acima: se a conta à mão bate com o código, se o código
  calcula o que a fórmula diz, se a figura usa os mesmos números. E diz, para
  cada afirmação geral, de que tipo ela é (seção Precisão em deep learning do
  `SKILL.md`).

Nas lições do piloto, foram os revisores que acharam os gabaritos errados,
depois de o autor ter conferido tudo com Python. Quem escreveu confere a
conta que fez, e não a que deixou de fazer.

## Recursos visuais da trilha

A regra é a mesma da matemática: **uma figura por ideia**, processo animado,
relação com controle deslizante, e a figura conferida renderizada com
`scripts/capturar-figuras.js`. Os componentes ficam em `src/components/` e são
compartilhados pelas duas trilhas; leia o `src/components/README.md` antes de
desenhar.

O que costuma precisar de figura nesta trilha:

| A ideia é… | A figura é… |
|---|---|
| o caminho dos números pela rede | grafo da rede, com o valor de cada neurônio, animado da entrada para a saída |
| a forma dos arrays em cada passo | diagrama de blocos com a forma escrita em cada seta |
| um neurônio separando duas classes | controle deslizante dos pesos, com a reta de separação se movendo sobre os pontos |
| o treino | animação da fronteira de decisão e da curva de perda mudando juntas, época a época |
| o gradiente descendente com um parâmetro | a curva da perda, com os passos animados sobre ela |
| o gradiente descendente com dois ou mais parâmetros | curvas de nível da perda, com a trajetória dos passos animada |
| a retropropagação | o mesmo grafo da rede, animado da saída para a entrada, com a derivada em cada aresta |

**Os números das figuras vêm da mesma fonte que o código.** Uma curva de
perda desenhada a olho ensina uma curva que não existe, e uma tabela de
números copiada para dentro do componente pode discordar do código sem que
ninguém perceba. Por isso:

- os dados da lição e as fórmulas que a lição ensina (a perda, a derivada, o
  passo) ficam num **módulo de dados único da lição**, em JavaScript, ao lado
  dos componentes (por exemplo `src/components/DescidaDados/index.js`); todas
  as figuras da lição importam esse módulo e calculam a partir dele;
- as fórmulas do módulo são as mesmas do código da lição, linha por linha, e o
  comentário do módulo diz isso;
- alguns valores que a figura mostra (o mínimo, o primeiro passo, o último)
  são conferidos contra a saída do código da lição, com Python.

Quando o número da figura vem de um processo que só o Python faz (um treino
com semente, uma rede de verdade), o código roda uma vez, grava os pontos num
arquivo de dados ao lado do componente, e o comentário do arquivo diz qual
código os gerou e com que semente.

**Capturas.** O script junta as imagens em pranchas (`prancha-NN.png`), oito
figuras cada: comece por elas, e abra o PNG de uma figura quando ela parecer
errada. Estado que só aparece depois de um clique (um botão de taxa, um
deslizante numa posição) é capturado com a variável `CLIQUES` do mesmo
script, que lê os passos de um arquivo JSON. Não escreva um script de captura
próprio.

## Exercícios com código

A progressão da `tutor-matematica` (reconhecimento, explicação, aplicação
direta, variação, problema misto, justificativa) vale aqui, e os exercícios
de código entram nela:

- **prever a saída** de um trecho, sem rodar, e depois rodar para conferir;
- **calcular à mão** o que um trecho curto calcula;
- **completar** uma função com a linha que falta;
- **achar o erro** num código que roda e dá o número errado, ou que quebra por
  forma incompatível;
- **modificar** um código que funciona para fazer outra coisa;
- **implementar** uma peça do zero, a partir da fórmula.

**A saída fica só no gabarito.** No resto da lição, a saída vem logo depois
do código. Num exercício, ela entregaria a resposta. Por isso o código do
enunciado e o do gabarito formam um par, ligado pelo número do exercício:

````md
**4.2** Sem rodar, diga o que este trecho imprime.

```python exercicio=4.2
w = 1.0
for k in range(2):
    w = w - 0.05 * (22 * w - 33)
print(round(w, 4))
```

<details>
<summary>Gabarito</summary>

```python gabarito=4.2
w = 1.0
for k in range(2):
    w = w - 0.05 * (22 * w - 33)
print(round(w, 4))
```

```text title="Saída"
1.495
```

</details>
````

- o bloco `exercicio=` roda, para provar que o código do enunciado é válido,
  mas não pode ter bloco “Saída” depois dele;
- o bloco `gabarito=` traz o mesmo código (num exercício de prever) ou o
  código corrigido (num de completar ou de achar o erro), e logo depois a
  saída real;
- os dois rodam numa cópia das variáveis da lição: um exercício não muda o
  `w` que a seção seguinte usa;
- código do enunciado que quebra de propósito leva também `erro-esperado`
  (```` ```python exercicio=4.3 erro-esperado ````);
- o `scripts/conferir-codigo.py` acusa o exercício sem gabarito, o gabarito
  sem exercício e a saída no enunciado.

Um exercício sem código no enunciado (implementar do zero) tem só o bloco
`gabarito=`, com o número dele, e o conferidor aceita.

**Quando a saída é dado do enunciado**, ela fica no enunciado. Num exercício de
achar o erro, “este código roda e imprime a perda crescendo” é a premissa, e
não a resposta: os blocos do enunciado são comuns, com a saída real depois, e
só a correção vai no gabarito, num bloco `gabarito=`. A pergunta que decide:
**mostrar esta saída responde o exercício?** Se responde, ela vai para o
gabarito.

O diagnóstico de erro vale aqui também, e costuma ser sobre a forma: “se a
sua saída tem forma `(3, 3)` em vez de `(3,)`, você somou um vetor linha com
um vetor coluna”.

## Ler um artigo

Ler artigos é parte do objetivo do aluno. Quando a lição apresenta uma ideia
que nasceu num artigo, ela traz a referência (autores, título, ano, conferida
na fonte) e, depois que a ideia foi entendida, um **trecho da notação do
artigo** com a tradução de cada símbolo para a notação da lição. A partir do
meio da trilha, alguns exercícios pedem que o aluno leia uma equação de um
artigo real e diga o que cada termo faz.

## Checklist da trilha

Além do checklist didático da `tutor-matematica` e do checklist técnico do
`AGENTS.md`:

- [ ] as seções estão na ordem fixa (seção Estrutura da lição: o que muda);
- [ ] cada ideia de matemática usada aponta para a lição de matemática que a
      ensina, e as perguntas de resgate foram respondidas na página;
- [ ] nenhuma matemática nova foi improvisada dentro da lição, e símbolo
      ensinado depois só aparece como prévia, numa tabela de tradução;
- [ ] cada conta nova tem a conta à mão com números pequenos e o código;
- [ ] cada bloco de código que imprime tem a previsão antes e a saída real
      depois, menos os blocos `exercicio=`, cuja saída está no gabarito;
- [ ] a correspondência entre fórmula e código está escrita, com as formas;
- [ ] nenhuma camada, perda, otimizador ou autograd de biblioteca aparece
      antes de o aluno ter escrito a versão dele;
- [ ] a semente está fixada onde há aleatoriedade;
- [ ] `scripts/conferir-codigo.py` passou na página sem falha;
- [ ] cada afirmação geral diz de que tipo é (teorema, resultado conhecido da
      área, resultado de experimento, costume), com a fonte quando é
      experimento ou resultado conhecido;
- [ ] cada citação foi conferida na fonte;
- [ ] a lição tem a seção “Mexa e observe”, com previsão e um resultado real;
- [ ] as figuras calculam a partir do módulo de dados da lição, e alguns dos
      seus números foram conferidos contra a saída do código;
- [ ] a lição passou pelos dois revisores separados, o de linguagem e o de
      matemática e código.
