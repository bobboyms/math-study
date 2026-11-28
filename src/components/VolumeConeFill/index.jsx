import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A experiência do terço: um copo em forma de cone e um copo cilíndrico com a
// MESMA base e a MESMA altura. O cone, cheio de água, é despejado no cilindro
// três vezes, e o cilindro fica cheio.
//
// Os níveis são calculados, não desenhados a olho:
// - no cilindro, o nível sobe em linha reta com o volume (h/3 por despejo);
// - no cone, que está de ponta para baixo, o volume até a altura y é
//   (y/h)³ do cone cheio. Para uma fração f do volume, o nível é h × f^(1/3).
//   Por isso o nível do cone despenca no fim de cada despejo.
//
// O quadro final é o cilindro cheio, com as marcas dos três despejos, e o cone
// vazio ao lado. A conta de 1/3 é uma verificação, não uma prova.

const W = 370;
const H = 250;
const RX = 52;
const RY = 15;
const HPX = 150;
const BASE_Y = 215;
const TOP_Y = BASE_Y - HPX;
const CONE_X = 108;
const CYL_X = 270;
const POURS = 3;
const T0 = 0.3;
const POUR = 0.85;
const REFILL = 0.35;
const CYCLE = POUR + REFILL;
const DURATION = T0 + POURS * CYCLE - REFILL + 0.2;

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

// Estado da experiência no instante t: fração do cone cheia, fração do
// cilindro cheia, número de despejos completos, e se está despejando agora.
function state(t) {
  if (t <= T0) return {cone: 1, cyl: 0, count: 0, pouring: false};
  const u = t - T0;
  const k = Math.min(POURS - 1, Math.floor(u / CYCLE));
  const w = u - k * CYCLE;
  if (w < POUR) {
    const f = stage(w, 0, POUR);
    return {cone: 1 - f, cyl: (k + f) / POURS, count: k, pouring: true};
  }
  if (k === POURS - 1) return {cone: 0, cyl: 1, count: POURS, pouring: false};
  const f = stage(w, POUR, CYCLE);
  return {cone: f, cyl: (k + 1) / POURS, count: k + 1, pouring: false};
}

export default function VolumeConeFill({
  caption = 'Um copo em forma de cone e um copo cilíndrico, com a mesma base e a mesma altura. O cone cheio de água é despejado no cilindro três vezes, e o cilindro enche: o cone guarda um terço do cilindro.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const done = t >= DURATION - 1e-6;
  const st = done ? {cone: 0, cyl: 1, count: POURS, pouring: false} : state(t);

  // Cone de ponta para baixo: base (boca) em TOP_Y, ponta em BASE_Y.
  const coneLevel = HPX * Math.cbrt(Math.max(0, st.cone)); // altura da água a partir da ponta
  const ly = BASE_Y - coneLevel;
  const lrx = (RX * coneLevel) / HPX;
  const lry = (RY * coneLevel) / HPX;

  const cylLevel = BASE_Y - st.cyl * HPX;

  return (
    <div className={shared.wrapper} data-explorer="volume-cone-fill">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Um cone e um cilindro de mesma base e mesma altura. Três cones cheios de água enchem o cilindro."
        >
          {/* água no cone */}
          {coneLevel > 0.5 && (
            <g>
              <path
                d={`M ${CONE_X - lrx} ${ly} L ${CONE_X} ${BASE_Y} L ${CONE_X + lrx} ${ly} A ${lrx} ${lry} 0 0 1 ${CONE_X - lrx} ${ly} Z`}
                fill="var(--mv-tone-1)"
                fillOpacity={0.22}
              />
              <ellipse cx={CONE_X} cy={ly} rx={lrx} ry={lry} fill="var(--mv-tone-1)" fillOpacity={0.3} stroke="var(--mv-tone-1)" strokeWidth={1.3} />
            </g>
          )}
          {/* contorno do cone */}
          <path d={`M ${CONE_X - RX} ${TOP_Y} L ${CONE_X} ${BASE_Y} L ${CONE_X + RX} ${TOP_Y}`} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} strokeLinejoin="round" />
          <ellipse cx={CONE_X} cy={TOP_Y} rx={RX} ry={RY} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />

          {/* água no cilindro */}
          {st.cyl > 0.003 && (
            <g>
              <path
                d={`M ${CYL_X - RX} ${cylLevel} L ${CYL_X - RX} ${BASE_Y} A ${RX} ${RY} 0 0 0 ${CYL_X + RX} ${BASE_Y} L ${CYL_X + RX} ${cylLevel} A ${RX} ${RY} 0 0 1 ${CYL_X - RX} ${cylLevel} Z`}
                fill="var(--mv-tone-1)"
                fillOpacity={0.22}
              />
              <ellipse cx={CYL_X} cy={cylLevel} rx={RX} ry={RY} fill="var(--mv-tone-1)" fillOpacity={0.3} stroke="var(--mv-tone-1)" strokeWidth={1.3} />
            </g>
          )}
          {/* marcas de 1/3 e 2/3 na parede da frente */}
          {[1, 2].map((m) => {
            const y = BASE_Y - (m * HPX) / 3;
            return (
              <path
                key={m}
                d={`M ${CYL_X - RX} ${y} A ${RX} ${RY} 0 0 0 ${CYL_X + RX} ${y}`}
                fill="none"
                stroke="var(--mv-tone-3)"
                strokeWidth={1.3}
                strokeDasharray="5 4"
                opacity={st.count >= m ? 1 : 0.35}
              />
            );
          })}
          {/* contorno do cilindro */}
          <path
            d={`M ${CYL_X - RX} ${TOP_Y} L ${CYL_X - RX} ${BASE_Y} A ${RX} ${RY} 0 0 0 ${CYL_X + RX} ${BASE_Y} L ${CYL_X + RX} ${TOP_Y}`}
            fill="none"
            stroke="var(--ifm-font-color-base)"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path d={`M ${CYL_X - RX} ${BASE_Y} A ${RX} ${RY} 0 0 1 ${CYL_X + RX} ${BASE_Y}`} fill="none" stroke="var(--mv-guide)" strokeWidth={1.2} strokeDasharray="5 4" />
          <ellipse cx={CYL_X} cy={TOP_Y} rx={RX} ry={RY} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />

          {/* números dos despejos, dentro do cilindro */}
          {[1, 2, 3].map((m) =>
            st.count >= m ? (
              <SvgMath key={m} x={CYL_X - RX - 10} y={BASE_Y - ((m - 0.5) * HPX) / 3} math={String(m)} anchor="end" tone={3} fontSize={15} />
            ) : null,
          )}

          {/* seta de despejo */}
          {st.pouring && (
            <g>
              <path d={`M ${CONE_X + 30} ${TOP_Y - 26} Q ${(CONE_X + CYL_X) / 2} ${TOP_Y - 52} ${CYL_X - 30} ${TOP_Y - 26}`} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2} />
              <path d={arrowHead(CYL_X - 30, TOP_Y - 26, 1, 0.9)} fill="var(--mv-tone-1)" />
            </g>
          )}

          {/* cotas comuns: mesmo raio e mesma altura */}
          <line x1={CONE_X} y1={TOP_Y} x2={CONE_X + RX} y2={TOP_Y} stroke="var(--mv-tone-2)" strokeWidth={1.5} />
          <path d={arrowHead(CONE_X + RX, TOP_Y, 1, 0)} fill="var(--mv-tone-2)" />
          <SvgMath x={CONE_X + RX / 2} y={TOP_Y - 7} math="r" tone={2} fontSize={14} />
          <line x1={CYL_X} y1={TOP_Y} x2={CYL_X + RX} y2={TOP_Y} stroke="var(--mv-tone-2)" strokeWidth={1.5} />
          <path d={arrowHead(CYL_X + RX, TOP_Y, 1, 0)} fill="var(--mv-tone-2)" />
          <SvgMath x={CYL_X + RX / 2} y={TOP_Y - 7} math="r" tone={2} fontSize={14} />
          <line x1={CONE_X - RX - 14} y1={TOP_Y} x2={CONE_X - RX - 14} y2={BASE_Y} stroke="var(--mv-tone-2)" strokeWidth={1.5} />
          <path d={arrowHead(CONE_X - RX - 14, TOP_Y, 0, -1)} fill="var(--mv-tone-2)" />
          <path d={arrowHead(CONE_X - RX - 14, BASE_Y, 0, 1)} fill="var(--mv-tone-2)" />
          <SvgMath x={CONE_X - RX - 22} y={(TOP_Y + BASE_Y) / 2} math="h" anchor="end" tone={2} fontSize={14} halo />
          <line x1={CYL_X + RX + 14} y1={TOP_Y} x2={CYL_X + RX + 14} y2={BASE_Y} stroke="var(--mv-tone-2)" strokeWidth={1.5} />
          <path d={arrowHead(CYL_X + RX + 14, TOP_Y, 0, -1)} fill="var(--mv-tone-2)" />
          <path d={arrowHead(CYL_X + RX + 14, BASE_Y, 0, 1)} fill="var(--mv-tone-2)" />
          <SvgMath x={CYL_X + RX + 22} y={(TOP_Y + BASE_Y) / 2} math="h" anchor="start" tone={2} fontSize={14} halo />
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Despejos completos: {st.count} de 3.{' '}
          {st.count === 3 ? 'O cilindro está cheio: três cones enchem um cilindro de mesma base e mesma altura.' : ''}
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Despejar de novo
        </button>
      </div>
    </div>
  );
}
