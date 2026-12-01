import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {texNum} from '../SerieGeoSomas/fmt';

// A conta S_n − r S_n (lição 9.53).
//
// Em cima, as parcelas de S_n = a + ar + … + ar^(n−1), uma por caixa (tom 1).
// Embaixo, as parcelas de r S_n (tom 3): cada uma é a parcela de cima vezes r,
// então é igual à parcela seguinte de cima. Na animação, a fila de baixo
// desliza uma casa para a direita, e cada caixa fica embaixo de uma caixa igual.
// As duplas iguais se cancelam na subtração e somem; sobram a primeira caixa de
// cima, a, e a última de baixo, ar^n (tom 2).

const toneVar = (t) => `var(--mv-tone-${t})`;
const INK = 'var(--ifm-color-emphasis-700)';
const W = 440;
const H = 214;
const BW = 54;
const BH = 34;
const GAP = 16;
const X0 = 78;
const Y1 = 28;
const Y2 = 92;

export default function SerieGeoDeslocada({a = 200, r = 0.5, n = 4, rTex = '\\tfrac{1}{2}', caption, explorer = 'serie-deslocada'}) {
  const {ref, t, play} = useAnimation({duration: 4.2});
  const slide = stage(t, 0.6, 1.9);
  const strike = stage(t, 2.1, 3.0);
  const result = stage(t, 3.0, 3.8);
  const col = (k) => X0 + k * (BW + GAP);
  const top = Array.from({length: n}, (_, k) => a * r ** k);
  const bottom = Array.from({length: n}, (_, k) => a * r ** (k + 1));
  const last = a * r ** n;
  const S = top.reduce((s, v) => s + v, 0);

  const box = (x, y, v, tone, fade, key) => (
    <g key={key} opacity={1 - 0.75 * fade}>
      <rect x={x} y={y} width={BW} height={BH} rx={4} fill={toneVar(tone)} fillOpacity={0.18} stroke={toneVar(tone)} strokeWidth={1.4} />
      <SvgMath x={x + BW / 2} y={y + BH / 2} math={texNum(v, 3)} fontSize={14} space={BW} />
      {fade > 0 && (
        <line x1={x + 6} y1={y + BH - 6} x2={x + 6 + (BW - 12) * fade} y2={y + BH - 6 - (BH - 12) * fade} stroke={INK} strokeWidth={1.6} />
      )}
    </g>
  );

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Duas filas de parcelas; a de baixo desliza uma casa e as parcelas iguais se cancelam, sobrando a primeira de cima e a última de baixo."
        >
          <SvgMath x={X0 - 10} y={Y1 + BH / 2} math={`S_{${n}}`} fontSize={15} anchor="end" space={X0 - 10} />
          <SvgMath x={X0 - 10} y={Y2 + BH / 2} math={`${rTex}\\,S_{${n}}`} fontSize={15} anchor="end" space={X0 - 10} />
          {top.map((v, k) => (
            <g key={`t${k}`}>
              {box(col(k), Y1, v, k === 0 ? 2 : 1, k === 0 ? 0 : strike, `tb${k}`)}
              {k < n - 1 && <SvgMath x={col(k) + BW + GAP / 2} y={Y1 + BH / 2} math="+" fontSize={14} space={GAP} />}
            </g>
          ))}
          {bottom.map((v, k) => {
            const x = col(k) + slide * (BW + GAP);
            const isLast = k === n - 1;
            return (
              <g key={`b${k}`}>
                {box(x, Y2, v, isLast ? 2 : 3, isLast ? 0 : strike, `bb${k}`)}
                {k < n - 1 && <SvgMath x={x + BW + GAP / 2} y={Y2 + BH / 2} math="+" fontSize={14} space={GAP} />}
              </g>
            );
          })}
          {slide >= 1 &&
            top.slice(1).map((_, k) => (
              <SvgMath key={`eq${k}`} x={col(k + 1) + BW / 2} y={(Y1 + BH + Y2) / 2} math="\shortparallel" fontSize={13} space={BW} />
            ))}
          <g opacity={result}>
            <SvgMath
              x={W / 2}
              y={Y2 + BH + 46}
              math={`S_{${n}} - ${rTex}\\,S_{${n}} = ${texNum(a, 3)} - ${texNum(last, 3)}`}
              fontSize={16}
              space={W}
            />
          </g>
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`(1 - ${rTex})\\,S_{${n}} = ${texNum(a - last, 3)} \\quad\\Longrightarrow\\quad S_{${n}} = \\frac{${texNum(a - last, 3)}}{${texNum(1 - r, 3)}} = ${texNum(S, 3)}`}
          />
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
