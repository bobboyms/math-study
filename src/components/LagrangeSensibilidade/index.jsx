import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// O volume ótimo da caixa sem tampa como função do papelão c (lição 9.42).
//
// Com c cm² de papelão, a melhor caixa tem x = √(c/3), h = x/2 e volume
// V*(c) = x³/2. O multiplicador do ótimo é λ(c) = x/4. O gráfico mostra a
// curva V*(c) e a reta tangente em c, de inclinação λ(c): o λ é a derivada
// do volume ótimo em relação ao papelão. O painel compara o aumento exato
// de V* com 10 cm² a mais e a previsão λ × 10.

const W = 460;
const H = 310;
const PAD = {l: 58, r: 16, t: 16, b: 40};
const win = {x0: 0, x1: 2600, y0: 0, y1: 14000};
const tone = (k) => `var(--mv-tone-${k})`;
const Vstar = (c) => (c / 3) ** 1.5 / 2;
const lam = (c) => Math.sqrt(c / 3) / 4;

const tex = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  const s = String(Object.is(r, -0) ? 0 : r);
  const [ip, fp] = s.split('.');
  const ipt = ip.length > 3 ? `${ip.slice(0, -3)}\\,${ip.slice(-3)}` : ip;
  return fp ? `${ipt}{,}${fp}` : ipt;
};
const txt = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');

export default function LagrangeSensibilidade({initial = 1200, caption}) {
  const uid = useId().replace(/:/g, '');
  const [c, setC] = useState(initial);
  const X = (v) => PAD.l + ((v - win.x0) / (win.x1 - win.x0)) * (W - PAD.l - PAD.r);
  const Y = (v) => PAD.t + ((win.y1 - v) / (win.y1 - win.y0)) * (H - PAD.t - PAD.b);
  const curve = [];
  for (let i = 0; i <= 200; i += 1) {
    const cc = win.x0 + ((win.x1 - win.x0) * i) / 200;
    curve.push(`${i ? 'L' : 'M'} ${X(cc).toFixed(1)} ${Y(Vstar(cc)).toFixed(1)}`);
  }
  const v = Vstar(c);
  const l = lam(c);
  const tan = (cc) => v + l * (cc - c);
  const span = 700;
  const dv = Vstar(c + 10) - v;
  const xTicks = [600, 1200, 1800, 2400];
  const yTicks = [4000, 8000, 12000];

  return (
    <div className={shared.wrapper} data-explorer="lagrange-sensibilidade">
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Volume ótimo da caixa em função do papelão; em c = ${txt(c)} cm², a tangente tem inclinação ${String(l.toFixed(2)).replace('.', ',')}.`}
        >
          <defs>
            <clipPath id={`clip${uid}`}>
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
            </clipPath>
          </defs>
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(0)} y2={Y(0)} stroke="var(--ifm-color-emphasis-600)" />
          <line x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={Y(0)} stroke="var(--ifm-color-emphasis-600)" />
          {xTicks.map((t) => (
            <g key={`x${t}`}>
              <line x1={X(t)} x2={X(t)} y1={Y(0)} y2={Y(0) + 4} stroke="var(--ifm-color-emphasis-600)" />
              <SvgMath x={X(t)} y={Y(0) + 15} math={tex(t, 0)} fontSize={11} space={60} />
            </g>
          ))}
          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line x1={PAD.l - 4} x2={PAD.l} y1={Y(t)} y2={Y(t)} stroke="var(--ifm-color-emphasis-600)" />
              <SvgMath x={PAD.l - 7} y={Y(t)} anchor="end" math={tex(t, 0)} fontSize={11} space={55} />
            </g>
          ))}
          <SvgMath x={W - PAD.r} y={Y(0) + 31} anchor="end" math={'c \\text{ (cm}^2\\text{ de papelão)}'} fontSize={12} space={200} />
          <SvgMath x={PAD.l + 6} y={PAD.t + 4} anchor="start" math={'V^{*}(c) \\text{ (cm}^3)'} fontSize={12} space={160} halo />
          <g clipPath={`url(#clip${uid})`}>
            <path d={curve.join(' ')} fill="none" stroke={tone(1)} strokeWidth={2.4} />
            <line x1={X(c - span)} y1={Y(tan(c - span))} x2={X(c + span)} y2={Y(tan(c + span))} stroke={tone(2)} strokeWidth={2} strokeDasharray="7 5" />
            <line x1={X(c)} x2={X(c)} y1={Y(0)} y2={Y(v)} stroke="var(--ifm-color-emphasis-400)" strokeDasharray="2 3" />
          </g>
          <circle cx={X(c)} cy={Y(v)} r={5} fill={tone(2)} stroke="var(--mv-paper)" strokeWidth={1.5} />
          <SvgMath x={X(c) - 10} y={Y(v) - 18} anchor="end" math={`\\text{inclinação} = \\lambda \\approx ${tex(l, 2)}`} fontSize={12} tone={2} space={170} halo />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`c = ${tex(c, 0)}\\text{ cm}^2: \\quad x = \\sqrt{c/3} \\approx ${tex(Math.sqrt(c / 3), 2)}, \\quad h = \\tfrac{x}{2} \\approx ${tex(Math.sqrt(c / 3) / 2, 2)}, \\quad V^{*} \\approx ${tex(v, 1)}\\text{ cm}^3`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\lambda = \\tfrac{x}{4} \\approx ${tex(l, 3)}\\ \\text{cm}^3 \\text{ por cm}^2`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{com 10 cm}^2 \\text{ a mais: } V^{*} \\text{ sobe } ${tex(dv, 2)}; \\quad \\lambda \\times 10 \\approx ${tex(10 * l, 2)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Papelão disponível: <strong>c = {txt(c)} cm²</strong>
          </span>
          <input type="range" min={300} max={2400} step={50} value={c} onChange={(e) => setC(Number(e.target.value))} aria-label="Área de papelão disponível, em centímetros quadrados" />
        </label>
      </div>
    </div>
  );
}
