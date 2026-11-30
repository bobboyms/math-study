import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import {factor, num} from '../MatrixKit';
import Camada, {GEO, alturaCamada} from '../GradMatrizCamada/Camada';
import styles from '../GradMatrizCamada/styles.module.css';

// Mexer num peso só da camada e ver a perda mudar (lição 9.38).
//
// À esquerda, a camada z = Wx + b ligada à perda L = ‖y − z‖². O peso
// escolhido acende (tom 1) com o seu valor atual. À direita, o gráfico da
// perda como função desse peso, com todos os outros congelados: uma parábola
// (tom 2), o ponto atual e a tangente no valor original (tom 1, tracejada),
// cuja inclinação é a derivada parcial. O deslizante muda o peso; o painel
// escreve as saídas, a perda e a inclinação da secante. Com `tabela`, cada
// peso visitado deixa a sua inclinação na casa dele da tabela ∂L/∂W.

const SUBS = ['₁', '₂', '₃', '₄'];
const sub = (i, j) => `${i + 1}${j + 1}`;
const bcol = (v) => `\\begin{bmatrix} ${v.map(num).join(' \\\\ ')} \\end{bmatrix}`;

function niceStep(range) {
  const raw = range / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

export default function GradMatrizPeso({
  weights = [
    [1, 0, 2],
    [-1, 3, 1],
  ],
  bias = [1, -2],
  input = [2, 1, 3],
  target = [8, 4],
  pesos,
  inicial = [0, 1],
  tabela = false,
  alcance = 1.5,
  caption,
}) {
  const nOut = weights.length;
  const nIn = weights[0].length;
  const todos = [];
  for (let i = 0; i < nOut; i += 1) for (let j = 0; j < nIn; j += 1) todos.push([i, j]);
  const lista = pesos ?? todos;

  const [peso, setPeso] = useState(inicial);
  const [delta, setDelta] = useState(0);
  const [visitados, setVisitados] = useState(() => new Set([inicial.join(',')]));

  const [pi, pj] = peso;
  const w0 = weights[pi][pj];
  const xj = input[pj];
  const z0 = weights.map((row, i) => row.reduce((s, w, j) => s + w * input[j], 0) + bias[i]);
  const e0 = z0.map((zi, i) => zi - target[i]);
  const L0 = e0.reduce((s, e) => s + e * e, 0);
  const resto = L0 - e0[pi] ** 2;
  const perdaDe = (d) => (e0[pi] + d * xj) ** 2 + resto;
  const inclin = 2 * e0[pi] * xj;
  const d = Math.round(delta * 10) / 10;
  const z = z0.map((zi, i) => (i === pi ? zi + d * xj : zi));
  const L = perdaDe(d);
  const G = weights.map((row, i) => row.map((_, j) => 2 * e0[i] * input[j]));

  // ----- gráfico da perda em função do peso escolhido
  const GW = 330;
  const GH = 250;
  const px0 = 44;
  const px1 = GW - 18;
  const py0 = 22;
  const py1 = GH - 40;
  const wa = w0 - alcance;
  const wb = w0 + alcance;
  const amostras = Array.from({length: 61}, (_, k) => wa + (k / 60) * (wb - wa));
  const valores = amostras.map((w) => perdaDe(w - w0));
  let lmin = Math.min(0, ...valores);
  const vmax = Math.max(...valores);
  const vmin = Math.min(...valores);
  // folga em cima, para a curva não encostar na borda; com a perda constante
  // (entrada nula), a reta fica no meio do gráfico
  let lmax = vmax - vmin < 1e-9 ? Math.max(2 * vmax, lmin + 1) : vmax + 0.12 * (vmax - lmin);
  const passo = niceStep(lmax - lmin);
  lmax = Math.ceil(lmax / passo) * passo;
  lmin = Math.floor(lmin / passo) * passo;
  const X = (w) => px0 + ((w - wa) / (wb - wa)) * (px1 - px0);
  const Y = (l) => py1 - ((l - lmin) / (lmax - lmin)) * (py1 - py0);
  const curva = amostras.map((w, k) => `${k ? 'L' : 'M'} ${X(w).toFixed(1)} ${Y(valores[k]).toFixed(1)}`).join(' ');
  // tangente no valor original, cortada à área do gráfico
  const tanY = (w) => L0 + inclin * (w - w0);
  const ticksL = [];
  for (let v = lmin; v <= lmax + 1e-9; v += passo) ticksL.push(Number(v.toFixed(6)));
  const ticksW = [];
  for (let v = Math.ceil(wa * 2) / 2; v <= wb + 1e-9; v += 0.5) ticksW.push(Number(v.toFixed(6)));
  const nomePeso = `w_{${sub(pi, pj)}}`;

  const escolher = (p) => {
    setPeso(p);
    setDelta(0);
    setVisitados((old) => new Set([...old, p.join(',')]));
  };

  const tabelaTex = `\\frac{\\partial L}{\\partial W} = \\begin{bmatrix} ${G.map((row, i) =>
    row.map((v, j) => (visitados.has(`${i},${j}`) ? num(v) : '?')).join(' & '),
  ).join(' \\\\ ')} \\end{bmatrix}`;

  const H = alturaCamada(nIn);
  return (
    <div className={shared.wrapper} data-explorer="grad-matriz-peso">
      <figure className={styles.figure}>
        <div className={styles.pair}>
          <svg className={styles.svg} viewBox={`0 0 ${GEO.W} ${H}`} style={{maxWidth: `${GEO.W}px`}} role="img" aria-label={`Camada com o peso ${pi + 1}${pj + 1} destacado; saídas ${z.map(num).join(' e ')}; perda ${num(L)}`}>
            <Camada
              nIn={nIn}
              nOut={nOut}
              xs={input.map(num)}
              zs={z.map(num)}
              Lmath={num(L)}
              lig={(i, j) =>
                i === pi && j === pj
                  ? {tone: 1, width: 3.2, seta: 'frente', rotulo: num(w0 + d), rotuloTone: 1}
                  : {opacity: 0.45, rotulo: num(weights[i][j]), rotuloOpacity: 0.6}
              }
              ent={(j) => (j === pj ? {tone: 1} : {})}
              sai={(i) => (i === pi ? {tone: 1, strong: d !== 0} : {opacity: 0.6})}
              ligL={(i) => (i === pi ? {tone: 1, width: 2.4, seta: 'frente'} : {opacity: 0.5})}
              perda={{tone: 2, strong: d !== 0}}
            />
          </svg>
          <svg className={styles.svg} viewBox={`0 0 ${GW} ${GH}`} style={{maxWidth: `${GW}px`}} role="img" aria-label={`Gráfico da perda em função do peso ${pi + 1}${pj + 1}, com a tangente no valor original`}>
            <defs>
              <clipPath id={`gmp-clip-${pi}${pj}`}>
                <rect x={px0} y={py0} width={px1 - px0} height={py1 - py0} />
              </clipPath>
            </defs>
            {ticksL.map((v) => (
              <g key={`tl${v}`}>
                <line x1={px0} x2={px1} y1={Y(v)} y2={Y(v)} stroke="var(--mv-guide)" strokeOpacity={0.3} />
                <SvgMath x={px0 - 6} y={Y(v)} math={num(v)} fontSize={11} anchor="end" space={px0 - 4} />
              </g>
            ))}
            {ticksW.map((v) => (
              <g key={`tw${v}`}>
                <line x1={X(v)} x2={X(v)} y1={py1} y2={py1 + 4} stroke="var(--mv-guide)" />
                {Math.abs(v - Math.round(v)) < 1e-9 && <SvgMath x={X(v)} y={py1 + 14} math={num(v)} fontSize={11} />}
              </g>
            ))}
            <line x1={px0} x2={px1} y1={py1} y2={py1} stroke="var(--ifm-color-emphasis-600)" />
            <line x1={px0} x2={px0} y1={py0} y2={py1} stroke="var(--ifm-color-emphasis-600)" />
            <SvgMath x={(px0 + px1) / 2} y={GH - 10} math={`${nomePeso}\\ \\text{(os outros pesos parados)}`} fontSize={12} />
            <SvgMath x={px0 + 4} y={py0 - 10} math="L" fontSize={13} anchor="start" />
            <g clipPath={`url(#gmp-clip-${pi}${pj})`}>
              <path d={curva} fill="none" stroke="var(--mv-tone-2)" strokeWidth={2.4} />
              <line x1={X(wa)} y1={Y(tanY(wa))} x2={X(wb)} y2={Y(tanY(wb))} stroke="var(--mv-tone-1)" strokeWidth={1.8} strokeDasharray="6 5" />
            </g>
            <line x1={X(w0)} x2={X(w0)} y1={Y(L0)} y2={py1} stroke="var(--mv-tone-1)" strokeOpacity={0.5} strokeDasharray="3 3" />
            <circle cx={X(w0)} cy={Y(L0)} r={4} fill="var(--mv-paper)" stroke="var(--mv-tone-1)" strokeWidth={2} />
            <circle cx={X(w0 + d)} cy={Y(L)} r={5.5} fill="var(--mv-tone-2)" />
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      {lista.length > 1 && (
        <div className={shared.buttons} role="group" aria-label="Escolher o peso">
          {lista.map(([i, j]) => (
            <button
              key={`p${i}${j}`}
              type="button"
              className={i === pi && j === pj ? styles.active : undefined}
              aria-pressed={i === pi && j === pj}
              onClick={() => escolher([i, j])}
            >
              w{SUBS[i]}{SUBS[j]}
            </button>
          ))}
        </div>
      )}
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Mudança no peso w{SUBS[pi]}{SUBS[pj]}: <strong>{d === 0 ? '0' : `${d > 0 ? '+' : '−'}${num(Math.abs(d)).replace('{,}', ',')}`}</strong>
          </span>
          <input
            type="range"
            min={-alcance}
            max={alcance}
            step={0.1}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            aria-label={`Mudança no peso ${pi + 1}${pj + 1}`}
          />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`${nomePeso} = ${num(w0 + d)},\\quad \\vec{z} = ${bcol(z)},\\quad L = ${z.map((zi, i) => `(${num(zi)} - ${factor(target[i])})^2`).join(' + ')} = ${num(L)}`}
          />
        </p>
        {d !== 0 ? (
          <p className={shared.formula}>
            Mudança na perda: <Formula math={`\\Delta L = ${num(L)} - ${num(L0)} = ${num(L - L0)}`} />, e a taxa da secante é{' '}
            <Formula math={`\\frac{\\Delta L}{\\Delta ${nomePeso}} = \\frac{${num(L - L0)}}{${num(d)}} = ${num((L - L0) / d)}`} />.
          </p>
        ) : (
          <p className={styles.small}>Mova o deslizante para mexer só neste peso.</p>
        )}
        <p className={shared.formula}>
          Inclinação da tangente no valor original <Formula math={`${nomePeso} = ${num(w0)}`} />:{' '}
          <Formula math={`\\frac{\\partial L}{\\partial ${nomePeso}} = ${num(inclin)}`} />
        </p>
        {tabela && (
          <p className={shared.formula}>
            <Formula math={tabelaTex} />
          </p>
        )}
      </div>
      {d !== 0 && (
        <div className={shared.buttons}>
          <button type="button" onClick={() => setDelta(0)}>
            Voltar ao peso original
          </button>
        </div>
      )}
    </div>
  );
}
