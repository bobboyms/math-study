import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Lançar uma moeda até sair a primeira cara (lição 12.2).
//
// O quadrado de área 1 é o espaço amostral Ω = {1, 2, 3, …}: o resultado k é
// “a primeira cara sai no lançamento k”, com peso 1/2^k. Os pedaços são os da
// 9.53 (cada um é metade do que ainda está vazio, cortando alternadamente na
// vertical e na horizontal), mas agora cada pedaço é um resultado. O evento
// “a primeira cara sai num lançamento par” é a união dos pedaços pares, uma
// sequência infinita de eventos disjuntos: pintados no tom 2, os ímpares no
// tom 1 claro. Em cada par de pedaços vizinhos (ímpar, par), o par é metade do
// ímpar, e por isso ocupa um terço do par de pedaços. O painel soma os
// pedaços pares mostrados e diz para onde a soma vai (1/3).

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const SIDE = 260;
const W = 310;
const H = 300;
const X0 = 25;
const Y0 = 14;
const STEP = 0.42;

function pedacos(n) {
  let [x, y, w, h] = [X0, Y0, SIDE, SIDE];
  const out = [];
  for (let k = 1; k <= n; k++) {
    if (k % 2 === 1) {
      out.push({x, y, w: w / 2, h, k});
      x += w / 2;
      w /= 2;
    } else {
      out.push({x, y, w, h: h / 2, k});
      y += h / 2;
      h /= 2;
    }
  }
  return {out, resto: {x, y, w, h}};
}

function Rotulo({p}) {
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const m = Math.min(p.w, p.h);
  if (m >= 100) {
    return (
      <>
        <SvgMath x={cx} y={cy - 14} math={`k = ${p.k}`} fontSize={14} space={p.w} />
        <SvgMath x={cx} y={cy + 14} math={`\\tfrac{1}{${2 ** p.k}}`} fontSize={16} space={p.w} />
      </>
    );
  }
  if (m >= 56) {
    return (
      <>
        <SvgMath x={cx} y={cy - 11} math={`k = ${p.k}`} fontSize={11} space={p.w} />
        <SvgMath x={cx} y={cy + 11} math={`\\tfrac{1}{${2 ** p.k}}`} fontSize={12} space={p.w} />
      </>
    );
  }
  if (m >= 15) return <SvgMath x={cx} y={cy} math={`${p.k}`} fontSize={m >= 28 ? 11 : 8} space={p.w} />;
  return null;
}

export default function PrimeiraCaraQuadrado({nInicial = 8, caption, explorer = 'primeira-cara-quadrado'}) {
  const [n, setN] = useState(nInicial);
  const {ref, t, play, playing} = useAnimation({duration: STEP * n + 0.4});
  const {out, resto} = pedacos(n);
  const pares = out.filter((p) => p.k % 2 === 0);
  const somaPar = pares.reduce((s, p) => s + 0.5 ** p.k, 0);
  const somaTudo = 1 - 0.5 ** n;
  const termosPar =
    pares.length === 0
      ? '0'
      : pares.length <= 3
        ? pares.map((p) => `\\tfrac{1}{${2 ** p.k}}`).join(' + ')
        : `\\tfrac{1}{4} + \\tfrac{1}{16} + \\ldots + \\tfrac{1}{${2 ** pares[pares.length - 1].k}}`;

  const mudarN = (v) => {
    setN(v);
    play({duration: STEP * v + 0.4});
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Quadrado de área 1 cortado em ${n} pedaços, um para cada lançamento em que a primeira cara pode sair; os pedaços dos lançamentos pares estão destacados.`}
        >
          <rect x={X0} y={Y0} width={SIDE} height={SIDE} fill="none" stroke={INK} strokeWidth={1.6} />
          {out.map((p) => {
            const s = playing ? stage(t, (p.k - 1) * STEP, (p.k - 1) * STEP + STEP * 0.8) : 1;
            if (s <= 0) return null;
            const par = p.k % 2 === 0;
            return (
              <g key={p.k} opacity={s}>
                <rect
                  x={p.x}
                  y={p.y}
                  width={p.w}
                  height={p.h}
                  fill={toneVar(par ? 2 : 1)}
                  fillOpacity={par ? 0.5 : 0.14}
                  stroke={INK}
                  strokeWidth={1}
                />
                <Rotulo p={p} />
              </g>
            );
          })}
          <rect x={resto.x} y={resto.y} width={resto.w} height={resto.h} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="3 2" />
          <SvgMath x={X0} y={H - 12} anchor="start" math="\Omega = \{1, 2, 3, \ldots\}\ (\text{área } 1)" fontSize={12} space={SIDE} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\text{${n} ${n === 1 ? 'pedaço' : 'pedaços'}: } 1 - \\tfrac{1}{${2 ** n}} ${igualOuAprox(somaTudo, 6)} ${numTex(somaTudo, 6)}`}
          />
        </p>
        <p className={shared.formula} style={{color: toneVar(2)}}>
          <Formula
            math={`\\text{pares mostrados: } ${termosPar} ${igualOuAprox(somaPar, 6)} ${numTex(somaPar, 6)}`}
          />
        </p>
        <p>
          Com todos os pedaços, a soma dos pares vale <Formula math="\tfrac{1}{3} \approx 0{,}333333" />.
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Pedaços desenhados: <strong>{n}</strong>
          </span>
          <input type="range" min={1} max={12} step={1} value={n} onChange={(e) => mudarN(Number(e.target.value))} aria-label="Número de pedaços" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
