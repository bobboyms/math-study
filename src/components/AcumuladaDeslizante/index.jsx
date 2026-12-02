import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex} from '../probabilidade/distribuicoes';

// A acumulada F(x) = P(X ≤ x) com um deslizante em x (lição 12.6).
//
// Em cima, as barras de p; as barras dos valores ≤ x ficam no tom 2 (a barra
// do próprio x entra, porque a desigualdade é ≤). Embaixo, a escada de F,
// definida para TODO x real: bolinha cheia no valor (F já inclui o degrau),
// vazada no limite pela esquerda. Uma linha vertical tracejada marca o x do
// deslizante nos dois gráficos, e um ponto no tom 2 marca (x, F(x)).
// O painel dá F(x), P(X < x) e, quando x é um valor possível, o degrau
// P(X = x) = F(x) − P(X < x).
//
// Props: valores, probs; denominador (inteiro: escreve as chances como
// frações com esse denominador, ex.: 36); nome ('X'); x (inicial);
// janela [início, fim] do deslizante e do eixo; passo do deslizante.

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const PL = 48;
const PR = 16;
const T1 = 26; // topo das barras
const B1 = 160; // base das barras
const T2 = 214; // topo da escada (F = 1)
const B2 = 348; // base da escada (F = 0)
const H = 374;

export default function AcumuladaDeslizante({
  valores,
  probs,
  denominador,
  nome = 'X',
  x: xInicial = 0,
  janela = [0, 13],
  passo = 0.25,
  caption,
  explorer = 'acumulada-deslizante',
}) {
  const [x, setX] = useState(xInicial);
  const [x0, x1] = janela;
  const X = (v) => PL + ((v - x0) / (x1 - x0)) * (W - PL - PR);
  const pMax = Math.max(...probs);
  const Y1 = (p) => B1 - (p / (pMax * 1.15)) * (B1 - T1);
  const Y2 = (F) => B2 - F * (B2 - T2);
  const eps = 1e-9;

  const frac = (p) => {
    if (!denominador) return numTex(p, 4);
    const k = Math.round(p * denominador);
    if (k === 0) return '0';
    if (k === denominador) return '1';
    return `\\tfrac{${k}}{${denominador}}`;
  };
  const F = (v) => valores.reduce((s, vi, i) => s + (vi <= v + eps ? probs[i] : 0), 0);
  const Fmenos = (v) => valores.reduce((s, vi, i) => s + (vi < v - eps ? probs[i] : 0), 0);
  const iValor = valores.findIndex((v) => Math.abs(v - x) < eps);
  const Fx = F(x);
  const Fm = Fmenos(x);
  const xTex = numTex(x, 2);
  const gapX = valores.length > 1 ? Math.min(...valores.slice(1).map((v, i) => v - valores[i])) : 1;
  const barW = Math.max(4, Math.min(26, (((W - PL - PR) * gapX) / (x1 - x0)) * 0.7));

  // degraus da escada
  const segs = [];
  let acc = 0;
  let xa = PL;
  valores.forEach((v, i) => {
    segs.push({xa, xb: X(v), F: acc});
    acc += probs[i];
    xa = X(v);
  });
  segs.push({xa, xb: W - PR, F: acc});

  const marcasX = [];
  for (let v = Math.ceil(x0); v <= x1 + eps; v += 1) marcasX.push(v);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Barras da distribuição de ${nome} em cima e a escada da acumulada embaixo, com uma linha vertical em x = ${x.toString().replace('.', ',')}.`}
        >
          {/* barras */}
          <line x1={PL} x2={W - PR} y1={B1} y2={B1} stroke={INK} strokeWidth={1} />
          <SvgMath x={PL + 4} y={T1 - 10} anchor="start" math="p(x)" fontSize={12} tone={1} space={80} />
          {valores.map((v, i) => {
            const dentro = v <= x + eps;
            return (
              <rect
                key={`b${v}`}
                x={X(v) - barW / 2}
                y={Y1(probs[i])}
                width={barW}
                height={B1 - Y1(probs[i])}
                fill={toneVar(dentro ? 2 : 1)}
                fillOpacity={dentro ? 0.6 : 0.25}
                stroke={toneVar(dentro ? 2 : 1)}
                strokeWidth={1}
              />
            );
          })}
          {marcasX.map((v) => (
            <SvgMath key={`m1${v}`} x={X(v)} y={B1 + 12} math={`${v}`} fontSize={11} space={30} />
          ))}

          {/* escada */}
          {[0, 0.5, 1].map((v) => (
            <g key={`g${v}`}>
              <line x1={PL} x2={W - PR} y1={Y2(v)} y2={Y2(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1 : 0.8} />
              <SvgMath x={PL - 6} y={Y2(v)} anchor="end" math={numTex(v)} fontSize={11} space={40} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={T2 - 6} y2={B2} stroke={INK} />
          <SvgMath x={PL + 6} y={T2 - 14} anchor="start" math="F(x)" fontSize={12} tone={1} space={80} />
          {segs.map((s, k) => (
            <line key={`h${k}`} x1={s.xa} x2={s.xb} y1={Y2(s.F)} y2={Y2(s.F)} stroke={toneVar(1)} strokeWidth={2.2} />
          ))}
          {valores.map((v, i) => {
            const antes = segs[i].F;
            const depois = segs[i + 1].F;
            return (
              <g key={`d${v}`}>
                <line x1={X(v)} x2={X(v)} y1={Y2(antes)} y2={Y2(depois)} stroke={toneVar(1)} strokeWidth={0.8} strokeDasharray="2 3" />
                <circle cx={X(v)} cy={Y2(antes)} r={3} fill="var(--mv-paper)" stroke={toneVar(1)} strokeWidth={1.6} />
                <circle cx={X(v)} cy={Y2(depois)} r={3.2} fill={toneVar(1)} />
              </g>
            );
          })}
          {marcasX.map((v) => (
            <SvgMath key={`m2${v}`} x={X(v)} y={B2 + 12} math={`${v}`} fontSize={11} space={30} />
          ))}

          {/* o x do deslizante */}
          <line x1={X(x)} x2={X(x)} y1={T1} y2={B2} stroke={toneVar(2)} strokeWidth={1.3} strokeDasharray="5 4" />
          <circle cx={X(x)} cy={Y2(Fx)} r={5} fill={toneVar(2)} stroke="var(--mv-paper)" strokeWidth={1.5} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: toneVar(2)}}>
          <Formula math={`F(${xTex}) = P(${nome} \\le ${xTex}) = ${frac(Fx)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`P(${nome} < ${xTex}) = ${frac(Fm)}`} />
        </p>
        <p style={{display: 'flex', flexWrap: 'wrap', columnGap: '0.3em'}}>
          {iValor >= 0 ? (
            <>
              <span>
                <Formula math={`\\text{degrau: } P(${nome} = ${xTex})`} />
              </span>
              <span>
                <Formula math={`= F(${xTex}) - P(${nome} < ${xTex}) = ${frac(probs[iValor])}`} />
              </span>
            </>
          ) : (
            <Formula math={`\\text{sem degrau: } P(${nome} = ${xTex}) = 0`} />
          )}
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`x = ${xTex}`} />
          </span>
          <input
            type="range"
            min={x0}
            max={x1}
            step={passo}
            value={x}
            onChange={(e) => setX(Number(e.target.value))}
            aria-label="Valor de x"
          />
        </label>
      </div>
    </div>
  );
}
