// Contas da Superficie3DGL que não dependem do three: escala, eixos, câmera e
// moldura. Rodam também na geração do HTML (sem janela), e é isso que deixa o
// HTML do build com o espaço da figura no tamanho certo e os rótulos já no
// lugar, antes de o three chegar.
//
// As contas são as mesmas da Superficie3D (SVG): a mesma caixa, a mesma
// câmera (azimute φ em torno de z, elevação ε, projeção ortogonal) e a mesma
// moldura, que cabe em todas as vistas que o aluno pode escolher. As duas
// versões da mesma figura saem do mesmo tamanho e na mesma posição.

import {safe, sampleGrid, gridRange} from '../MapaDeNivel/contorno';

export const DEG = Math.PI / 180;
// Elevação ao arrastar: até 15° acima ou abaixo da vista inicial, entre 5° e
// 75° (os mesmos limites da Superficie3D).
export const EL_RANGE = [5, 15, 75];
const AXIS_EXT = 0.14;

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function cameraOf(az, el) {
  const a = az * DEG;
  const e = el * DEG;
  return {
    right: [-Math.sin(a), Math.cos(a), 0],
    up: [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)],
    toward: [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)],
  };
}

// Escala da caixa: a função vive em [x0, x1] × [y0, y1] × [zBottom, zTop], e o
// desenho numa caixa de lados `aspect`, centrada na origem.
export function escala({f, x, y, z, floor, n, aspect, equal}) {
  const [x0, x1] = x;
  const [y0, y1] = y;
  let [zLo, zHi] = z ?? gridRange(sampleGrid(f, x, y, 2 * n, 2 * n));
  if (!Number.isFinite(zLo) || !Number.isFinite(zHi)) {
    zLo = 0;
    zHi = 1;
  }
  if (zHi - zLo < 1e-9) {
    zLo -= 1;
    zHi += 1;
  }
  const floorZ = floor ?? zLo;
  const zBottom = Math.min(floorZ, zLo);
  const zTop = Math.max(zHi, floorZ);
  let s;
  if (equal) {
    const m = 1 / Math.max(x1 - x0, y1 - y0);
    s = [m, m, m];
  } else {
    s = [aspect[0] / (x1 - x0), aspect[1] / (y1 - y0), aspect[2] / (zTop - zBottom)];
  }
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, (zBottom + zTop) / 2];
  const W = (p) => [(p[0] - c[0]) * s[0], (p[1] - c[1]) * s[1], (p[2] - c[2]) * s[2]];
  const axesOrigin = [clamp(0, x0, x1), clamp(0, y0, y1), clamp(0, zBottom, zTop)];
  const axisEnds = [
    [W([x0, axesOrigin[1], axesOrigin[2]]), add(W([x1, axesOrigin[1], axesOrigin[2]]), [AXIS_EXT, 0, 0])],
    [W([axesOrigin[0], y0, axesOrigin[2]]), add(W([axesOrigin[0], y1, axesOrigin[2]]), [0, AXIS_EXT, 0])],
    [W([axesOrigin[0], axesOrigin[1], zBottom]), add(W([axesOrigin[0], axesOrigin[1], zTop]), [0, 0, AXIS_EXT])],
  ];
  // Um ponto dado por (x, y) fica sobre a superfície.
  const at3 = (p) => (p.length === 2 ? [p[0], p[1], safe(f, p[0], p[1])] : p);
  return {x0, x1, y0, y1, zLo, zHi, floorZ, zBottom, zTop, s, c, W, axisEnds, at3};
}

// Moldura: o retângulo da tela (em unidades da caixa) que contém a caixa, as
// pontas dos eixos e os pontos em todas as vistas que o aluno alcança
// girando. `U` é quantos pixels vale uma unidade da caixa na largura
// `width`; `W` e `H`, o tamanho da figura em pixels.
export function moldura(E, {points, view, width, padding, axes}) {
  const {W} = E;
  const pts = [];
  [E.x0, E.x1].forEach((x) => [E.y0, E.y1].forEach((y) => [E.zBottom, E.zTop].forEach((z) => pts.push(W([x, y, z])))));
  if (axes) E.axisEnds.forEach((e) => pts.push(e[1]));
  points.forEach((p) => {
    const q = E.at3(p.at);
    if (q.every(Number.isFinite)) pts.push(W(q));
  });
  const elLo = Math.max(EL_RANGE[0], view[1] - EL_RANGE[1]);
  const elHi = Math.min(EL_RANGE[2], view[1] + EL_RANGE[1]);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let a = 0; a < 360; a += 5) {
    [elLo, view[1], elHi].forEach((e) => {
      const cam = cameraOf(a, e);
      pts.forEach((p) => {
        const sx = dot(p, cam.right);
        const sy = -dot(p, cam.up);
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      });
    });
  }
  const U = (width - 2 * padding) / (maxX - minX);
  const pad = padding / U;
  return {
    W: width,
    H: (maxY - minY) * U + 2 * padding,
    U,
    elLo,
    elHi,
    // janela da câmera ortogonal, em unidades da caixa
    left: minX - pad,
    right: maxX + pad,
    top: -minY + pad,
    bottom: -maxY - pad,
  };
}

// Posição na tela, em fração da largura e da altura da figura (0 a 1), de um
// ponto da caixa visto da vista (az, el). É a mesma conta que a câmera do
// three faz; aqui serve para pôr os rótulos no lugar já no HTML do build.
export function projetar(w, az, el, F) {
  const cam = cameraOf(az, el);
  return [(dot(w, cam.right) - F.left) / (F.right - F.left), (F.top - dot(w, cam.up)) / (F.top - F.bottom)];
}
