// @ts-check

// Barra lateral da trilha de deep learning. Os ids começam por
// `deep-learning/` porque as lições moram em docs/deep-learning/.
// A numeração é própria da trilha: capítulo 1, lição 1.1, e assim por diante.

/** @type {import('@docusaurus/plugin-content-docs').SidebarItemConfig[]} */
const deepLearning = [
  {
    type: 'doc',
    id: 'deep-learning/index',
    label: 'Roteiro de estudo',
  },
  {
    type: 'category',
    label: '1. Do aprendizado clássico à rede neural',
    link: {
      type: 'doc',
      id: 'deep-learning/do-classico-a-rede-neural/index',
    },
    items: [
      {
        type: 'doc',
        id: 'deep-learning/do-classico-a-rede-neural/index',
        label: '1.1 Roteiro do capítulo',
      },
      {
        type: 'doc',
        id: 'deep-learning/do-classico-a-rede-neural/aprender-com-exemplos',
        label: '1.2 Aprender com exemplos',
      },
      {
        type: 'doc',
        id: 'deep-learning/do-classico-a-rede-neural/descida-do-gradiente',
        label: '1.3 Descida do gradiente',
      },
    ],
  },
];

module.exports = deepLearning;
