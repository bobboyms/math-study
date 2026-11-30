import React, {useMemo, useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, eqTex} from '../MapaDeNivel/contorno';
import {MAPAS} from './mapas';

// A grade das variáveis novas e a imagem dela (lição 9.47).
//
// Dois painéis. À esquerda, a região S do plano (u, v) dividida em n × n
// células, com uma célula destacada (a que contém o ponto escolhido; clique
// em S para escolher outro). À direita, a imagem R = T(S) no plano (x, y):
// as retas da grade viram curvas, a célula destacada vira a região verde, e
// o paralelogramo tracejado é a imagem da célula pela jacobiana no centro
// dela. As setas são Δu vezes a coluna 1 (tom 1) e Δv vezes a coluna 2
// (tom 2). O painel compara a área da imagem com |det J| × Δu Δv e soma
// |det J| × Δu Δv em todas as células, contra a área de R.
//
// Props: preset ('bairro', 'hiperbole', 'polar', 'duasVoltas'; ver mapas.js),
// ns, initial (índice em ns), caption, explorer.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-500)';
const PW = 220;
const PAD = 30;

const det2 = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];

function shoelace(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const [a, b] = pts[i];
    const [c, d] = pts[(i + 1) % pts.length];
    s += a * d - b * c;
  }
  return Math.abs(s) / 2;
}

// Contorno de um retângulo [a0, a1] × [b0, b1] do plano uv levado por T.
function cellPath(T, a0, a1, b0, b1, k) {
  const pts = [];
  for (let i = 0; i < k; i += 1) pts.push(T(a0 + ((a1 - a0) * i) / k, b0));
  for (let i = 0; i < k; i += 1) pts.push(T(a1, b0 + ((b1 - b0) * i) / k));
  for (let i = 0; i < k; i += 1) pts.push(T(a1 - ((a1 - a0) * i) / k, b1));
  for (let i = 0; i < k; i += 1) pts.push(T(a0, b1 - ((b1 - b0) * i) / k));
  return pts;
}

function Arrow({x1, y1, x2, y2, tone, width = 2.2}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 14) return null;
  const ux = dx / len;
  const uy = dy / len;
  const h = 7;
  const bx = x2 - ux * h;
  const by = y2 - uy * h;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={toneVar(tone)} strokeWidth={width} strokeLinecap="round" />
      <path
        d={`M ${x2} ${y2} L ${bx - uy * 3.6} ${by + ux * 3.6} L ${bx + uy * 3.6} ${by - ux * 3.6} Z`}
        fill={toneVar(tone)}
      />
    </g>
  );
}

export default function MudancaVarGrade({
  preset = 'bairro',
  ns = [2, 4, 8, 16, 32],
  initial = 1,
  caption,
  explorer = `mudanca-grade-${preset}`,
}) {
  const M = MAPAS[preset];
  const [k, setK] = useState(initial);
  const [pt, setPt] = useState(M.point);
  const n = ns[k];
  const [u0, u1] = M.S.u;
  const [v0, v1] = M.S.v;
  const du = (u1 - u0) / n;
  const dv = (v1 - v0) / n;
  const [nu, nv] = M.names;

  // painel uv: cada eixo na sua escala
  const LW = PW;
  const LH = PW;
  const su = (LW - 2 * PAD) / (u1 - u0);
  const sv = (LH - 2 * PAD) / (v1 - v0);
  const U = (a) => PAD + (a - u0) * su;
  const V = (b) => LH - PAD - (b - v0) * sv;

  // painel xy: escalas iguais
  const [x0, x1] = M.win.x;
  const [y0, y1] = M.win.y;
  const s = (PW - 2 * PAD) / (x1 - x0);
  const RH = s * (y1 - y0) + 2 * PAD;
  const X = (a) => PAD + (a - x0) * s;
  const Y = (b) => RH - PAD - (b - y0) * s;

  const i = Math.min(n - 1, Math.max(0, Math.floor((pt[0] - u0) / du)));
  const j = Math.min(n - 1, Math.max(0, Math.floor((pt[1] - v0) / dv)));
  const ca = u0 + i * du;
  const cb = v0 + j * dv;
  const cu = ca + du / 2;
  const cv = cb + dv / 2;

  const data = useMemo(() => {
    let sum = 0;
    for (let a = 0; a < n; a += 1) {
      for (let b = 0; b < n; b += 1) {
        sum += Math.abs(det2(M.J(u0 + (a + 0.5) * du, v0 + (b + 0.5) * dv))) * du * dv;
      }
    }
    return {sum};
  }, [M, n, u0, v0, du, dv]);

  const cellImg = cellPath(M.T, ca, ca + du, cb, cb + dv, 24);
  const imgArea = shoelace(cellImg);
  const Jc = M.J(cu, cv);
  const detc = det2(Jc);
  const Tc = M.T(cu, cv);
  const a = [Jc[0][0] * du, Jc[1][0] * du];
  const b = [Jc[0][1] * dv, Jc[1][1] * dv];
  const p00 = [Tc[0] - a[0] / 2 - b[0] / 2, Tc[1] - a[1] / 2 - b[1] / 2];
  const par = [p00, [p00[0] + a[0], p00[1] + a[1]], [p00[0] + a[0] + b[0], p00[1] + a[1] + b[1]], [p00[0] + b[0], p00[1] + b[1]]];

  const toPath = (pts, F, G) => `${pts.map(([p, q], m) => `${m ? 'L' : 'M'} ${F(p).toFixed(1)} ${G(q).toFixed(1)}`).join(' ')} Z`;
  const linePath = (pts) => pts.map(([p, q], m) => `${m ? 'L' : 'M'} ${X(p).toFixed(1)} ${Y(q).toFixed(1)}`).join(' ');

  const drawN = Math.min(n, 16);
  const gu = (u1 - u0) / drawN;
  const gv = (v1 - v0) / drawN;
  const K = M.samples * 4;
  const curves = [];
  for (let m = 0; m <= drawN; m += 1) {
    const uu = u0 + m * gu;
    const pts = [];
    for (let q = 0; q <= K; q += 1) pts.push(M.T(uu, v0 + ((v1 - v0) * q) / K));
    curves.push(pts);
    const vv = v0 + m * gv;
    const pts2 = [];
    for (let q = 0; q <= 40; q += 1) pts2.push(M.T(u0 + ((u1 - u0) * q) / 40, vv));
    curves.push(pts2);
  }
  const stripes = M.stripes || 1;
  const fills = [];
  for (let q = 0; q < stripes; q += 1) {
    const b0 = v0 + ((v1 - v0) * q) / stripes;
    const b1 = v0 + ((v1 - v0) * (q + 1)) / stripes;
    fills.push(cellPath(M.T, u0, u1, b0, b1, M.samples * 3));
  }

  const svgRef = useRef(null);
  const onClick = (e) => {
    const svg = svgRef.current;
    if (!svg || !svg.getScreenCTM) return;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    const uu = u0 + (q.x - PAD) / su;
    const vv = v0 + (LH - PAD - q.y) / sv;
    if (uu >= u0 && uu <= u1 && vv >= v0 && vv <= v1) setPt([uu, vv]);
  };

  const tickV = (val, m) => (M.ticksVTex ? M.ticksVTex[m] : numTex(val));
  const xAxisY = y0 < 0 && y1 > 0 ? Y(0) : Y(y0);
  const yAxisX = x0 < 0 && x1 > 0 ? X(0) : X(x0);
  const dU = `\\Delta ${nu}`;
  const dV = `\\Delta ${nv}`;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'start'}}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${LW} ${LH}`}
            style={{display: 'block', width: '100%', maxWidth: `${LW + 40}px`, height: 'auto', margin: '0 auto', cursor: 'crosshair'}}
            role="img"
            aria-label={`Região S do plano ${nu}${nv} dividida em ${n} por ${n} células, com uma célula destacada.`}
            onClick={onClick}
          >
            <rect x={U(u0)} y={V(v1)} width={U(u1) - U(u0)} height={V(v0) - V(v1)} fill="var(--ifm-color-emphasis-200)" />
            <rect x={U(ca)} y={V(cb + dv)} width={du * su} height={dv * sv} fill={toneVar(3)} fillOpacity={0.45} stroke={toneVar(3)} strokeWidth={1.6} />
            {Array.from({length: drawN + 1}, (_, m) => (
              <g key={`g${m}`}>
                <line x1={U(u0 + m * gu)} y1={V(v0)} x2={U(u0 + m * gu)} y2={V(v1)} stroke={GRID} strokeWidth={0.7} />
                <line x1={U(u0)} y1={V(v0 + m * gv)} x2={U(u1)} y2={V(v0 + m * gv)} stroke={GRID} strokeWidth={0.7} />
              </g>
            ))}
            <rect x={U(u0)} y={V(v1)} width={U(u1) - U(u0)} height={V(v0) - V(v1)} fill="none" stroke={INK} strokeWidth={1.3} />
            <Arrow x1={U(ca)} y1={V(cb)} x2={U(ca + du)} y2={V(cb)} tone={1} />
            <Arrow x1={U(ca)} y1={V(cb)} x2={U(ca)} y2={V(cb + dv)} tone={2} />
            {M.ticksU.map((val) => (
              <SvgMath key={`tu${val}`} x={U(val)} y={V(v0) + 12} math={numTex(val)} fontSize={11} space={30} />
            ))}
            {M.ticksV.map((val, m) => (
              <SvgMath key={`tv${val}`} x={U(u0) - 5} y={V(val)} math={tickV(val, m)} fontSize={11} anchor="end" space={28} />
            ))}
            <SvgMath x={U(u1) + 12} y={V(v0) + 12} math={nu} fontSize={13} anchor="start" space={24} />
            <SvgMath x={U(u0)} y={V(v1) - 13} math={`${nv}\\quad\\text{plano } ${nu}${nv}\\text{: a região } S`} fontSize={12} anchor="start" space={LW - PAD} />
          </svg>

          <svg
            viewBox={`0 0 ${PW} ${RH.toFixed(1)}`}
            style={{display: 'block', width: '100%', maxWidth: `${PW + 40}px`, height: 'auto', margin: '0 auto'}}
            role="img"
            aria-label="A imagem R no plano xy, com as curvas da grade e a imagem da célula destacada ao lado do paralelogramo da jacobiana."
          >
            <line x1={X(x0)} y1={xAxisY} x2={X(x1)} y2={xAxisY} stroke={INK} strokeWidth={1} />
            <line x1={yAxisX} y1={Y(y0)} x2={yAxisX} y2={Y(y1)} stroke={INK} strokeWidth={1} />
            {fills.map((pts, m) => (
              <path key={`f${m}`} d={toPath(pts, X, Y)} fill="var(--ifm-color-emphasis-500)" fillOpacity={0.2} stroke="none" />
            ))}
            {curves.map((pts, m) => (
              <path key={`c${m}`} d={linePath(pts)} fill="none" stroke={GRID} strokeWidth={0.7} />
            ))}
            <path d={toPath(cellImg, X, Y)} fill={toneVar(3)} fillOpacity={0.45} stroke={toneVar(3)} strokeWidth={1.6} strokeLinejoin="round" />
            <path d={toPath(par, X, Y)} fill="none" stroke={INK} strokeWidth={1.4} strokeDasharray="4 3" />
            <Arrow x1={X(p00[0])} y1={Y(p00[1])} x2={X(p00[0] + a[0])} y2={Y(p00[1] + a[1])} tone={1} />
            <Arrow x1={X(p00[0])} y1={Y(p00[1])} x2={X(p00[0] + b[0])} y2={Y(p00[1] + b[1])} tone={2} />
            {M.ticksX.map((val) => (
              <SvgMath key={`tx${val}`} x={X(val)} y={xAxisY + 12} math={numTex(val)} fontSize={11} space={30} halo />
            ))}
            {M.ticksY.map((val) => (
              <SvgMath key={`ty${val}`} x={yAxisX - 5} y={Y(val)} math={numTex(val)} fontSize={11} anchor="end" space={28} halo />
            ))}
            <SvgMath x={X(x1) - 2} y={xAxisY - 10} math="x" fontSize={13} anchor="end" space={20} />
            <SvgMath x={yAxisX + 5} y={Y(y1) + 2} math="y" fontSize={13} anchor="start" space={20} />
            <SvgMath x={PW - 4} y={14} math="\text{plano } xy\text{: } R = T(S)" fontSize={12} anchor="end" space={PW - 8} />
          </svg>
        </div>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Célula destacada:{' '}
          <Formula math={`${dU} \\times ${dV} ${eqTex(du * dv, 4)} ${numTex(du * dv, 4)}`} />; área da imagem{' '}
          <Formula math={`${eqTex(imgArea, 4)} ${numTex(imgArea, 4)}`} />.
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\frac{\\text{área da imagem}}{${dU} \\times ${dV}} ${eqTex(imgArea / (du * dv), 3)} ${numTex(imgArea / (du * dv), 3)}, \\qquad \\lvert \\det J \\rvert \\text{ no centro} ${eqTex(Math.abs(detc), 3)} ${numTex(Math.abs(detc), 3)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\sum \\lvert \\det J \\rvert \\times ${dU} \\times ${dV} ${eqTex(data.sum, 3)} ${numTex(data.sum, 3)}, \\qquad \\text{área de } R = ${M.areaTex} ${eqTex(M.area, 3)} ${numTex(M.area, 3)}`}
          />
        </p>
        {M.twice && <p>A soma dá o dobro da área de <Formula math="R" />: cada ponto do anel é imagem de dois pontos de <Formula math="S" />, um em cada volta.</p>}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Células por lado: <strong>n = {n}</strong> (clique em S para escolher a célula)
          </span>
          <input type="range" min={0} max={ns.length - 1} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Número de células por lado" />
        </label>
      </div>
    </div>
  );
}
