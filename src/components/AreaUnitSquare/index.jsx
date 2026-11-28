import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// O quadrado de 1 m de lado enchendo-se de quadradinhos de 1 cm.
//
// O erro que a figura desmonta: "1 m tem 100 cm, então 1 m² tem 100 cm²". A
// primeira fila de quadradinhos (no segundo tom) tem mesmo 100 deles, e o
// desenho mostra o tamanho dela: uma tira de 1 cm de altura no pé do quadrado.
// Depois as outras 99 filas sobem, uma em cima da outra, até encher o
// quadrado: 100 filas de 100.
//
// A lupa à direita amplia o canto de 10 cm por 10 cm, para que cada
// quadradinho de 1 cm possa ser visto e contado.
//
// Quadro final: o quadrado cheio, com a tira da primeira fila ainda marcada.

const S = 250; // lado do quadrado de 1 m, em pixels
const CM = S / 100;
const X = 74;
const Y = 34;
const ZOOM = 15; // pixels por centímetro na lupa
const IX = 372;
const IY = Y + S - 10 * ZOOM;
const W = IX + 10 * ZOOM + 24;
const H = Y + S + 52;
const DURATION = 4.6;

export default function AreaUnitSquare({
  caption = 'O quadrado de 1 m de lado. A primeira fila (laranja) tem 100 quadradinhos de 1 cm, mas é só uma tira de 1 cm de altura. Para encher o quadrado são precisas 100 filas iguais a ela: 100 × 100 = 10 000 quadradinhos.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const first = stage(t, 0.3, 1.4); // a primeira fila, da esquerda para a direita
  const climb = stage(t, 1.8, DURATION - 0.1); // as outras 99 filas
  const rowsFull = first >= 1 ? 1 + Math.floor(climb * 99 + 1e-6) : 0;
  const fillTop = Y + S - rowsFull * CM; // topo da parte cheia

  // Malha de centímetros na parte já coberta.
  const lines = [];
  if (first > 0) {
    const firstW = first * S;
    for (let i = 1; i < 100; i += 1) {
      const x = X + i * CM;
      if (rowsFull >= 2) {
        lines.push(
          <line key={`v${i}`} x1={x} y1={fillTop} x2={x} y2={Y + S - CM} stroke="var(--mv-tone-1)" strokeWidth={i % 10 ? 0.35 : 0.8} opacity={i % 10 ? 0.6 : 0.9} />,
        );
      }
      if (i * CM <= firstW) {
        lines.push(
          <line key={`f${i}`} x1={x} y1={Y + S - CM} x2={x} y2={Y + S} stroke="var(--mv-tone-2)" strokeWidth={0.5} />,
        );
      }
    }
    for (let j = 2; j < rowsFull; j += 1) {
      const y = Y + S - j * CM;
      lines.push(
        <line key={`h${j}`} x1={X} y1={y} x2={X + S} y2={y} stroke="var(--mv-tone-1)" strokeWidth={j % 10 ? 0.35 : 0.8} opacity={j % 10 ? 0.6 : 0.9} />,
      );
    }
  }

  // Lupa: o canto de 10 cm por 10 cm, ampliado.
  const zoomCells = [];
  for (let r = 0; r < 10; r += 1) {
    for (let c = 0; c < 10; c += 1) {
      const filled = r === 0 ? first * 100 > c : rowsFull > r;
      zoomCells.push(
        <rect
          key={`z${r}-${c}`}
          x={IX + c * ZOOM}
          y={IY + (9 - r) * ZOOM}
          width={ZOOM}
          height={ZOOM}
          style={{
            fill: filled ? `var(--mv-tone-${r === 0 ? 2 : 1})` : 'none',
            fillOpacity: r === 0 ? 0.45 : 'var(--mv-fill-opacity)',
            stroke: 'var(--mv-tone-1)',
            strokeOpacity: 0.55,
            strokeWidth: 0.75,
          }}
        />,
      );
    }
  }

  const done = t >= DURATION - 1e-6;
  const formula = rowsFull === 0
    ? '1 \\text{ m}^2 = \\;?'
    : `${rowsFull} \\text{ fila${rowsFull > 1 ? 's' : ''}} \\times 100 = ${rowsFull === 100 ? '10\\,000' : rowsFull * 100} \\text{ cm}^2`;

  return (
    <div className={shared.wrapper} data-explorer="area-unit-square">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Quadrado de 1 metro de lado sendo coberto por quadradinhos de 1 centímetro, fila por fila; uma lupa mostra o canto de 10 por 10 centímetros."
        >
          {/* parte coberta pelas filas 2 a 100 */}
          {rowsFull >= 2 && (
            <rect x={X} y={fillTop} width={S} height={Y + S - CM - fillTop}
              style={{fill: 'var(--mv-tone-1)', fillOpacity: 'var(--mv-fill-opacity)'}} />
          )}
          {/* a primeira fila: uma tira de 1 cm */}
          {first > 0 && (
            <rect x={X} y={Y + S - CM} width={first * S} height={CM}
              style={{fill: 'var(--mv-tone-2)', fillOpacity: 0.85, stroke: 'var(--mv-tone-2)', strokeWidth: 1.6}} />
          )}
          {lines}
          <rect x={X} y={Y} width={S} height={S} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />

          {/* medidas do lado */}
          <SvgMath x={X + S / 2} y={Y - 16} math="1 \text{ m} = 100 \text{ cm}" fontSize={14} />
          <SvgMath x={X - 10} y={Y + S / 2} math="1 \text{ m}" anchor="end" space={60} fontSize={14} />

          {/* rótulo da primeira fila, embaixo da tira */}
          {first >= 1 && (
            <SvgMath x={X + S / 2} y={Y + S + 18} math="\text{1ª fila: } 100 \text{ cm}^2" tone={2} fontSize={13} />
          )}

          {/* região ampliada e ligações até a lupa */}
          <rect x={X} y={Y + S - 10 * CM} width={10 * CM} height={10 * CM} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.5} />
          <line x1={X + 10 * CM} y1={Y + S - 10 * CM} x2={IX} y2={IY} stroke="var(--mv-guide)" strokeDasharray="4 4" strokeWidth={1} />
          <line x1={X + 10 * CM} y1={Y + S} x2={IX} y2={IY + 10 * ZOOM} stroke="var(--mv-guide)" strokeDasharray="4 4" strokeWidth={1} />
          {zoomCells}
          <rect x={IX} y={IY} width={10 * ZOOM} height={10 * ZOOM} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.5} />
          <SvgMath x={IX + 5 * ZOOM} y={IY - 32} math="\text{lupa: } 10 \text{ cm} \times 10 \text{ cm}" fontSize={12} tone={3} />
          <SvgMath x={IX + 5 * ZOOM} y={IY - 14} math="\text{cada quadradinho: } 1 \text{ cm}^2" fontSize={12} />
          <SvgMath x={IX + 5 * ZOOM} y={IY + 10 * ZOOM + 18} math="10 \text{ cm}" fontSize={12} />
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.formula} style={{textAlign: 'center'}}>
        <Formula math={done ? '1 \\text{ m}^2 = 100 \\times 100 = 10\\,000 \\text{ cm}^2' : formula} />
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Encher de novo
        </button>
      </div>
    </div>
  );
}
