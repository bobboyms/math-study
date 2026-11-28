import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import {arcPath, onCircle, fmt} from '../mathviz/useAnimation';

// Arco e setor como fração da volta, com o ângulo em graus (o radiano só
// chega na 7.17).
//
// O deslizante abre o ângulo central de 5° até 360°. O setor (azul) é a fatia
// do círculo; o arco (laranja) é o pedaço da circunferência que fica na borda
// da fatia. O painel lê a fração θ/360 da volta, simplificada, e aplica a
// mesma fração ao contorno inteiro (arco) e à área inteira (setor). Mostra
// também a borda inteira da fatia, arco mais dois raios, porque é ela que se
// mede para contornar a fatia.

const W = 320;
const H = 270;
const CX = 160;
const CY = 135;
const R = 108;
const RADIUS_CM = 6;

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const tex = (value, digits = 2) => fmt(value, digits).replace(',', '{,}');

// p/q simplificada, em LaTeX.
function frac(p, q) {
  const g = gcd(p, q);
  const a = p / g;
  const b = q / g;
  return b === 1 ? String(a) : `\\frac{${a}}{${b}}`;
}

// (p/q)π simplificada, em LaTeX: 2π, \frac{3\pi}{2}, π.
function piFrac(p, q) {
  const g = gcd(p, q);
  const a = p / g;
  const b = q / g;
  const top = a === 1 ? '\\pi' : `${a}\\pi`;
  return b === 1 ? top : `\\frac{${top}}{${b}}`;
}

export default function CircleSectorFraction({initialDeg = 60}) {
  const [deg, setDeg] = useState(initialDeg);
  const th = (deg * Math.PI) / 180;
  const full = deg >= 360;
  const end = onCircle(CX, CY, R, th);
  const sector = full
    ? null
    : `M ${CX} ${CY} L ${CX + R} ${CY} ${arcPath(CX, CY, R, 0, th).replace(/^M [^A]+/, '')} Z`;
  // Rótulo do ângulo na bissetriz; num ângulo pequeno a fatia é estreita
  // demais, e o rótulo vai logo acima do segundo raio.
  const mid = full
    ? onCircle(CX, CY, 34, Math.PI)
    : deg < 40
      ? onCircle(CX, CY, 44, th + (20 * Math.PI) / 180)
      : onCircle(CX, CY, 34, th / 2);

  const arc = (deg / 360) * 2 * Math.PI * RADIUS_CM;
  const area = (deg / 360) * Math.PI * RADIUS_CM * RADIUS_CM;
  const border = arc + 2 * RADIUS_CM;

  return (
    <div className={shared.wrapper} data-explorer="circle-sector-fraction">
      <figure className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Setor de ${deg} graus num círculo de raio 6 centímetros.`}
        >
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--mv-guide)" strokeWidth={1.25} strokeDasharray="5 4" />
          {full ? (
            <circle cx={CX} cy={CY} r={R} fill="var(--mv-tone-1)" fillOpacity={0.25} stroke="var(--mv-tone-2)" strokeWidth={5} />
          ) : (
            <>
              <path d={sector} fill="var(--mv-tone-1)" fillOpacity={0.25} stroke="none" />
              <path d={arcPath(CX, CY, R, 0, th)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={5} strokeLinecap="round" />
            </>
          )}
          <line x1={CX} y1={CY} x2={CX + R} y2={CY} stroke="var(--mv-tone-1)" strokeWidth={2} />
          {!full && <line x1={CX} y1={CY} x2={end[0]} y2={end[1]} stroke="var(--mv-tone-1)" strokeWidth={2} />}
          {/* marca do ângulo */}
          {full ? (
            <circle cx={CX} cy={CY} r={18} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={1.25} />
          ) : (
            <path d={arcPath(CX, CY, 18, 0, th)} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={1.25} />
          )}
          <circle cx={CX} cy={CY} r={3} fill="var(--ifm-font-color-base)" />
          <SvgMath x={mid[0]} y={mid[1]} math={`${deg}^\\circ`} fontSize={14} halo />
          <SvgMath x={CX + R / 2} y={CY + 13} math="6\text{ cm}" fontSize={13} tone={1} halo />
        </svg>
        <figcaption className={geo.caption}>
          O setor (azul) é a fatia: dois raios e o arco entre eles. O arco (laranja) é o pedaço da
          circunferência na borda da fatia. Os dois são a mesma fração do círculo inteiro.
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Ângulo de <strong>{deg}°</strong>: a fatia é{' '}
          <Formula math={`\\frac{${deg}}{360}${frac(deg, 360) === `\\frac{${deg}}{360}` ? '' : ` = ${frac(deg, 360)}`}`} />
          {full ? ': a volta inteira, e o setor é o círculo todo' : ' da volta'}.
        </p>
        <p>
          <strong>Arco:</strong>{' '}
          <Formula math={`${frac(deg, 360)} \\times 2\\pi \\times 6 = ${piFrac(deg, 30)} \\approx ${tex(arc)}\\text{ cm}`} />
        </p>
        <p>
          <strong>Área do setor:</strong>{' '}
          <Formula math={`${frac(deg, 360)} \\times \\pi \\times 6^2 = ${piFrac(deg, 10)} \\approx ${tex(area)}\\text{ cm}^2`} />
        </p>
        {full ? (
          <p>
            Com 360°, não há raios na borda: a borda inteira é a circunferência,{' '}
            <Formula math={`${tex(arc)}\\text{ cm}`} />.
          </p>
        ) : (
          <p>
            <strong>Borda inteira da fatia</strong> (arco mais dois raios):{' '}
            <Formula math={`${tex(arc)} + 6 + 6 \\approx ${tex(border)}\\text{ cm}`} />
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Ângulo central: {deg}°</span>
          <span className={shared.hint}>
            Passe de 180° e chegue a 360°: a fração continua valendo.
          </span>
          <input
            type="range"
            min={5}
            max={360}
            step={5}
            value={deg}
            onChange={(event) => setDeg(Number(event.target.value))}
            aria-label="Ângulo central em graus"
            aria-valuetext={`${deg} graus`}
          />
        </label>
      </div>
    </div>
  );
}
