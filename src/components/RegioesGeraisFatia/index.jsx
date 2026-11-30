import React, {useEffect, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import {numTex, numText, eqTex} from '../MapaDeNivel/contorno';

// A fatia que percorre uma região do plano (lição 9.45).
//
// Vista de cima de uma região R. Uma reta vertical (ou horizontal) varre a
// região de uma ponta à outra e deixa para trás faixas finas, que cobrem R:
// é o processo da integral iterada. No quadro final a reta para numa posição
// e o aluno passa a movê-la pelo deslizante. O painel diz onde a reta entra
// e onde sai da região (as duas fórmulas e os dois números), o comprimento
// do pedaço dentro de R e, se a lição pedir, o valor da integral de dentro.
//
// A região vem descrita das duas maneiras que a lição ensina:
//   vertical:   {a, b, lo(x), hi(x), loTex, hiTex, start, step, inner}
//               R = {a ≤ x ≤ b, lo(x) ≤ y ≤ hi(x)}
//   horizontal: {c, d, lo(y), hi(y), loTex, hiTex, start, step, inner}
//               R = {c ≤ y ≤ d, lo(y) ≤ x ≤ hi(y)}
// loTex e hiTex são LaTeX da borda (string) ou uma função da posição que
// devolve o LaTeX, para a borda que troca de fórmula no meio do caminho.
// inner = {f(pos), tex(pos)}: o valor da integral de dentro na posição e a
// escrita dela (LaTeX), mostrados com "=" ou "≈".
// Com as duas descrições, botões trocam o modo e a animação recomeça.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const PAD = 30;

const texOf = (v, pos) => (typeof v === 'function' ? v(pos) : v);

function regionPath(d, mode, X, Y) {
  const pts = [];
  const N = 120;
  const [s0, s1] = mode === 'vertical' ? [d.a, d.b] : [d.c, d.d];
  for (let i = 0; i <= N; i += 1) {
    const s = s0 + ((s1 - s0) * i) / N;
    pts.push(mode === 'vertical' ? [s, d.lo(s)] : [d.lo(s), s]);
  }
  for (let i = N; i >= 0; i -= 1) {
    const s = s0 + ((s1 - s0) * i) / N;
    pts.push(mode === 'vertical' ? [s, d.hi(s)] : [d.hi(s), s]);
  }
  return `${pts.map(([x, y], k) => `${k ? 'L' : 'M'} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ')} Z`;
}

export default function RegioesGeraisFatia({
  x = [-1.5, 2.5],
  y = [-0.5, 4.5],
  vertical,
  horizontal,
  mode: mode0,
  width = 380,
  tick = 1,
  labels = [],
  strips = 12,
  caption,
  explorer = 'regioes-gerais-fatia',
}) {
  const modes = [vertical && 'vertical', horizontal && 'horizontal'].filter(Boolean);
  const [mode, setMode] = useState(mode0 ?? modes[0]);
  const D = mode === 'vertical' ? vertical : horizontal;
  const [s0, s1] = mode === 'vertical' ? [D.a, D.b] : [D.c, D.d];
  const start = D.start ?? (s0 + s1) / 2;
  const stepS = D.step ?? 0.1;
  const [val, setVal] = useState(start);
  const {ref, t, play, playing} = useAnimation({duration: 4});

  useEffect(() => {
    setVal(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const [x0, x1] = x;
  const [y0, y1] = y;
  const unit = (width - 2 * PAD) / (x1 - x0);
  const H = unit * (y1 - y0) + 2 * PAD;
  const X = (u) => PAD + (u - x0) * unit;
  const Y = (v) => H - PAD - (v - y0) * unit;

  // posição da reta: na animação, vai de s0 a s1 e volta até start
  const go = stage(t, 0, 3);
  const back = stage(t, 3, 4);
  const animPos = t < 3 ? s0 + (s1 - s0) * go : s1 + (start - s1) * back;
  const pos = playing ? animPos : val;
  const reached = playing ? s0 + (s1 - s0) * go : s1;

  const lo = D.lo(pos);
  const hi = D.hi(pos);
  const len = hi - lo;
  const V = mode === 'vertical';
  const P = (s, w) => (V ? [X(s), Y(w)] : [X(w), Y(s)]);
  const shape = regionPath(vertical ?? horizontal, vertical ? 'vertical' : 'horizontal', X, Y);

  const trail = [];
  for (let k = 0; k < strips; k += 1) {
    const s = s0 + ((k + 0.5) * (s1 - s0)) / strips;
    if (s > reached + 1e-9) continue;
    const [ax, ay] = P(s, D.lo(s));
    const [bx, by] = P(s, D.hi(s));
    trail.push(<line key={`t${k}`} x1={ax} y1={ay} x2={bx} y2={by} stroke={toneVar(2)} strokeOpacity={0.35} strokeWidth={Math.max(2, ((s1 - s0) / strips) * unit * 0.55)} />);
  }

  const ticksX = [];
  for (let v = Math.ceil(x0 / tick) * tick; v <= x1 - 0.2; v += tick) if (Math.abs(v) > 1e-9) ticksX.push(Number(v.toFixed(6)));
  const ticksY = [];
  for (let v = Math.ceil(y0 / tick) * tick; v <= y1 - 0.2; v += tick) if (Math.abs(v) > 1e-9) ticksY.push(Number(v.toFixed(6)));

  const [ax, ay] = P(pos, lo);
  const [bx, by] = P(pos, hi);
  const guide = V
    ? {x1: X(pos), y1: Y(y0), x2: X(pos), y2: Y(y1)}
    : {x1: X(x0), y1: Y(pos), x2: X(x1), y2: Y(pos)};
  const out = V ? 'y' : 'x';
  const outer = V ? 'x' : 'y';
  const dir = V ? 'vertical' : 'horizontal';
  const loT = texOf(D.loTex, pos);
  const hiT = texOf(D.hiTex, pos);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${width} ${H.toFixed(1)}`}
          style={{display: 'block', width: '100%', maxWidth: `${width}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Região do plano cortada por uma reta ${dir}. A reta entra na região em ${out} = ${numText(lo)} e sai em ${out} = ${numText(hi)}.`}
        >
          <path d={shape} fill={toneVar(1)} fillOpacity={0.16} stroke="none" />
          {/* eixos */}
          <line x1={X(x0)} y1={Y(0)} x2={X(x1)} y2={Y(0)} stroke={INK} strokeWidth={1} />
          <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1)} stroke={INK} strokeWidth={1} />
          <path d={`M ${X(x1)} ${Y(0)} l -7 -3.5 l 0 7 Z`} fill={INK} />
          <path d={`M ${X(0)} ${Y(y1)} l -3.5 7 l 7 0 Z`} fill={INK} />
          {ticksX.map((v) => (
            <g key={`tx${v}`}>
              <line x1={X(v)} y1={Y(0) - 3} x2={X(v)} y2={Y(0) + 3} stroke={INK} />
              <SvgMath x={X(v)} y={Y(0) + 13} math={numTex(v)} fontSize={12} space={30} />
            </g>
          ))}
          {ticksY.map((v) => (
            <g key={`ty${v}`}>
              <line x1={X(0) - 3} y1={Y(v)} x2={X(0) + 3} y2={Y(v)} stroke={INK} />
              <SvgMath x={X(0) - 7} y={Y(v)} math={numTex(v)} fontSize={12} anchor="end" space={30} />
            </g>
          ))}
          <SvgMath x={X(x1) - 4} y={Y(0) - 13} math="x" fontSize={14} anchor="end" space={20} />
          <SvgMath x={X(0) + 9} y={Y(y1) + 6} math="y" fontSize={14} anchor="start" space={20} />
          {trail}
          <path d={shape} fill="none" stroke={toneVar(1)} strokeWidth={2.2} strokeLinejoin="round" />
          {/* a reta inteira, tracejada, e o pedaço dentro de R */}
          <line {...guide} stroke={INK} strokeOpacity={0.55} strokeWidth={1.2} strokeDasharray="5 4" />
          <line x1={ax} y1={ay} x2={bx} y2={by} stroke={toneVar(2)} strokeWidth={4} strokeLinecap="round" />
          <circle cx={ax} cy={ay} r={4.5} fill="var(--mv-paper)" stroke={toneVar(2)} strokeWidth={2.2} />
          <circle cx={bx} cy={by} r={4.5} fill={toneVar(2)} />
          {labels.map((l, k) => (
            <SvgMath
              key={`l${k}`}
              x={X(l.at[0]) + (l.dx ?? 0)}
              y={Y(l.at[1]) + (l.dy ?? 0)}
              math={l.math}
              tone={l.tone ?? 1}
              anchor={l.anchor ?? 'middle'}
              fontSize={l.fontSize ?? 14}
              halo
            />
          ))}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`${outer} = ${numTex(pos)}:\\ \\text{entra em } ${out} = ${loT} ${eqTex(lo)} ${numTex(lo)},\\ \\text{sai em } ${out} = ${hiT} ${eqTex(hi)} ${numTex(hi)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{comprimento dentro de } R: ${numTex(hi)} - ${lo < 0 ? `(${numTex(lo)})` : numTex(lo)} ${eqTex(len)} ${numTex(len)}`} />
        </p>
        {D.inner && (
          <p className={shared.formula}>
            <Formula math={`${D.inner.tex(pos)} ${eqTex(D.inner.f(pos), 3)} ${numTex(D.inner.f(pos), 3)}`} />
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição da reta: <strong>{outer} = {numText(pos)}</strong>
          </span>
          <input
            type="range"
            min={s0}
            max={s1}
            step={stepS}
            value={val}
            disabled={playing}
            onChange={(e) => setVal(Number(Number(e.target.value).toFixed(4)))}
            aria-label={`Posição da reta ${dir}, ${outer}`}
          />
        </label>
      </div>
      <div className={shared.buttons}>
        {modes.length > 1 &&
          modes.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === mode}
              disabled={playing}
              style={m === mode ? {borderColor: toneVar(2), fontWeight: 700} : undefined}
              onClick={() => {
                setMode(m);
                play();
              }}
            >
              {m === 'vertical' ? 'Fatias verticais (x por fora)' : 'Fatias horizontais (y por fora)'}
            </button>
          ))}
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
