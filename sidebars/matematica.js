// @ts-check

// Barra lateral da trilha de matemática. Os ids começam por `matematica/`
// porque as lições moram em docs/matematica/.

/** @type {import('@docusaurus/plugin-content-docs').SidebarItemConfig[]} */
const matematica = [
  {
    type: 'doc',
    id: 'matematica/index',
    label: 'Roteiro de estudo',
  },
  {
    type: 'category',
    label: '1. Antes das contas',
    items: [
      {
        type: 'doc',
        id: 'matematica/historia/o-que-e-matematica',
        label: '1.1 O que é matemática',
      },
    ],
  },
  {
    type: 'category',
    label: '2. Números e operações',
    link: {
      type: 'doc',
      id: 'matematica/numeros-e-operacoes/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/index',
        label: '2.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/operacoes-basicas',
        label: '2.2 Operações básicas',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/numeros-negativos',
        label: '2.3 Números negativos',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/multiplos-divisores-primos',
        label: '2.4 Múltiplos, divisores e primos',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/fracoes',
        label: '2.5 Frações',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/decimais-e-porcentagem',
        label: '2.6 Decimais e porcentagem',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/razao-e-proporcao',
        label: '2.7 Razão e proporção',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/potencias',
        label: '2.8 Potências',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/raizes',
        label: '2.9 Raízes',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/expoentes-fracionarios',
        label: '2.10 Expoentes fracionários',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/valor-absoluto',
        label: '2.11 Valor absoluto',
      },
      {
        type: 'doc',
        id: 'matematica/numeros-e-operacoes/conjuntos-numericos',
        label: '2.12 Conjuntos numéricos',
      },
    ],
  },
  {
    type: 'category',
    label: '3. Álgebra',
    link: {
      type: 'doc',
      id: 'matematica/algebra/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/algebra/index',
        label: '3.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/expressoes-algebricas',
        label: '3.2 Expressões algébricas',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/produtos-notaveis',
        label: '3.3 Produtos notáveis',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/fator-comum-em-evidencia',
        label: '3.4 Fator comum em evidência',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/agrupamento-e-trinomios',
        label: '3.5 Agrupamento e trinômios',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/fatorar-comparando-coeficientes',
        label: '3.6 Fatorar comparando coeficientes',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/fracoes-algebricas',
        label: '3.7 Frações algébricas',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/operacoes-com-fracoes-algebricas',
        label: '3.8 Somar e multiplicar frações',
      },
      {
        type: 'doc',
        id: 'matematica/algebra/racionalizacao',
        label: '3.9 Racionalizar denominadores',
      },
    ],
  },
  {
    type: 'category',
    label: '4. Equações e inequações',
    link: {
      type: 'doc',
      id: 'matematica/equacoes/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/equacoes/index',
        label: '4.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/equacoes-do-primeiro-grau',
        label: '4.2 Equações do 1º grau',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/equacoes-do-segundo-grau',
        label: '4.3 Equações do 2º grau',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/completar-o-quadrado',
        label: '4.4 Completar o quadrado',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/formula-de-bhaskara',
        label: '4.5 Fórmula de Bhaskara',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/plano-cartesiano',
        label: '4.6 Plano cartesiano',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/numeros-complexos',
        label: '4.7 Números complexos',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/equacoes-com-radical',
        label: '4.8 Equações com radical',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/sistemas-de-duas-equacoes',
        label: '4.9 Sistemas de duas equações',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/intervalos',
        label: '4.10 Intervalos',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/inequacoes-do-primeiro-grau',
        label: '4.11 Inequações do 1º grau',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/inequacoes-do-segundo-grau',
        label: '4.12 Inequações do 2º grau',
      },
      {
        type: 'doc',
        id: 'matematica/equacoes/inequacoes-racionais-e-modulares',
        label: '4.13 Inequações com fração e módulo',
      },
    ],
  },
  {
    type: 'category',
    label: '5. Funções',
    link: {
      type: 'doc',
      id: 'matematica/funcoes/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/funcoes/index',
        label: '5.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcoes',
        label: '5.2 Funções',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/historia-dos-graficos',
        label: '5.3 História dos gráficos',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/dominio-e-imagem',
        label: '5.4 Domínio e imagem',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/crescimento-sinal-e-simetria',
        label: '5.5 Crescimento, sinal e simetria',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcao-afim',
        label: '5.6 Função afim',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcao-quadratica',
        label: '5.7 Função quadrática',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/transformacoes-de-graficos',
        label: '5.8 Transformações de gráficos',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcao-modular-e-por-partes',
        label: '5.9 Função modular e por partes',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/composicao-de-funcoes',
        label: '5.10 Composição de funções',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcao-inversa',
        label: '5.11 Função inversa',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcoes-potencia-e-radicais',
        label: '5.12 Funções potência e radicais',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcao-polinomial',
        label: '5.13 Função polinomial',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/divisao-de-polinomios',
        label: '5.14 Divisão de polinômios',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/raizes-racionais',
        label: '5.15 Raízes racionais',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/funcoes-racionais',
        label: '5.16 Funções racionais',
      },
      {
        type: 'doc',
        id: 'matematica/funcoes/taxa-media-de-variacao',
        label: '5.17 Taxa média de variação',
      },
    ],
  },
  {
    type: 'category',
    label: '6. Exponenciais e logaritmos',
    link: {
      type: 'doc',
      id: 'matematica/exponenciais-e-logaritmos/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/index',
        label: '6.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/funcao-exponencial',
        label: '6.2 Função exponencial',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/decaimento-e-o-numero-e',
        label: '6.3 Decaimento e o número e',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/misturas-e-trocas-sucessivas',
        label: '6.4 Misturas e trocas sucessivas',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/logaritmo',
        label: '6.5 O logaritmo',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/propriedades-do-logaritmo',
        label: '6.6 Propriedades do logaritmo',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/funcao-logaritmica',
        label: '6.7 Função logarítmica',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/equacoes-exponenciais-e-logaritmicas',
        label: '6.8 Equações exponenciais e logarítmicas',
      },
      {
        type: 'doc',
        id: 'matematica/exponenciais-e-logaritmos/funcao-logistica-e-funcoes-hiperbolicas',
        label: '6.9 Função logística e funções hiperbólicas',
      },
    ],
  },
  {
    type: 'category',
    label: '7. Geometria e trigonometria',
    link: {
      type: 'doc',
      id: 'matematica/geometria/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/geometria/index',
        label: '7.1 Roteiro do capítulo',
      },
      {
        type: 'category',
        label: 'Módulo 1 — Ângulos e triângulos',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/angulos',
            label: '7.2 Ângulos',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/triangulos',
            label: '7.3 Triângulos',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/semelhanca',
            label: '7.4 Semelhança',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/teorema-de-pitagoras',
            label: '7.5 Teorema de Pitágoras',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 2 — Áreas e volumes',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/areas-de-poligonos',
            label: '7.6 Áreas de polígonos',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/circulo',
            label: '7.7 O círculo',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/figuras-compostas',
            label: '7.8 Figuras compostas',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/volumes-e-superficies',
            label: '7.9 Volumes e superfícies',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 3 — Geometria analítica',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/plano-cartesiano-e-distancia',
            label: '7.10 Plano cartesiano e distância',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/equacao-da-reta',
            label: '7.11 Equação da reta',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/paralelas-e-perpendiculares',
            label: '7.12 Paralelas e perpendiculares',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/circunferencia-e-parabola',
            label: '7.13 Circunferência e parábola',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 4 — Trigonometria no triângulo',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/razoes-trigonometricas',
            label: '7.14 Seno, cosseno e tangente',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/angulos-notaveis',
            label: '7.15 Ângulos notáveis',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/resolvendo-triangulos-retangulos',
            label: '7.16 Resolvendo triângulos retângulos',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 5 — Radianos e ciclo',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/radianos',
            label: '7.17 Radianos',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/ciclo-trigonometrico',
            label: '7.18 O ciclo trigonométrico',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/reducao-ao-primeiro-quadrante',
            label: '7.19 Redução ao 1º quadrante',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/arco-e-setor-circular',
            label: '7.20 Arco e setor circular',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 6 — Funções trigonométricas',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/graficos-seno-e-cosseno',
            label: '7.21 Gráficos do seno e do cosseno',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/grafico-da-tangente',
            label: '7.22 Gráfico da tangente',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/parametros-das-funcoes-trigonometricas',
            label: '7.23 Os parâmetros da onda',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/funcoes-trigonometricas-inversas',
            label: '7.24 Funções inversas',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 7 — Identidades e equações',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/relacoes-fundamentais',
            label: '7.25 Relações fundamentais',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/soma-diferenca-e-arco-duplo',
            label: '7.26 Soma, diferença e arco duplo',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/equacoes-trigonometricas',
            label: '7.27 Equações trigonométricas',
          },
        ],
      },
      {
        type: 'category',
        label: 'Módulo 8 — Vetores',
        items: [
          {
            type: 'doc',
            id: 'matematica/geometria/vetores',
            label: '7.28 Vetores',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/soma-de-vetores',
            label: '7.29 Soma e multiplicação por número',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/modulo-direcao-e-componentes',
            label: '7.30 Módulo, direção e componentes',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/produto-escalar',
            label: '7.31 Produto escalar',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/projecao-ortogonal',
            label: '7.32 Projeção ortogonal',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/retas-com-vetores',
            label: '7.33 Retas com vetores',
          },
          {
            type: 'doc',
            id: 'matematica/geometria/vetores-no-espaco',
            label: '7.34 Vetores no espaço',
          },
        ],
      },
    ],
  },
  {
    type: 'doc',
    id: 'matematica/revisao-geral',
    label: '8. Revisão geral',
  },
  {
    type: 'category',
    label: '9. Cálculo',
    items: [
      {
        type: 'category',
        label: 'Cálculo 1',
        link: {
          type: 'doc',
          id: 'matematica/calculo/calculo-1/index',
        },
        items: [
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/index',
            label: '9.1 Roteiro do Cálculo 1',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/limite-de-uma-funcao',
            label: '9.2 Limite de uma função',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/calculo-de-limites',
            label: '9.3 Calculando limites',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/limites-infinitos-e-no-infinito',
            label: '9.4 Limites infinitos e no infinito',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/continuidade',
            label: '9.5 Continuidade',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/teorema-do-confronto',
            label: '9.6 Teorema do confronto',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/a-derivada',
            label: '9.7 A derivada',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/quando-a-derivada-nao-existe',
            label: '9.8 Quando a derivada não existe',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/regras-de-derivacao',
            label: '9.9 Regras de derivação',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/regras-do-produto-e-do-quociente',
            label: '9.10 Produto e quociente',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/regra-da-cadeia',
            label: '9.11 Regra da cadeia',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/derivadas-de-seno-e-cosseno',
            label: '9.12 Derivadas de seno e cosseno',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/derivadas-de-exponencial-e-logaritmo',
            label: '9.13 Exponencial e logaritmo',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/derivacao-implicita',
            label: '9.14 Derivação implícita',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/taxas-relacionadas',
            label: '9.15 Taxas relacionadas',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/sinal-da-derivada',
            label: '9.16 O sinal da derivada',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/maximos-e-minimos',
            label: '9.17 Máximos e mínimos',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/teorema-do-valor-medio',
            label: '9.18 Teorema do valor médio',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/problemas-de-otimizacao',
            label: '9.19 Problemas de otimização',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/segunda-derivada-e-concavidade',
            label: '9.20 Segunda derivada e concavidade',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/esboco-de-graficos',
            label: '9.21 Esboço de gráficos',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/regra-de-lhopital',
            label: "9.22 Regra de L'Hôpital",
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/a-integral-como-area',
            label: '9.23 A integral como área',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/a-integral-definida',
            label: '9.24 A integral definida',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/teorema-fundamental-do-calculo',
            label: '9.25 Teorema fundamental',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/primitivas-e-substituicao',
            label: '9.26 Primitivas e substituição',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-1/area-entre-curvas',
            label: '9.27 Área entre curvas',
          },
        ],
      },
      {
        type: 'category',
        label: 'Cálculo 2',
        link: {
          type: 'doc',
          id: 'matematica/calculo/calculo-2/index',
        },
        items: [
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/index',
            label: '9.28 Roteiro do Cálculo 2',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/funcoes-de-varias-variaveis',
            label: '9.29 Funções de várias variáveis',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/curvas-de-nivel',
            label: '9.30 Curvas de nível',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/derivadas-parciais',
            label: '9.31 Derivadas parciais',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/limite-e-continuidade',
            label: '9.32 Limite e continuidade',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/plano-tangente-e-diferenciabilidade',
            label: '9.33 Plano tangente',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/regra-da-cadeia-com-varios-caminhos',
            label: '9.34 Regra da cadeia com vários caminhos',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/derivada-direcional-e-gradiente',
            label: '9.35 Derivada direcional e gradiente',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/matriz-jacobiana',
            label: '9.36 Matriz jacobiana',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/gradiente-em-relacao-a-um-vetor',
            label: '9.37 Gradiente em relação a um vetor',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/gradiente-em-relacao-a-uma-matriz',
            label: '9.38 Gradiente em relação a uma matriz',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/derivadas-de-segunda-ordem-e-hessiana',
            label: '9.39 Segunda ordem e hessiana',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/pontos-criticos',
            label: '9.40 Pontos críticos',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/descida-do-gradiente',
            label: '9.41 Descida do gradiente',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/multiplicadores-de-lagrange',
            label: '9.42 Multiplicadores de Lagrange',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/integral-dupla',
            label: '9.43 Integral dupla',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/integrais-iteradas',
            label: '9.44 Integrais iteradas',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/regioes-gerais',
            label: '9.45 Integrais em regiões gerais',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/coordenadas-polares',
            label: '9.46 Coordenadas polares',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-2/mudanca-de-variaveis',
            label: '9.47 Mudança de variáveis',
          },
        ],
      },
      {
        type: 'category',
        label: 'Cálculo 3',
        link: {
          type: 'doc',
          id: 'matematica/calculo/calculo-3/index',
        },
        items: [
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/index',
            label: '9.48 Roteiro do Cálculo 3',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/integracao-por-partes',
            label: '9.49 Integração por partes',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/integrais-improprias',
            label: '9.50 Integrais impróprias',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/comparacao-e-funcao-gama',
            label: '9.51 Comparação e função gama',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/sequencias',
            label: '9.52 Sequências',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/progressoes-e-serie-geometrica',
            label: '9.53 Progressões e série geométrica',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/convergencia-de-series',
            label: '9.54 Convergência de séries',
          },
          {
            type: 'doc',
            id: 'matematica/calculo/calculo-3/serie-de-taylor',
            label: '9.55 Polinômio e série de Taylor',
          },
        ],
      },
    ],
  },
  {
    type: 'category',
    label: '10. Análise combinatória',
    link: {
      type: 'doc',
      id: 'matematica/analise-combinatoria/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/index',
        label: '10.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/listagem-e-arvore-de-possibilidades',
        label: '10.2 Listagem e árvore de possibilidades',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/principios-de-contagem',
        label: '10.3 Princípios de contagem',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/fatorial-e-permutacoes',
        label: '10.4 Fatorial e permutações',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/arranjos-e-sequencias',
        label: '10.5 Arranjos e sequências',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/combinacoes',
        label: '10.6 Combinações',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/permutacoes-com-repeticao',
        label: '10.7 Permutações com repetição',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/restricoes-casos-e-complemento',
        label: '10.8 Restrições, casos e complemento',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/binomio-de-newton',
        label: '10.9 Binômio de Newton',
      },
      {
        type: 'doc',
        id: 'matematica/analise-combinatoria/da-contagem-a-probabilidade',
        label: '10.10 Da contagem à probabilidade',
      },
    ],
  },
  {
    type: 'category',
    label: '11. Álgebra linear',
    link: {
      type: 'doc',
      id: 'matematica/algebra-linear/index',
    },
    items: [
      {
        type: 'doc',
        id: 'matematica/algebra-linear/index',
        label: '11.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/vetores-com-muitas-coordenadas',
        label: '11.2 Vetores com muitas coordenadas',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/matrizes',
        label: '11.3 Matrizes',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/sistemas-lineares-e-escalonamento',
        label: '11.4 Sistemas lineares e escalonamento',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/combinacao-linear-e-independencia',
        label: '11.5 Combinação linear e independência',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/transformacoes-lineares',
        label: '11.6 Transformações lineares',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/produto-de-matrizes',
        label: '11.7 Produto de matrizes',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/matriz-inversa',
        label: '11.8 Matriz inversa',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/determinante',
        label: '11.9 Determinante',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/base-dimensao-e-posto',
        label: '11.10 Base, dimensão e posto',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/autovalores-e-autovetores',
        label: '11.11 Autovalores e autovetores',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/minimos-quadrados',
        label: '11.12 Mínimos quadrados',
      },
      {
        type: 'doc',
        id: 'matematica/algebra-linear/decomposicao-em-valores-singulares',
        label: '11.13 Valores singulares',
      },
    ],
  },
  {
    type: 'category',
    label: '12. Probabilidade e estatística',
    items: [
      {
        type: 'category',
        label: 'Probabilidade',
        link: {
          type: 'doc',
          id: 'matematica/probabilidade-e-estatistica/probabilidade/index',
        },
        items: [
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/index',
            label: '12.1 Roteiro da Probabilidade',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/axiomas-da-probabilidade',
            label: '12.2 Probabilidade com pesos',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/probabilidade-condicional',
            label: '12.3 Probabilidade condicional',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/independencia',
            label: '12.4 Independência',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/probabilidade-total-e-bayes',
            label: '12.5 Probabilidade total e Bayes',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/variaveis-aleatorias',
            label: '12.6 Variáveis aleatórias',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/esperanca',
            label: '12.7 Esperança',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/variancia',
            label: '12.8 Variância e desvio-padrão',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/distribuicao-binomial',
            label: '12.9 Distribuição binomial',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/geometrica-e-poisson',
            label: '12.10 Geométrica e Poisson',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/densidade-de-probabilidade',
            label: '12.11 Densidade de probabilidade',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/distribuicao-normal',
            label: '12.12 Distribuição normal',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/distribuicao-conjunta',
            label: '12.13 Distribuição conjunta',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/covariancia-e-correlacao',
            label: '12.14 Covariância e correlação',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/normal-multivariada',
            label: '12.15 Vetores aleatórios e normal multivariada',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/lei-dos-grandes-numeros',
            label: '12.16 Lei dos grandes números',
          },
          {
            type: 'doc',
            id: 'matematica/probabilidade-e-estatistica/probabilidade/teorema-central-do-limite',
            label: '12.17 Teorema central do limite',
          },
        ],
      },
    ],
  },
];

module.exports = matematica;
