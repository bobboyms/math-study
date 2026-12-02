import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox, marcas} from '../probabilidade/distribuicoes';

// 12.14 Covariância e correlação: a parábola da desigualdade de
// Cauchy-Schwarz para variáveis aleatórias (a versão da CauchyParabola da
// 11.2). Com U = X − μX e V = Y − μY,
//   q(t) = E[(U − tV)²] = Var(X) − 2t Cov(X, Y) + t² Var(Y),
// que nunca é negativa, porque é a esperança de um quadrado. O deslizante
// move t; o painel mostra q(t), o discriminante e a correlação. Cada caso:
// {botao, varX, varY, cov, nomes?, tMin?, tMax?, tex?: {varX, varY, cov}}.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 480;
const PL = 58;
const PR = 14;
const PT = 14;
const P = W - PL - PR;
const HP = 200;

export default function ParabolaCovariancia({casos, inicial = 0, explorer = 'parabola-covariancia', caption}) {
  const [qual, setQual] = useState(inicial);
  const c = casos[qual];
  const [t0, t1] = [c.tMin ?? -2.5, c.tMax ?? 1];
  const [t, setT] = useState(c.tInicial ?? 0);
  const q = (s) => c.varX - 2 * s * c.cov + s * s * c.varY;
  const qMax = Math.max(q(t0), q(t1), c.varX) * 1.05;
  const X = (s) => PL + ((s - t0) / (t1 - t0)) * P;
  const Y = (v) => PT + HP - (v / qMax) * HP;
  const curva = Array.from({length: 161}, (_, i) => {
    const s = t0 + ((t1 - t0) * i) / 160;
    return `${i ? 'L' : 'M'} ${X(s).toFixed(1)} ${Y(q(s)).toFixed(1)}`;
  }).join(' ');
  const disc = 4 * c.cov * c.cov - 4 * c.varX * c.varY;
  const rho = c.cov / Math.sqrt(c.varX * c.varY);
  const tv = c.cov / c.varY;
  const qv = q(tv);
  const ticksT = marcas(t0, t1, 7);
  const ticksQ = marcas(0, qMax, 4);
  const H = PT + HP + 34;
  const tx = c.tex ?? {};
  const vx = tx.varX ?? numTex(c.varX, 4);
  const vy = tx.varY ?? numTex(c.varY, 4);
  const cv = tx.cov ?? numTex(c.cov, 4);
  const [nx, ny] = c.nomes ?? ['X', 'Y'];

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Parábola q(t) igual à esperança de (U − tV) ao quadrado, que nunca desce abaixo do eixo."
        >
          {ticksQ.map((v) => (
            <g key={`q${v}`}>
              <line x1={PL} x2={PL + P} y1={Y(v)} y2={Y(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1.2 : 0.7} />
              <SvgMath x={PL - 5} y={Y(v)} anchor="end" math={numTex(v, 2)} fontSize={11} space={56} />
            </g>
          ))}
          {ticksT.map((v) => (
            <g key={`t${v}`}>
              <line x1={X(v)} x2={X(v)} y1={PT} y2={PT + HP} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={X(v)} y={PT + HP + 12} math={numTex(v, 2)} fontSize={11} space={40} />
            </g>
          ))}
          <SvgMath x={PL + P - 2} y={PT + HP + 26} anchor="end" math="t" fontSize={13} space={30} />
          <SvgMath x={PL + 6} y={PT + 8} anchor="start" math="q(t)" fontSize={13} halo space={60} />
          <path d={curva} fill="none" stroke={tone(1)} strokeWidth={2.4} />
          {tv >= t0 && tv <= t1 && (
            <g>
              <circle cx={X(tv)} cy={Y(qv)} r={4} fill="var(--mv-paper)" stroke={tone(2)} strokeWidth={1.8} />
              <SvgMath
                x={X(tv)}
                y={Math.max(PT + 10, Y(qv) - 16)}
                math={`\\text{mínimo} ${igualOuAprox(qv, 2)} ${numTex(qv, 2)}`}
                fontSize={11}
                tone={2}
                halo
                space={160}
              />
            </g>
          )}
          <line x1={X(t)} x2={X(t)} y1={Y(q(t))} y2={PT + HP} stroke={tone(3)} strokeWidth={1.6} strokeDasharray="4 3" />
          <circle cx={X(t)} cy={Y(q(t))} r={5.5} fill={tone(3)} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`q(t) = \\mathbb{E}\\big[(U - tV)^2\\big] = ${vx} - 2t \\times (${cv}) + t^2 \\times ${vy}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`t = ${numTex(t, 2)}:\\quad q(t) ${igualOuAprox(q(t), 2)} ${numTex(q(t), 2)} \\ge 0`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\text{discriminante} = 4\\operatorname{Cov}(${nx}, ${ny})^2 - 4\\operatorname{Var}(${nx})\\operatorname{Var}(${ny}) ${igualOuAprox(disc, 2)} ${numTex(Math.abs(disc) < 1e-9 ? 0 : disc, 2)},\\quad \\rho ${igualOuAprox(rho, 3)} ${numTex(rho, 3)}`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`t = ${numTex(t, 2)}`} />
          </span>
          <input type="range" min={t0} max={t1} step={0.05} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="número t" />
        </label>
      </div>
      {casos.length > 1 && (
        <div className={shared.buttons}>
          {casos.map((cc, i) => (
            <button
              key={cc.botao}
              type="button"
              aria-pressed={qual === i}
              onClick={() => setQual(i)}
              style={qual === i ? {borderColor: tone(1), fontWeight: 700} : undefined}
            >
              {cc.botao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
