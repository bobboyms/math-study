import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Aproximação de segunda ordem da distância ao radar (lição 9.39).
//
// r(x, y) = √(x² + y²) perto de P = (3, 4), onde r = 5, ∇r = (0,6; 0,8) e
// H = (1/125)[[16, −12], [−12, 9]]. Nas coordenadas u (ao longo do raio) e
// w (de lado), a aproximação de segunda ordem é q = 5 + u + w²/10: as curvas
// de nível dela são parábolas (tracejadas, azuis), que se confundem com os
// círculos r = c (cinza) perto de P e se afastam deles longe de P. O passo
// v = s × d sai de P; o painel compara r(P + v) com as duas aproximações.

const W = 380;
const PAD = 26;
const win = {x0: 0.8, x1: 5.2, y0: 1.8, y1: 6.2};
const U = (W - 2 * PAD) / (win.x1 - win.x0);
const H = 2 * PAD + (win.y1 - win.y0) * U;
const tone = (k) => `var(--mv-tone-${k})`;
const X = (x) => PAD + (x - win.x0) * U;
const Y = (y) => PAD + (win.y1 - y) * U;

const r = (x, y) => Math.hypot(x, y);
const P = [3, 4];
const G = [0.6, 0.8];
const Hm = [
  [16 / 125, -12 / 125],
  [-12 / 125, 9 / 125],
];
const er = [0.6, 0.8];
const et = [-0.8, 0.6];

const DIRS = {
  d12: {botao: 'Passo na direção (1, 2)', d: [1, 2], tex: '(1,\\ 2)'},
  raio: {botao: 'Ao longo do raio', d: [3, 4], tex: '(3,\\ 4)'},
  lado: {botao: 'De lado (perpendicular ao raio)', d: [-4, 3], tex: '(-4,\\ 3)'},
};

const num = (v, d = 6) => {
  const rr = Number(v.toFixed(d));
  return String(Object.is(rr, -0) ? 0 : rr).replace('.', '{,}');
};
const sci = (v) => {
  if (Math.abs(v) < 5e-10) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -3) return num(v, 6);
  const m = v / 10 ** e;
  return `${num(m, 1)} \\times 10^{${e}}`;
};
const txt = (v) => String(Number(v.toFixed(2))).replace('.', ',');

const LEVELS = [3.5, 5, 6.5];

export default function HessianaTaylor({initialDir = 'd12', initialS = 0.1, caption}) {
  const uid = useId().replace(/:/g, '');
  const [dir, setDir] = useState(initialDir);
  const [s, setS] = useState(initialS);
  const d = DIRS[dir].d;
  const v = [s * d[0], s * d[1]];
  const Q = [P[0] + v[0], P[1] + v[1]];
  const exato = r(Q[0], Q[1]);
  const linear = 5 + G[0] * v[0] + G[1] * v[1];
  const quadTerm = 0.5 * (Hm[0][0] * v[0] * v[0] + 2 * Hm[0][1] * v[0] * v[1] + Hm[1][1] * v[1] * v[1]);
  const quad = linear + quadTerm;

  const circle = (c) => {
    const pts = [];
    for (let i = 0; i <= 200; i += 1) {
      const a = (Math.PI / 2) * (i / 200);
      pts.push(`${i ? 'L' : 'M'} ${X(c * Math.cos(a)).toFixed(1)} ${Y(c * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const parabola = (c) => {
    const pts = [];
    for (let i = 0; i <= 200; i += 1) {
      const w = -3 + (6 * i) / 200;
      const u = c - 5 - (w * w) / 10;
      const x = P[0] + u * er[0] + w * et[0];
      const y = P[1] + u * er[1] + w * et[1];
      pts.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };
  const ang = Math.atan2(Y(Q[1]) - Y(P[1]), X(Q[0]) - X(P[0]));
  const hs = 8;
  const tip = [X(Q[0]), Y(Q[1])];
  const head = `M ${tip[0]} ${tip[1]} L ${tip[0] - hs * Math.cos(ang - 0.45)} ${tip[1] - hs * Math.sin(ang - 0.45)} L ${tip[0] - hs * Math.cos(ang + 0.45)} ${tip[1] - hs * Math.sin(ang + 0.45)} Z`;

  return (
    <div className={shared.wrapper} data-explorer="hessiana-taylor">
      <div className={shared.buttons} role="group" aria-label="Escolha a direção do passo" style={{marginTop: 0, marginBottom: '0.5rem'}}>
        {Object.entries(DIRS).map(([key, c]) => (
          <button key={key} type="button" aria-pressed={key === dir} style={key === dir ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined} onClick={() => setDir(key)}>
            {c.botao}
          </button>
        ))}
      </div>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Perto do ponto (3, 4): círculos de distância constante ao radar e as curvas de nível da aproximação de segunda ordem, com o passo v saindo do ponto."
        >
          <defs>
            <clipPath id={`clip${uid}`}>
              <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
            </clipPath>
          </defs>
          <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} fill="none" stroke="var(--ifm-color-emphasis-300)" />
          {[1, 2, 3, 4, 5].map((xv) => (
            <SvgMath key={`x${xv}`} x={X(xv)} y={H - PAD + 12} math={String(xv)} fontSize={11} space={30} />
          ))}
          {[2, 3, 4, 5, 6].map((yv) => (
            <SvgMath key={`y${yv}`} x={PAD - 6} y={Y(yv)} anchor="end" math={String(yv)} fontSize={11} space={24} />
          ))}
          <g clipPath={`url(#clip${uid})`}>
            {/* o raio que sai do radar, na origem */}
            <line x1={X(0)} y1={Y(0)} x2={X(8 * 0.6)} y2={Y(8 * 0.8)} stroke="var(--ifm-color-emphasis-400)" strokeDasharray="3 4" />
            {LEVELS.map((c) => (
              <path key={`c${c}`} d={circle(c)} fill="none" stroke="var(--ifm-color-emphasis-700)" strokeWidth={c === 5 ? 2.2 : 1.4} />
            ))}
            {LEVELS.map((c) => (
              <path key={`p${c}`} d={parabola(c)} fill="none" stroke={tone(1)} strokeWidth={c === 5 ? 2.2 : 1.6} strokeDasharray="7 5" />
            ))}
            <line x1={X(P[0])} y1={Y(P[1])} x2={tip[0]} y2={tip[1]} stroke={tone(2)} strokeWidth={2.6} />
            <path d={head} fill={tone(2)} />
          </g>
          <circle cx={X(P[0])} cy={Y(P[1])} r={4.5} fill="var(--ifm-font-color-base)" />
          <SvgMath x={X(P[0]) - 10} y={Y(P[1]) + 14} anchor="end" math="P" fontSize={14} space={30} halo />
          <SvgMath x={X(3.5 * 0.6) - 6} y={Y(3.5 * 0.8) + 12} anchor="end" math={'3{,}5'} fontSize={11} space={40} halo />
          <SvgMath x={X(6.5 * 0.6) + 6} y={Y(6.5 * 0.8) - 12} anchor="start" math={'6{,}5'} fontSize={11} space={40} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\vec{v} = ${num(s, 2)} \\times ${DIRS[dir].tex} = (${num(v[0], 3)};\\ ${num(v[1], 3)})`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`r(P + \\vec{v}) = ${num(exato)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{linear: } 5 + \\nabla r \\cdot \\vec{v} = ${num(linear)},\\quad \\text{erro} = ${sci(exato - linear)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{segunda ordem: linear} + \\tfrac{1}{2}\\vec{v}^{\\mathsf{T}} H \\vec{v} = ${num(quad)},\\quad \\text{erro} = ${sci(exato - quad)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Tamanho do passo: <strong>s = {txt(s)}</strong>
          </span>
          <input type="range" min={0.01} max={0.35} step={0.01} value={s} onChange={(e) => setS(Number(e.target.value))} aria-label="tamanho do passo s" />
        </label>
      </div>
    </div>
  );
}
