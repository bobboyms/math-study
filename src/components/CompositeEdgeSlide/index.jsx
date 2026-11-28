import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Por que o entalhe no canto não muda o perímetro, e o do meio muda.
//
// Canto: os dois lados do entalhe deslizam para fora. O lado horizontal (2)
// sobe até a linha do topo e o vertical (1,5) vai até a linha da direita.
// Juntos com os outros lados, eles refazem o contorno do retângulo de 6 por
// 4: o L tem o mesmo perímetro, 20 m.
//
// Meio: o fundo do entalhe (2) sobe e tapa o buraco do topo, mas as duas
// paredes (1,5 cada) não têm para onde ir: o retângulo já tem os lados
// verticais completos. Elas são borda a mais: 20 + 2 × 1,5 = 23 m.

const U = 40;
const X0 = -0.7;
const Y1 = 4.9;
const VW = 7.7 * U;
const VH = 5.4 * U;
const DURATION = 3.2;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;
const pts = (list) => list.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

function Seg({a, b, tone, width = 3, dashed}) {
  return (
    <line
      x1={X(a[0])}
      y1={Y(a[1])}
      x2={X(b[0])}
      y2={Y(b[1])}
      stroke={tone ? `var(--mv-tone-${tone})` : 'var(--mv-guide)'}
      strokeWidth={width}
      strokeDasharray={dashed ? '5 4' : undefined}
      strokeLinecap="round"
    />
  );
}

const SHAPES = {
  corner: [[0, 0], [6, 0], [6, 2.5], [4, 2.5], [4, 4], [0, 4]],
  middle: [[0, 0], [6, 0], [6, 4], [4, 4], [4, 2.5], [2, 2.5], [2, 4], [0, 4]],
};

export default function CompositeEdgeSlide({initial = 'corner'}) {
  const [mode, setMode] = useState(initial);
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const s = stage(t, 0.3, 1.5);
  const s2 = stage(t, 1.6, 2.8);
  const middle = mode === 'middle';

  const choose = (next) => {
    setMode(next);
    play();
  };

  let body;
  if (!middle) {
    const yH = 2.5 + 1.5 * s;
    const xV = 4 + 2 * s2;
    body = (
      <>
        <Seg a={[0, 0]} b={[6, 0]} tone={1} />
        <Seg a={[6, 0]} b={[6, 2.5]} tone={1} />
        <Seg a={[0, 4]} b={[4, 4]} tone={1} />
        <Seg a={[0, 0]} b={[0, 4]} tone={1} />
        {s > 0.02 && <Seg a={[4, 2.5]} b={[6, 2.5]} width={1.5} dashed />}
        {s2 > 0.02 && <Seg a={[4, 2.5]} b={[4, 4]} width={1.5} dashed />}
        <Seg a={[4, yH]} b={[6, yH]} tone={2} width={4} />
        <Seg a={[xV, 2.5]} b={[xV, 4]} tone={3} width={4} />
        <SvgMath x={X(5)} y={Y(yH + 0.33)} math="2" tone={2} fontSize={15} />
        <SvgMath x={X(xV + 0.18)} y={Y(3.25)} math="1{,}5" tone={3} fontSize={15} anchor="start" space={60} halo />
      </>
    );
  } else {
    const yB = 2.5 + 1.5 * s;
    const w = s2;
    body = (
      <>
        <Seg a={[0, 0]} b={[6, 0]} tone={1} />
        <Seg a={[6, 0]} b={[6, 4]} tone={1} />
        <Seg a={[4, 4]} b={[6, 4]} tone={1} />
        <Seg a={[0, 4]} b={[2, 4]} tone={1} />
        <Seg a={[0, 0]} b={[0, 4]} tone={1} />
        {s > 0.02 && <Seg a={[2, 2.5]} b={[4, 2.5]} width={1.5} dashed />}
        <Seg a={[2, yB]} b={[4, yB]} tone={2} width={4} />
        <Seg a={[2, 2.5]} b={[2, 4]} tone={3} width={4 + 2 * w} />
        <Seg a={[4, 2.5]} b={[4, 4]} tone={3} width={4 + 2 * w} />
        <SvgMath x={X(3)} y={Y(yB + 0.33)} math="2" tone={2} fontSize={15} />
        <SvgMath x={X(1.8)} y={Y(3.25)} math="1{,}5" tone={3} fontSize={15} anchor="end" space={60} halo />
        <SvgMath x={X(4.2)} y={Y(3.25)} math="1{,}5" tone={3} fontSize={15} anchor="start" space={60} halo />
        <g opacity={w}>
          <SvgMath x={X(3)} y={Y(1.6)} math="\text{as paredes ficam: borda a mais}" tone={3} fontSize={13} halo />
        </g>
      </>
    );
  }

  return (
    <div className={shared.wrapper} data-explorer="composite-edge-slide">
      <div className={shared.buttons} role="group" aria-label="Posição do entalhe">
        <button
          type="button"
          className={!middle ? styles.active : undefined}
          aria-pressed={!middle}
          onClick={() => choose('corner')}
        >
          Entalhe no canto (L)
        </button>
        <button
          type="button"
          className={middle ? styles.active : undefined}
          aria-pressed={middle}
          onClick={() => choose('middle')}
        >
          Entalhe no meio (U)
        </button>
      </div>
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label={
            middle
              ? 'Retângulo de 6 por 4 com entalhe no meio do lado de cima. O fundo do entalhe sobe e tapa o buraco do topo; as duas paredes de 1,5 continuam e são borda a mais.'
              : 'Sala em L. O lado horizontal do entalhe sobe até o topo e o vertical vai até a direita, refazendo o contorno do retângulo de 6 por 4.'
          }
        >
          <polygon points={pts(SHAPES[mode])} fill="var(--mv-tone-1)" fillOpacity={0.1} stroke="none" />
          {body}
          <SvgMath x={X(3)} y={Y(-0.3)} math="6" fontSize={14} />
          <SvgMath x={X(-0.25)} y={Y(2)} math="4" fontSize={14} anchor="end" space={40} />
        </svg>
        <figcaption className={geo.caption}>
          {middle
            ? 'No meio do lado, o fundo do entalhe (2 m) sobe e repõe o trecho que saiu do topo. As duas paredes de 1,5 m não têm para onde ir, porque o retângulo já tem os lados verticais completos: elas são borda a mais.'
            : 'No canto, o lado horizontal do entalhe (2 m) sobe até a linha do topo, e o vertical (1,5 m) vai até a linha da direita. Com os outros lados, eles refazem o contorno do retângulo de 6 m por 4 m.'}
        </figcaption>
      </figure>
      <div className={shared.readout}>
        <p style={{opacity: s2}}>
          {middle ? (
            <>
              Perímetro do U: <Formula math="2 \times (6 + 4) + 2 \times 1{,}5 = 20 + 3 = 23\ \text{m}" />
            </>
          ) : (
            <>
              Perímetro do L: <Formula math="2 \times (6 + 4) = 20\ \text{m}" />, o mesmo do retângulo.
            </>
          )}
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Deslizar de novo
        </button>
      </div>
    </div>
  );
}
