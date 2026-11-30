// As funções das figuras da lição 9.36 (matriz jacobiana), com a jacobiana de
// cada uma escrita à mão. Os números da lição foram conferidos com Python a
// partir das mesmas fórmulas.

export const TH0 = Math.atan2(6, 8); // ângulo com cosseno 0,8 e seno 0,6

export const radar = {
  F: ([r, t]) => [r * Math.cos(t), r * Math.sin(t)],
  J: ([r, t]) => [
    [Math.cos(t), -r * Math.sin(t)],
    [Math.sin(t), r * Math.cos(t)],
  ],
};

// f(x, y) = (x² − y, xy): a função da seção das colunas e da regra da cadeia.
export const curva = {
  F: ([x, y]) => [x * x - y, x * y],
  J: ([x, y]) => [
    [2 * x, -1],
    [y, x],
  ],
};

export const apply = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
export const det = (M) => M[0][0] * M[1][1] - M[0][1] * M[1][0];

// Área de um polígono dado pelos vértices (fórmula do cadarço).
export function polyArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

// Comprimento “redondo” (1, 2 ou 5 vezes uma potência de 10) perto de `x`,
// para a barra de escala.
export function niceLength(x) {
  const p = 10 ** Math.floor(Math.log10(x));
  const m = x / p;
  const k = m >= 5 ? 5 : m >= 2 ? 2 : 1;
  return k * p;
}
