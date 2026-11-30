import React, {useMemo, useState} from 'react';
import MapaDeNivel from '../MapaDeNivel';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// O sinal da curvatura em todas as direções decide o ponto crítico (lição 9.40).
//
// Três deslizantes escolhem a hessiana H = [[a, b], [b, c]] num ponto de
// gradiente nulo (a = f_xx, b = f_xy, c = f_yy). À esquerda, as curvas de
// nível do termo de segunda ordem, q(h, k) = ½(a h² + 2b hk + c k²), que é
// o que sobra perto do ponto. A reta laranja é a direção u = (cos θ, sen θ).
// À direita, a curvatura u^T H u para cada direção θ de 0° a 180° (a direção
// −u tem a mesma curvatura que u): o trecho acima do zero sai em azul, o de
// baixo em laranja. O painel escreve D = ac − b² e o veredito do teste.
// Com `autovalores`, o gráfico marca as duas curvaturas extremas, os
// autovalores λ₁ e λ₂ de H, em verde tracejado.

const tone = (k) => `var(--mv-tone-${k})`;
const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const txt = (v) => String(Number(v.toFixed(2))).replace('.', ',').replace('-', '−');
const eq = (v, d = 2) => (Math.abs(v - Number(v.toFixed(d))) < 1e-9 ? '=' : '\\approx');

const PRESETS = [
  {label: 'x² + y²', v: [2, 0, 2]},
  {label: '−x² − y²', v: [-2, 0, -2]},
  {label: 'x² − y²', v: [2, 0, -2]},
  {label: 'x² + 3xy + y²', v: [2, 3, 2]},
  {label: 'x²', v: [2, 0, 0]},
];

const W = 300;
const HH = 250;
const PD = {l: 34, r: 10, t: 14, b: 32};
const YM = 6;
const gx = (deg) => PD.l + (deg / 180) * (W - PD.l - PD.r);
const gy = (v) => PD.t + ((YM - v) / (2 * YM)) * (HH - PD.t - PD.b);

export default function PontosCriticosDirecoes({initial = [2, 0, 2], initialAngle = 30, autovalores = false, explorer = 'pontos-criticos-direcoes', caption}) {
  const [abc, setAbc] = useState(initial);
  const [theta, setTheta] = useState(initialAngle);
  const [a, b, c] = abc;
  const D = a * c - b * b;
  const tr = a + c;
  const disc = Math.sqrt(Math.max(0, ((a - c) / 2) ** 2 + b * b));
  const l1 = tr / 2 - disc;
  const l2 = tr / 2 + disc;
  const kappa = (deg) => {
    const t = (deg * Math.PI) / 180;
    const u = Math.cos(t);
    const v = Math.sin(t);
    return a * u * u + 2 * b * u * v + c * v * v;
  };
  const q = useMemo(() => (x, y) => 0.5 * (a * x * x + 2 * b * x * y + c * y * y), [a, b, c]);

  // curva da curvatura, em pedaços de um sinal só
  const pieces = [];
  let cur = null;
  for (let i = 0; i <= 360; i += 1) {
    const deg = (180 * i) / 360;
    const k = kappa(deg);
    const s = k > 1e-9 ? 1 : k < -1e-9 ? -1 : 0;
    const pt = `${gx(deg).toFixed(1)} ${gy(k).toFixed(1)}`;
    if (!cur || (s !== 0 && cur.s !== 0 && s !== cur.s)) {
      if (cur) cur.d += ` L ${pt}`;
      cur = {s, d: `M ${pt}`};
      pieces.push(cur);
    } else {
      if (cur.s === 0 && s !== 0) cur.s = s;
      cur.d += ` L ${pt}`;
    }
  }
  const pieceTone = (s) => (s < 0 ? 2 : s > 0 ? 1 : 0);

  const kt = kappa(theta);
  const rad = (theta * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  let verdict;
  if (Math.abs(D) < 1e-9) verdict = ['D = 0', 'o teste não decide. Há uma direção em que a curvatura é zero, e nessa direção quem decide são os termos de ordem maior.'];
  else if (D < 0) verdict = ['D < 0', 'sela. A curvatura é positiva numas direções e negativa noutras.'];
  else if (a > 0) verdict = ['D > 0 \\text{ e } f_{xx} > 0', 'mínimo local. A curvatura é positiva em todas as direções.'];
  else verdict = ['D > 0 \\text{ e } f_{xx} < 0', 'máximo local. A curvatura é negativa em todas as direções.'];

  const set = (i, v) => setAbc((old) => old.map((o, j) => (j === i ? v : o)));
  const sliders = [
    ['f_xx', 'a'],
    ['f_xy', 'b'],
    ['f_yy', 'c'],
  ];

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <div className={shared.plots + ' ' + styles.plots}>
        <div className={styles.cell}>
          <MapaDeNivel
            explorer={`${explorer}-mapa`}
            f={q}
            x={[-1, 1]}
            y={[-1, 1]}
            levels={[-1, -0.5, -0.2, 0.2, 0.5, 1]}
            bands
            width={260}
            step={0.5}
            axisLabels={['h', 'k']}
            curveLabels={false}
            segments={[{from: [-0.9 * ux, -0.9 * uy], to: [0.9 * ux, 0.9 * uy], tone: 2, width: 3}]}
            points={[{at: [0, 0], tone: 0, r: 3}]}
          />
        </div>
        <figure style={{margin: 0}}>
          <svg viewBox={`0 0 ${W} ${HH}`} style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}} role="img" aria-label={`Curvatura em cada direção; na direção de ${theta} graus ela vale ${txt(kt)}.`}>
            <line x1={PD.l} x2={W - PD.r} y1={gy(0)} y2={gy(0)} stroke="var(--ifm-color-emphasis-600)" />
            <line x1={PD.l} x2={PD.l} y1={PD.t} y2={HH - PD.b} stroke="var(--ifm-color-emphasis-500)" />
            {[-6, -4, -2, 2, 4, 6].map((v) => (
              <g key={v}>
                <line x1={PD.l - 4} x2={PD.l} y1={gy(v)} y2={gy(v)} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={PD.l - 6} y={gy(v)} anchor="end" math={num(v, 0)} fontSize={10} space={30} />
              </g>
            ))}
            {[0, 45, 90, 135, 180].map((d) => (
              <g key={d}>
                <line x1={gx(d)} x2={gx(d)} y1={HH - PD.b} y2={HH - PD.b + 4} stroke="var(--ifm-color-emphasis-500)" />
                <SvgMath x={gx(d)} y={HH - PD.b + 14} math={`${d}^{\\circ}`} fontSize={10} space={40} />
              </g>
            ))}
            <line x1={PD.l} x2={W - PD.r} y1={HH - PD.b} y2={HH - PD.b} stroke="var(--ifm-color-emphasis-300)" />
            {autovalores && [l1, l2].map((l, i) => (
              <g key={i}>
                <line x1={PD.l} x2={W - PD.r} y1={gy(l)} y2={gy(l)} stroke={tone(3)} strokeWidth={1.6} strokeDasharray="5 4" />
                <SvgMath x={W - PD.r - 2} y={gy(l) + (i === 0 ? 11 : -11)} anchor="end" math={`\\lambda_${i + 1} ${eq(l)} ${num(l)}`} fontSize={11} tone={3} space={110} halo />
              </g>
            ))}
            {pieces.map((p, i) => (
              <path key={i} d={p.d} fill="none" stroke={pieceTone(p.s) ? tone(pieceTone(p.s)) : 'var(--ifm-font-color-base)'} strokeWidth={2.6} />
            ))}
            <line x1={gx(theta)} x2={gx(theta)} y1={gy(0)} y2={gy(kt)} stroke={tone(2)} strokeDasharray="3 3" />
            <circle cx={gx(theta)} cy={gy(kt)} r={4.5} fill={tone(2)} stroke="var(--mv-paper)" strokeWidth={1.5} />
            <SvgMath x={PD.l + 6} y={PD.t + 2} anchor="start" math={'\\vec{u}^{\\mathsf{T}} H \\vec{u}'} fontSize={12} space={90} halo />
            <SvgMath x={W - PD.r} y={gy(0) - 10} anchor="end" math={'\\theta'} fontSize={12} space={20} halo />
          </svg>
        </figure>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`H = \\begin{bmatrix} ${num(a)} & ${num(b)} \\\\ ${num(b)} & ${num(c)} \\end{bmatrix},\\qquad D = f_{xx}f_{yy} - f_{xy}^2 = ${par(a)} \\times ${par(c)} - ${par(b)}^2 = ${num(D)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\theta = ${theta}^{\\circ}\\text{: curvatura } \\vec{u}^{\\mathsf{T}} H \\vec{u} ${eq(kt)} ${num(kt)}`} />
        </p>
        <p style={{margin: 0}}>
          <Formula math={verdict[0]} />: {verdict[1]}
        </p>
      </div>
      <div className={shared.controls}>
        {sliders.map(([name, letter], i) => (
          <label key={name} className={shared.control}>
            <span>
              <Formula math={`${letter} = ${name.replace('_', '_{')}}`} /> = <strong>{txt(abc[i])}</strong>
            </span>
            <input type="range" min={-3} max={3} step={0.5} value={abc[i]} onChange={(e) => set(i, Number(e.target.value))} aria-label={`${name}, de −3 a 3`} />
          </label>
        ))}
        <label className={shared.control}>
          <span>
            Direção: <strong>θ = {theta}°</strong>
          </span>
          <input type="range" min={0} max={180} step={5} value={theta} onChange={(e) => setTheta(Number(e.target.value))} aria-label="ângulo da direção, em graus" />
        </label>
      </div>
      <div className={shared.buttons} role="group" aria-label="Exemplos de hessiana">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" aria-pressed={p.v.every((v, i) => v === abc[i])} onClick={() => setAbc(p.v)}>
            {p.label}
          </button>
        ))}
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
