import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// A reta tangente e a parábola que encosta na curva (lição 9.39).
//
// f(x) = x³ − 3x perto de a = 2, onde f(2) = 2, f'(2) = 9 e f''(2) = 12.
// A reta 2 + 9h acerta o valor e a inclinação; a parábola 2 + 9h + 6h²
// acerta também a segunda derivada. O deslizante move o ponto a + h, e o
// painel compara os três valores. O erro da parábola é exatamente h³.

const W = 460;
const H = 330;
const PAD = {l: 40, r: 14, t: 14, b: 34};
const win = {x0: 0.8, x1: 3.2, y0: -8, y1: 24};
const tone = (k) => `var(--mv-tone-${k})`;
const f = (x) => x * x * x - 3 * x;
const lin = (x) => 2 + 9 * (x - 2);
const quad = (x) => 2 + 9 * (x - 2) + 6 * (x - 2) * (x - 2);

const num = (v, d = 4) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const txt = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−');
};

export default function HessianaParabola({initialH = 0.6, caption}) {
  const uid = useId().replace(/:/g, '');
  const [h, setH] = useState(initialH);
  const X = (x) => PAD.l + ((x - win.x0) / (win.x1 - win.x0)) * (W - PAD.l - PAD.r);
  const Y = (y) => PAD.t + ((win.y1 - y) / (win.y1 - win.y0)) * (H - PAD.t - PAD.b);
  const path = (g) => {
    const out = [];
    for (let i = 0; i <= 160; i += 1) {
      const x = win.x0 + ((win.x1 - win.x0) * i) / 160;
      out.push(`${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`);
    }
    return out.join(' ');
  };
  const xp = 2 + h;
  const vf = f(xp);
  const vl = lin(xp);
  const vq = quad(xp);
  const yTicks = [0, 10, 20];
  const xTicks = [2, 3];

  return (
    <div className={shared.wrapper} data-explorer="hessiana-parabola">
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Gráfico de f(x) = x³ − 3x perto de x = 2, com a reta tangente e a parábola de segunda ordem; ponto em x = ${txt(xp)}.`}
        >
          <defs>
            <clipPath id={`clip${uid}`}>
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
            </clipPath>
          </defs>
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(0)} y2={Y(0)} stroke="var(--ifm-color-emphasis-500)" />
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.l - 4} x2={PAD.l} y1={Y(v)} y2={Y(v)} stroke="var(--ifm-color-emphasis-500)" />
              <SvgMath x={PAD.l - 7} y={Y(v)} anchor="end" math={String(v)} fontSize={11} space={30} />
            </g>
          ))}
          <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={H - PAD.b} stroke="var(--ifm-color-emphasis-500)" />
          {xTicks.map((v) => (
            <g key={v}>
              <line x1={X(v)} x2={X(v)} y1={Y(0) - 4} y2={Y(0) + 4} stroke="var(--ifm-color-emphasis-500)" />
              <SvgMath x={X(v)} y={Y(0) + 14} math={String(v)} fontSize={11} space={30} />
            </g>
          ))}
          <SvgMath x={W - PAD.r - 4} y={Y(0) - 12} anchor="end" math="x" fontSize={13} space={20} />
          <g clipPath={`url(#clip${uid})`}>
            <path d={path(lin)} fill="none" stroke={tone(2)} strokeWidth={2} strokeDasharray="7 5" />
            <path d={path(quad)} fill="none" stroke={tone(1)} strokeWidth={2.4} />
            <path d={path(f)} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2.2} />
            {/* o ponto a + h e as três alturas */}
            <line x1={X(xp)} x2={X(xp)} y1={Y(0)} y2={Y(Math.max(vf, vl, vq))} stroke="var(--ifm-color-emphasis-400)" strokeDasharray="2 3" />
            <circle cx={X(xp)} cy={Y(vl)} r={4.5} fill={tone(2)} />
            <circle cx={X(xp)} cy={Y(vq)} r={4.5} fill={tone(1)} />
            <circle cx={X(xp)} cy={Y(vf)} r={4.5} fill="var(--mv-paper)" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
          </g>
          <circle cx={X(2)} cy={Y(2)} r={4} fill="var(--ifm-font-color-base)" />
          <SvgMath x={X(2) - 8} y={Y(2) - 14} anchor="end" math="a = 2" fontSize={12} space={60} halo />
          <SvgMath x={X(1.0)} y={Y(21)} anchor="start" math="f(x) = x^3 - 3x" fontSize={13} space={150} halo />
          <SvgMath x={X(1.0)} y={Y(17.5)} anchor="start" math={'\\text{parábola: } 2 + 9h + 6h^2'} fontSize={13} tone={1} space={200} halo />
          <SvgMath x={X(1.0)} y={Y(14)} anchor="start" math={'\\text{reta: } 2 + 9h'} fontSize={13} tone={2} space={150} halo />
          <SvgMath x={X(xp)} y={H - 12} math={`a + h = ${num(xp, 2)}`} fontSize={12} space={110} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`f(a + h) = ${num(vf)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{reta: } 2 + 9h = ${num(vl)}\\qquad \\text{erro} = ${num(vf - vl)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{parábola: } 2 + 9h + 6h^2 = ${num(vq)}\\qquad \\text{erro} = ${num(vf - vq)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            h = <strong>{txt(h)}</strong>
          </span>
          <input type="range" min={-1} max={1} step={0.05} value={h} onChange={(e) => setH(Number(e.target.value))} aria-label="tamanho do passo h" />
        </label>
      </div>
    </div>
  );
}
