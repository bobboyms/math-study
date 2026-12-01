import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {texNum} from './fmt';

// Termos e somas parciais de uma série (lição 9.53).
//
// Eixo horizontal: quantos termos já foram somados (n). Para cada n, uma
// barra (tom 3) mostra o termo que acabou de entrar, e um ponto (tom 1) mostra
// a soma parcial S_n. Quando as somas parciais têm limite, uma linha tracejada
// (tom 2) marca o limite. Os pontos aparecem um de cada vez (animação), porque
// somar é um processo. Com `rSlider`, um deslizante troca a razão r e a figura
// recomeça.
//
// Valores fora da janela vertical viram uma seta na borda: a soma passou dali.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 440;
const H = 236;
const PL = 50;
const PR = 18;
const PT = 14;
const PB = 34;

function niceStep(span, target = 5) {
  const raw = span / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

export default function SerieGeoSomas({
  termo,
  inicio = 0,
  r: rInicial = 0.5,
  rSlider,
  limite,
  limiteTex,
  N = 12,
  y,
  xStep,
  termoTex,
  semLimite = 'As somas parciais não se aproximam de nenhum número: a série diverge.',
  comLimite,
  digits = 4,
  valor,
  caption,
  explorer = 'serie-somas',
}) {
  const [r, setR] = useState(rInicial);
  const {ref, t, play} = useAnimation({duration: 3});
  const terms = Array.from({length: N}, (_, i) => termo(inicio + i, r));
  const sums = [];
  terms.reduce((acc, a) => {
    sums.push(acc + a);
    return acc + a;
  }, 0);
  const lim = limite ? limite(r) : null;

  let [y0, y1] = y ?? [
    Math.min(0, ...sums, ...terms),
    Math.max(...sums, ...terms, lim ?? -Infinity),
  ];
  if (!y) {
    const pad = (y1 - y0) * 0.08 || 1;
    y1 += pad;
  }
  const step = niceStep(y1 - y0);
  const ticks = [];
  for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) ticks.push(Number(v.toFixed(10)));

  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const X = (n) => PL + ((n - 0.5) * plotW) / N;
  const Y = (v) => PT + ((y1 - Math.min(y1, Math.max(y0, v))) * plotH) / (y1 - y0);
  const out = (v) => (v > y1 ? 1 : v < y0 ? -1 : 0);
  const barW = Math.max(2, Math.min(16, (plotW / N) * 0.45));
  const shown = Math.min(N, Math.ceil((t / 3) * N));
  const xs = xStep ?? (N <= 16 ? 1 : N <= 40 ? 5 : 10);

  const last = sums[shown - 1];
  const fmtV = valor ?? ((v) => texNum(v, digits));
  const sumTex = termoTex
    ? `S_{${N}} = \\sum_{k=${inicio}}^{${inicio + N - 1}} ${termoTex(r)} ${Math.abs(sums[N - 1] - Number(sums[N - 1].toFixed(digits))) < 1e-9 ? '=' : '\\approx'} ${fmtV(sums[N - 1])}`
    : `S_{${N}} ${Math.abs(sums[N - 1] - Number(sums[N - 1].toFixed(digits))) < 1e-9 ? '=' : '\\approx'} ${fmtV(sums[N - 1])}`;

  const changeR = (v) => {
    setR(Math.round(v * 100) / 100);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Gráfico com uma barra para cada termo somado e um ponto para cada soma parcial."
        >
          {ticks.map((v) => (
            <g key={`y${v}`}>
              <line x1={PL} y1={Y(v)} x2={W - PR} y2={Y(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1.1 : 0.8} />
              <SvgMath x={PL - 6} y={Y(v)} math={texNum(v, 3)} fontSize={11} anchor="end" space={44} />
            </g>
          ))}
          <line x1={PL} y1={PT} x2={PL} y2={H - PB} stroke={INK} strokeWidth={1.1} />
          {Array.from({length: N}, (_, i) => i + 1)
            .filter((n) => n === 1 || n % xs === 0)
            .map((n) => (
              <SvgMath key={`x${n}`} x={X(n)} y={H - PB + 14} math={String(n)} fontSize={11} space={24} />
            ))}
          <SvgMath x={W - 4} y={H - 8} math="n" fontSize={13} anchor="end" space={20} />
          {lim !== null && lim <= y1 && lim >= y0 && (
            <g>
              <line x1={PL} y1={Y(lim)} x2={W - PR} y2={Y(lim)} stroke={toneVar(2)} strokeWidth={1.6} strokeDasharray="6 4" />
              <SvgMath x={W - PR - 2} y={Y(lim) - 21} math={limiteTex ? limiteTex(r) : texNum(lim, 3)} fontSize={12} anchor="end" tone={2} halo space={200} />
            </g>
          )}
          {terms.slice(0, shown).map((a, i) => {
            const n = i + 1;
            const top = Y(Math.max(a, 0));
            const bot = Y(Math.min(a, 0));
            return (
              <rect key={`b${n}`} x={X(n) - barW / 2} y={top} width={barW} height={Math.max(0.5, bot - top)} fill={toneVar(3)} opacity={0.55} />
            );
          })}
          <polyline
            points={sums
              .slice(0, shown)
              .map((s, i) => `${X(i + 1)},${Y(s)}`)
              .join(' ')}
            fill="none"
            stroke={toneVar(1)}
            strokeWidth={1}
            strokeDasharray="2 3"
          />
          {sums.slice(0, shown).map((s, i) => {
            const n = i + 1;
            const o = out(s);
            if (o !== 0) {
              const yy = o > 0 ? PT + 2 : H - PB - 2;
              return <path key={`p${n}`} d={`M ${X(n)} ${yy} l -4 ${7 * o} l 8 0 Z`} fill={toneVar(1)} />;
            }
            return <circle key={`p${n}`} cx={X(n)} cy={Y(s)} r={N > 40 ? 2.2 : 3.4} fill={toneVar(1)} />;
          })}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: toneVar(3)}}>▮</span> termo que entrou na soma &nbsp; <span style={{color: toneVar(1)}}>●</span> soma parcial{' '}
          <Formula math="S_n" />
          {lim !== null && (
            <>
              {' '}
              &nbsp; <span style={{color: toneVar(2)}}>┅</span> limite
            </>
          )}
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={sumTex} />
        </p>
        <p>{lim !== null ? (comLimite ? comLimite(r) : <>As somas parciais se aproximam de <Formula math={texNum(lim, 4)} />.</>) : semLimite}</p>
        {last !== undefined && shown < N && <p>Somando… {shown} termos.</p>}
      </div>

      {rSlider && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Razão: <strong><Formula math={`r = ${texNum(r, 2)}`} /></strong>
            </span>
            <input
              type="range"
              min={rSlider[0]}
              max={rSlider[1]}
              step={rSlider[2]}
              value={r}
              onChange={(e) => changeR(Number(e.target.value))}
              aria-label="Razão r"
            />
          </label>
        </div>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Somar de novo
        </button>
      </div>
    </div>
  );
}
