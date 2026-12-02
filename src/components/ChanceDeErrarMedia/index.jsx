import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, marcas} from '../probabilidade/distribuicoes';

// A lei fraca dos grandes números com um dado honesto (12.16). Para cada n de
// 1 a nMax, a chance EXATA de a média de n dados errar por ε ou mais,
// P(|X̄_n − 3,5| ≥ ε), calculada pela distribuição exata da soma (somas de
// convoluções, sem sorteio), no tom 1; e o teto de Chebyshev,
// min(1, σ²/(nε²)) com σ² = 35/12, no tom 2. Deslizantes em ε e no n marcado;
// o painel dá os dois números no n marcado. Nada aqui é simulação: os números
// do painel podem ir para o texto (conferidos em python3).

const T1 = 'var(--mv-tone-1)';
const T2 = 'var(--mv-tone-2)';
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const H = 250;
const PL = 42;
const PR = 14;
const PT = 14;
const PB = 34;
const VAR_DADO = 35 / 12;

// acumuladas da soma de n dados, n = 1..nMax: acum[n][s - n] = P(S_n ≤ s)
function acumuladasDado(nMax) {
  const lista = [null];
  let p = new Float64Array([1]); // n = 0: soma 0 com chance 1
  for (let n = 1; n <= nMax; n += 1) {
    const q = new Float64Array(5 * n + 1); // somas de n a 6n
    for (let i = 0; i < p.length; i += 1) {
      const v = p[i] / 6;
      if (v === 0) continue;
      for (let f = 0; f < 6; f += 1) q[i + f] += v;
    }
    p = q;
    const acum = new Float64Array(q.length);
    let s = 0;
    for (let i = 0; i < q.length; i += 1) {
      s += q[i];
      acum[i] = s;
    }
    lista.push(acum);
  }
  return lista;
}

// P(|S_n − 3,5n| ≥ nε) = 2 P(S_n ≤ 3,5n − nε), pela simetria da soma em
// torno de 3,5n (as duas caudas não se tocam, porque ε > 0)
function chanceExata(acum, n, eps) {
  const limite = Math.floor(3.5 * n - n * eps + 1e-9); // maior soma da cauda de baixo
  const i = limite - n;
  if (i < 0) return 0;
  const a = acum[n];
  return Math.min(1, 2 * a[Math.min(i, a.length - 1)]);
}

export default function ChanceDeErrarMedia({
  epsilon = 0.5,
  nMarcado = 100,
  nMax = 300,
  explorer = 'chance-de-errar-media',
  caption,
}) {
  const [eps, setEps] = useState(epsilon);
  const [nm, setNm] = useState(nMarcado);
  const acum = useMemo(() => acumuladasDado(nMax), [nMax]);

  const X = (n) => PL + (n / nMax) * (W - PL - PR);
  const Y = (v) => PT + (1 - v) * (H - PT - PB);

  const exata = [];
  const teto = [];
  for (let n = 1; n <= nMax; n += 1) {
    exata.push(chanceExata(acum, n, eps));
    teto.push(Math.min(1, VAR_DADO / (n * eps * eps)));
  }
  const caminho = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'} ${X(i + 1).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  const pe = exata[nm - 1];
  const pc = teto[nm - 1];
  const tetoCru = VAR_DADO / (nm * eps * eps);

  const xTicks = marcas(0, nMax, 6);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const epsTex = numTex(eps, 2);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Chance de a média de n dados errar por ${epsTex.replace('{,}', ',')} ou mais, e o teto de Chebyshev, para n de 1 a ${nMax}.`}
        >
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} x2={W - PR} y1={Y(v)} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} anchor="end" math={numTex(v, 2)} fontSize={11} space={38} />
            </g>
          ))}
          <line x1={X(nm)} x2={X(nm)} y1={PT} y2={H - PB} stroke={INK} strokeWidth={1} strokeDasharray="4 3" />
          <path d={caminho(teto)} fill="none" stroke={T2} strokeWidth={2} strokeDasharray="7 4" />
          <path d={caminho(exata)} fill="none" stroke={T1} strokeWidth={2} strokeLinejoin="round" />
          <circle cx={X(nm)} cy={Y(pc)} r={4} fill={T2} />
          <circle cx={X(nm)} cy={Y(pe)} r={4} fill={T1} />
          <line x1={PL} x2={PL} y1={PT} y2={H - PB} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={H - PB} y2={H - PB} stroke={INK} />
          {xTicks.map((v) => (
            <g key={`x${v}`}>
              <line x1={X(v)} x2={X(v)} y1={H - PB} y2={H - PB + 3} stroke={INK} />
              <SvgMath x={X(v)} y={H - PB + 14} anchor="middle" math={numTex(v)} fontSize={11} space={40} />
            </g>
          ))}
          <SvgMath x={W - PR} y={H - 6} anchor="end" math="n" fontSize={12} space={30} />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center'}}>
          <svg width="26" height="10" aria-hidden="true" style={{verticalAlign: 'middle'}}>
            <line x1="1" x2="25" y1="5" y2="5" stroke={T1} strokeWidth="2.4" />
          </svg>{' '}
          chance exata{' '}
          <span style={{marginLeft: '1.2em'}} />
          <svg width="26" height="10" aria-hidden="true" style={{verticalAlign: 'middle'}}>
            <line x1="1" x2="25" y1="5" y2="5" stroke={T2} strokeWidth="2.4" strokeDasharray="6 3" />
          </svg>{' '}
          teto de Chebyshev
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span style={{color: T1, marginRight: '1.2em', whiteSpace: 'nowrap'}}>
            <Formula math={`P\\big(\\lvert \\overline{X}_{${nm}} - 3{,}5 \\rvert \\ge ${epsTex}\\big) ${pe < 5e-5 && pe > 0 ? '\\lt' : '\\approx'} ${pe < 5e-5 && pe > 0 ? '0{,}0001' : numTex(pe, 4, true)}`} />
          </span>
        </p>
        <p className={shared.formula}>
          <span style={{color: T2, whiteSpace: 'nowrap'}}>
            <Formula
              math={
                tetoCru >= 1
                  ? `\\text{teto: } \\tfrac{35/12}{${nm} \\times ${epsTex}^2} \\approx ${numTex(tetoCru, 2, true)} \\ge 1 \\text{ (não diz nada)}`
                  : `\\text{teto: } \\tfrac{35/12}{${nm} \\times ${epsTex}^2} \\approx ${numTex(tetoCru, 4, true)}`
              }
            />
          </span>
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`\\varepsilon = ${epsTex}`} />
          </span>
          <input type="range" min={0.1} max={1} step={0.05} value={eps} onChange={(e) => setEps(Number(e.target.value))} aria-label="Erro tolerado ε" />
        </label>
        <label className={shared.control}>
          <span>
            <Formula math={`n = ${nm}`} />
          </span>
          <input type="range" min={1} max={nMax} step={1} value={nm} onChange={(e) => setNm(Number(e.target.value))} aria-label="Número de dados n" />
        </label>
      </div>
    </div>
  );
}
