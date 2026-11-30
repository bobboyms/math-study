import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A nota da compra como função do vetor de quantidades (lição 9.37).
//
// A animação põe uma unidade a mais de cada item, um de cada vez, com os
// outros dois parados. O total sobe exatamente o preço do item, e esse
// aumento vai para a última coluna da tabela. No quadro final as três subidas
// estão na coluna, agrupadas num vetor: o gradiente do total em relação às
// quantidades, que é o vetor dos preços.

const ITEMS = [
  {name: '\\text{café}', q: 3, p: 4},
  {name: '\\text{queijo}', q: 2, p: 10},
  {name: '\\text{pão}', q: 5, p: 2},
];
const TOTAL = ITEMS.reduce((s, it) => s + it.q * it.p, 0);
const W = 480;
const ROW0 = 78;
const DY = 46;
const COL = {name: 16, q: 190, p: 280, up: 400};
const STEP = 2.2;
const DURATION = 0.4 + STEP * 3 + 0.8;
const tone = (k) => `var(--mv-tone-${k})`;

export default function GradVetorCompra({caption}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const H = ROW0 + DY * 2 + 34;

  // Que item está com uma unidade a mais agora (ou nenhum).
  let active = -1;
  let bump = 0;
  ITEMS.forEach((_, k) => {
    const s0 = 0.4 + STEP * k;
    const on = stage(t, s0, s0 + 0.5) * (1 - stage(t, s0 + 1.7, s0 + 2.0));
    if (on > 0.01) {
      active = k;
      bump = on;
    }
  });
  const shown = (k) => stage(t, 0.4 + STEP * k + 0.8, 0.4 + STEP * k + 1.3);
  const final = stage(t, DURATION - 0.7, DURATION - 0.1);

  const qText = (k) => {
    const it = ITEMS[k];
    if (active === k && bump > 0.5) return `${it.q} + 1`;
    return `${it.q}`;
  };
  const totalLine =
    active >= 0 && bump > 0.5
      ? `T = ${ITEMS.map((it, k) => (k === active ? `(${it.q} + 1)` : `${it.q}`) + ` \\times ${it.p}`).join(' + ')} = ${TOTAL + ITEMS[active].p}`
      : `T = ${ITEMS.map((it) => `${it.q} \\times ${it.p}`).join(' + ')} = ${TOTAL}`;

  const top = ROW0 - 20;
  const bottom = ROW0 + DY * 2 + 20;

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-compra">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Tabela da compra: café, queijo e pão, com quantidade, preço e quanto o total sobe com uma unidade a mais de cada item. As subidas são 4, 10 e 2, iguais aos preços."
        >
          <SvgMath x={COL.name} y={28} anchor="start" math={'\\text{item}'} fontSize={13} />
          <SvgMath x={COL.q} y={20} math={'\\text{quantidade}'} fontSize={13} tone={1} />
          <SvgMath x={COL.q} y={40} math={'q_i'} fontSize={14} tone={1} />
          <SvgMath x={COL.p} y={20} math={'\\text{preço}'} fontSize={13} tone={2} />
          <SvgMath x={COL.p} y={40} math={'p_i'} fontSize={14} tone={2} />
          <SvgMath x={COL.up} y={20} math={'\\text{o total sobe}'} fontSize={13} tone={3} />
          <SvgMath x={COL.up} y={40} math={'\\text{com } +1 \\text{ no item}'} fontSize={12} tone={3} />
          <line x1={10} x2={W - 10} y1={54} y2={54} stroke="var(--ifm-color-emphasis-400)" strokeWidth={1} />

          {ITEMS.map((it, k) => {
            const y = ROW0 + DY * k;
            const hl = active === k ? bump : 0;
            return (
              <g key={k}>
                {hl > 0 && (
                  <rect x={8} y={y - 19} width={W - 16} height={38} rx={6} fill={tone(1)} fillOpacity={0.12 * hl} />
                )}
                <SvgMath x={COL.name} y={y} anchor="start" math={it.name} fontSize={15} />
                <SvgMath x={COL.q} y={y} math={qText(k)} fontSize={16} tone={1} />
                <SvgMath x={COL.p} y={y} math={`${it.p}`} fontSize={16} tone={2} />
                <g opacity={shown(k)}>
                  <SvgMath x={COL.up} y={y} math={`+${it.p}`} fontSize={16} tone={3} />
                </g>
              </g>
            );
          })}

          {/* colchetes do vetor das subidas, no quadro final */}
          <g opacity={final}>
            <path
              d={`M ${COL.up - 24} ${top} L ${COL.up - 30} ${top} L ${COL.up - 30} ${bottom} L ${COL.up - 24} ${bottom}`}
              fill="none"
              stroke={tone(3)}
              strokeWidth={1.6}
            />
            <path
              d={`M ${COL.up + 24} ${top} L ${COL.up + 30} ${top} L ${COL.up + 30} ${bottom} L ${COL.up + 24} ${bottom}`}
              fill="none"
              stroke={tone(3)}
              strokeWidth={1.6}
            />
            <SvgMath x={COL.up + 38} y={ROW0 + DY} anchor="start" math={'= \\vec{p}'} fontSize={16} tone={3} />
          </g>

        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Uma unidade a mais de um item, com os outros dois parados: o total sobe exatamente o preço desse item, não importa quanto você já levava. As três subidas, empilhadas na última coluna, formam o vetor dos preços.'}
        </figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={totalLine} />
        </p>
        <p className={shared.formula} style={{color: tone(3), opacity: final}}>
          <Formula math={'\\nabla_{\\vec{q}}\\, T = (4,\\ 10,\\ 2) = \\vec{p}'} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
