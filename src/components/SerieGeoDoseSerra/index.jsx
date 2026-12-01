import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// A dose repetida (lições 9.52 e 9.53): 200 mg de um remédio com meia-vida de
// 6 horas, tomado a cada T horas. A quantidade no corpo salta 200 mg em cada
// dose e cai continuamente entre uma dose e a seguinte, desenhando uma
// “serra”. Na animação, a serra é desenhada da esquerda para a direita.
//
// Com `equilibrio`, duas linhas tracejadas (tom 2) marcam os níveis em que a
// serra encosta: d/(1 − r) logo depois da dose e r d/(1 − r) logo antes. Com
// `intervalos`, botões trocam o intervalo entre doses (3, 6 ou 9 horas), o
// que muda a fração r = (1/2)^(T/6) que resta até a próxima dose.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 440;
const H = 250;
const PL = 46;
const PR = 46;
const PT = 16;
const PB = 34;
const DOSE = 200;
const MEIA = 6;
const TMAX = 48;

export default function SerieGeoDoseSerra({
  equilibrio = false,
  intervalos = false,
  intervaloInicial = 6,
  yMax,
  caption,
  explorer = 'dose-serra',
}) {
  const [T, setT] = useState(intervaloInicial);
  const {ref, t, play} = useAnimation({duration: 4});
  const r = 0.5 ** (T / MEIA);
  const L = DOSE / (1 - r);
  const top = yMax ?? (intervalos ? 750 : 450);
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const X = (h) => PL + (h * plotW) / TMAX;
  const Y = (q) => PT + ((top - q) * plotH) / top;
  const tNow = (t / 4) * TMAX;

  // picos: quantidade logo depois de cada dose
  const nDoses = Math.floor(TMAX / T + 1e-9) + (TMAX % T < 1e-9 ? 0 : 1);
  const peaks = [];
  let q = 0;
  for (let j = 0; j < nDoses; j++) {
    q = q * r + DOSE;
    peaks.push(q);
  }
  // caminho da serra até o instante tNow
  let d = `M ${X(0)} ${Y(0)}`;
  for (let j = 0; j < nDoses; j++) {
    const t0 = j * T;
    if (t0 > tNow) break;
    d += ` L ${X(t0).toFixed(2)} ${Y(peaks[j]).toFixed(2)}`;
    const t1 = Math.min((j + 1) * T, TMAX, tNow);
    const steps = 24;
    for (let s = 1; s <= steps; s++) {
      const h = t0 + ((t1 - t0) * s) / steps;
      const val = peaks[j] * 0.5 ** ((h - t0) / MEIA);
      d += ` L ${X(h).toFixed(2)} ${Y(val).toFixed(2)}`;
    }
  }

  const yStep = top > 500 ? 200 : 100;
  const yTicks = [];
  for (let v = 0; v <= top; v += yStep) yTicks.push(v);
  const xTicks = [0, 6, 12, 18, 24, 30, 36, 42, 48];
  const labelPeaks = T >= 6 && !equilibrio ? peaks.slice(0, 4) : [];

  const choose = (v) => {
    setT(v);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Quantidade de remédio no corpo ao longo de 48 horas, com uma dose de 200 mg a cada ${T} horas.`}
        >
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} y1={Y(v)} x2={W - PR} y2={Y(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1.1 : 0.8} />
              <SvgMath x={PL - 6} y={Y(v)} math={String(v)} fontSize={11} anchor="end" space={40} />
            </g>
          ))}
          <line x1={PL} y1={PT} x2={PL} y2={H - PB} stroke={INK} strokeWidth={1.1} />
          <SvgMath x={PL - 6} y={PT - 6} math="\text{mg}" fontSize={11} anchor="end" space={40} />
          {xTicks.map((h) => (
            <SvgMath key={`x${h}`} x={X(h)} y={H - PB + 14} math={String(h)} fontSize={11} space={26} />
          ))}
          <SvgMath x={W - 4} y={H - 8} math="t\ (\text{h})" fontSize={12} anchor="end" space={44} />
          {equilibrio && (
            <g>
              <line x1={PL} y1={Y(L)} x2={W - PR} y2={Y(L)} stroke={toneVar(2)} strokeWidth={1.5} strokeDasharray="6 4" />
              <line x1={PL} y1={Y(r * L)} x2={W - PR} y2={Y(r * L)} stroke={toneVar(2)} strokeWidth={1.5} strokeDasharray="2 4" />
              <SvgMath x={W - PR + 4} y={Y(L)} math={texNum(L, 0)} fontSize={12} anchor="start" tone={2} space={42} />
              <SvgMath x={W - PR + 4} y={Y(r * L)} math={texNum(r * L, 0)} fontSize={12} anchor="start" tone={2} space={42} />
            </g>
          )}
          <path d={d} fill="none" stroke={toneVar(1)} strokeWidth={2} strokeLinejoin="round" />
          {peaks.map((p, j) =>
            j * T <= tNow ? <circle key={`c${j}`} cx={X(j * T)} cy={Y(p)} r={3} fill={toneVar(1)} /> : null,
          )}
          {labelPeaks.map((p, j) =>
            j * T <= tNow ? (
              <SvgMath key={`l${j}`} x={j === 0 ? X(0) + 5 : X(j * T) - 3} y={Y(p) - 11} math={texNum(p, 1)} fontSize={11} anchor={j === 0 ? 'start' : 'end'} halo space={40} />
            ) : null,
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      {equilibrio && (
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula}>
            <Formula
              math={`\\text{a cada } ${T}\\text{ h:}\\quad r = \\left(\\tfrac{1}{2}\\right)^{${T}/6} ${T === 6 ? '=' : '\\approx'} ${texNum(r, 4)}`}
            />
          </p>
          <p className={shared.formula}>
            <Formula
              math={`\\text{logo depois da dose: } \\frac{d}{1 - r} ${T === 6 ? '=' : '\\approx'} ${texNum(L, 1)}\\ \\text{mg}, \\qquad \\text{logo antes: } \\frac{r\\,d}{1 - r} ${T === 6 ? '=' : '\\approx'} ${texNum(r * L, 1)}\\ \\text{mg}`}
            />
          </p>
        </div>
      )}
      <div className={shared.buttons}>
        {intervalos &&
          [3, 6, 9].map((v) => (
            <button key={v} type="button" onClick={() => choose(v)} aria-pressed={T === v}>
              a cada {v} h
            </button>
          ))}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
