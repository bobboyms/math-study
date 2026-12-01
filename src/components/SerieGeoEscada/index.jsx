import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A soma de Gauss pela escada dobrada (lição 9.53).
//
// A escada (tom 1) tem colunas de 1, 2, …, n quadradinhos: a soma
// 1 + 2 + … + n. Uma cópia dela de cabeça para baixo (tom 2) começa ao lado e
// desliza até encaixar por cima. As duas juntas formam um retângulo de n
// colunas por n + 1 linhas, então duas escadas têm n(n + 1) quadradinhos.
// Deslizante: o número de degraus n.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const C = 20;
const W = 440;
const H = 9 * C + 56;
const X0 = 76;
const Y0 = H - 30;

export default function SerieGeoEscada({nInicial = 4, caption, explorer = 'escada-gauss'}) {
  const [n, setN] = useState(nInicial);
  const {ref, t, play, playing} = useAnimation({duration: 3});
  const slide = stage(t, 0.6, 2.4);
  const dx = (n + 2) * C * (1 - slide);
  const done = !playing && slide >= 1;

  const cells = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < i + 1; k++) cells.push({x: X0 + i * C, y: Y0 - (k + 1) * C, tone: 1, key: `a${i}-${k}`});
    // cópia: coluna i tem n − i quadradinhos, de cima para baixo
    for (let k = 0; k < n - i; k++) cells.push({x: X0 + i * C + dx, y: Y0 - (n + 1 - k) * C, tone: 2, key: `b${i}-${k}`});
  }
  const sumList = Array.from({length: n}, (_, i) => i + 1).join(' + ');
  const S = (n * (n + 1)) / 2;

  const changeN = (v) => {
    setN(v);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Escada de ${n} degraus e uma cópia de cabeça para baixo que se encaixa formando um retângulo de ${n} por ${n + 1}.`}
        >
          {cells.map((c) => (
            <rect
              key={c.key}
              x={c.x + 1}
              y={c.y + 1}
              width={C - 2}
              height={C - 2}
              rx={2}
              fill={toneVar(c.tone)}
              fillOpacity={0.35}
              stroke={toneVar(c.tone)}
              strokeWidth={1.2}
            />
          ))}
          {done && (
            <g>
              <rect x={X0} y={Y0 - (n + 1) * C} width={n * C} height={(n + 1) * C} fill="none" stroke={INK} strokeWidth={1.6} />
              <SvgMath x={X0 + (n * C) / 2} y={Y0 + 14} math={`n = ${n}`} fontSize={13} space={120} />
              <SvgMath x={X0 - 8} y={Y0 - ((n + 1) * C) / 2} math={`n + 1 = ${n + 1}`} fontSize={13} anchor="end" space={X0 - 8} />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`2 \\times (${sumList}) = ${n} \\times ${n + 1} = ${n * (n + 1)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`${sumList} = \\frac{${n} \\times ${n + 1}}{2} = ${S}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Degraus: <strong>n = {n}</strong>
          </span>
          <input type="range" min={1} max={8} step={1} value={n} onChange={(e) => changeN(Number(e.target.value))} aria-label="Número de degraus" />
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
