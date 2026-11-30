import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// Curvas de nível e setas do gradiente de uma função de R² em R (lição 9.37).
//
// Cada regra da lição tem um caso pronto (`kind`):
//   'linear'     f = 2x₁ + x₂ = a·x, com a = (2, 1): retas paralelas, a mesma
//                seta em todo ponto;
//   'norma'      f = x₁² + x₂²: círculos, setas 2x apontando para fora, que
//                crescem com a distância à origem;
//   'quadratica' f = xᵀAx com A = [[2, 2], [0, 1]], não simétrica: elipses; o
//                botão mostra também a seta errada 2Ax, que não é
//                perpendicular à curva de nível;
//   'residuo'    o SQE dos três pontos da lição 11.12 como função de
//                c = (m, n): elipses alongadas em volta do mínimo (0,5; 1,5),
//                onde a seta some.
// As curvas saem de uma grade (marching squares); a curva que passa pelo ponto
// escolhido fica destacada. O painel compara a regra com a diferença central.

const CASES = {
  linear: {
    f: (x, y) => 2 * x + y,
    g: (x, y) => [2, 1],
    win: [-3, 3, -3, 3],
    levels: [-8, -6, -4, -2, 0, 2, 4, 6, 8],
    spacing: 1,
    mode: 'proportional',
    p0: [1, -1],
    step: 0.5,
    names: ['x_1', 'x_2'],
    fTex: 'f(\\vec{x}) = 2x_1 + x_2',
    ruleTex: '\\vec{a}',
  },
  norma: {
    f: (x, y) => x * x + y * y,
    g: (x, y) => [2 * x, 2 * y],
    win: [-3, 3, -3, 3],
    levels: [0.25, 1, 2.25, 4, 6.25, 9],
    spacing: 1,
    mode: 'proportional',
    p0: [2, 1],
    step: 0.5,
    names: ['x_1', 'x_2'],
    fTex: 'f(\\vec{x}) = x_1^2 + x_2^2',
    ruleTex: '2\\vec{x}',
  },
  quadratica: {
    f: (x, y) => 2 * x * x + 2 * x * y + y * y,
    g: (x, y) => [4 * x + 2 * y, 2 * x + 2 * y],
    wrong: (x, y) => [4 * x + 4 * y, 2 * y],
    win: [-2.5, 2.5, -2.5, 2.5],
    levels: [0.5, 1.5, 3, 5, 8],
    spacing: 0.833,
    mode: 'direction',
    p0: [1, 1],
    step: 0.5,
    names: ['x_1', 'x_2'],
    fTex: 'f(\\vec{x}) = 2x_1^2 + 2x_1x_2 + x_2^2',
    ruleTex: '(A + A^{\\mathsf{T}})\\vec{x}',
    wrongTex: '2A\\vec{x}',
  },
  residuo: {
    f: (m, n) => 5 * m * m + 6 * m * n + 3 * n * n - 14 * m - 12 * n + 14,
    g: (m, n) => [10 * m + 6 * n - 14, 6 * m + 6 * n - 12],
    win: [-1, 2, 0, 3],
    levels: [1.6, 2, 2.75, 4, 6, 9, 13],
    spacing: 0.5,
    mode: 'direction',
    p0: [1, 0.5],
    step: 0.25,
    names: ['m', 'n'],
    fTex: '\\text{SQE}(m, n)',
    ruleTex: '2A^{\\mathsf{T}}(A\\vec{c} - \\vec{b})',
    min: [0.5, 1.5],
  },
};

const SIZE = 340;
const PAD = 30;
const N = 72;
const tone = (k) => `var(--mv-tone-${k})`;

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const pair = (p, d = 2) => {
  const a = num(p[0], d);
  const b = num(p[1], d);
  const sep = a.includes(',') || b.includes(',') ? ';\\ ' : ',\\ ';
  return `(${a}${sep}${b})`;
};

// Segmentos das curvas de nível de f na janela, por marching squares.
function contour(f, [x0, x1, y0, y1], level) {
  const segs = [];
  const dx = (x1 - x0) / N;
  const dy = (y1 - y0) / N;
  const v = [];
  for (let i = 0; i <= N; i += 1) {
    v.push([]);
    for (let j = 0; j <= N; j += 1) v[i].push(f(x0 + i * dx, y0 + j * dy) - level);
  }
  const cross = (xa, ya, va, xb, yb, vb) => {
    const s = va / (va - vb);
    return [xa + (xb - xa) * s, ya + (yb - ya) * s];
  };
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) {
      const xa = x0 + i * dx;
      const xb = xa + dx;
      const ya = y0 + j * dy;
      const yb = ya + dy;
      const c = [
        [xa, ya, v[i][j]],
        [xb, ya, v[i + 1][j]],
        [xb, yb, v[i + 1][j + 1]],
        [xa, yb, v[i][j + 1]],
      ];
      const pts = [];
      for (let k = 0; k < 4; k += 1) {
        const p = c[k];
        const q = c[(k + 1) % 4];
        if ((p[2] < 0) !== (q[2] < 0)) pts.push(cross(p[0], p[1], p[2], q[0], q[1], q[2]));
      }
      if (pts.length === 2) segs.push([pts[0], pts[1]]);
      if (pts.length === 4) {
        segs.push([pts[0], pts[1]]);
        segs.push([pts[2], pts[3]]);
      }
    }
  }
  return segs;
}

function Arrow({from, to, stroke, width = 2, head = 7}) {
  const [ax, ay] = from;
  const [bx, by] = to;
  const L = Math.hypot(bx - ax, by - ay);
  if (L < 1) return null;
  const ux = (bx - ax) / L;
  const uy = (by - ay) / L;
  const hd = Math.min(head, L * 0.45);
  const sx = bx - ux * hd;
  const sy = by - uy * hd;
  return (
    <g>
      <line x1={ax} y1={ay} x2={sx} y2={sy} stroke={stroke} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${bx} ${by} L ${sx - uy * hd * 0.5} ${sy + ux * hd * 0.5} L ${sx + uy * hd * 0.5} ${sy - ux * hd * 0.5} Z`} fill={stroke} />
    </g>
  );
}

export default function GradVetorCampo({kind = 'linear', caption, showWrong = false}) {
  const c = CASES[kind];
  const [p, setP] = useState(c.p0);
  const [wrong, setWrong] = useState(showWrong);
  const [x0, x1, y0, y1] = c.win;
  const unit = (SIZE - 2 * PAD) / (x1 - x0);
  const X = (x) => PAD + (x - x0) * unit;
  const Y = (y) => SIZE - PAD - (y - y0) * unit;

  const toPath = (segs) =>
    segs.map(([a, b]) => `M ${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)} L ${X(b[0]).toFixed(1)} ${Y(b[1]).toFixed(1)}`).join(' ');

  // grade das setas
  const grid = [];
  for (let gx = x0 + c.spacing / 2; gx < x1; gx += c.spacing) {
    for (let gy = y0 + c.spacing / 2; gy < y1; gy += c.spacing) grid.push([gx, gy]);
  }
  const maxG = Math.max(...grid.map(([gx, gy]) => Math.hypot(...c.g(gx, gy))), 1e-9);
  const scale = (0.85 * c.spacing) / maxG; // modo proporcional
  const vecEnd = (q, gv, big = false) => {
    const len = Math.hypot(...gv);
    if (len < 1e-9) return q;
    if (c.mode === 'proportional') return [q[0] + gv[0] * scale, q[1] + gv[1] * scale];
    const L = (big ? 1.05 : 0.7) * c.spacing;
    return [q[0] + (gv[0] / len) * L, q[1] + (gv[1] / len) * L];
  };

  const fp = c.f(p[0], p[1]);
  const gp = c.g(p[0], p[1]);
  const h = 1e-3;
  const cd = [
    (c.f(p[0] + h, p[1]) - c.f(p[0] - h, p[1])) / (2 * h),
    (c.f(p[0], p[1] + h) - c.f(p[0], p[1] - h)) / (2 * h),
  ];
  const wp = c.wrong ? c.wrong(p[0], p[1]) : null;
  const atMin = Math.hypot(...gp) < 1e-9;

  const ticksX = [];
  for (let v = Math.ceil(x0); v <= x1; v += 1) ticksX.push(v);
  const ticksY = [];
  for (let v = Math.ceil(y0); v <= y1; v += 1) ticksY.push(v);
  const axisY = x0 <= 0 && x1 >= 0 ? X(0) : PAD;
  const axisX = y0 <= 0 && y1 >= 0 ? Y(0) : SIZE - PAD;

  const slider = (idx) => {
    const lo = idx === 0 ? x0 : y0;
    const hi = idx === 0 ? x1 : y1;
    return (
      <label className={shared.control} key={idx}>
        <span>
          <Formula math={c.names[idx]} /> = {num(p[idx]).replace('{,}', ',')}
        </span>
        <input
          type="range"
          min={lo + c.step}
          max={hi - c.step}
          step={c.step}
          value={p[idx]}
          onChange={(e) => {
            const v = Number(e.target.value);
            setP((old) => (idx === 0 ? [v, old[1]] : [old[0], v]));
          }}
          aria-label={`coordenada ${idx + 1} do ponto`}
        />
      </label>
    );
  };

  return (
    <div className={shared.wrapper} data-explorer={`grad-vetor-campo-${kind}`}>
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{maxWidth: `${SIZE + 40}px`}}
          role="img"
          aria-label={`Curvas de nível de ${c.fTex} e setas do gradiente. Ponto escolhido ${pair(p)}, gradiente ${pair(gp)}.`}
        >
          {/* eixos */}
          <line x1={PAD} x2={SIZE - PAD} y1={axisX} y2={axisX} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
          <line x1={axisY} x2={axisY} y1={PAD} y2={SIZE - PAD} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
          {ticksX.map((v) =>
            v === 0 && axisY === X(0) ? null : (
              <g key={`x${v}`}>
                <line x1={X(v)} x2={X(v)} y1={axisX - 3} y2={axisX + 3} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={X(v)} y={axisX + 13} math={String(v)} fontSize={10} space={30} halo />
              </g>
            ),
          )}
          {ticksY.map((v) =>
            v === 0 && axisX === Y(0) ? null : (
              <g key={`y${v}`}>
                <line x1={axisY - 3} x2={axisY + 3} y1={Y(v)} y2={Y(v)} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={axisY - 6} y={Y(v)} anchor="end" math={String(v)} fontSize={10} space={24} halo />
              </g>
            ),
          )}
          <SvgMath x={SIZE - PAD + 4} y={axisX - 12} anchor="end" math={c.names[0]} fontSize={13} space={30} halo />
          <SvgMath x={axisY + 6} y={PAD - 10} anchor="start" math={c.names[1]} fontSize={13} space={30} />

          {/* curvas de nível */}
          {c.levels.map((L) => (
            <path key={L} d={toPath(contour(c.f, c.win, L))} fill="none" stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
          ))}
          {!atMin && <path d={toPath(contour(c.f, c.win, fp))} fill="none" stroke={tone(3)} strokeWidth={2.2} />}

          {/* campo de setas */}
          {grid.map((q, i) => {
            const gv = c.g(q[0], q[1]);
            const e = vecEnd(q, gv);
            return <Arrow key={i} from={[X(q[0]), Y(q[1])]} to={[X(e[0]), Y(e[1])]} stroke="var(--ifm-color-emphasis-600)" width={1.2} head={5} />;
          })}

          {c.min && (
            <g>
              <circle cx={X(c.min[0])} cy={Y(c.min[1])} r={4} fill="var(--ifm-font-color-base)" />
              <SvgMath x={X(c.min[0]) + 8} y={Y(c.min[1]) + 14} anchor="start" math={'\\text{mínimo}'} fontSize={12} halo space={80} />
            </g>
          )}

          {/* ponto escolhido */}
          {wrong && wp && (
            <Arrow from={[X(p[0]), Y(p[1])]} to={(() => { const e = vecEnd(p, wp, true); return [X(e[0]), Y(e[1])]; })()} stroke={tone(2)} width={3} head={10} />
          )}
          {!atMin && (
            <Arrow from={[X(p[0]), Y(p[1])]} to={(() => { const e = vecEnd(p, gp, true); return [X(e[0]), Y(e[1])]; })()} stroke={tone(1)} width={3} head={10} />
          )}
          <circle cx={X(p[0])} cy={Y(p[1])} r={5} fill="var(--mv-paper)" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${c.fTex} \\text{ no ponto } ${pair(p)}: \\ ${num(fp, 3)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{pela regra, } ${c.ruleTex} = ${pair(gp, 3)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{diferença central } (h = 0{,}001)\\text{: } ${pair(cd, 3)}`} />
        </p>
        {wrong && wp && (
          <p className={shared.formula} style={{color: tone(2)}}>
            <Formula math={`\\text{conta errada, } ${c.wrongTex} = ${pair(wp, 3)}`} />
          </p>
        )}
        {atMin && <p>Aqui o gradiente é o vetor nulo: não há seta para desenhar.</p>}
      </div>
      <div className={shared.controls}>
        {slider(0)}
        {slider(1)}
      </div>
      {c.wrong && (
        <div className={shared.buttons}>
          <button type="button" aria-pressed={wrong} onClick={() => setWrong((w) => !w)}>
            {wrong ? 'Esconder a conta errada' : 'Mostrar a conta errada, 2Ax'}
          </button>
        </div>
      )}
    </div>
  );
}
