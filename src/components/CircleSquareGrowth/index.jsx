import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import {fmt} from '../mathviz/useAnimation';

// A área do círculo cresce com r²: dobrar o raio quadruplica a área.
//
// O deslizante muda o raio, de 1 m a 3 m. O desenho está em escala e mostra:
// - o círculo de raio r (azul), com a circunferência em laranja;
// - o quadrado r × r apoiado no raio (verde): a área do círculo é π desses
//   quadrados, um pouco mais de 3;
// - o círculo de raio 1 m tracejado, para comparar.
// O painel compara o contorno e a área com os do círculo de raio 1 m: o
// contorno fica multiplicado por k = r e a área por k².

const W = 320;
const H = 300;
const CX = 150;
const CY = 155;
const PX_PER_M = 42;

const tex = (value, digits = 2) => fmt(value, digits).replace(',', '{,}');
// Até duas casas, sem zeros à direita: 2 → "2", 1,5 → "1,5", 2,25 → "2,25".
const txt = (value) => String(Number(value.toFixed(2))).replace('.', ',');
const num = (value) => txt(value).replace(',', '{,}');
// Base de potência: decimal vai entre parênteses, (1,5)² e não 1,5².
const base = (value) => (Number.isInteger(value) ? num(value) : `(${num(value)})`);

export default function CircleSquareGrowth({initialRadius = 2}) {
  const [r, setR] = useState(initialRadius);
  const R = r * PX_PER_M;
  const k = r;
  const k2 = r * r;

  return (
    <div className={shared.wrapper} data-explorer="circle-square-growth">
      <figure className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Círculo de raio ${txt(r)} metros, com o quadrado de lado igual ao raio e o círculo de raio 1 metro tracejado.`}
        >
          <circle cx={CX} cy={CY} r={R} fill="var(--mv-tone-1)" fillOpacity={0.2} stroke="var(--mv-tone-2)" strokeWidth={3} />
          <rect
            x={CX}
            y={CY - R}
            width={R}
            height={R}
            fill="var(--mv-tone-3)"
            fillOpacity={0.25}
            stroke="var(--mv-tone-3)"
            strokeWidth={2}
          />
          <circle cx={CX} cy={CY} r={PX_PER_M} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={1.25} strokeDasharray="4 4" />
          <line x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="var(--ifm-font-color-base)" strokeWidth={2} />
          <circle cx={CX} cy={CY} r={3} fill="var(--ifm-font-color-base)" />
          <SvgMath x={CX + R / 2} y={CY + 14} math={`r = ${num(r)}`} fontSize={14} halo />
          <SvgMath x={CX + R / 2} y={CY - R / 2} math={r > 1 ? 'r \\times r' : 'r^2'} fontSize={r > 1 ? 14 : 12} tone={3} halo />
          {r > 1 && (
            <>
              <line x1={CX} y1={CY} x2={CX - PX_PER_M} y2={CY} stroke="var(--ifm-font-color-base)" strokeWidth={1.25} strokeDasharray="4 4" />
              <SvgMath x={CX - PX_PER_M / 2} y={CY - 11} math="1\text{ m}" fontSize={12} halo />
            </>
          )}
        </svg>
        <figcaption className={geo.caption}>
          Em escala: o círculo de raio r, o quadrado de lado r apoiado no raio (verde) e, tracejado, o
          círculo de raio 1 m. A área do círculo vale π quadrados verdes, um pouco mais de 3.
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Raio <Formula math={`r = ${num(r)}\\text{ m}`} />:{' '}
          {r === 1 ? (
            <>é o círculo de comparação.</>
          ) : (
            <>
              {txt(k)} vezes o raio de 1 m (<Formula math={`k = ${num(k)}`} />).
            </>
          )}
        </p>
        <p>
          <strong>Contorno:</strong>{' '}
          <Formula math={`2\\pi \\times ${num(r)} \\approx ${tex(2 * Math.PI * r)}\\text{ m}`} />
          {r !== 1 && (
            <>
              , que é <strong>{txt(k)} vezes</strong> os 6,28 m do círculo de raio 1.
            </>
          )}
        </p>
        <p>
          <strong>Área:</strong>{' '}
          <Formula math={`\\pi \\times ${base(r)}^2 = ${k2 === 1 ? '' : num(k2)}\\pi \\approx ${tex(Math.PI * r * r)}\\text{ m}^2`} />
          {r !== 1 && (
            <>
              , que é <strong>{txt(k2)} vezes</strong> os 3,14 m² do círculo de raio 1 (
              <Formula math={`k^2 = ${base(k)}^2 =${num(k2)}`} />
              ).
            </>
          )}
        </p>
        {r === 2 && (
          <p>
            Com raio 2, os dois números coincidem (12,57), mas não são a mesma coisa: um é 12,57
            metros de borda, o outro 12,57 metros quadrados de região.
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Raio: {fmt(r, 1)} m</span>
          <span className={shared.hint}>
            Compare o que acontece com o contorno e com a área quando o raio dobra (de 1 para 2).
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.5}
            value={r}
            onChange={(event) => setR(Number(event.target.value))}
            aria-label="Raio do círculo em metros"
            aria-valuetext={`${fmt(r, 1)} metros`}
          />
        </label>
      </div>
    </div>
  );
}
