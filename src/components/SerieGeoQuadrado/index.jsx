import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// O quadrado de área 1 preenchido por metades (lição 9.53).
//
// O pedaço 1 é a metade esquerda do quadrado. Cada pedaço seguinte é metade do
// que ainda está vazio: corta-se o vazio ao meio, alternando corte vertical e
// horizontal, e pinta-se uma das metades. Os pedaços têm áreas 1/2, 1/4, 1/8,
// …; as cores alternam entre os tons 1 e 3 só para separar vizinhos. O que
// falta pintar (tracejado) tem área (1/2)^n, e é por isso que a soma parcial
// é 1 − (1/2)^n. Deslizante: quantos pedaços.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const SIDE = 240;
const W = 300;
const H = 280;
const X0 = 30;
const Y0 = 20;
const STEP = 0.45;

function pieces(n) {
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
  return {out, rest: {x, y, w, h}};
}

export default function SerieGeoQuadrado({nInicial = 6, caption, explorer = 'quadrado-metades'}) {
  const [n, setN] = useState(nInicial);
  const {ref, t, play, playing} = useAnimation({duration: STEP * n + 0.4});
  const {out, rest} = pieces(n);
  const S = 1 - 0.5 ** n;
  const parcelas = n <= 4
    ? out.map((p) => `\\tfrac{1}{${2 ** p.k}}`).join(' + ')
    : `\\tfrac{1}{2} + \\tfrac{1}{4} + \\ldots + \\tfrac{1}{${2 ** n}}`;

  const changeN = (v) => {
    setN(v);
    play({duration: STEP * v + 0.4});
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Quadrado de área 1 com ${n} pedaços pintados, de áreas um meio, um quarto, um oitavo e assim por diante.`}
        >
          <rect x={X0} y={Y0} width={SIDE} height={SIDE} fill="none" stroke={INK} strokeWidth={1.6} />
          {out.map((p) => {
            const s = playing ? stage(t, (p.k - 1) * STEP, (p.k - 1) * STEP + STEP * 0.8) : 1;
            if (s <= 0) return null;
            const tone = p.k % 2 === 1 ? 1 : 3;
            const m = Math.min(p.w, p.h);
            return (
              <g key={p.k} opacity={s}>
                <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={toneVar(tone)} fillOpacity={0.32} stroke={toneVar(tone)} strokeWidth={1.2} />
                {m >= 28 && (
                  <SvgMath x={p.x + p.w / 2} y={p.y + p.h / 2} math={`\\frac{1}{${2 ** p.k}}`} fontSize={m >= 60 ? 16 : 11} space={p.w} />
                )}
              </g>
            );
          })}
          <rect x={rest.x} y={rest.y} width={rest.w} height={rest.h} fill="none" stroke={toneVar(2)} strokeWidth={1.4} strokeDasharray="4 3" />
          <SvgMath x={X0} y={H - 12} math="\text{área do quadrado} = 1" fontSize={12} anchor="start" space={SIDE} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`S_{${n}} = ${parcelas} = 1 - \\tfrac{1}{${2 ** n}} ${n <= 10 && Number(S.toFixed(6)) === S ? '=' : '\\approx'} ${texNum(S, 6)}`} />
        </p>
        <p>
          Falta pintar (tracejado): <Formula math={`\\left(\\tfrac{1}{2}\\right)^{${n}} = \\tfrac{1}{${2 ** n}}`} /> do quadrado.
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Pedaços pintados: <strong>n = {n}</strong>
          </span>
          <input type="range" min={1} max={10} step={1} value={n} onChange={(e) => changeN(Number(e.target.value))} aria-label="Número de pedaços" />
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
