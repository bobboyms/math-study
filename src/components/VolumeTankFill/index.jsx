import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A caixa d'água do problema motivador enchendo.
//
// Duas perguntas moram no mesmo desenho, e cada uma tem a sua cor: o que cabe
// DENTRO (a água, que sobe) e a CASCA que encosta na água (o fundo e a parede,
// que acendem no fim). A caixa não tem tampa: a boca é só uma elipse aberta.
//
// Escala: 1,20 m de diâmetro em 2 × RX pixels, então 1 m vale RX / 0,6 pixels,
// e a altura de 1,00 m sai com essa mesma escala.

const W = 360;
const H = 290;
const CX = 150;
const RX = 90;
const RY = 27;
const PX_PER_M = RX / 0.6;
const BASE_Y = 228;
const TOP_Y = BASE_Y - 1.0 * PX_PER_M;
const DURATION = 4;

function arrowHead(x, y, dx, dy, size = 6) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x - ux * size;
  const by = y - uy * size;
  const nx = -uy * size * 0.5;
  const ny = ux * size * 0.5;
  return `M ${x} ${y} L ${bx + nx} ${by + ny} L ${bx - nx} ${by - ny} Z`;
}

export default function VolumeTankFill({
  caption = 'A caixa d’água enchendo. A água (azul) é o que cabe dentro: o volume. O fundo e a parede (laranja) são a casca que encosta na água: a área a impermeabilizar. A caixa não tem tampa.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const fill = stage(t, 0.3, 3.0);
  const glow = stage(t, 3.0, 3.6);
  const level = BASE_Y - fill * (BASE_Y - TOP_Y);
  const pouring = t > 0.15 && t < 3.0;

  const body = (y) =>
    `M ${CX - RX} ${y} L ${CX - RX} ${BASE_Y} A ${RX} ${RY} 0 0 0 ${CX + RX} ${BASE_Y} L ${CX + RX} ${y} A ${RX} ${RY} 0 0 1 ${CX - RX} ${y} Z`;

  return (
    <div className={shared.wrapper} data-explorer="volume-tank-fill">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Caixa d’água cilíndrica, de 1,20 metro de diâmetro e 1 metro de altura, enchendo de água. No fim, o fundo e a parede ficam destacados."
        >
          {/* parede de trás (metade de cima da elipse do fundo, escondida) */}
          <path
            d={`M ${CX - RX} ${BASE_Y} A ${RX} ${RY} 0 0 1 ${CX + RX} ${BASE_Y}`}
            fill="none"
            stroke="var(--mv-guide)"
            strokeWidth={1.25}
            strokeDasharray="5 4"
          />

          {/* água */}
          {fill > 0.005 && (
            <g>
              <path d={body(level)} fill="var(--mv-tone-1)" fillOpacity={0.22} stroke="none" />
              <ellipse
                cx={CX}
                cy={level}
                rx={RX}
                ry={RY}
                fill="var(--mv-tone-1)"
                fillOpacity={0.3}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.5}
              />
            </g>
          )}

          {/* jato de água caindo da torneira */}
          {pouring && (
            <line
              x1={CX - 20}
              y1={8}
              x2={CX - 20}
              y2={level}
              stroke="var(--mv-tone-1)"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.8}
            />
          )}

          {/* a casca: fundo e parede, destacados no fim */}
          <g opacity={glow}>
            <path
              d={`M ${CX - RX} ${TOP_Y} L ${CX - RX} ${BASE_Y} A ${RX} ${RY} 0 0 0 ${CX + RX} ${BASE_Y} L ${CX + RX} ${TOP_Y}`}
              fill="none"
              stroke="var(--mv-tone-2)"
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <path
              d={`M ${CX - RX} ${BASE_Y} A ${RX} ${RY} 0 0 1 ${CX + RX} ${BASE_Y}`}
              fill="none"
              stroke="var(--mv-tone-2)"
              strokeWidth={2.5}
              strokeDasharray="5 4"
            />
          </g>

          {/* contorno da caixa (sem tampa: a boca é só a elipse) */}
          <path
            d={`M ${CX - RX} ${TOP_Y} L ${CX - RX} ${BASE_Y} A ${RX} ${RY} 0 0 0 ${CX + RX} ${BASE_Y} L ${CX + RX} ${TOP_Y}`}
            fill="none"
            stroke="var(--ifm-font-color-base)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <ellipse cx={CX} cy={TOP_Y} rx={RX} ry={RY} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />

          {/* cotas */}
          <g style={{color: 'var(--mv-tone-3)'}}>
            <line x1={CX} y1={BASE_Y} x2={CX + RX} y2={BASE_Y} stroke="var(--mv-tone-3)" strokeWidth={1.5} />
            <path d={arrowHead(CX + RX, BASE_Y, 1, 0)} fill="var(--mv-tone-3)" />
            <circle cx={CX} cy={BASE_Y} r={2.5} fill="var(--mv-tone-3)" />
            <line x1={CX + RX + 24} y1={TOP_Y} x2={CX + RX + 24} y2={BASE_Y} stroke="var(--mv-tone-3)" strokeWidth={1.5} />
            <path d={arrowHead(CX + RX + 24, TOP_Y, 0, -1)} fill="var(--mv-tone-3)" />
            <path d={arrowHead(CX + RX + 24, BASE_Y, 0, 1)} fill="var(--mv-tone-3)" />
          </g>
          <SvgMath x={CX + RX / 2} y={BASE_Y + RY + 16} math="r = 0{,}6\ \text{m}" tone={3} fontSize={14} />
          <SvgMath x={CX + RX + 30} y={(TOP_Y + BASE_Y) / 2} math="h = 1{,}0\ \text{m}" anchor="start" tone={3} fontSize={14} halo />
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Encher de novo
        </button>
      </div>
    </div>
  );
}
