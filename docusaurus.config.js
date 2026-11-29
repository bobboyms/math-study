// @ts-check

const remarkMath = require('remark-math').default;
const formulasComoTexto = require('./src/rehype/formulas-como-texto');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Math Study',
  tagline: 'Estudo de matemática e de deep learning, com explicações, exercícios, código e gráficos interativos.',
  favicon: 'img/favicon.svg',

  // Rspack e SWC no lugar de webpack e Babel: o build usa bem menos memória
  // e termina mais rápido (pacote @docusaurus/faster).
  future: {
    faster: {
      swcJsLoader: true,
      swcJsMinimizer: true,
      swcHtmlMinimizer: true,
      lightningCssMinimizer: true,
      rspackBundler: true,
      rspackPersistentCache: true,
      mdxCrossCompilerCache: true,
      // Várias threads de renderização somariam memória: fica desligado.
      ssgWorkerThreads: false,
    },
  },

  url: 'https://bobboyms.github.io',
  baseUrl: '/math-study/',
  organizationName: 'bobboyms',
  projectName: 'math-study',

  onBrokenLinks: 'throw',

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          routeBasePath: '/',
          remarkPlugins: [remarkMath],
          // As fórmulas vão para o código da página como texto e são desenhadas
          // pelo componente Tex: ver src/rehype/formulas-como-texto.js.
          rehypePlugins: [formulasComoTexto],
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        // Endereços antigos que continuam valendo:
        // - a matemática morava na raiz do site (/algebra/...) até o curso
        //   ganhar a trilha de deep learning; hoje mora em /matematica/;
        // - as lições do Cálculo 1 moraram em /calculo/<lição> até o capítulo
        //   Cálculo ganhar subdivisões.
        // O roteiro /matematica/ não ganha redirecionamento: o endereço antigo
        // dele, a raiz, é hoje a página inicial do site.
        createRedirects(existingPath) {
          const m = existingPath.match(/^(.*)\/matematica\/(.+)$/);
          if (!m) {
            return undefined;
          }
          const [, base, resto] = m;
          const antigos = [`${base}/${resto}`];
          if (resto.startsWith('calculo/calculo-1/')) {
            antigos.push(`${base}/${resto.replace('calculo/calculo-1/', 'calculo/')}`);
          }
          return antigos;
        },
      },
    ],
  ],

  stylesheets: [
    {
      href: 'https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css',
      type: 'text/css',
      integrity: 'sha384-5TcZemv2l/9On385z///+d7MSYlvIEw9FuZTIdZ14vJLqWphw7e7ZPuOiCHJcFCP',
      crossorigin: 'anonymous',
    },
    {
      href: 'https://cdn.jsdelivr.net/npm/jsxgraph@1.11.1/distrib/jsxgraph.css',
      type: 'text/css',
    },
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Math Study',
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'matematica',
            position: 'left',
            label: 'Matemática',
          },
          {
            type: 'docSidebar',
            sidebarId: 'deepLearning',
            position: 'left',
            label: 'Deep Learning',
          },
        ],
      },
      footer: {
        style: 'light',
        copyright: `Math Study - ${new Date().getFullYear()}`,
      },
      prism: {
        additionalLanguages: ['python'],
      },
    }),
};

module.exports = config;
