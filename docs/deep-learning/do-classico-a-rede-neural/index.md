---
title: Do aprendizado clássico à rede neural
---

# Do aprendizado clássico à rede neural

Uma tomada inteligente registra quanto um aquecedor consumiu em cada uso. Um
banco guarda, para cada pedido de crédito, se a dívida foi paga. Uma câmera
guarda milhares de fotos de dígitos escritos à mão, cada uma com o dígito
certo anotado. Nos três casos você tem **exemplos com a resposta certa**, e
quer uma regra que acerte a resposta de exemplos novos.

> Como um programa encontra sozinho, a partir de exemplos, a regra que liga a
> entrada à resposta?

Essa é a pergunta deste capítulo. Ele começa no caso mais simples possível
(uma regra com um número só para ajustar) e termina numa rede neural de
várias camadas, treinada por um sistema de derivadas automáticas que você
mesmo escreve.

## O que vem antes

O capítulo é construído em cima da trilha de matemática. Estas lições voltam
logo no começo:

- [9.7 A derivada](../../matematica/calculo/calculo-1/a-derivada): a
  inclinação da curva num ponto;
- [9.17 Máximos e mínimos](../../matematica/calculo/calculo-1/maximos-e-minimos):
  onde a derivada zera, a função pode ter um mínimo;
- [5.7 Função quadrática](../../matematica/funcoes/funcao-quadratica): o
  gráfico em forma de parábola;
- [11.12 Mínimos quadrados](../../matematica/algebra-linear/minimos-quadrados):
  a reta que erra menos, escolhida pela soma dos erros ao quadrado.

Reative a base com três perguntas rápidas. As respostas estão logo abaixo de
cada uma.

1. Qual é a derivada de $f(x) = 3x^2 - 12x$, e em que ponto ela vale zero?

   Derive cada parcela: $3x^2$ dá $6x$, e $-12x$ dá $-12$. Então
   $f'(x) = 6x - 12$. Ela vale zero quando $6x = 12$, isto é, em $x = 2$.

2. Nessa mesma função, o ponto $x = 2$ é um mínimo ou um máximo?

   É um mínimo. O coeficiente de $x^2$ é positivo, então a parábola abre para
   cima, e o único ponto em que a inclinação é zero é o fundo dela. Pela
   derivada: $f'(x)$ é negativa antes de $x = 2$ (a função desce) e positiva
   depois (a função sobe).

3. Em mínimos quadrados, o que a reta escolhida minimiza?

   A soma dos quadrados dos erros: para cada ponto, a diferença entre o valor
   medido e o valor da reta, elevada ao quadrado, e depois somada para todos
   os pontos.

Se alguma das três não saiu, releia a lição correspondente antes de seguir.

## Roteiro do capítulo

1. [Aprender com exemplos](./aprender-com-exemplos): aprender é escolher, numa
   família de regras, a que erra menos nos exemplos que você tem.
2. [Descida do gradiente](./descida-do-gradiente): quando não dá para resolver
   a conta do mínimo, ande morro abaixo, um passo de cada vez.

As lições seguintes estão sendo escritas e entram aqui quando ficarem prontas:

3. Treino, validação e teste: errar pouco nos exemplos que você tem não
   garante errar pouco nos exemplos novos.
4. Regressão logística: um neurônio que responde com um número entre 0 e 1.
5. Softmax e entropia cruzada: escolher entre várias classes.
6. O perceptron e o XOR: o que uma reta sozinha não consegue separar.
7. Camadas e ativações: por que a rede precisa de uma curva no meio.
8. Aproximação universal: o que o teorema garante, e o que ele não garante.
9. Retropropagação: a regra da cadeia aplicada nó a nó.
10. Modo direto e modo reverso: as duas ordens de aplicar a regra da cadeia.
11. Autograd do zero: um sistema de derivadas automáticas escrito por você.
12. Do autograd ao PyTorch: a mesma rede numa biblioteca, com os mesmos
    gradientes.
13. Projeto: uma rede que reconhece dígitos escritos à mão.

A partir da lição 4, o capítulo usa derivadas de funções de várias variáveis
(o gradiente). Essa matemática entra antes, na trilha de matemática: [9.35 Derivada direcional e gradiente](../../matematica/calculo/calculo-2/derivada-direcional-e-gradiente) e [9.41 Descida do gradiente](../../matematica/calculo/calculo-2/descida-do-gradiente).

## Como estudar com o código

As lições têm código em Python. Os trechos de uma lição rodam em ordem, de
cima para baixo, como as células de um notebook: uma variável criada num
trecho continua valendo nos seguintes.

Para rodar, crie um ambiente com o NumPy:

```bash
python3 -m venv .venv
.venv/bin/pip install numpy
```

Depois, copie os trechos da lição para um arquivo, ou para um notebook, na
ordem em que aparecem. Antes de rodar cada trecho, escreva o que você espera
ver. Depois, compare com a saída mostrada na lição. As saídas foram geradas
com o NumPy 2.5.5.

## As fontes do capítulo

O capítulo segue as ideias de três trabalhos, que você vai ler adiante:

- Rumelhart, Hinton e Williams (1986), *Learning representations by
  back-propagating errors*: o artigo que popularizou a retropropagação;
- Cybenko (1989), *Approximation by superpositions of a sigmoidal function*:
  o teorema da aproximação universal;
- Baydin, Pearlmutter, Radul e Siskind (2018), *Automatic Differentiation in
  Machine Learning: a Survey*: os dois modos de calcular derivadas
  automaticamente.
