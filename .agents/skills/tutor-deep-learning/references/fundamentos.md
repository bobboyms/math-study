# Base de pesquisa dos princípios da trilha

Material de consulta, como o `fundamentos.md` da `tutor-matematica`, que
continua valendo: lá está a base dos seis princípios gerais do curso. Aqui
está a base do que muda quando a lição tem código.

## Prever, rodar, investigar, modificar, criar

A sequência PRIMM (Sentance, Waite e Kallia, 2019), estudada no ensino de
programação, organiza a aula em cinco passos: prever o que o código faz,
rodar, investigar como ele faz, modificar, e só então criar o próprio código.
A previsão antes de rodar é a prática de recuperação (Roediger e Karpicke,
2006) aplicada ao código: o aluno se compromete com uma resposta antes de ver
a certa.

A progressão “usar, modificar, criar” (Lee e outros, 2011) chega ao mesmo
ponto por outro caminho: o aluno primeiro usa um código que funciona, depois
o altera, e só então escreve o seu.

Daí o “preveja antes de rodar” (princípio 5), a seção de experimento e a
ordem dos exercícios de código: prever, calcular, completar, achar o erro,
modificar, implementar.

## Exemplo resolvido antes do problema

O efeito do exemplo resolvido (Sweller e Cooper, 1985) mostra que, para quem
está começando, estudar uma solução comentada ensina mais do que resolver o
problema sozinho desde o início. A vantagem diminui à medida que o aluno
ganha domínio, e por isso as lições tiram o apoio aos poucos: exemplo inteiro,
depois exemplo com uma linha para completar, depois o problema sozinho.

Daí os blocos curtos com texto entre eles, e o exercício de completar antes do
de implementar.

## A máquina por trás do código

Du Boulay (1986) chamou de **máquina nocional** a ideia que o aluno faz do
que o computador executa quando roda uma linha. Muitos erros de iniciante
vêm de uma máquina nocional errada, e não de falta de atenção. Em NumPy, a
máquina nocional inclui a forma de cada array e a regra que decide como
formas diferentes se combinam.

Daí a forma escrita em comentário, a tabela de correspondência entre fórmula
e código e o diagnóstico de erro pela forma (princípio 6).

## Do zero antes da biblioteca

Não é uma linha de pesquisa isolada: é a regra anti-mágica da
`tutor-matematica` aplicada a uma função pronta, que é uma transformação sem
ponte. A mesma ideia guia cursos conhecidos de deep learning que constroem o
sistema de derivadas automáticas à mão antes de usar o de uma biblioteca.
