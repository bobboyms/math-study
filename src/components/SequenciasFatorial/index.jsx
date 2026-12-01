import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Lição 9.52: o fatorial vence a potência, x^n / n! → 0.
//
// Barras de a_n = x^n / n! para n = 0 a 30, com altura relativa ao maior
// termo. Cada termo é o anterior vezes x / (n + 1): enquanto esse fator passa
// de 1, as barras crescem (tom 2); depois, encolhem (tom 1). A reta tracejada
// (tom 3) marca o primeiro n com n + 1 ≥ 2x: dali em diante o fator é no
// máximo 1/2, e cada termo é no máximo metade do anterior. O aluno arrasta x
// de 0,5 a 12.

const NMAX = 30;
const W = 580;
const H = 250;
const ESQ = 40;
const DIR = 16;
const TOPO = 30;
const BASE = 200;

function termos(x) {
  const a = [1];
  for (let n = 1; n <= NMAX; n += 1) a.push((a[n - 1] * x) / n);
  return a;
}

// Número em LaTeX: milhar com espaço fino, vírgula decimal, notação científica
// abaixo de 0,001.
export function texNumero(v) {
  if (v === 0) return '0';
  if (Math.abs(v) < 1e-3) {
    const e = Math.floor(Math.log10(Math.abs(v)));
    const m = v / 10 ** e;
    return `${m.toFixed(1).replace('.', '{,}')} \\times 10^{${e}}`;
  }
  const d = Math.abs(v) >= 100 ? 1 : Math.abs(v) >= 1 ? 2 : 4;
  const [int, dec] = Number(v.toFixed(d)).toString().split('.');
  const intFmt = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return dec ? `${intFmt}{,}${dec}` : intFmt;
}

export default function SequenciasFatorial({inicial = 10, caption}) {
  const [x, setX] = useState(inicial);
  const a = termos(x);
  const maior = Math.max(...a);
  const kMaior = a.indexOf(maior);
  const m = Math.max(0, Math.ceil(2 * x - 1 - 1e-9));
  const passo = (W - ESQ - DIR) / (NMAX + 1);
  const X = (n) => ESQ + passo * (n + 0.5);
  const altura = (v) => ((BASE - TOPO) * v) / maior;

  return (
    <div className={shared.wrapper} data-explorer="sequencias-fatorial">
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{width: '100%', height: 'auto', display: 'block', maxWidth: `${W}px`, margin: '0 auto'}}
          role="img"
          aria-label="Barras dos termos x elevado a n sobre n fatorial."
        >
          {a.map((v, n) => {
            const h = altura(v);
            const cresce = n === 0 ? x > 1 : a[n] >= a[n - 1];
            return (
              <rect
                key={n}
                x={X(n) - passo * 0.38}
                y={BASE - h}
                width={passo * 0.76}
                height={Math.max(h, 0.5)}
                style={{fill: `var(--mv-tone-${cresce ? 2 : 1})`}}
              />
            );
          })}
          <line x1={ESQ - 6} y1={BASE} x2={W - DIR} y2={BASE} style={{stroke: 'var(--ifm-color-emphasis-700)', strokeWidth: 1.5}} />
          {[0, 5, 10, 15, 20, 25, 30].map((n) => (
            <text
              key={n}
              x={X(n)}
              y={BASE + 18}
              textAnchor="middle"
              style={{fill: 'var(--ifm-font-color-base)', fontFamily: 'KaTeX_Main, Georgia, serif', fontSize: 13}}
            >
              {n}
            </text>
          ))}
          <SvgMath x={W - DIR} y={BASE + 36} math="n" anchor="end" fontSize={14} />
          {m <= NMAX && (
            <g>
              <line
                x1={X(m) - passo / 2}
                y1={TOPO - 12}
                x2={X(m) - passo / 2}
                y2={BASE}
                style={{stroke: 'var(--mv-tone-3)', strokeWidth: 2, strokeDasharray: '6 5'}}
              />
              <SvgMath
                x={X(m) - passo / 2 + 6}
                y={TOPO - 14}
                math={`n = ${m}:\\ \\text{fator} \\le \\tfrac{1}{2}`}
                anchor={m > 18 ? 'end' : 'start'}
                tone={3}
                fontSize={13}
                halo
              />
            </g>
          )}
        </svg>
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Base da potência: <Formula math={`x = ${String(x).replace('.', '{,}')}`} />
          </span>
          <input type="range" min="0.5" max="12" step="0.5" value={x} onChange={(e) => setX(Number(e.target.value))} />
        </label>
      </div>
      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`a_{n+1} = a_n \\times \\frac{x}{n+1}`} />
        </div>
        <div className={shared.formula}>
          <Formula
            math={`\\text{maior termo: } a_{${kMaior}} = ${texNumero(maior)},\\qquad a_{30} = ${texNumero(a[NMAX])}`}
          />
        </div>
        <p className={shared.hint}>
          {`As barras laranjas crescem, porque o fator x/(n + 1) ainda passa de 1. Depois que n + 1 passa de x, o fator fica menor que 1 e as barras azuis encolhem. De n = ${m} em diante (n + 1 ≥ 2x), o fator é no máximo 1/2: cada termo é no máximo metade do anterior, e a sequência vai a 0.`}
        </p>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
