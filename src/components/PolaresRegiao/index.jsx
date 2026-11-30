import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {piTex, toneVar} from '../PolaresPonto/polares';

// Lição 9.46. A mesma região em dois desenhos. À esquerda, o plano (r, θ),
// com r na horizontal e θ na vertical; à direita, o plano (x, y). Os lados
// r = a e r = b (tom 2) viram arcos; os lados θ = α e θ = β (tom 3) viram
// pedaços de raio. Botões trocam a região.
//
// Cada região: {name, r: [a, b], t: [α, β], tex} ou, para uma região que NÃO
// é retângulo polar, {name, t: [α, β], rHi: (θ) => ..., tex}: o r vai de 0 até
// uma curva que depende de θ.

const LW = 250;
const LH = 270;
const RW = 270;
const RH = 270;
const RMAX = 2.6;
const TMAX = 2 * Math.PI;

export default function PolaresRegiao({regions, initial = 0, caption, explorer = 'polares-regiao'}) {
  const [k, setK] = useState(initial);
  const reg = regions[k];
  const [t1, t2] = reg.t;
  const lo = (t) => (reg.rHi ? 0 : reg.r[0]);
  const hi = (t) => (reg.rHi ? reg.rHi(t) : reg.r[1]);

  // plano (r, θ)
  const lp = {l: 38, r: 14, t: 14, b: 34};
  const ux = (LW - lp.l - lp.r) / RMAX;
  const uy = (LH - lp.t - lp.b) / TMAX;
  const L = (r, t) => [lp.l + r * ux, LH - lp.b - t * uy];
  // plano (x, y)
  const lim = 2.4;
  const u = (RW - 24) / (2 * lim);
  const R = (p) => [RW / 2 + p[0] * u, RH / 2 - p[1] * u];

  const K = 80;
  const ts = Array.from({length: K + 1}, (_, i) => t1 + ((t2 - t1) * i) / K);
  const leftPath = `M ${[...ts.map((t) => L(hi(t), t)), ...ts.slice().reverse().map((t) => L(lo(t), t))]
    .map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' L ')} Z`;
  const pol = (r, t) => R([r * Math.cos(t), r * Math.sin(t)]);
  const rightPath = `M ${[...ts.map((t) => pol(hi(t), t)), ...ts.slice().reverse().map((t) => pol(lo(t), t))]
    .map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' L ')} Z`;
  const line = (pts) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')}`;

  const tTicks = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, 2 * Math.PI];
  const textColor = 'var(--ifm-color-emphasis-800)';
  const a0 = !reg.rHi && reg.r[0] === 0;
  const full = t2 - t1 >= 2 * Math.PI - 1e-9;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure className={styles.figure}>
        <div className={styles.row}>
          <svg className={styles.svg} viewBox={`0 0 ${LW} ${LH}`} style={{maxWidth: `${LW}px`}} role="img" aria-label="A região no plano r, θ">
            {tTicks.map((t) => (
              <g key={t}>
                <line x1={lp.l} y1={L(0, t)[1]} x2={LW - lp.r} y2={L(0, t)[1]} stroke="var(--mv-guide)" strokeWidth={0.8} strokeDasharray="3 4" />
                <SvgMath x={lp.l - 6} y={L(0, t)[1]} anchor="end" math={piTex(t)} fontSize={11} space={36} />
              </g>
            ))}
            {[1, 2].map((r) => (
              <g key={r}>
                <line x1={L(r, 0)[0]} y1={LH - lp.b} x2={L(r, 0)[0]} y2={lp.t} stroke="var(--mv-guide)" strokeWidth={0.8} strokeDasharray="3 4" />
                <SvgMath x={L(r, 0)[0]} y={LH - lp.b + 12} math={`${r}`} fontSize={11} space={20} />
              </g>
            ))}
            <line x1={lp.l} y1={LH - lp.b} x2={LW - lp.r} y2={LH - lp.b} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <line x1={lp.l} y1={LH - lp.b} x2={lp.l} y2={lp.t - 4} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <SvgMath x={LW - lp.r} y={LH - lp.b + 24} anchor="end" math="r" fontSize={14} space={30} />
            <SvgMath x={lp.l + 8} y={lp.t + 2} anchor="start" math="\theta" fontSize={14} space={30} />
            <path d={leftPath} fill="var(--mv-tone-1)" fillOpacity="var(--mv-fill-opacity)" stroke="none" />
            <path d={line(ts.map((t) => L(hi(t), t)))} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
            <path d={line(ts.map((t) => L(lo(t), t)))} fill="none" stroke={toneVar(2)} strokeWidth={2.6} strokeDasharray={a0 || reg.rHi ? '5 4' : undefined} />
            <line x1={L(lo(t1), t1)[0]} y1={L(lo(t1), t1)[1]} x2={L(hi(t1), t1)[0]} y2={L(hi(t1), t1)[1]} stroke={toneVar(3)} strokeWidth={2.6} />
            <line x1={L(lo(t2), t2)[0]} y1={L(lo(t2), t2)[1]} x2={L(hi(t2), t2)[0]} y2={L(hi(t2), t2)[1]} stroke={toneVar(3)} strokeWidth={2.6} />
            <text x={LW / 2 + 10} y={LH - 3} textAnchor="middle" fontSize={11.5} fill={textColor}>
              plano (r, θ)
            </text>
          </svg>
          <svg className={styles.svg} viewBox={`0 0 ${RW} ${RH}`} style={{maxWidth: `${RW}px`}} role="img" aria-label="A mesma região no plano x, y">
            {[1, 2].map((r) => (
              <circle key={r} cx={R([0, 0])[0]} cy={R([0, 0])[1]} r={r * u} fill="none" stroke="var(--mv-guide)" strokeWidth={0.8} strokeDasharray="3 4" />
            ))}
            <line x1={8} y1={R([0, 0])[1]} x2={RW - 8} y2={R([0, 0])[1]} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <line x1={R([0, 0])[0]} y1={RH - 8} x2={R([0, 0])[0]} y2={8} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.3} />
            <SvgMath x={RW - 10} y={R([0, 0])[1] - 11} anchor="end" math="x" fontSize={14} space={30} />
            <SvgMath x={R([0, 0])[0] + 9} y={14} anchor="start" math="y" fontSize={14} space={30} />
            {[1, 2].map((r) => (
              <SvgMath key={`t${r}`} x={R([r, 0])[0] + 7} y={R([0, 0])[1] + 11} math={`${r}`} fontSize={11} space={20} />
            ))}
            <path d={rightPath} fill="var(--mv-tone-1)" fillOpacity="var(--mv-fill-opacity)" stroke="none" fillRule="evenodd" />
            <path d={line(ts.map((t) => pol(hi(t), t)))} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />
            {!a0 && !reg.rHi && <path d={line(ts.map((t) => pol(lo(t), t)))} fill="none" stroke={toneVar(2)} strokeWidth={2.6} />}
            <line x1={pol(lo(t1), t1)[0]} y1={pol(lo(t1), t1)[1]} x2={pol(hi(t1), t1)[0]} y2={pol(hi(t1), t1)[1]} stroke={toneVar(3)} strokeWidth={full ? 3.4 : 2.6} />
            <line x1={pol(lo(t2), t2)[0]} y1={pol(lo(t2), t2)[1]} x2={pol(hi(t2), t2)[0]} y2={pol(hi(t2), t2)[1]} stroke={toneVar(3)} strokeWidth={2.6} strokeDasharray={full ? '5 4' : undefined} />
            {(a0 || reg.rHi) && <circle cx={R([0, 0])[0]} cy={R([0, 0])[1]} r={4.5} fill={toneVar(2)} />}
            <text x={RW / 2} y={RH - 3} textAnchor="middle" fontSize={11.5} fill={textColor}>
              plano (x, y)
            </text>
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        {regions.map((g, i) => (
          <button key={g.name} type="button" className={i === k ? styles.active : undefined} onClick={() => setK(i)}>
            {g.name}
          </button>
        ))}
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={reg.tex} />
        </p>
        {reg.note && <p>{reg.note}</p>}
      </div>
    </div>
  );
}
