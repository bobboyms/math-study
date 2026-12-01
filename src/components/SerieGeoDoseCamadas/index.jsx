import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// A quantidade logo depois da dose n, separada por dose de origem (lição 9.53).
//
// Cada barra é a quantidade no corpo logo depois de uma dose. Ela é uma pilha
// de camadas: a de baixo é o que resta da primeira dose, a de cima é a dose
// que acabou de entrar. Na animação, a barra seguinte nasce da anterior: todas
// as camadas encolhem à metade (as 6 horas de eliminação) e uma camada nova de
// 200 mg entra por cima. Assim a altura de cada barra aparece como uma soma
// 200 + 100 + 50 + …, a soma de uma progressão geométrica.

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 440;
const H = 300;
const BASE = 252;
const SCALE = 0.52; // px por mg
const BAR = 50;
const STEP = 1.1; // segundos por barra

export default function SerieGeoDoseCamadas({doses = 5, caption, explorer = 'dose-camadas'}) {
  const {ref, t, play, playing} = useAnimation({duration: STEP * doses});
  const gap = (W - 60 - doses * BAR) / (doses - 1 || 1);
  const xBar = (i) => 48 + i * (BAR + gap);

  const bars = [];
  for (let i = 0; i < doses; i++) {
    const p = playing ? Math.max(0, Math.min(1, (t - i * STEP) / STEP)) : 1;
    if (p <= 0) continue;
    const shrink = i === 0 ? 1 : 1 - 0.5 * stage(p, 0, 0.5);
    const grow = i === 0 ? stage(p, 0, 1) : stage(p, 0.5, 1);
    const layers = [];
    // camadas antigas: a dose j (j < i) vale 200 (1/2)^(i - 1 - j) na barra anterior
    for (let j = 0; j < i; j++) {
      layers.push({j, mg: 200 * 0.5 ** (i - 1 - j) * shrink, final: 200 * 0.5 ** (i - j)});
    }
    layers.push({j: i, mg: 200 * grow, final: 200});
    bars.push({i, p, layers});
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Barras com a quantidade no corpo logo depois de cada dose, cada barra empilhando o que resta de cada dose anterior."
        >
          <line x1={30} y1={BASE} x2={W - 8} y2={BASE} stroke={INK} strokeWidth={1.1} />
          {[200, 400].map((v) => (
            <g key={v}>
              <line x1={30} y1={BASE - v * SCALE} x2={W - 8} y2={BASE - v * SCALE} stroke="var(--ifm-color-emphasis-300)" strokeWidth={0.8} strokeDasharray="3 4" />
              <SvgMath x={28} y={BASE - v * SCALE} math={String(v)} fontSize={11} anchor="end" space={28} />
            </g>
          ))}
          {bars.map(({i, p, layers}) => {
            let yTop = BASE;
            const total = layers.reduce((s, l) => s + l.final, 0);
            return (
              <g key={i}>
                {layers.map((l) => {
                  const h = l.mg * SCALE;
                  yTop -= h;
                  const tone = l.j % 2 === 0 ? 1 : 3;
                  return (
                    <g key={l.j}>
                      <rect
                        x={xBar(i)}
                        y={yTop}
                        width={BAR}
                        height={Math.max(0, h)}
                        fill={toneVar(tone)}
                        fillOpacity={0.3}
                        stroke={toneVar(tone)}
                        strokeWidth={1.3}
                      />
                      {p >= 1 && h >= 13 && (
                        <SvgMath x={xBar(i) + BAR / 2} y={yTop + h / 2} math={texNum(l.final, 1)} fontSize={h >= 20 ? 12 : 10} space={BAR} />
                      )}
                    </g>
                  );
                })}
                {p >= 1 && <SvgMath x={xBar(i) + BAR / 2} y={yTop - 12} math={`\\mathbf{${texNum(total, 2)}}`} fontSize={13} space={BAR + 20} />}
                <SvgMath x={xBar(i) + BAR / 2} y={BASE + 16} math={`\\text{dose } ${i + 1}`} fontSize={12} space={BAR + 20} />
              </g>
            );
          })}
          <SvgMath x={30} y={14} math="\text{mg}" fontSize={11} anchor="end" space={28} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
