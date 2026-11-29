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
- Código na lição
- Conferência do código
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

## Estrutura da lição: o que muda

A sequência de nove passos da `tutor-matematica` vale aqui. Quatro passos
ganham uma parte nova.

1. **Problema motivador.** Um problema que uma rede resolve e que o aluno
   reconhece: separar e-mails, prever um preço, reconhecer um dígito escrito à
   mão. Ele é pequeno o bastante para caber numa figura e, se possível, numa
   conta à mão. A lição volta e resolve esse problema, agora com código.
2. **Ideias anteriores que voltam aqui.** Separadas em duas listas, cada ideia
   com link e com as perguntas de resgate respondidas ali mesmo:
   - **da matemática**, com link para a trilha de matemática
     (`../../matematica/algebra-linear/produto-de-matrizes`, a partir de uma
     lição dentro de um capítulo);
   - **do deep learning**, das lições anteriores desta trilha.
3. **Uma seção por ideia.** O ciclo de cada seção ganha um passo no fim:
   intuição, figura, fórmula, **código**. Depois da fórmula vêm:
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
4. **Experimento.** Antes dos exercícios, uma seção em que o aluno muda uma
   coisa e observa (a taxa de aprendizado, o número de neurônios, os dados).
   A lição diz o que mudar, pede a previsão, e mostra o resultado real de pelo
   menos um caso. É a aprendizagem ativa (princípio 2) com o computador fazendo
   o papel do papel quadriculado.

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

Duas marcas na linha de abertura mudam o tratamento do bloco:

- ```` ```python nao-rodar ````: o bloco não roda (um trecho com defeito de
  propósito, num exercício de achar o erro, ou um esboço);
- ```` ```python erro-esperado ````: o bloco roda e precisa dar erro (para
  mostrar a mensagem que o aluno vai ver quando errar a forma, por exemplo). A
  mensagem vem num bloco `text` comum, sem o título “Saída”.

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
- **Sem truque de linguagem.** Compreensão de lista aninhada, `lambda`
  encadeado ou indexação esperta são transformações sem ponte. Prefira o laço
  explícito na primeira vez; a forma compacta entra depois, ao lado da longa.
- **Biblioteca só depois da versão à mão** (princípio 4). Até o capítulo que
  apresenta o PyTorch, a trilha usa só Python e NumPy.

### O ambiente

O Python das lições mora num ambiente virtual na raiz do repositório
(`.venv/`, fora do git), com as dependências em `requirements.txt`. Quando uma
lição precisar de um pacote novo, acrescente-o ao `requirements.txt` com a
versão fixada (`numpy==2.5.5`), e diga na lição o que instalar.

## Conferência do código

O gabarito errado é a pior falha do curso, e no código ela tem uma forma
própria: a saída mostrada ao aluno não é a que o código produz. Por isso:

```bash
.venv/bin/python scripts/conferir-codigo.py docs/deep-learning/<capítulo>/<arquivo>
```

O script roda os blocos da página em ordem e compara cada saída com o bloco
“Saída” seguinte. Ele precisa terminar sem falha antes de entregar. Ele não
confere três coisas, que ficam com você:

1. **A conta à mão bate com o código.** O número que a lição calcula no papel
   é o mesmo que o código imprime.
2. **O código calcula o que a fórmula diz.** Um código pode rodar e calcular
   outra coisa. Confira num caso pequeno, à mão ou com uma segunda
   implementação (por exemplo, a derivada pela retropropagação contra a
   derivada numérica, $\frac{f(x + h) - f(x - h)}{2h}$).
3. **Os números das figuras e dos exercícios** vêm do mesmo cálculo, e não de
   uma conta separada.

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
| o gradiente descendente | superfície ou curvas de nível da perda, com a trajetória dos passos animada |
| a retropropagação | o mesmo grafo da rede, animado da saída para a entrada, com a derivada em cada aresta |

**Os números das figuras vêm de código que rodou.** Uma curva de perda
desenhada a olho ensina uma curva que não existe. Gere os pontos com Python,
grave-os num arquivo de dados ao lado do componente, e diga no comentário do
arquivo qual código os gerou e com que semente.

## Exercícios com código

A progressão da `tutor-matematica` (reconhecimento, explicação, aplicação
direta, variação, problema misto, justificativa) vale aqui, e os exercícios
de código entram nela:

- **prever a saída** de um trecho, sem rodar, e depois rodar para conferir;
- **calcular à mão** o que um trecho curto calcula;
- **completar** uma função com a linha que falta;
- **achar o erro** num código que roda e dá o número errado, ou que quebra por
  forma incompatível (bloco `nao-rodar`);
- **modificar** um código que funciona para fazer outra coisa;
- **implementar** uma peça do zero, a partir da fórmula.

O gabarito de um exercício de código traz o código da solução **e a saída
dele**, conferidos pelo `scripts/conferir-codigo.py` como qualquer bloco da
lição. O diagnóstico de erro vale aqui também, e costuma ser sobre a forma:
“se a sua saída tem forma `(3, 3)` em vez de `(3,)`, você somou um vetor linha
com um vetor coluna”.

## Ler um artigo

Ler artigos é parte do objetivo do aluno. Quando a lição apresenta uma ideia
que nasceu num artigo, ela traz a referência (autores, título, ano) e,
depois que a ideia foi entendida, um **trecho da notação do artigo** com a
tradução de cada símbolo para a notação da lição. A partir do meio da
trilha, alguns exercícios pedem que o aluno leia uma equação de um artigo
real e diga o que cada termo faz.

## Checklist da trilha

Além do checklist didático da `tutor-matematica` e do checklist técnico do
`AGENTS.md`:

- [ ] cada ideia de matemática usada aponta para a lição de matemática que a
      ensina, e as perguntas de resgate foram respondidas na página;
- [ ] nenhuma matemática nova foi improvisada dentro da lição;
- [ ] cada ideia tem a conta à mão com números pequenos antes do código;
- [ ] cada bloco de código que imprime tem a previsão antes e a saída real
      depois;
- [ ] a correspondência entre fórmula e código está escrita, com as formas;
- [ ] nenhuma função de biblioteca aparece antes de o aluno ter escrito a
      versão dele;
- [ ] a semente está fixada onde há aleatoriedade;
- [ ] `scripts/conferir-codigo.py` passou na página sem falha;
- [ ] cada afirmação geral diz se é teorema, resultado de experimento (com
      fonte) ou costume da área;
- [ ] a lição tem uma seção de experimento, com previsão e um resultado real;
- [ ] os números das figuras vêm de código que rodou.
