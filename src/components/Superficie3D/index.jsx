import React, {useMemo, useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {
  safe,
  sampleGrid,
  gridRange,
  isoSegments,
  joinSegments,
  clipByPredicate,
  bisect,
  numericGrad,
  numText,
  numTex,
  pairTex,
  eqTex,
} from '../MapaDeNivel/contorno';
import styles from './styles.module.css';

// Gráfico z = f(x, y) em três dimensões, em SVG (Cálculo 2).
//
// A superfície é uma malha de n × n células, cada uma pintada pela altura (do
// tom escuro, embaixo, ao claro, em cima) e escurecida conforme fica de lado
// para a luz. O lado de baixo da superfície sai cinza. As células, os planos
// e as curvas sobre a superfície são desenhados do fundo para a frente
// (algoritmo do pintor): o que está na frente cobre o que está atrás.
//
// A câmera é a do FitProjection3D: projeção ortogonal, azimute φ em torno do
// eixo z e elevação ε. Com φ = 0 o eixo x sai do papel na direção do aluno;
// com φ positivo, o eixo x vai para baixo e para a esquerda, como no Space3D.
//
// Pontos, vetores, a reta tangente, os nomes dos eixos e os rótulos ficam
// sempre por cima de tudo: um rótulo nunca some atrás da malha.
//
// Um valor de f que não é número (NaN, como Math.sqrt de negativo) marca um
// ponto fora do domínio: aquele pedaço não é desenhado. A borda é achada por
// bisseção dentro de cada célula, e sai redonda.

const DEG = Math.PI / 180;
// Elevação ao arrastar: até 15° acima ou abaixo da vista inicial, entre 5° e
// 75°. Um intervalo pequeno deixa a moldura justa (menos branco em volta).
const EL_RANGE = [5, 15, 75];
const AXIS_EXT = 0.14;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const times = (k, a) => [k * a[0], k * a[1], k * a[2]];
const unit3 = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return times(1 / l, a);
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--sf-axis)');

function cameraOf(az, el) {
  const a = az * DEG;
  const e = el * DEG;
  return {
    right: [-Math.sin(a), Math.cos(a), 0],
    up: [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)],
    toward: [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)],
  };
}

// Passo “redondo” perto de v: 1, 2 ou 5 vezes uma potência de 10.
function niceStep(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= v * 0.999);
}

const wrapAz = (a) => {
  let v = a;
  while (v > 180) v -= 360;
  while (v <= -180) v += 360;
  return v;
};

// Normal de um polígono pelo método de Newell (vale para qualquer polígono
// plano ou quase plano).
function newell(pts) {
  const nrm = [0, 0, 0];
  for (let k = 0; k < pts.length; k += 1) {
    const a = pts[k];
    const b = pts[(k + 1) % pts.length];
    nrm[0] += (a[1] - b[1]) * (a[2] + b[2]);
    nrm[1] += (a[2] - b[2]) * (a[0] + b[0]);
    nrm[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return nrm;
}

function arrowHead(x1, y1, x2, y2, size = 10) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const nx = -uy * size * 0.45;
  const ny = ux * size * 0.45;
  return `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L ${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} Z`;
}

export default function Superficie3D({
  f,
  x: xr = [-2, 2],
  y: yr = [-2, 2],
  z: zProp,
  floor: floorProp,
  n = 24,
  tone = 1,
  mesh = true,
  opacity = 1,
  view = [30, 25],
  rotate = true,
  spin = 0,
  aspect = [1, 1, 0.75],
  equal = false,
  width = 460,
  padding = 30,
  axes = true,
  axisLabels = ['x', 'y', 'z'],
  axesAt,
  ticks,
  box = false,
  floorOutline = true,
  domainOutline = false,
  grad,
  fname = 'f',
  slice,
  tangentPlane,
  level,
  curves = [],
  vectors = [],
  points = [],
  segments = [],
  labels = [],
  caption,
  explorer = 'superficie-3d',
  ariaLabel,
}) {
  const [nx, ny] = Array.isArray(n) ? n : [n, n];
  const [x0, x1] = xr;
  const [y0, y1] = yr;
  const dx = (x1 - x0) / nx;
  const dy = (y1 - y0) / ny;

  // ---------------------------------------------------------------------
  // Geometria que não depende da vista: amostras, células, escala.
  const G = useMemo(() => {
    const fine = sampleGrid(f, xr, yr, 2 * nx, 2 * ny);
    let [zLo, zHi] = zProp ?? gridRange(fine);
    if (!Number.isFinite(zLo) || !Number.isFinite(zHi)) {
      zLo = 0;
      zHi = 1;
    }
    if (zHi - zLo < 1e-9) {
      zLo -= 1;
      zHi += 1;
    }
    const tol = (zHi - zLo) * 1e-9;
    const inRange = (v) => Number.isFinite(v) && (!zProp || (v >= zLo - tol && v <= zHi + tol));
    const ok = (x, y) => inRange(safe(f, x, y));
    const floorZ = floorProp ?? zLo;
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

    // células da superfície (a grade grossa é a fina de dois em dois)
    const V = (i, j) => fine.V[2 * i][2 * j];
    const cells = [];
    const cellAt = [];
    for (let i = 0; i < nx; i += 1) {
      cellAt.push(new Array(ny).fill(-1));
      for (let j = 0; j < ny; j += 1) {
        const corners = [
          [x0 + i * dx, y0 + j * dy, V(i, j)],
          [x0 + (i + 1) * dx, y0 + j * dy, V(i + 1, j)],
          [x0 + (i + 1) * dx, y0 + (j + 1) * dy, V(i + 1, j + 1)],
          [x0 + i * dx, y0 + (j + 1) * dy, V(i, j + 1)],
        ];
        const flags = corners.map((p) => inRange(p[2]));
        const pushCell = (poly, sub = false) => {
          if (poly.length < 3) return;
          const w = poly.map(W);
          const center = times(1 / w.length, w.reduce(add, [0, 0, 0]));
          const meanZ = poly.reduce((acc, p) => acc + p[2], 0) / poly.length;
          if (cellAt[i][j] < 0) cellAt[i][j] = cells.length;
          const zMax = Math.max(...poly.map((p) => p[2]));
          cells.push({w, center, sub, zMax, normal: unit3(newell(w)), h: clamp((meanZ - zLo) / (zHi - zLo), 0, 1)});
        };
        if (flags.every(Boolean)) {
          pushCell(corners);
          continue;
        }
        // Célula na borda do domínio (ou do corte em z): dividida em 4 × 4
        // pedacinhos, cada um recortado. Perto da borda a superfície costuma
        // ficar íngreme (a do hemisfério fica vertical), e um polígono só,
        // grande e torto, sairia na frente dos vizinhos.
        const K = 4;
        const sx = dx / K;
        const sy = dy / K;
        for (let a = 0; a < K; a += 1) {
          for (let b = 0; b < K; b += 1) {
            const ax = x0 + i * dx + a * sx;
            const by = y0 + j * dy + b * sy;
            const sub4 = [
              [ax, by],
              [ax + sx, by],
              [ax + sx, by + sy],
              [ax, by + sy],
            ].map((p) => [p[0], p[1], safe(f, p[0], p[1])]);
            const fl = sub4.map((p) => inRange(p[2]));
            if (!fl.some(Boolean)) continue;
            const poly = fl.every(Boolean)
              ? sub4
              : clipByPredicate(sub4, ok, fl).map((p) => (p.length === 3 ? p : [p[0], p[1], clamp(safe(f, p[0], p[1]), zLo, zHi)]));
            pushCell(poly, true);
          }
        }
      }
    }
    // Linhas da malha: as retas x = constante e y = constante da grade,
    // levadas para a superfície. São desenhadas como linhas (e não como borda
    // das células) para irem até a borda do domínio, mesmo nas células
    // recortadas.
    const meshLines = [];
    const lift = (x, y, v) => (inRange(v) ? [x, y, v] : null);
    const edgeTo = (A, B) => {
      // A dentro, B fora: o último ponto dentro, por bisseção
      const p = bisect(A, B, ok);
      return [p[0], p[1], clamp(safe(f, p[0], p[1]), zLo, zHi)];
    };
    const trace = (pts) => {
      const out = [];
      for (let k = 0; k < pts.length; k += 1) {
        const cur = lift(...pts[k]);
        if (k > 0) {
          const prev = lift(...pts[k - 1]);
          if (prev && !cur) out.push(edgeTo(pts[k - 1], pts[k]), null);
          if (!prev && cur) out.push(edgeTo(pts[k], pts[k - 1]));
        }
        out.push(cur);
      }
      return out;
    };
    for (let i = 0; i <= nx; i += 1) {
      meshLines.push(trace(fine.ys.map((y, j) => [fine.xs[2 * i], y, fine.V[2 * i][j]])));
    }
    for (let j = 0; j <= ny; j += 1) {
      meshLines.push(trace(fine.xs.map((x, i) => [x, fine.ys[2 * j], fine.V[i][2 * j]])));
    }
    // Borda do domínio, na grade fina: em cada célula com cantos dentro e
    // fora, o segmento entre os dois pontos de borda (achados por bisseção),
    // depois juntados em linhas.
    const edgeSegs = [];
    for (let i = 0; i < 2 * nx; i += 1) {
      for (let j = 0; j < 2 * ny; j += 1) {
        const C = [
          [fine.xs[i], fine.ys[j]],
          [fine.xs[i + 1], fine.ys[j]],
          [fine.xs[i + 1], fine.ys[j + 1]],
          [fine.xs[i], fine.ys[j + 1]],
        ];
        const fl = [fine.V[i][j], fine.V[i + 1][j], fine.V[i + 1][j + 1], fine.V[i][j + 1]].map(inRange);
        if (fl.every(Boolean) || !fl.some(Boolean)) continue;
        const hits = [];
        for (let k = 0; k < 4; k += 1) {
          if (fl[k] !== fl[(k + 1) % 4]) hits.push(fl[k] ? bisect(C[k], C[(k + 1) % 4], ok) : bisect(C[(k + 1) % 4], C[k], ok));
        }
        if (hits.length === 2) edgeSegs.push(hits);
      }
    }
    const domainEdge = joinSegments(edgeSegs);
    return {fine, zLo, zHi, floorZ, zBottom, zTop, s, c, W, ok, inRange, cells, cellAt, meshLines, domainEdge};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x0, x1, y0, y1, zProp?.[0], zProp?.[1], floorProp, nx, ny, equal, aspect[0], aspect[1], aspect[2]]);

  const {W, zLo, zHi, floorZ, zBottom, zTop} = G;
  const at3 = (p) => (p.length === 2 ? [p[0], p[1], safe(f, p[0], p[1])] : p);
  const gradAt = (x, y) => (grad ? grad(x, y) : numericGrad(f, x, y, 1e-5 * Math.max(x1 - x0, y1 - y0)));
  const axesOrigin = axesAt ?? [clamp(0, x0, x1), clamp(0, y0, y1), clamp(0, zBottom, zTop)];
  const axisEnds = [
    [W([x0, axesOrigin[1], axesOrigin[2]]), add(W([x1, axesOrigin[1], axesOrigin[2]]), [AXIS_EXT, 0, 0])],
    [W([axesOrigin[0], y0, axesOrigin[2]]), add(W([axesOrigin[0], y1, axesOrigin[2]]), [0, AXIS_EXT, 0])],
    [W([axesOrigin[0], axesOrigin[1], zBottom]), add(W([axesOrigin[0], axesOrigin[1], zTop]), [0, 0, AXIS_EXT])],
  ];

  // ---------------------------------------------------------------------
  // Moldura: a caixa e as setas cabem em todas as vistas que o aluno pode
  // escolher, e a figura não muda de tamanho enquanto gira.
  const elLo = Math.max(EL_RANGE[0], view[1] - EL_RANGE[1]);
  const elHi = Math.min(EL_RANGE[2], view[1] + EL_RANGE[1]);
  const frame = useMemo(() => {
    const pts = [];
    [x0, x1].forEach((x) => [y0, y1].forEach((y) => [zBottom, zTop].forEach((z) => pts.push(W([x, y, z])))));
    if (axes) axisEnds.forEach((e) => pts.push(e[1]));
    vectors.forEach((v) => {
      pts.push(W(at3(v.to)));
      if (v.from) pts.push(W(at3(v.from)));
    });
    points.forEach((p) => {
      const q = at3(p.at);
      if (q.every(Number.isFinite)) pts.push(W(q));
    });
    const views = [];
    if (rotate) {
      for (let a = 0; a < 360; a += 5) [elLo, view[1], elHi].forEach((e) => views.push([a, e]));
    } else {
      const steps = spin ? 24 : 0;
      for (let k = 0; k <= steps; k += 1) views.push([view[0] - (spin * k) / (steps || 1), view[1]]);
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    views.forEach(([a, e]) => {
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
    const U = (width - 2 * padding) / (maxX - minX);
    return {minX, minY, U, W: width, H: (maxY - minY) * U + 2 * padding};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [G, rotate, view[0], view[1], spin, width, padding, axes]);

  // ---------------------------------------------------------------------
  // Estado: vista, posição do corte, altura do nível.
  const levels = level ? (Array.isArray(level) ? level : [level]) : [];
  const sliceAxis = slice ? (slice.x !== undefined ? 'x' : 'y') : null;
  const sliceRange = slice ? slice.range ?? (sliceAxis === 'x' ? xr : yr) : null;
  const sliceStep = slice ? slice.step ?? niceStep((sliceRange[1] - sliceRange[0]) / 40) : 1;
  const sliderLevel = levels.findIndex((l) => l.slider);

  const [az, setAz] = useState(view[0]);
  const [el, setEl] = useState(view[1]);
  const [sliceAt, setSliceAt] = useState(slice ? slice[sliceAxis] : 0);
  const [levelC, setLevelC] = useState(sliderLevel >= 0 ? levels[sliderLevel].c : 0);

  const sweepSlice = slice && slice.sweep !== undefined;
  const sweepLevel = levels.some((l) => l.sweep !== undefined);
  const animated = Boolean(spin) || sweepSlice || sweepLevel;
  const DUR = 3;
  const {ref, t, total, playing, play} = useAnimation({duration: DUR, autoplay: animated});
  const animOn = animated && (playing || t < total);
  const k = stage(t, 0.2, DUR - 0.2);
  const shownAz = animOn && spin ? view[0] - spin * (1 - k) : az;
  const shownEl = el;
  const shownSlice = animOn && sweepSlice ? slice.sweep + (slice[sliceAxis] - slice.sweep) * k : sliceAt;
  const levelValue = (l, idx) => {
    const target = idx === sliderLevel ? levelC : l.c;
    return animOn && l.sweep !== undefined ? l.sweep + (l.c - l.sweep) * k : target;
  };

  // ---------------------------------------------------------------------
  // Projeção desta vista.
  const cam = cameraOf(shownAz, shownEl);
  const light = unit3(add(add(times(0.8, cam.toward), times(0.6, cam.up)), times(-0.3, cam.right)));
  const {U} = frame;
  const S = (w) => [(dot(w, cam.right) - frame.minX) * U + padding, (-dot(w, cam.up) - frame.minY) * U + padding];
  const SP = (p) => S(W(p));
  const depth = (w) => dot(w, cam.toward);
  const str = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  const cellDepth = G.cells.map((cell) => depth(cell.center));
  // Profundidade da superfície perto de (x, y): a maior entre as células
  // vizinhas. Uma curva sobre a superfície é desenhada logo depois dessa
  // célula, e só some atrás do que está de fato na frente.
  const surfaceDepth = (x, y) => {
    const u = (x - x0) / dx;
    const v = (y - y0) / dy;
    let best = null;
    [Math.floor(u - 0.3), Math.floor(u + 0.3)].forEach((i) =>
      [Math.floor(v - 0.3), Math.floor(v + 0.3)].forEach((j) => {
        const ii = clamp(i, 0, nx - 1);
        const jj = clamp(j, 0, ny - 1);
        const idx = G.cellAt[ii][jj];
        if (idx >= 0 && (best === null || cellDepth[idx] > best)) best = cellDepth[idx];
      }),
    );
    return best;
  };

  const items = [];
  const planeItems = [];
  const cellScreen = [];
  G.cells.forEach((cell, idx) => {
    const facing = dot(cell.normal, cam.toward) >= 0;
    // luz do lado que o aluno vê (a normal virada para ele); o lado oposto à
    // luz fica no tom mais escuro, sem voltar a clarear
    const lam = Math.max(0, (facing ? 1 : -1) * dot(cell.normal, light));
    // contraste moderado: com sombra forte, cada célula plana aparece como
    // uma faceta, e numa superfície íngreme as facetas viram arcos
    const shade = Math.round(66 + 34 * lam);
    // a cor da altura vale dos dois lados; o lado de baixo sai acinzentado
    const height = `color-mix(in oklab, var(--sf-high) ${Math.round(cell.h * 100)}%, var(--sf-low))`;
    const base = facing ? height : `color-mix(in oklab, ${height} 45%, var(--sf-under))`;
    const fill = `color-mix(in oklab, ${base} ${shade}%, var(--sf-shadow))`;
    const screen = cell.w.map(S);
    cellScreen[idx] = screen;
    items.push({d: cellDepth[idx], kind: 'cell', pts: str(screen), fill, sub: cell.sub});
  });

  // Um ponto da tela está escondido quando alguma célula da superfície que o
  // cobre está mais perto do aluno que ele (com folga de `slack` células).
  // `minZ`: só contam as células com algum canto acima dessa altura.
  const cellSize = Math.min(G.s[0] * dx, G.s[1] * dy);
  const occluded = ([px, py], d, minZ = -Infinity, slack = 0.6) =>
    G.cells.some((cell, idx) => {
      if (cell.zMax <= minZ || cellDepth[idx] <= d + slack * cellSize) return false;
      const poly = cellScreen[idx];
      let inside = false;
      for (let a = 0, b = poly.length - 1; a < poly.length; b = a, a += 1) {
        const [xa, ya] = poly[a];
        const [xb, yb] = poly[b];
        if (ya > py !== yb > py && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) inside = !inside;
      }
      return inside;
    });

  // Linha (lista de pontos do espaço, em coordenadas da função) quebrada em
  // pedaços, cada um com a sua profundidade. `onSurface`: a linha está sobre
  // a superfície.
  // Tracejado: cada pedaço é um <line> separado (precisa da sua própria
  // profundidade), então cada um começa o tracejado no ponto em que o
  // anterior parou (`dashoffset` = comprimento já percorrido na tela). Sem
  // isso, pedaços mais curtos que um traço saíam como linha contínua.
  const addLine = (list, style, onSurface = false, bias = 1e-6) => {
    let run = 0;
    for (let q = 1; q < list.length; q += 1) {
      const a = list[q - 1];
      const b = list[q];
      if (!a || !b) continue;
      const wa = W(a);
      const wb = W(b);
      const own = depth(times(0.5, add(wa, wb)));
      let d = own;
      if (onSurface) {
        const sd = surfaceDepth((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (sd !== null) d = Math.max(own, sd);
      }
      const sa = S(wa);
      const sb = S(wb);
      items.push({d: d + bias, kind: 'seg', a: sa, b: sb, offset: style.dash ? run : undefined, ...style});
      run += Math.hypot(sb[0] - sa[0], sb[1] - sa[1]);
    }
  };
  const chop = (a, b, m) => {
    const out = [];
    for (let q = 0; q <= m; q += 1) out.push(add(a, times(q / m, sub(b, a))));
    return out;
  };
  // Retângulo (quatro cantos do espaço) dividido em mu × mv pedaços.
  // `attach`: true desenha cada pedaço logo depois da célula da superfície que
  // está no mesmo (x, y); uma função (x, y) → 'before' | 'after' | null
  // escolhe, pedaço a pedaço, antes ou depois dessa célula.
  const addPatches = (A, B, D, mu, mv, style, attach = false) => {
    for (let i = 0; i < mu; i += 1) {
      for (let j = 0; j < mv; j += 1) {
        const P = (u, v) => add(add(A, times(u, sub(B, A))), times(v, sub(D, A)));
        const quad = [P(i / mu, j / mv), P((i + 1) / mu, j / mv), P((i + 1) / mu, (j + 1) / mv), P(i / mu, (j + 1) / mv)];
        if (style.keep && !quad.every(style.keep)) continue;
        const w = quad.map(W);
        const center = times(0.25, w.reduce(add, [0, 0, 0]));
        let d = depth(center);
        if (attach) {
          const mid = times(0.25, quad.reduce(add, [0, 0, 0]));
          const mode = typeof attach === 'function' ? attach(mid[0], mid[1]) : 'after';
          const sd = mode ? surfaceDepth(mid[0], mid[1]) : null;
          if (sd !== null && mode === 'after') d = Math.max(d, sd) + 2e-6;
          if (sd !== null && mode === 'before') d = Math.min(d, sd) - 2e-6;
        }
        (style.layer === 'top' ? planeItems : items).push({d, kind: 'patch', pts: str(w.map(S)), ...style});
      }
    }
  };

  // malha
  if (mesh) G.meshLines.forEach((line) => addLine(line, {stroke: 'var(--sf-mesh)', width: 0.6, cap: 'butt'}, true, 5e-7));

  // chão
  if (floorOutline) {
    const F = [
      [x0, y0, floorZ],
      [x1, y0, floorZ],
      [x1, y1, floorZ],
      [x0, y1, floorZ],
    ];
    for (let q = 0; q < 4; q += 1) {
      addLine(chop(F[q], F[(q + 1) % 4], q % 2 ? ny : nx), {stroke: 'var(--mv-guide)', width: 1});
    }
  }
  // borda do domínio (onde f deixa de existir, ou sai da faixa `z`) no chão
  if (domainOutline) {
    const dt = domainOutline === true ? {} : domainOutline;
    G.domainEdge.forEach((line) =>
      addLine(
        line.map((p) => [p[0], p[1], floorZ]),
        {stroke: dt.tone ? toneVar(dt.tone) : 'var(--sf-axis)', width: dt.width ?? 1.6, dash: dt.dashed ? '5 4' : undefined},
      ),
    );
  }
  if (box) {
    const xs = [x0, x1];
    const ys = [y0, y1];
    const zs = [zBottom, zTop];
    const edges = [];
    xs.forEach((x) => ys.forEach((y) => edges.push([[x, y, zBottom], [x, y, zTop]])));
    xs.forEach((x) => zs.forEach((z) => edges.push([[x, y0, z], [x, y1, z]])));
    ys.forEach((y) => zs.forEach((z) => edges.push([[x0, y, z], [x1, y, z]])));
    edges.forEach(([a, b]) => addLine(chop(a, b, 12), {stroke: 'var(--mv-guide)', width: 0.9, dash: '3 4'}));
  }

  // eixos (as linhas entram na ordem de profundidade; as pontas e os nomes
  // vão por cima)
  if (axes) {
    axisEnds.forEach(([wa, wb]) => {
      for (let q = 0; q < 2 * nx; q += 1) {
        const a = add(wa, times(q / (2 * nx), sub(wb, wa)));
        const b = add(wa, times((q + 1) / (2 * nx), sub(wb, wa)));
        items.push({d: depth(times(0.5, add(a, b))), kind: 'seg', a: S(a), b: S(b), stroke: 'var(--sf-axis)', width: 1.4});
      }
    });
  }

  // plano de corte, fatia e reta tangente
  const top = [];
  let slopeInfo = null;
  if (slice) {
    const st = slice.tone ?? 2;
    const a = shownSlice;
    const corner = (u, z) => (sliceAxis === 'x' ? [a, u, z] : [u, a, z]);
    const [u0, u1] = sliceAxis === 'x' ? yr : xr;
    const mu = sliceAxis === 'x' ? ny : nx;
    if (slice.plane !== false) {
      addPatches(corner(u0, zBottom), corner(u1, zBottom), corner(u0, zTop), mu, 8, {
        fill: toneVar(st),
        fillOpacity: 0.16,
      });
      const R = [corner(u0, zBottom), corner(u1, zBottom), corner(u1, zTop), corner(u0, zTop)];
      for (let q = 0; q < 4; q += 1) {
        addLine(chop(R[q], R[(q + 1) % 4], q % 2 ? 8 : mu), {stroke: toneVar(st), width: 1, opacity: 0.55});
      }
    }
    const m = 6 * mu;
    const curve = [];
    for (let q = 0; q <= m; q += 1) {
      const u = u0 + ((u1 - u0) * q) / m;
      const p = sliceAxis === 'x' ? [a, u] : [u, a];
      const v = safe(f, p[0], p[1]);
      curve.push(G.inRange(v) ? [p[0], p[1], v] : null);
    }
    if (slice.curve !== false) addLine(curve, {stroke: toneVar(st), width: 3.2}, true);
    if (slice.label) {
      const last = [...curve].reverse().find(Boolean);
      if (last) {
        const [lx, ly] = SP(last);
        top.push(<SvgMath key="slice-label" x={lx + (slice.dx ?? 0)} y={ly + (slice.dy ?? -16)} math={typeof slice.label === 'function' ? slice.label(a) : slice.label} tone={st} fontSize={14} halo />);
      }
    }
    if (slice.tangent !== undefined) {
      const b = slice.tangent;
      const P0 = sliceAxis === 'x' ? [a, b] : [b, a];
      const z0 = safe(f, P0[0], P0[1]);
      if (Number.isFinite(z0)) {
        const g = gradAt(P0[0], P0[1]);
        const slope = sliceAxis === 'x' ? g[1] : g[0];
        slopeInfo = {P0, z0, slope};
        const half = slice.tangentLength ?? 0.3 * (u1 - u0);
        // recorta a reta na altura da caixa
        let lo = -half;
        let hi = half;
        if (Math.abs(slope) > 1e-12) {
          const ta = (zBottom - z0) / slope;
          const tb = (zTop - z0) / slope;
          lo = Math.max(lo, Math.min(ta, tb));
          hi = Math.min(hi, Math.max(ta, tb));
        }
        const pt = (s) => (sliceAxis === 'x' ? [a, b + s, z0 + slope * s] : [b + s, a, z0 + slope * s]);
        const [ax2, ay2] = SP(pt(lo));
        const [bx2, by2] = SP(pt(hi));
        top.push(
          <line key="tan" x1={ax2} y1={ay2} x2={bx2} y2={by2} stroke={toneVar(slice.tangentTone ?? 3)} strokeWidth={2.6} strokeLinecap="round" />,
        );
        if (slice.point !== false) {
          const [px, py] = SP([P0[0], P0[1], z0]);
          top.push(<circle key="tanpt" cx={px} cy={py} r={4.8} fill={toneVar(slice.tangentTone ?? 3)} stroke="var(--mv-paper)" strokeWidth={1.5} />);
          if (slice.pointLabel) {
            top.push(<SvgMath key="tanptl" x={px + (slice.pointDx ?? 0)} y={py + (slice.pointDy ?? -17)} math={slice.pointLabel} tone={slice.tangentTone ?? 3} fontSize={14} halo />);
          }
        }
      }
    }
  }

  // plano tangente
  if (tangentPlane) {
    const tt = tangentPlane.tone ?? 3;
    const [px, py] = tangentPlane.at;
    const z0 = safe(f, px, py);
    if (Number.isFinite(z0)) {
      const [gx, gy] = gradAt(px, py);
      const r = tangentPlane.size ?? 0.25 * Math.min(x1 - x0, y1 - y0);
      const Lz = (x, y) => z0 + gx * (x - px) + gy * (y - py);
      const C = (x, y) => [x, y, Lz(x, y)];
      const zTol = (zTop - zBottom) * 0.02;
      const keep = (p) => p[0] >= x0 - 1e-9 && p[0] <= x1 + 1e-9 && p[1] >= y0 - 1e-9 && p[1] <= y1 + 1e-9 && p[2] >= zBottom - zTol && p[2] <= zTop + zTol;
      const m = tangentPlane.n ?? 6;
      addPatches(C(px - r, py - r), C(px + r, py - r), C(px - r, py + r), m, m, {
        fill: toneVar(tt),
        fillOpacity: tangentPlane.opacity ?? 0.38,
        stroke: toneVar(tt),
        strokeOpacity: 0.55,
        strokeWidth: 0.7,
        keep,
        // por padrão o plano tangente fica por cima da superfície,
        // translúcido: perto do ponto os dois quase coincidem, e o pintor
        // deixaria o plano em retalhos
        layer: tangentPlane.occlude ? undefined : 'top',
      }, true);
      if (tangentPlane.lines) {
        [[1, 0], [0, 1]].forEach(([ux, uy], q) => {
          const A = C(px - r * ux, py - r * uy);
          const B = C(px + r * ux, py + r * uy);
          const [ax2, ay2] = SP(A);
          const [bx2, by2] = SP(B);
          top.push(<line key={`tpl${q}`} x1={ax2} y1={ay2} x2={bx2} y2={by2} stroke={toneVar(tangentPlane.lineTone ?? 2)} strokeWidth={2.4} strokeLinecap="round" />);
        });
      }
      if (tangentPlane.point !== false) {
        const [sx, sy] = SP([px, py, z0]);
        top.push(<circle key="tppt" cx={sx} cy={sy} r={4.8} fill={toneVar(tt)} stroke="var(--mv-paper)" strokeWidth={1.5} />);
        if (tangentPlane.label) {
          top.push(<SvgMath key="tpl" x={sx + (tangentPlane.dx ?? 0)} y={sy + (tangentPlane.dy ?? -17)} math={tangentPlane.label} tone={tt} fontSize={14} halo />);
        }
      }
    }
  }

  // curvas de nível sobre a superfície e no chão
  levels.forEach((l, idx) => {
    const lt = l.tone ?? 3;
    const c = levelValue(l, idx);
    const segs = isoSegments(G.fine, c, f);
    segs.forEach(([p, q]) => {
      addLine([[p[0], p[1], c], [q[0], q[1], c]], {stroke: toneVar(lt), width: 3}, true);
      if (l.floor !== false) addLine([[p[0], p[1], floorZ], [q[0], q[1], floorZ]], {stroke: toneVar(lt), width: 2});
    });
    if (l.plane) {
      // O plano horizontal z = c corta a superfície, e o pintor erra em
      // peças que se cruzam. Mas, olhando de cima, um ponto do plano só pode
      // ser escondido por um pedaço da superfície mais alto que c. Então cada
      // pedaço do plano é testado contra essas células e, se nenhuma o cobre,
      // vai para a camada de cima (translúcido).
      for (let i = 0; i < nx; i += 1) {
        for (let j = 0; j < ny; j += 1) {
          const quad = [
            [x0 + i * dx, y0 + j * dy, c],
            [x0 + (i + 1) * dx, y0 + j * dy, c],
            [x0 + (i + 1) * dx, y0 + (j + 1) * dy, c],
            [x0 + i * dx, y0 + (j + 1) * dy, c],
          ];
          const w = quad.map(W);
          const center = times(0.25, w.reduce(add, [0, 0, 0]));
          if (occluded(S(center), depth(center), c, 0)) continue;
          planeItems.push({d: depth(center), kind: 'patch', pts: str(w.map(S)), fill: toneVar(lt), fillOpacity: 0.14});
        }
      }
    }
    const lines = joinSegments(segs).sort((p, q) => q.length - p.length);
    if (l.connect && lines.length && l.floor !== false) {
      const line = lines[0];
      for (let q = 0; q < l.connect; q += 1) {
        const p = line[Math.floor(((q + 0.5) * (line.length - 1)) / l.connect)];
        addLine(chop([p[0], p[1], c], [p[0], p[1], floorZ], 10), {stroke: toneVar(lt), width: 1.2, dash: '4 4', opacity: 0.8});
      }
    }
    if (l.label && lines.length) {
      const line = lines[0];
      const p = line[Math.floor((line.length - 1) * (l.labelAt ?? 0.25))];
      const [lx, ly] = SP([p[0], p[1], c]);
      top.push(<SvgMath key={`lvl${idx}`} x={lx + (l.dx ?? 0)} y={ly + (l.dy ?? -16)} math={typeof l.label === 'function' ? l.label(c) : l.label} tone={lt} fontSize={14} halo />);
    }
  });

  // curvas parametrizadas
  curves.forEach((cv, idx) => {
    const ct = cv.tone ?? 2;
    const [ta, tb] = cv.t ?? [0, 1];
    const m = cv.samples ?? 160;
    const list = [];
    for (let q = 0; q <= m; q += 1) {
      const tt = ta + ((tb - ta) * q) / m;
      const px = cv.x(tt);
      const py = cv.y(tt);
      const pz = cv.z ? cv.z(tt) : safe(f, px, py);
      list.push(Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(pz) ? [px, py, pz] : null);
    }
    addLine(list, {stroke: toneVar(ct), width: cv.width ?? 3, dash: cv.dashed ? '6 5' : undefined}, !cv.z);
    if (cv.floor) addLine(list.map((p) => (p ? [p[0], p[1], floorZ] : null)), {stroke: toneVar(ct), width: 1.6, dash: '5 4'});
    const valid = list.filter(Boolean);
    if (cv.arrow && valid.length > 3) {
      const [ex, ey] = SP(valid[valid.length - 1]);
      const [bx2, by2] = SP(valid[valid.length - 4]);
      top.push(<path key={`cva${idx}`} d={arrowHead(bx2, by2, ex, ey, 11)} fill={toneVar(ct)} />);
    }
    if (cv.label && valid.length) {
      const p = valid[Math.floor((valid.length - 1) * (cv.labelAt ?? 1))];
      const [lx, ly] = SP(p);
      top.push(<SvgMath key={`cvl${idx}`} x={lx + (cv.dx ?? 0)} y={ly + (cv.dy ?? -16)} math={cv.label} tone={ct} fontSize={14} halo />);
    }
  });

  items.sort((p, q) => p.d - q.d);
  planeItems.sort((p, q) => p.d - q.d);
  items.push(...planeItems);

  // ---------------------------------------------------------------------
  // Camada de cima: eixos (pontas e nomes), segmentos, vetores, pontos.
  const overlay = [];
  if (axes) {
    axisEnds.forEach(([wa, wb], q) => {
      const [ax2, ay2] = S(wa);
      const [bx2, by2] = S(wb);
      const len = Math.hypot(bx2 - ax2, by2 - ay2) || 1;
      const ux = (bx2 - ax2) / len;
      const uy = (by2 - ay2) / len;
      // Ponta do eixo escondida atrás da superfície (eixo deitado no chão
      // embaixo de uma superfície alta): a seta não é desenhada, e o nome
      // vai para o último trecho visível do eixo, ao lado dele (para fora da
      // figura). Se o eixo some inteiro, o nome fica na ponta.
      if (occluded([bx2, by2], depth(wb))) {
        let spot = null;
        for (let k = 1; k <= 60 && !spot; k += 1) {
          const tt = 1 - k / 60;
          const wp = add(wa, times(tt, sub(wb, wa)));
          const sp = S(wp);
          if (!occluded(sp, depth(wp))) spot = sp;
        }
        if (spot) {
          const c0 = S([0, 0, 0]);
          let nx2 = -uy;
          let ny2 = ux;
          if ((spot[0] - c0[0]) * nx2 + (spot[1] - c0[1]) * ny2 < 0) {
            nx2 = -nx2;
            ny2 = -ny2;
          }
          overlay.push(<SvgMath key={`axl${q}`} x={spot[0] + nx2 * 14} y={spot[1] + ny2 * 14} math={axisLabels[q]} fontSize={15} halo />);
        } else {
          overlay.push(<SvgMath key={`axl${q}`} x={bx2 + ux * 13} y={by2 + uy * 13} math={axisLabels[q]} fontSize={15} halo />);
        }
        return;
      }
      overlay.push(<path key={`axh${q}`} d={arrowHead(ax2, ay2, bx2, by2, 9)} fill="var(--sf-axis)" />);
      overlay.push(<SvgMath key={`axl${q}`} x={bx2 + ux * 13} y={by2 + uy * 13} math={axisLabels[q]} fontSize={15} halo />);
    });
    if (ticks) {
      const cs = S([0, 0, 0]);
      ['x', 'y', 'z'].forEach((name, q) => {
        (ticks[name] || []).forEach((v) => {
          const p = [...axesOrigin];
          p[q] = v;
          const [tx, ty] = SP(p);
          // número de um trecho do eixo escondido atrás da superfície não é
          // escrito: ele apareceria solto em cima da malha
          if (occluded([tx, ty], depth(W(p)))) return;
          const [ex, ey] = S(axisEnds[q][1]);
          const [sx0, sy0] = S(axisEnds[q][0]);
          const al = Math.hypot(ex - sx0, ey - sy0) || 1;
          // traço perpendicular ao eixo na tela, número do lado de fora da caixa
          const nxs = -(ey - sy0) / al;
          const nys = (ex - sx0) / al;
          const out = (tx - cs[0]) * nxs + (ty - cs[1]) * nys >= 0 ? 1 : -1;
          overlay.push(<line key={`tk${q}${v}`} x1={tx - nxs * 4} y1={ty - nys * 4} x2={tx + nxs * 4} y2={ty + nys * 4} stroke="var(--sf-axis)" strokeWidth={1.3} />);
          overlay.push(<SvgMath key={`tn${q}${v}`} x={tx + nxs * 14 * out} y={ty + nys * 14 * out} math={numTex(v)} fontSize={12} halo />);
        });
      });
    }
  }
  segments.forEach((sg, idx) => {
    const [ax2, ay2] = SP(at3(sg.from));
    const [bx2, by2] = SP(at3(sg.to));
    overlay.push(<line key={`sg${idx}`} x1={ax2} y1={ay2} x2={bx2} y2={by2} stroke={sg.tone ? toneVar(sg.tone) : 'var(--mv-guide)'} strokeWidth={sg.width ?? 1.6} strokeDasharray={sg.dashed ? '5 4' : undefined} />);
  });
  vectors.forEach((v, idx) => {
    const from = at3(v.from ?? [0, 0, 0]);
    const to = at3(v.to);
    const [ax2, ay2] = SP(from);
    const [bx2, by2] = SP(to);
    const len = Math.hypot(bx2 - ax2, by2 - ay2);
    if (len < 3) return;
    const ux = (bx2 - ax2) / len;
    const uy = (by2 - ay2) / len;
    const head = Math.min(11, len * 0.5);
    overlay.push(
      <g key={`vec${idx}`}>
        <line x1={ax2} y1={ay2} x2={bx2 - ux * head * 0.8} y2={by2 - uy * head * 0.8} stroke={toneVar(v.tone ?? 2)} strokeWidth={v.width ?? 2.6} />
        <path d={arrowHead(ax2, ay2, bx2, by2, head)} fill={toneVar(v.tone ?? 2)} />
      </g>,
    );
    if (v.label) {
      overlay.push(<SvgMath key={`vecl${idx}`} x={bx2 + (v.dx ?? ux * 14)} y={by2 + (v.dy ?? uy * 14)} math={v.label} tone={v.tone ?? 2} fontSize={14} halo />);
    }
  });
  points.forEach((p, idx) => {
    const q = at3(p.at);
    if (!q.every(Number.isFinite)) return;
    const [sx, sy] = SP(q);
    const pt = p.tone ?? 2;
    if (p.drop) {
      const [fx2, fy2] = SP([q[0], q[1], floorZ]);
      overlay.push(<line key={`pd${idx}`} x1={sx} y1={sy} x2={fx2} y2={fy2} stroke={toneVar(pt)} strokeWidth={1.4} strokeDasharray="4 4" />);
      overlay.push(<circle key={`pf${idx}`} cx={fx2} cy={fy2} r={3.2} fill={toneVar(pt)} opacity={0.8} />);
    }
    // atrás da superfície, o ponto sai vazado: o aluno vê onde ele está sem
    // achar que está na frente
    const hidden = p.hidden ?? occluded([sx, sy], depth(W(q)));
    overlay.push(
      hidden ? (
        <circle key={`pt${idx}`} cx={sx} cy={sy} r={p.r ?? 4.8} fill="var(--mv-paper)" stroke={toneVar(pt)} strokeWidth={2} strokeDasharray="2.5 2" />
      ) : (
        <circle key={`pt${idx}`} cx={sx} cy={sy} r={p.r ?? 4.8} fill={toneVar(pt)} stroke="var(--mv-paper)" strokeWidth={1.5} />
      ),
    );
    if (p.label) {
      overlay.push(<SvgMath key={`ptl${idx}`} x={sx + (p.dx ?? 0)} y={sy + (p.dy ?? -17)} math={p.label} tone={pt} fontSize={14} halo />);
    }
  });
  labels.forEach((lb, idx) => {
    const [sx, sy] = SP(at3(lb.at));
    overlay.push(<SvgMath key={`lb${idx}`} x={sx + (lb.dx ?? 0)} y={sy + (lb.dy ?? 0)} math={lb.math} tone={lb.tone} anchor={lb.anchor ?? 'middle'} fontSize={lb.fontSize ?? 14} halo />);
  });

  // ---------------------------------------------------------------------
  // Girar arrastando.
  const dragRef = useRef(null);
  const onDown = (e) => {
    if (!rotate || animOn) return;
    dragRef.current = {x: e.clientX, y: e.clientY, az, el};
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const d0 = dragRef.current;
    if (!d0) return;
    setAz(Math.round(wrapAz(d0.az - (e.clientX - d0.x) * 0.6)));
    setEl(Math.round(clamp(d0.el + (e.clientY - d0.y) * 0.4, elLo, elHi)));
  };
  const onUp = () => {
    dragRef.current = null;
  };

  const interactive = rotate || (slice && slice.slider !== false) || sliderLevel >= 0 || animated;
  const zAxisLabel = axisLabels[2];

  const svg = (
    <svg
      className={`${styles.scene} ${rotate ? styles.grab : ''}`}
      style={{'--sf-tone': `var(--mv-tone-${tone || 1})`, maxWidth: `${frame.W}px`}}
      viewBox={`0 0 ${frame.W.toFixed(1)} ${frame.H.toFixed(1)}`}
      role="img"
      aria-label={ariaLabel ?? caption ?? `Gráfico de ${zAxisLabel} = ${fname}(x, y) em três dimensões`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {items.map((it, idx) => {
        if (it.kind === 'cell') {
          return (
            <polygon
              key={idx}
              points={it.pts}
              fill={it.fill}
              fillOpacity={opacity}
              stroke={it.fill}
              strokeWidth={0.5}
              strokeLinejoin="round"
            />
          );
        }
        if (it.kind === 'patch') {
          return (
            <polygon
              key={idx}
              points={it.pts}
              fill={it.fill}
              fillOpacity={it.fillOpacity}
              stroke={it.stroke ?? 'none'}
              strokeOpacity={it.strokeOpacity}
              strokeWidth={it.strokeWidth}
            />
          );
        }
        return (
          <line
            key={idx}
            x1={it.a[0].toFixed(1)}
            y1={it.a[1].toFixed(1)}
            x2={it.b[0].toFixed(1)}
            y2={it.b[1].toFixed(1)}
            stroke={it.stroke}
            strokeWidth={it.width}
            strokeOpacity={it.opacity}
            strokeDasharray={it.dash}
            strokeDashoffset={it.offset ? it.offset.toFixed(1) : undefined}
            strokeLinecap={it.cap ?? (it.dash ? 'butt' : 'round')}
          />
        );
      })}
      {top}
      {overlay}
    </svg>
  );

  if (!interactive) {
    return (
      <figure className={styles.figure}>
        {svg}
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
    );
  }

  // nomes dos eixos como a lição os chamou (`axisLabels`), no painel e no
  // deslizante; uma letra simples sai como texto, o resto em KaTeX
  const sliceName = sliceAxis ? axisLabels[sliceAxis === 'x' ? 0 : 1] : '';
  const otherName = sliceAxis ? axisLabels[sliceAxis === 'x' ? 1 : 0] : '';
  const nameEl = (name, value) =>
    /^[A-Za-z]$/.test(name) ? `${name} = ${value}` : <Formula math={`${name} = ${value.replace(',', '{,}').replace('−', '-')}`} />;
  const readSlice = slice && slice.readout ? slice.readout(shownSlice) : null;
  const readLevel = sliderLevel >= 0 && levels[sliderLevel].readout ? levels[sliderLevel].readout(levelC) : null;

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure className={styles.inner}>
        {svg}
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      {(readSlice || readLevel || (slopeInfo && slice.showSlope !== false)) && (
        <div className={shared.readout} aria-live="polite">
          {readSlice && (
            <p className={shared.formula}>
              <Formula math={readSlice} />
            </p>
          )}
          {slopeInfo && slice.showSlope !== false && (
            <p className={shared.formula}>
              <Formula
                math={`\\text{inclinação da fatia: } \\frac{\\partial ${fname}}{\\partial ${otherName}}${pairTex(sliceAxis === 'x' ? [shownSlice, slopeInfo.P0[1]] : [slopeInfo.P0[0], shownSlice])} ${eqTex(slopeInfo.slope)} ${numTex(slopeInfo.slope)}`}
              />
            </p>
          )}
          {readLevel && (
            <p className={shared.formula}>
              <Formula math={readLevel} />
            </p>
          )}
        </div>
      )}

      <div className={shared.controls}>
        {slice && slice.slider !== false && (
          <label className={shared.control}>
            <span>
              Mover o corte: <strong>{nameEl(sliceName, numText(shownSlice))}</strong>
            </span>
            <input
              type="range"
              min={sliceRange[0]}
              max={sliceRange[1]}
              step={sliceStep}
              value={sliceAt}
              disabled={animOn}
              onChange={(e) => setSliceAt(Number(e.target.value))}
              aria-label={`Posição do plano de corte, ${sliceName}`}
            />
          </label>
        )}
        {sliderLevel >= 0 && (
          <label className={shared.control}>
            <span>
              Altura do nível: <strong>{levels[sliderLevel].name ?? 'c'} = {numText(levelValue(levels[sliderLevel], sliderLevel))}</strong>
            </span>
            <input
              type="range"
              min={levels[sliderLevel].slider[0]}
              max={levels[sliderLevel].slider[1]}
              step={levels[sliderLevel].slider[2] ?? niceStep((levels[sliderLevel].slider[1] - levels[sliderLevel].slider[0]) / 40)}
              value={levelC}
              disabled={animOn}
              onChange={(e) => setLevelC(Number(e.target.value))}
              aria-label="Altura da curva de nível"
            />
          </label>
        )}
        {rotate && (
          <label className={shared.control}>
            <span>
              Girar a superfície (ou arraste o desenho): <strong>{Math.round(shownAz)}°</strong>
            </span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={az}
              disabled={animOn}
              onChange={(e) => setAz(Number(e.target.value))}
              aria-label="Giro da superfície em torno do eixo vertical"
            />
          </label>
        )}
      </div>
      {animated && (
        <div className={shared.buttons}>
          <button type="button" disabled={playing} onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
