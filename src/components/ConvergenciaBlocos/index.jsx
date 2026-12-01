import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A série harmônica em blocos que dobram de tamanho (lição 9.54).
//
// Barras de altura 1/k, para k = 1 a 16 (contorno, tom 3). Os termos são
// agrupados em blocos: {1}, {2}, {3, 4}, {5, …, 8}, {9, …, 16}. Na animação,
// cada barra de um bloco desce até a altura do menor termo do bloco (1/2, 1/4,
// 1/8, 1/16), e a barra rebaixada fica cheia (tons 1 e 2, alternando por
// bloco). O bloco de 2ʲ⁻¹ barras rebaixadas a 1/2ʲ soma exatamente 1/2, e o
// bloco original soma pelo menos isso. A chave embaixo de cada bloco diz
// quanto ele vale no mínimo.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 460;
const H = 262;
const PL = 40;
const PR = 12;
const PT = 16;
const PB = 70;
const N = 16;

const bloco = (k) => (k === 1 ? 0 : Math.ceil(Math.log2(k)));
const piso = (k) => (k === 1 ? 1 : 1 / 2 ** bloco(k));

export default function ConvergenciaBlocos({caption, explorer = 'harmonica-blocos'}) {
  const {ref, t, play} = useAnimation({duration: 4});
  const aparece = stage(t, 0, 1);
  const desce = stage(t, 1.3, 3.3);
  const chaves = stage(t, 3.3, 3.9);

  const plotW = W - PL - PR;
  const plotH = H - PT - PB;
  const slot = plotW / N;
  const barW = slot * 0.7;
  const X = (k) => PL + (k - 0.5) * slot;
  const Y = (v) => PT + (1 - v / 1.05) * plotH;
  const Y0 = Y(0);

  const blocos = [0, 1, 2, 3, 4].map((j) => {
    const de = j === 0 ? 1 : 2 ** (j - 1) + 1;
    const ate = j === 0 ? 1 : 2 ** j;
    return {j, de, ate};
  });
  const H16 = Array.from({length: N}, (_, i) => 1 / (i + 1)).reduce((a, b) => a + b, 0);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Barras de altura 1/k para k de 1 a 16, agrupadas em blocos que dobram de tamanho; em cada bloco, as barras descem até o menor termo do bloco, e cada bloco soma pelo menos meio."
        >
          {[0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              <line x1={PL} y1={Y(v)} x2={W - PR} y2={Y(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(v)} math={String(v).replace('.', '{,}')} fontSize={11} anchor="end" space={36} />
            </g>
          ))}
          <line x1={PL} y1={Y0} x2={W - PR} y2={Y0} stroke={INK} strokeWidth={1.1} />
          <line x1={PL} y1={PT} x2={PL} y2={Y0} stroke={INK} strokeWidth={1.1} />

          {Array.from({length: N}, (_, i) => i + 1).map((k) => {
            const alto = 1 / k;
            const baixo = alto + (piso(k) - alto) * desce;
            const cor = bloco(k) % 2 === 0 ? 1 : 2;
            return (
              <g key={k} opacity={aparece}>
                <rect x={X(k) - barW / 2} y={Y(alto)} width={barW} height={Y0 - Y(alto)} fill={toneVar(3)} fillOpacity={0.12} stroke={toneVar(3)} strokeWidth={1} />
                <rect x={X(k) - barW / 2} y={Y(baixo)} width={barW} height={Y0 - Y(baixo)} fill={toneVar(cor)} fillOpacity={0.55} />
                {(k <= 4 || k === 8 || k === 16) && (
                  <SvgMath x={X(k)} y={Y0 + 12} math={String(k)} fontSize={10} space={slot} />
                )}
              </g>
            );
          })}

          {blocos.map(({j, de, ate}) => {
            const x1 = X(de) - barW / 2;
            const x2 = X(ate) + barW / 2;
            const y = Y0 + 26;
            const rot = j === 0 ? '1' : j === 1 ? '\\tfrac{1}{2}' : '\\ge \\tfrac{1}{2}';
            const cor = j % 2 === 0 ? 1 : 2;
            return (
              <g key={`c${j}`} opacity={chaves}>
                <path d={`M ${x1} ${y - 5} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 5}`} fill="none" stroke={toneVar(cor)} strokeWidth={1.4} />
                <SvgMath x={(x1 + x2) / 2} y={y + 16} math={rot} fontSize={12} tone={cor} space={Math.max(40, x2 - x1 + 10)} />
              </g>
            );
          })}
          <SvgMath x={W - PR} y={H - 6} math="k" fontSize={12} anchor="end" space={20} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={'S_{16} = 1 + \\tfrac{1}{2} + \\left(\\tfrac{1}{3} + \\tfrac{1}{4}\\right) + \\left(\\tfrac{1}{5} + \\cdots + \\tfrac{1}{8}\\right) + \\left(\\tfrac{1}{9} + \\cdots + \\tfrac{1}{16}\\right)'} />
        </p>
        <p className={shared.formula}>
          <Formula math={`S_{16} \\ge 1 + \\tfrac{1}{2} + 2 \\times \\tfrac{1}{4} + 4 \\times \\tfrac{1}{8} + 8 \\times \\tfrac{1}{16} = 1 + 4 \\times \\tfrac{1}{2} = 3 \\qquad (S_{16} \\approx ${H16.toFixed(4).replace('.', '{,}')})`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
