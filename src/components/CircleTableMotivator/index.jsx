import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage, arcPath, onCircle} from '../mathviz/useAnimation';

// A mesa redonda do problema motivador da 7.7, vista de cima.
//
// Duas compras sobre o mesmo tampo, e cada uma mede uma coisa diferente:
// - a fita de acabamento é colada na borda: a animação a desenrola em volta
//   do tampo, e ela é um comprimento (metros);
// - a toalha cobre o tampo: a animação a espalha do centro até a borda, e ela
//   é uma área (metros quadrados).
//
// Quadro final: a borda em laranja, o tampo em azul, o diâmetro de 1,20 m
// tracejado e a legenda das duas compras ao lado.

const W = 420;
const H = 230;
const CX = 125;
const CY = 115;
const R = 92;
const DURATION = 4;

export default function CircleTableMotivator({
  caption = 'O tampo visto de cima. A fita (laranja) acompanha a borda: ela tem comprimento. A toalha (azul) cobre o tampo inteiro: ela tem área.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});

  const tape = stage(t, 0.3, 2.0); // fração da volta já coberta pela fita
  const cloth = stage(t, 2.0, 3.1); // raio da toalha, de 0 a R
  const labels = stage(t, 3.0, 3.7);

  const a0 = 0;
  const a1 = tape * 2 * Math.PI;
  const tip = onCircle(CX, CY, R, a1);

  return (
    <div className={shared.wrapper} data-explorer="circle-table-motivator">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Mesa redonda de 1,20 metro de diâmetro vista de cima. A fita contorna a borda e a toalha cobre o tampo."
        >
          {/* o tampo, ainda sem nada */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--mv-guide)" strokeWidth={1.5} />

          {/* a toalha: espalha do centro até a borda */}
          {cloth > 0 && (
            <circle
              cx={CX}
              cy={CY}
              r={R * cloth}
              fill="var(--mv-tone-1)"
              fillOpacity={0.25}
            />
          )}

          {/* a fita: desenrola em volta da borda */}
          {tape > 0 && tape < 0.999 && (
            <>
              <path d={arcPath(CX, CY, R, a0, a1)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={6} strokeLinecap="round" />
              <circle cx={tip[0]} cy={tip[1]} r={5} fill="var(--mv-tone-2)" />
            </>
          )}
          {tape >= 0.999 && (
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--mv-tone-2)" strokeWidth={6} />
          )}

          {/* diâmetro */}
          <g opacity={labels}>
            <line x1={CX - R} y1={CY} x2={CX + R} y2={CY} stroke="var(--ifm-font-color-base)" strokeWidth={1.5} strokeDasharray="6 4" />
            <circle cx={CX} cy={CY} r={3} fill="var(--ifm-font-color-base)" />
            <SvgMath x={CX} y={CY - 16} math="d = 1{,}20\text{ m}" fontSize={15} halo />
          </g>

          {/* legenda das duas compras */}
          <g opacity={labels}>
            <line x1={244} y1={78} x2={270} y2={78} stroke="var(--mv-tone-2)" strokeWidth={6} strokeLinecap="round" />
            <SvgMath x={280} y={70} math="\text{fita: a borda}" anchor="start" fontSize={14} space={136} />
            <SvgMath x={280} y={90} math="\text{quantos metros?}" anchor="start" fontSize={14} tone={2} space={136} />

            <rect x={244} y={136} width={26} height={18} fill="var(--mv-tone-1)" fillOpacity={0.25} stroke="var(--mv-tone-1)" strokeWidth={1.5} />
            <SvgMath x={280} y={137} math="\text{toalha: o tampo}" anchor="start" fontSize={14} space={136} />
            <SvgMath x={280} y={157} math="\text{quantos m}^2\text{?}" anchor="start" fontSize={14} tone={1} space={136} />
          </g>
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
