import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {numTex} from '../MapaDeNivel/contorno';

// Composição de contínuas (lição 9.32): perto entra, perto sai.
//
// O exemplo é √(x² + y²) perto de (3, 4), em duas etapas. À esquerda, o
// disco de raio δ em volta de (3, 4) (tom 1). No meio, na reta de cima, os
// valores de u = x² + y² nos pontos do disco: o intervalo
// [(5 − δ)², (5 + δ)²] em volta de 25 (tom 2). Na reta de baixo, os valores
// de √u: o intervalo [5 − δ, 5 + δ] em volta de 5 (tom 3). (A distância de
// um ponto do disco até a origem fica entre 5 − δ e 5 + δ, porque (3, 4)
// está a 5 da origem.) A animação encolhe o disco de δ = 0,9 até δ = 0,2, e
// os dois intervalos encolhem juntos.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const DUR = 3.6;
const D0 = 0.9;
const D1 = 0.2;

const W = 480;
const H = 236;
// plano: x de 1,8 a 4,2 e y de 2,8 a 5,2
const PU = 64; // px por unidade
const PX0 = 16;
const PY0 = 42;
const PXs = (x) => PX0 + (x - 1.8) * PU;
const PYs = (y) => PY0 + (5.2 - y) * PU;
// retas numéricas
const RX0 = 236;
const RX1 = 466;
const U_RANGE = [14, 38];
const V_RANGE = [3.8, 6.2];
const UY = 84;
const VY = 196;
const US = (u) => RX0 + ((u - U_RANGE[0]) / (U_RANGE[1] - U_RANGE[0])) * (RX1 - RX0);
const VS = (v) => RX0 + ((v - V_RANGE[0]) / (V_RANGE[1] - V_RANGE[0])) * (RX1 - RX0);

export default function LimContCadeia({caption, explorer = 'lim-cont-cadeia'}) {
  const {ref, t, play, playing} = useAnimation({duration: DUR});
  const d = D0 - (D0 - D1) * ease(Math.min(1, t / (DUR - 0.4)));
  const u0 = (5 - d) ** 2;
  const u1 = (5 + d) ** 2;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: '0 0 0.5rem'}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: 580, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="À esquerda, um disco em volta do ponto (3, 4). À direita, duas retas numéricas: na de cima, os valores de u igual a x ao quadrado mais y ao quadrado ocupam um intervalo em volta de 25; na de baixo, os valores da raiz de u ocupam um intervalo em volta de 5. Quando o disco encolhe, os dois intervalos encolhem."
        >
          <defs>
            <marker id="lcd-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={INK} />
            </marker>
          </defs>

          {/* plano */}
          <rect x={PXs(1.8)} y={PYs(5.2)} width={2.4 * PU} height={2.4 * PU} fill="none" stroke="var(--mv-guide)" />
          {[2, 3, 4].map((v) => (
            <g key={`gx${v}`}>
              <line x1={PXs(v)} y1={PYs(2.8)} x2={PXs(v)} y2={PYs(2.8) + 4} stroke={INK} />
              <SvgMath x={PXs(v)} y={PYs(2.8) + 13} math={String(v)} fontSize={11} />
            </g>
          ))}
          {[3, 4, 5].map((v) => (
            <g key={`gy${v}`}>
              <line x1={PXs(1.8) - 4} y1={PYs(v)} x2={PXs(1.8)} y2={PYs(v)} stroke={INK} />
              <SvgMath x={PXs(1.8) - 6} y={PYs(v)} math={String(v)} fontSize={11} anchor="end" />
            </g>
          ))}
          <circle cx={PXs(3)} cy={PYs(4)} r={d * PU} fill={toneVar(1)} fillOpacity={0.18} stroke={toneVar(1)} strokeWidth={2} />
          <circle cx={PXs(3)} cy={PYs(4)} r={3.4} fill={INK} />
          <SvgMath x={PXs(3) + 0.72 * d * PU + 3} y={PYs(4) - 0.72 * d * PU - 9} math="(3, 4)" fontSize={13} anchor="start" />
          <SvgMath x={PXs(3)} y={20} math="(x, y) \text{ no disco}" fontSize={14} tone={1} />

          {/* setas entre as etapas */}
          <line x1={PXs(4.2) + 6} y1={UY + 6} x2={RX0 - 8} y2={UY + 6} stroke={INK} strokeWidth={1.4} markerEnd="url(#lcd-seta)" />
          <SvgMath x={(PXs(4.2) + RX0) / 2} y={UY - 8} math="x^2 + y^2" fontSize={13} />
          <line x1={RX1 - 20} y1={UY + 26} x2={RX1 - 20} y2={VY - 26} stroke={INK} strokeWidth={1.4} markerEnd="url(#lcd-seta)" />
          <SvgMath x={RX1 - 28} y={(UY + VY) / 2} math="\text{raiz: } \sqrt{u}" fontSize={13} anchor="end" />

          {/* reta de u */}
          <SvgMath x={(RX0 + RX1) / 2} y={UY - 36} math="u = x^2 + y^2" fontSize={14} tone={2} />
          <line x1={RX0} y1={UY} x2={RX1} y2={UY} stroke={INK} strokeWidth={1.2} />
          <line x1={US(u0)} y1={UY} x2={US(u1)} y2={UY} stroke={toneVar(2)} strokeWidth={8} strokeLinecap="butt" opacity={0.75} />
          {[15, 20, 25, 30, 35].map((v) => (
            <g key={`u${v}`}>
              <line x1={US(v)} y1={UY - 4} x2={US(v)} y2={UY + 4} stroke={INK} />
              <SvgMath x={US(v)} y={UY + 16} math={String(v)} fontSize={11} />
            </g>
          ))}
          <circle cx={US(25)} cy={UY} r={3.4} fill={INK} />

          {/* reta de √u */}
          <SvgMath x={RX0} y={VY - 20} math="\sqrt{x^2 + y^2}" fontSize={14} tone={3} anchor="start" />
          <line x1={RX0} y1={VY} x2={RX1} y2={VY} stroke={INK} strokeWidth={1.2} />
          <line x1={VS(5 - d)} y1={VY} x2={VS(5 + d)} y2={VY} stroke={toneVar(3)} strokeWidth={8} strokeLinecap="butt" opacity={0.75} />
          {[4, 4.5, 5, 5.5, 6].map((v) => (
            <g key={`v${v}`}>
              <line x1={VS(v)} y1={VY - 4} x2={VS(v)} y2={VY + 4} stroke={INK} />
              <SvgMath x={VS(v)} y={VY + 16} math={numTex(v, 1)} fontSize={11} />
            </g>
          ))}
          <circle cx={VS(5)} cy={VY} r={3.4} fill={INK} />
        </svg>
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          Disco de raio <Formula math={`\\delta = ${numTex(d, 2)}`} /> em volta de <Formula math="(3, 4)" />.
        </p>
        <p className={shared.formula}>
          <Formula math={`u \\text{ entre } ${numTex(u0, 2)} \\text{ e } ${numTex(u1, 2)}`} />;{' '}
          <Formula math={`\\sqrt{u} \\text{ entre } ${numTex(5 - d, 2)} \\text{ e } ${numTex(5 + d, 2)}`} />.
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
