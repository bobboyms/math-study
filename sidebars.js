// @ts-check

// O curso tem duas trilhas, cada uma com a sua barra lateral e o seu item no
// menu do topo. Os rótulos de cada trilha estão no arquivo dela:
// - sidebars/matematica.js: lições em docs/matematica/;
// - sidebars/deep-learning.js: lições em docs/deep-learning/.
// A página inicial (docs/intro.md) não está em nenhuma das duas.

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  matematica: require('./sidebars/matematica'),
  deepLearning: require('./sidebars/deep-learning'),
};

module.exports = sidebars;
