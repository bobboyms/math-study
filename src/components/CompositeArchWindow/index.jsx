import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A janela em arco: um retângulo de 1,2 m por 1,5 m com um semicírculo de
// 1,2 m de diâmetro em cima.
//
// No começo as duas peças estão separadas, cada uma com a borda inteira: o
// semicírculo tem o arco e o diâmetro, o retângulo tem quatro lados. O lado
// que vai ser colado (o diâmetro e o lado de cima do retângulo) está na
// terceira cor. O semicírculo desce e encaixa; as duas cópias desse lado
// viram uma linha interna, tracejada. O quadro final é a janela com o
// contorno de verdade: três lados do retângulo e o arco.

const U = 110;
const X0 = -0.75;
const Y1 = 2.9;
const VW = 2.7 * U;
const VH = 3.25 * U;
const DURATION = 3.4;
const LIFT = 0.5;
const R = 0.6;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

export default function CompositeArchWindow({
  caption = 'Separado, o semicírculo tem como borda o arco e o diâmetro. Encaixado no retângulo, o diâmetro fica dentro da janela, junto com o lado de cima do retângulo: os dois deixam de ser borda. O contorno da janela é feito de três lados do retângulo e do arco.',
}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const dock = stage(t, 0.8, 2.0);
  const inside = stage(t, 2.0, 2.5);
  const lift = LIFT * (1 - dock);
  const base = 1.5 + lift;

  const arc = `M ${X(0)} ${Y(base)} A ${R * U} ${R * U} 0 0 1 ${X(1.2)} ${Y(base)}`;

  return (
    <div className={shared.wrapper} data-explorer="composite-arch-window">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label="Janela formada por um retângulo de 1,2 por 1,5 metro e um semicírculo de 1,2 metro de diâmetro em cima. Encaixados, o diâmetro fica dentro da janela e não é borda."
        >
          {/* retângulo */}
          <rect x={X(0)} y={Y(1.5)} width={1.2 * U} height={1.5 * U} fill="var(--mv-tone-1)" fillOpacity={0.12} />
          <polyline
            points={`${X(0)},${Y(1.5)} ${X(0)},${Y(0)} ${X(1.2)},${Y(0)} ${X(1.2)},${Y(1.5)}`}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {/* semicírculo */}
          <path d={`${arc} Z`} fill="var(--mv-tone-2)" fillOpacity={0.14} stroke="none" />
          <path d={arc} fill="none" stroke="var(--mv-tone-2)" strokeWidth={3} />

          {/* o lado que será colado: duas cópias, que viram uma linha interna */}
          <g opacity={1 - inside}>
            <line x1={X(0)} y1={Y(1.5)} x2={X(1.2)} y2={Y(1.5)} stroke="var(--mv-tone-3)" strokeWidth={3} />
            <line x1={X(0)} y1={Y(base)} x2={X(1.2)} y2={Y(base)} stroke="var(--mv-tone-3)" strokeWidth={3} />
          </g>
          <g opacity={inside}>
            <line
              x1={X(0)}
              y1={Y(1.5)}
              x2={X(1.2)}
              y2={Y(1.5)}
              stroke="var(--mv-tone-3)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <SvgMath x={X(0.6)} y={Y(1.32)} math="\text{não é borda}" tone={3} fontSize={12} halo />
          </g>
          <g opacity={1 - stage(t, 0.8, 1.15)}>
            <SvgMath x={X(0.6)} y={Y(1.5 + lift / 2)} math="\text{diâmetro } 1{,}2" tone={3} fontSize={12} />
          </g>

          <SvgMath x={X(0.6)} y={Y(base + R + 0.16)} math="\text{arco: } \pi \times 0{,}6" tone={2} fontSize={13} />
          <SvgMath x={X(0.6)} y={Y(-0.17)} math="1{,}2" fontSize={14} />
          <SvgMath x={X(-0.08)} y={Y(0.75)} math="1{,}5" fontSize={14} anchor="end" space={70} />
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.readout}>
        <p style={{opacity: inside}}>
          Área: <Formula math="1{,}2 \times 1{,}5 + \dfrac{\pi \times 0{,}6^2}{2} = 1{,}8 + 0{,}18\pi \approx 2{,}37\ \text{m}^2" />
        </p>
        <p style={{opacity: inside}}>
          Contorno: <Formula math="1{,}5 + 1{,}2 + 1{,}5 + \pi \times 0{,}6 = 4{,}2 + 0{,}6\pi \approx 6{,}08\ \text{m}" />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Encaixar de novo
        </button>
      </div>
    </div>
  );
}
