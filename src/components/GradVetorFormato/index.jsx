import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Os formatos do gradiente de uma função de saída numérica (lição 9.37).
//
// À esquerda, a entrada: o vetor coluna q (3 × 1). No meio, a saída: um
// número (1 × 1). À direita, a jacobiana da 9.36, que para uma saída só é uma
// linha 1 × 3. A animação tira uma cópia dessa linha e a põe em pé, casa por
// casa, ao lado da entrada: é a transposta, o gradiente, com o formato 3 × 1
// da entrada. Os números são os da nota da compra.

const W = 520;
const H = 250;
const BW = 44;
const BH = 32;
const Q = [3, 2, 5];
const P = [4, 10, 2];
const QX = 50;
const COLY = 70;
const ROWX = 262;
const ROWY = 70;
const GX = 458;
const DURATION = 3.2;
const tone = (k) => `var(--mv-tone-${k})`;

function Box({x, y, value, k, opacity = 1}) {
  return (
    <g opacity={opacity}>
      <rect x={x - BW / 2} y={y - BH / 2} width={BW} height={BH} rx={4} fill={tone(k)} fillOpacity={0.14} stroke={tone(k)} strokeWidth={1.6} />
      <SvgMath x={x} y={y} math={String(value)} fontSize={15} />
    </g>
  );
}

export default function GradVetorFormato({caption}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const move = stage(t, 0.5, 2.6);
  const labels = stage(t, 2.6, 3.1);

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-formato">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="A entrada q é uma coluna 3 por 1; a saída T é um número; a jacobiana é uma linha 1 por 3; o gradiente é essa linha posta em pé, uma coluna 3 por 1, do formato da entrada."
        >
          {/* entrada */}
          <SvgMath x={QX} y={28} math={'\\vec{q}'} fontSize={17} tone={1} />
          {Q.map((v, i) => (
            <Box key={i} x={QX} y={COLY + i * BH} value={v} k={1} />
          ))}
          <SvgMath x={QX} y={COLY + 3 * BH + 10} math={'3 \\times 1'} fontSize={13} />
          <SvgMath x={QX} y={COLY + 3 * BH + 32} math={'\\text{entrada}'} fontSize={12} />

          {/* saída */}
          <line x1={QX + 34} x2={128} y1={COLY + BH} y2={COLY + BH} stroke="var(--ifm-font-color-base)" strokeWidth={1.4} />
          <path d={`M 128 ${COLY + BH - 5} L 137 ${COLY + BH} L 128 ${COLY + BH + 5} Z`} fill="var(--ifm-font-color-base)" />
          <SvgMath x={170} y={28} math={'T'} fontSize={17} />
          <g>
            <rect x={170 - BW / 2} y={COLY + BH - BH / 2} width={BW} height={BH} rx={4} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={1.6} />
            <SvgMath x={170} y={COLY + BH} math={'42'} fontSize={15} />
          </g>
          <SvgMath x={170} y={COLY + 3 * BH + 10} math={'1 \\times 1'} fontSize={13} />
          <SvgMath x={170} y={COLY + 3 * BH + 32} math={'\\text{saída}'} fontSize={12} />

          {/* jacobiana: linha */}
          <SvgMath x={ROWX + BW} y={28} math={'J_T'} fontSize={17} tone={3} />
          {P.map((v, j) => (
            <Box key={j} x={ROWX + j * BW} y={ROWY} value={v} k={3} opacity={1 - 0.55 * move} />
          ))}
          <SvgMath x={ROWX + BW} y={ROWY + 34} math={'1 \\times 3'} fontSize={13} />
          <SvgMath x={ROWX + BW} y={ROWY + 56} math={'\\text{linha (9.36)}'} fontSize={12} />

          {/* a cópia que vira coluna */}
          {P.map((v, j) => {
            const x0 = ROWX + j * BW;
            const y0 = ROWY;
            const x1 = GX;
            const y1 = COLY + j * BH;
            return <Box key={`g${j}`} x={x0 + (x1 - x0) * move} y={y0 + (y1 - y0) * move} value={v} k={3} opacity={move > 0.02 ? 1 : 0} />;
          })}
          <g opacity={labels}>
            <SvgMath x={GX} y={28} math={'\\nabla_{\\vec{q}}\\, T'} fontSize={17} tone={3} />
            <SvgMath x={GX} y={COLY + 3 * BH + 10} math={'3 \\times 1'} fontSize={13} />
            <SvgMath x={GX} y={COLY + 3 * BH + 32} math={'= J_T^{\\mathsf{T}}'} fontSize={13} />
            <path
              d={`M ${QX} ${H - 14} L ${QX} ${H - 6} L ${GX} ${H - 6} L ${GX} ${H - 14}`}
              fill="none"
              stroke="var(--ifm-color-emphasis-500)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <SvgMath x={(QX + GX) / 2} y={H - 18} math={'\\text{mesmo formato}'} fontSize={12} halo />
          </g>
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'A entrada é uma coluna de 3 números, e a saída é um número só. A jacobiana da lição 9.36 tem uma linha por saída: aqui, uma linha só, 1 × 3. O gradiente é essa linha posta em pé (a transposta), e fica com o formato da entrada.'}
        </figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
