import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// A curvatura numa direção qualquer é uᵀHu (lição 9.39).
//
// À esquerda, as curvas de nível da perda do aquecedor perto do mínimo,
// em Δw e Δb (o quanto cada parâmetro saiu do mínimo): ΔL = ½ vᵀHv com
// H = [[22, 6], [6, 2]]. A reta laranja é a direção u = (cos θ, sen θ).
// À direita, a fatia da perda ao longo dessa reta, ΔL = ½ (uᵀHu) t², uma
// parábola cuja curvatura é uᵀHu. O deslizante gira a direção.

const Hm = [
  [22, 6],
  [6, 2],
];
const tone = (k) => `var(--mv-tone-${k})`;
const LEVELS = [0.005, 0.01, 0.02, 0.04];

// autovalores e autovetores de H, para desenhar as elipses
const tr = Hm[0][0] + Hm[1][1];
const det = Hm[0][0] * Hm[1][1] - Hm[0][1] * Hm[1][0];
const lmin = tr / 2 - Math.sqrt((tr * tr) / 4 - det);
const lmax = tr / 2 + Math.sqrt((tr * tr) / 4 - det);
const vmin = (() => {
  const v = [Hm[0][1], lmin - Hm[0][0]];
  const n = Math.hypot(v[0], v[1]);
  return [v[0] / n, v[1] / n];
})();
const vmax = [-vmin[1], vmin[0]];

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const txt = (v) => String(v).replace('-', '−');
const eq = (v, d = 2) => (Math.abs(v - Number(v.toFixed(d))) < 1e-9 ? '=' : '\\approx');

const MW = 260;
const MP = 30;
const MR = 0.3;
const MU = (MW - 2 * MP) / (2 * MR);
const mx = (v) => MP + (v + MR) * MU;
const my = (v) => MP + (MR - v) * MU;

const PW = 280;
const PH = 260;
const PP = {l: 42, r: 12, t: 16, b: 34};
const TR = 0.3;
const YMAX = 0.12;
const px = (t) => PP.l + ((t + TR) / (2 * TR)) * (PW - PP.l - PP.r);
const py = (v) => PP.t + ((YMAX - v) / YMAX) * (PH - PP.t - PP.b);

export default function HessianaDirecao({initialAngle = 0, caption}) {
  const uid = useId().replace(/:/g, '');
  const [theta, setTheta] = useState(initialAngle);
  const a = (theta * Math.PI) / 180;
  const u = [Math.cos(a), Math.sin(a)];
  const k = Hm[0][0] * u[0] * u[0] + 2 * Hm[0][1] * u[0] * u[1] + Hm[1][1] * u[1] * u[1];

  const ellipse = (c) => {
    const A = Math.sqrt((2 * c) / lmin);
    const B = Math.sqrt((2 * c) / lmax);
    const pts = [];
    for (let i = 0; i <= 240; i += 1) {
      const p = (2 * Math.PI * i) / 240;
      const x = A * Math.cos(p) * vmin[0] + B * Math.sin(p) * vmax[0];
      const y = A * Math.cos(p) * vmin[1] + B * Math.sin(p) * vmax[1];
      pts.push(`${i ? 'L' : 'M'} ${mx(x).toFixed(1)} ${my(y).toFixed(1)}`);
    }
    return pts.join(' ') + ' Z';
  };
  const slice = [];
  for (let i = 0; i <= 160; i += 1) {
    const t = -TR + (2 * TR * i) / 160;
    slice.push(`${i ? 'L' : 'M'} ${px(t).toFixed(1)} ${py(0.5 * k * t * t).toFixed(1)}`);
  }
  const end = [mx(0.27 * u[0]), my(0.27 * u[1])];
  const start = [mx(-0.27 * u[0]), my(-0.27 * u[1])];
  const ang = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const hs = 8;
  const head = `M ${end[0]} ${end[1]} L ${end[0] - hs * Math.cos(ang - 0.45)} ${end[1] - hs * Math.sin(ang - 0.45)} L ${end[0] - hs * Math.cos(ang + 0.45)} ${end[1] - hs * Math.sin(ang + 0.45)} Z`;
  const PRESETS = [
    [0, 'eixo w'],
    [90, 'eixo b'],
    [45, '(1, 1)'],
    [-45, '(1, −1)'],
  ];

  return (
    <div className={shared.wrapper} data-explorer="hessiana-direcao">
      <div className={shared.plots}>
        <figure style={{margin: 0}}>
          <svg viewBox={`0 0 ${MW} ${MW}`} style={{display: 'block', width: '100%', maxWidth: `${MW}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label={`Curvas de nível da perda perto do mínimo e a direção de ângulo ${theta} graus.`}>
            <defs>
              <clipPath id={`m${uid}`}>
                <rect x={MP} y={MP} width={MW - 2 * MP} height={MW - 2 * MP} />
              </clipPath>
            </defs>
            <rect x={MP} y={MP} width={MW - 2 * MP} height={MW - 2 * MP} fill="none" stroke="var(--ifm-color-emphasis-300)" />
            <line x1={mx(-MR)} x2={mx(MR)} y1={my(0)} y2={my(0)} stroke="var(--ifm-color-emphasis-400)" />
            <line x1={mx(0)} x2={mx(0)} y1={my(-MR)} y2={my(MR)} stroke="var(--ifm-color-emphasis-400)" />
            <g clipPath={`url(#m${uid})`}>
              {LEVELS.map((c) => (
                <path key={c} d={ellipse(c)} fill="none" stroke={tone(1)} strokeWidth={1.6} />
              ))}
              <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} stroke={tone(2)} strokeWidth={2.6} />
              <path d={head} fill={tone(2)} />
            </g>
            <circle cx={mx(0)} cy={my(0)} r={3.5} fill="var(--ifm-font-color-base)" />
            <SvgMath x={MW - MP + 2} y={my(0) + 14} anchor="end" math={'\\Delta w'} fontSize={13} space={40} halo />
            <SvgMath x={mx(0) - 6} y={MP + 10} anchor="end" math={'\\Delta b'} fontSize={13} space={40} halo />
            {[-0.2, 0.2].map((v) => (
              <g key={v}>
                <SvgMath x={mx(v)} y={MW - MP + 12} math={num(v, 1)} fontSize={10} space={40} />
                <SvgMath x={MP - 4} y={my(v)} anchor="end" math={num(v, 1)} fontSize={10} space={28} />
              </g>
            ))}
            <SvgMath x={end[0] + 12 * Math.cos(ang) + (Math.cos(ang) < -0.3 ? -4 : 4)} y={end[1] + 12 * Math.sin(ang) + (Math.sin(ang) > 0.5 ? 6 : -4)} anchor={Math.cos(ang) < -0.3 ? 'end' : 'start'} math={'\\vec{u}'} fontSize={14} tone={2} space={30} halo />
          </svg>
        </figure>
        <figure style={{margin: 0}}>
          <svg viewBox={`0 0 ${PW} ${PH}`} style={{display: 'block', width: '100%', maxWidth: `${PW}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label={`A fatia da perda na direção escolhida: uma parábola com curvatura ${num(k)}.`}>
            <defs>
              <clipPath id={`p${uid}`}>
                <rect x={PP.l} y={PP.t} width={PW - PP.l - PP.r} height={PH - PP.t - PP.b} />
              </clipPath>
            </defs>
            <line x1={PP.l} x2={PW - PP.r} y1={py(0)} y2={py(0)} stroke="var(--ifm-color-emphasis-500)" />
            <line x1={PP.l} x2={PP.l} y1={PP.t} y2={py(0)} stroke="var(--ifm-color-emphasis-500)" />
            <line x1={px(0)} x2={px(0)} y1={PP.t} y2={py(0)} stroke="var(--ifm-color-emphasis-300)" strokeDasharray="3 4" />
            {[0.05, 0.1].map((v) => (
              <g key={v}>
                <line x1={PP.l - 4} x2={PP.l} y1={py(v)} y2={py(v)} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={PP.l - 6} y={py(v)} anchor="end" math={num(v, 2)} fontSize={10} space={40} />
              </g>
            ))}
            {[-0.2, 0.2].map((v) => (
              <g key={v}>
                <line x1={px(v)} x2={px(v)} y1={py(0) - 4} y2={py(0) + 4} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={px(v)} y={py(0) + 14} math={num(v, 1)} fontSize={10} space={40} />
              </g>
            ))}
            <SvgMath x={PW - PP.r} y={py(0) - 12} anchor="end" math="t" fontSize={13} space={20} />
            <SvgMath x={PP.l + 6} y={PP.t + 4} anchor="start" math={'\\Delta L'} fontSize={13} space={40} />
            <g clipPath={`url(#p${uid})`}>
              <path d={slice.join(' ')} fill="none" stroke={tone(2)} strokeWidth={2.6} />
            </g>
          </svg>
        </figure>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\vec{u} = (\\cos\\theta;\\ \\sen\\theta) ${eq(u[0]) === '=' && eq(u[1]) === '=' ? '=' : '\\approx'} (${num(u[0])};\\ ${num(u[1])})`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{curvatura nessa direção: } \\vec{u}^{\\mathsf{T}} H \\vec{u} = 22u_1^2 + 12u_1u_2 + 2u_2^2 ${eq(k)} ${num(k)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{um passo de } 0{,}1 \\text{ nessa direção: } \\Delta L = \\tfrac{1}{2} \\times ${num(k)} \\times 0{,}01 ${eq(0.005 * k, 4)} ${num(0.005 * k, 4)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Direção: <strong>θ = {txt(theta)}°</strong>
          </span>
          <input type="range" min={-90} max={90} step={1} value={theta} onChange={(e) => setTheta(Number(e.target.value))} aria-label="ângulo da direção, em graus" />
        </label>
      </div>
      <div className={shared.buttons} role="group" aria-label="Direções do problema motivador">
        {PRESETS.map(([ang0, label]) => (
          <button key={ang0} type="button" aria-pressed={ang0 === theta} onClick={() => setTheta(ang0)}>
            {label}
          </button>
        ))}
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
