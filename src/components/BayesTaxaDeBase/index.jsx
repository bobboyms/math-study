import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// A taxa de base decide (lição 12.5).
//
// Um teste com sensibilidade s = P(+ | D) e especificidade e = P(- | D^c),
// numa população com prevalência p = P(D). O gráfico mostra a chance de estar
// doente dado o positivo, P(D | +) = p s / (p s + (1 - p)(1 - e)), como função
// da prevalência (de 0 a 20%), com o ponto da prevalência escolhida. Embaixo,
// uma barra com os positivos de 1 000 000 de pessoas: verdadeiros (tom 1) e
// falsos (tom 2). Três deslizantes: prevalência, sensibilidade, especificidade.
//
// Os passos dos deslizantes (0,1% na prevalência e na especificidade, 1% na
// sensibilidade) fazem as contagens em 1 000 000 de pessoas saírem inteiras.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRADE = 'var(--ifm-color-emphasis-300)';
const W = 340;
const X0 = 44;
const X1 = 326;
const Y0 = 18;
const Y1 = 178;
const PMAX = 0.2;
const BAR_Y = 238;
const BAR_H = 18;
const H = BAR_Y + BAR_H + 6;

const gx = (p) => X0 + (p / PMAX) * (X1 - X0);
const gy = (v) => Y1 - v * (Y1 - Y0);
const milhar = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const r3 = (v) => Math.round(v * 1000) / 1000;

export default function BayesTaxaDeBase({
  prevalencia = 0.01,
  sensibilidade = 0.99,
  especificidade = 0.95,
  explorer = 'bayes-taxa-de-base',
  caption,
}) {
  const [p, setP] = useState(prevalencia);
  const [s, setS] = useState(sensibilidade);
  const [e, setE] = useState(especificidade);

  const post = (q) => (q * s) / (q * s + (1 - q) * (1 - e));
  const v = post(p);
  const vp = Math.round(p * s * 1e6);
  const fp = Math.round((1 - p) * (1 - e) * 1e6);

  const pts = [];
  for (let k = 0; k <= 400; k += 1) {
    const q = (k / 400) * PMAX;
    pts.push(`${gx(q).toFixed(2)},${gy(post(q)).toFixed(2)}`);
  }
  const larg = X1 - X0;
  const lv = (vp / (vp + fp)) * larg;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: '460px', height: 'auto', margin: '0 auto'}} role="img" aria-label="Gráfico da chance de estar doente dado o teste positivo em função da prevalência, e barra com os positivos verdadeiros e falsos.">
          {/* malha e eixos */}
          {[0.25, 0.5, 0.75, 1].map((y) => (
            <line key={`gy${y}`} x1={X0} x2={X1} y1={gy(y)} y2={gy(y)} stroke={GRADE} strokeWidth={1} />
          ))}
          {[0.05, 0.1, 0.15, 0.2].map((x) => (
            <line key={`gx${x}`} x1={gx(x)} x2={gx(x)} y1={Y0} y2={Y1} stroke={GRADE} strokeWidth={1} />
          ))}
          <line x1={X0} x2={X1} y1={Y1} y2={Y1} stroke={INK} strokeWidth={1.4} />
          <line x1={X0} x2={X0} y1={Y0} y2={Y1} stroke={INK} strokeWidth={1.4} />
          {[0, 0.5, 1].map((y) => (
            <SvgMath key={`ty${y}`} x={X0 - 6} y={gy(y)} anchor="end" math={numTex(y, 2)} fontSize={12} space={36} />
          ))}
          {[0, 0.05, 0.1, 0.15, 0.2].map((x) => (
            <SvgMath key={`tx${x}`} x={gx(x)} y={Y1 + 11} math={`${numTex(100 * x, 0)}\\%`} fontSize={12} space={40} />
          ))}
          <SvgMath x={X1} y={Y1 + 28} anchor="end" math={`\\text{prevalência } P(D)`} fontSize={12} space={200} />
          <SvgMath x={X0 + 6} y={Y0 + 2} anchor="start" math={`P(D \\mid +)`} fontSize={13} halo space={90} />

          {/* curva e ponto escolhido */}
          <polyline points={pts.join(' ')} fill="none" stroke={tone(1)} strokeWidth={2.4} />
          <line x1={gx(p)} x2={gx(p)} y1={Y1} y2={gy(v)} stroke={tone(2)} strokeWidth={1.3} strokeDasharray="4 3" />
          <line x1={X0} x2={gx(p)} y1={gy(v)} y2={gy(v)} stroke={tone(2)} strokeWidth={1.3} strokeDasharray="4 3" />
          <circle cx={gx(p)} cy={gy(v)} r={4.5} fill={tone(2)} />
          <SvgMath x={gx(p) > X1 - 50 ? gx(p) - 8 : X1 - 4} y={Y1 - 12} anchor="end" math={numTex(v, 3, true)} fontSize={14} tone={2} halo space={70} />

          {/* positivos em 1 000 000 de pessoas */}
          <rect x={X0} y={BAR_Y} width={lv} height={BAR_H} fill={tone(1)} opacity={0.85} />
          <rect x={X0 + lv} y={BAR_Y} width={larg - lv} height={BAR_H} fill={tone(2)} opacity={0.55} />
          <rect x={X0} y={BAR_Y} width={larg} height={BAR_H} fill="none" stroke={INK} strokeWidth={1} />
          <SvgMath x={X0} y={BAR_Y - 11} anchor="start" math={`\\text{os positivos, de cada } 1\\,000\\,000 \\text{ de pessoas}`} fontSize={11.5} space={larg} />
        </svg>
        <ul className={shared.legend} style={{listStyle: 'none', padding: 0, margin: '0.5rem 0 0', display: 'grid', gap: '0.2rem'}}>
          <li>
            <span style={{color: tone(1)}}>■</span> doentes com teste positivo: <strong>{milhar(vp)}</strong>
          </li>
          <li>
            <span style={{color: tone(2), opacity: 0.7}}>■</span> saudáveis com teste positivo: <strong>{milhar(fp)}</strong>
          </li>
        </ul>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`P(D \\mid +) = \\frac{${numTex(p, 3)} \\times ${numTex(s, 2)}}{${numTex(p, 3)} \\times ${numTex(s, 2)} + ${numTex(r3(1 - p), 3)} \\times ${numTex(r3(1 - e), 3)}} ${igualOuAprox(v, 4)} ${numTex(v, 4, true)}`}
          />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Prevalência (a priori), <Formula math="P(D)" />: <strong>{numTex(100 * p, 1).replace('{,}', ',')}%</strong>
          </span>
          <input type="range" min={0.001} max={0.2} step={0.001} value={p} onChange={(ev) => setP(r3(Number(ev.target.value)))} aria-label="prevalência" />
        </label>
        <label className={shared.control}>
          <span>
            Sensibilidade, <Formula math="P(+ \mid D)" />: <strong>{numTex(100 * s, 0)}%</strong>
          </span>
          <input type="range" min={0.5} max={1} step={0.01} value={s} onChange={(ev) => setS(Math.round(Number(ev.target.value) * 100) / 100)} aria-label="sensibilidade" />
        </label>
        <label className={shared.control}>
          <span>
            Especificidade, <Formula math="P(- \mid D^c)" />: <strong>{numTex(100 * e, 1).replace('{,}', ',')}%</strong>
          </span>
          <input type="range" min={0.8} max={0.999} step={0.001} value={e} onChange={(ev) => setE(r3(Number(ev.target.value)))} aria-label="especificidade" />
        </label>
      </div>
    </div>
  );
}
