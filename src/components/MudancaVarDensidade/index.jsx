import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {numTex, eqTex} from '../MapaDeNivel/contorno';

// A densidade que muda de variável (lição 9.47).
//
// 300 pontos sorteados (sempre os mesmos) no quadrado [0, 1] × [0, 1], com a
// mesma chance em todo lugar. Na animação, cada ponto (u, v) anda em linha
// reta até T(u, v). Os pontos de um pedaço A (tom 1) continuam sendo os
// mesmos depois da troca, mas agora ocupam T(A), cuja área é perto de
// |det J| vezes a de A: a densidade se divide por |det J|.
// Botões: T(u, v) = (2u, u + v) (det 2 em todo ponto) e T(u, v) = (u², v)
// (det 2u, que muda de ponto para ponto).

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 360;
const PAD = 28;
const N = 300;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CASOS = {
  linear: {
    tex: 'T(u, v) = (2u,\\ u + v)',
    T: (u, v) => [2 * u, u + v],
    det: () => 2,
    detTex: '\\det J = 2',
    win: {x: [-0.25, 2.3], y: [-0.25, 2.3]},
    ticks: [1, 2],
  },
  curva: {
    tex: 'T(u, v) = (u^2,\\ v)',
    T: (u, v) => [u * u, v],
    det: (u) => 2 * u,
    detTex: '\\det J = 2u',
    win: {x: [-0.15, 1.25], y: [-0.15, 1.25]},
    ticks: [1],
  },
};

const A = {u: [0.25, 0.5], v: [0.5, 0.75]};

export default function MudancaVarDensidade({initialCase = 'linear', caption, explorer = 'mudanca-densidade'}) {
  const [caso, setCaso] = useState(initialCase);
  const {ref, t, play, playing} = useAnimation({duration: 3});
  const C = CASOS[caso];
  const pts = useMemo(() => {
    const rnd = mulberry32(47);
    return Array.from({length: N}, () => [rnd(), rnd()]);
  }, []);
  const [x0, x1] = C.win.x;
  const [y0, y1] = C.win.y;
  const s = (W - 2 * PAD) / (x1 - x0);
  const H = s * (y1 - y0) + 2 * PAD;
  const X = (a) => PAD + (a - x0) * s;
  const Y = (b) => H - PAD - (b - y0) * s;
  const e = ease(t / 2.5);
  const at = (u, v) => {
    const [x, y] = C.T(u, v);
    return [u + (x - u) * e, v + (y - v) * e];
  };
  const inA = (p) => p[0] >= A.u[0] && p[0] <= A.u[1] && p[1] >= A.v[0] && p[1] <= A.v[1];
  const count = pts.filter(inA).length;

  const contour = (u0, u1, v0, v1, F) => {
    const out = [];
    const k = 20;
    for (let i = 0; i < k; i += 1) out.push(F(u0 + ((u1 - u0) * i) / k, v0));
    for (let i = 0; i < k; i += 1) out.push(F(u1, v0 + ((v1 - v0) * i) / k));
    for (let i = 0; i < k; i += 1) out.push(F(u1 - ((u1 - u0) * i) / k, v1));
    for (let i = 0; i < k; i += 1) out.push(F(u0, v1 - ((v1 - v0) * i) / k));
    return `${out.map(([p, q], m) => `${m ? 'L' : 'M'} ${X(p).toFixed(1)} ${Y(q).toFixed(1)}`).join(' ')} Z`;
  };
  const areaA = (A.u[1] - A.u[0]) * (A.v[1] - A.v[0]);
  // área de T(A): integral de |det J| em A (det só depende de u)
  const K = 400;
  let areaTA = 0;
  for (let i = 0; i < K; i += 1) areaTA += C.det(A.u[0] + ((i + 0.5) * (A.u[1] - A.u[0])) / K) * ((A.u[1] - A.u[0]) / K);
  areaTA *= A.v[1] - A.v[0];
  const rest = !playing;

  const choose = (c) => {
    setCaso(c);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H.toFixed(1)}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Pontos sorteados no quadrado unitário, levados pela transformação; os pontos do pedaço A ficam destacados."
        >
          <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke={INK} strokeWidth={1} />
          <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1)} stroke={INK} strokeWidth={1} />
          {C.ticks.map((v) => (
            <g key={`t${v}`}>
              <SvgMath x={X(v)} y={Y(0) + 12} math={numTex(v)} fontSize={11} space={24} halo />
              <SvgMath x={X(0) - 5} y={Y(v)} math={numTex(v)} fontSize={11} anchor="end" space={24} halo />
            </g>
          ))}
          <path d={contour(0, 1, 0, 1, (u, v) => [u, v])} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="4 3" opacity={0.7} />
          <path d={contour(0, 1, 0, 1, at)} fill="var(--ifm-color-emphasis-300)" fillOpacity={0.35} stroke={INK} strokeWidth={1.3} />
          <path d={contour(A.u[0], A.u[1], A.v[0], A.v[1], (u, v) => [u, v])} fill="none" stroke={toneVar(1)} strokeWidth={1} strokeDasharray="3 3" opacity={rest ? 0.8 : 0} />
          <path d={contour(A.u[0], A.u[1], A.v[0], A.v[1], at)} fill={toneVar(1)} fillOpacity={0.14} stroke={toneVar(1)} strokeWidth={1.8} />
          {pts.map((p, m) => {
            const [x, y] = at(p[0], p[1]);
            const hit = inA(p);
            return <circle key={`p${m}`} cx={X(x)} cy={Y(y)} r={hit ? 2.6 : 1.9} fill={hit ? toneVar(1) : INK} opacity={hit ? 1 : 0.6} />;
          })}
          <SvgMath x={X(x1) - 2} y={Y(0) - 10} math="x" fontSize={13} anchor="end" space={20} />
          <SvgMath x={X(0) + 5} y={Y(y1) + 4} math="y" fontSize={13} anchor="start" space={20} />
          {rest && <SvgMath x={X(1) + 5} y={Y(0.13)} math="\text{antes}" fontSize={11} anchor="start" space={50} halo />}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${C.tex},\\qquad ${C.detTex}`} />
        </p>
        <p className={shared.formula}>
          Pontos no pedaço <Formula math="A" /> (azul): {count} de {N}, antes e depois. <Formula math={`\\text{Área de } A = ${numTex(areaA, 4)}`} />;{' '}
          <Formula math={`\\text{área de } T(A) ${eqTex(areaTA, 4)} ${numTex(areaTA, 4)}`} />.
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\text{pontos por unidade de área:}\\quad \\frac{${count}}{${numTex(areaA, 4)}} \\approx ${numTex(count / areaA, 0)} \\ \\to\\ \\frac{${count}}{${numTex(areaTA, 4)}} \\approx ${numTex(count / areaTA, 0)}`}
          />
        </p>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => choose('linear')} aria-pressed={caso === 'linear'}>
          T(u, v) = (2u, u + v)
        </button>
        <button type="button" onClick={() => choose('curva')} aria-pressed={caso === 'curva'}>
          T(u, v) = (u², v)
        </button>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
