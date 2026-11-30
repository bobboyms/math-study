// As transformações da lição 9.47 (Mudança de variáveis).
//
// Cada uma vai do plano das variáveis novas (u, v) para o plano (x, y):
// T(u, v) = (x, y). `J(u, v)` é a jacobiana dessa direção,
// [[x_u, x_v], [y_u, y_v]], escrita por linhas como no papel.
// `stripes` divide S em faixas de v para o preenchimento da imagem: com duas
// voltas, cada volta é pintada à parte, e o anel coberto duas vezes fica mais
// escuro.

const PI = Math.PI;

export const MAPAS = {
  bairro: {
    S: {u: [1, 3], v: [-1, 1]},
    T: (u, v) => [(u + v) / 2, (u - v) / 2],
    J: () => [
      [0.5, 0.5],
      [0.5, -0.5],
    ],
    names: ['u', 'v'],
    win: {x: [-0.5, 2.6], y: [-0.5, 2.6]},
    ticksU: [1, 2, 3],
    ticksV: [-1, 0, 1],
    ticksX: [1, 2],
    ticksY: [1, 2],
    area: 2,
    areaTex: '2',
    point: [2.3, 0.3],
    samples: 2,
  },
  hiperbole: {
    S: {u: [1, 4], v: [1, 4]},
    T: (u, v) => [Math.sqrt(u / v), Math.sqrt(u * v)],
    J: (u, v) => [
      [0.5 / Math.sqrt(u * v), -0.5 * Math.sqrt(u) / v ** 1.5],
      [0.5 * Math.sqrt(v / u), 0.5 * Math.sqrt(u / v)],
    ],
    names: ['u', 'v'],
    win: {x: [-0.3, 2.4], y: [-0.3, 4.4]},
    ticksU: [1, 2, 3, 4],
    ticksV: [1, 2, 3, 4],
    ticksX: [1, 2],
    ticksY: [1, 2, 3, 4],
    area: 3 * Math.log(2),
    areaTex: '3\\ln 2',
    point: [2.6, 1.7],
    samples: 16,
  },
  polar: {
    S: {u: [0, 2], v: [0, 2 * PI]},
    T: (r, t) => [r * Math.cos(t), r * Math.sin(t)],
    J: (r, t) => [
      [Math.cos(t), -r * Math.sin(t)],
      [Math.sin(t), r * Math.cos(t)],
    ],
    names: ['r', '\\theta'],
    win: {x: [-2.3, 2.75], y: [-2.3, 2.75]},
    ticksU: [0, 1, 2],
    ticksV: [0, PI, 2 * PI],
    ticksVTex: ['0', '\\pi', '2\\pi'],
    ticksX: [-2, -1, 1, 2],
    ticksY: [-2, -1, 1, 2],
    area: 4 * PI,
    areaTex: '4\\pi',
    point: [1.3, 0.9],
    samples: 24,
  },
  duasVoltas: {
    S: {u: [1, 2], v: [0, 4 * PI]},
    T: (r, t) => [r * Math.cos(t), r * Math.sin(t)],
    J: (r, t) => [
      [Math.cos(t), -r * Math.sin(t)],
      [Math.sin(t), r * Math.cos(t)],
    ],
    names: ['r', '\\theta'],
    win: {x: [-2.3, 2.75], y: [-2.3, 2.75]},
    ticksU: [1, 2],
    ticksV: [0, 2 * PI, 4 * PI],
    ticksVTex: ['0', '2\\pi', '4\\pi'],
    ticksX: [-2, -1, 1, 2],
    ticksY: [-2, -1, 1, 2],
    area: 3 * PI,
    areaTex: '3\\pi',
    point: [1.5, 1.0],
    samples: 32,
    stripes: 2,
    twice: true,
  },
};
