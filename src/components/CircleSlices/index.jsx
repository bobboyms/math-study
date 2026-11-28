import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

// O círculo cortado em n fatias iguais e remontado com as fatias alternadas,
// uma de ponta para cima, outra de ponta para baixo. Cada fatia é um setor de
// verdade, com a borda curva: a figura não esconde o serrilhado.
//
// Animação: o círculo aparece cortado, e as fatias descem uma a uma até a
// fileira. As da metade de cima (laranja) ficam de ponta para baixo, com a
// borda curva em cima; as da metade de baixo (azul) ficam de ponta para cima,
// com a borda curva embaixo. Assim cada metade da circunferência vai para um
// lado da fileira, e cada lado mede meia volta, πr.
//
// Interativo: aumentar n é a ideia da dedução de A = πr². A área da fileira
// nunca muda (são sempre as mesmas fatias), mas a fileira fica cada vez mais
// parecida com o retângulo de base πr e altura r, desenhado tracejado. Ao
// mexer no deslizante, a figura vai direto para o quadro final.
//
// Geometria da fileira, com α = 360°/n, h = α/2 e r o raio (y para cima, a
// borda de baixo da fileira em y = 0):
// - fatia de ponta para cima: vértice em (w + 2wj, r), arco embaixo;
// - fatia de ponta para baixo: vértice em (2w(j + 1), y0), arco em cima,
//   com y0 = r − r·cos h, a altura em que terminam os raios das vizinhas;
// - w = r·sen h, metade da corda de cada fatia.

const W = 360;
const H = 372;
const R = 80; // raio desenhado, em pixels
const XL = 22; // borda esquerda da fileira
const YB = 330; // borda de baixo da fileira (y do SVG)
const CX = W / 2;
const CY = 22 + R;
const RADIUS_CM = 10;
const DURATION = 4.2;

const rad = (deg) => (deg * Math.PI) / 180;

// Setor com vértice (x, y) no SVG, de a0 a a1 graus (sentido anti-horário da
// matemática).
function sectorPath(x, y, a0, a1) {
  const p0 = [x + R * Math.cos(rad(a0)), y - R * Math.sin(rad(a0))];
  const p1 = [x + R * Math.cos(rad(a1)), y - R * Math.sin(rad(a1))];
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x.toFixed(2)} ${y.toFixed(2)} L ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} A ${R} ${R} 0 ${large} 0 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} Z`;
}

function DimLine({x1, y1, x2, y2, label, side}) {
  const vertical = x1 === x2;
  const head = 6;
  const heads = vertical
    ? [
        `M ${x1} ${y1} l ${-head / 2} ${head} l ${head} 0 Z`,
        `M ${x2} ${y2} l ${-head / 2} ${-head} l ${head} 0 Z`,
      ]
    : [
        `M ${x1} ${y1} l ${head} ${-head / 2} l 0 ${head} Z`,
        `M ${x2} ${y2} l ${-head} ${-head / 2} l 0 ${head} Z`,
      ];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--mv-tone-3)" strokeWidth={1.5} />
      {heads.map((d) => (
        <path key={d} d={d} fill="var(--mv-tone-3)" />
      ))}
      <SvgMath
        x={vertical ? x1 + (side ?? 10) : (x1 + x2) / 2}
        y={vertical ? (y1 + y2) / 2 : y1 + (side ?? 16)}
        math={label}
        anchor={vertical ? 'start' : 'middle'}
        tone={3}
        fontSize={15}
      />
    </g>
  );
}

export default function CircleSlices({initialSlices = 12, min = 4, max = 120}) {
  const [n, setN] = useState(initialSlices);
  const [frozen, setFrozen] = useState(false);
  const {ref, t, play, playing} = useAnimation({
    duration: DURATION,
    onFrame: () => setFrozen(false),
  });
  const time = frozen ? DURATION : t;

  const alpha = 360 / n;
  const h = alpha / 2;
  const w = R * Math.sin(rad(h));
  const y0 = R - R * Math.cos(rad(h));
  const half = n / 2;

  // As fatias descem uma depois da outra, na ordem em que ficam na fileira
  // (de baixo, de cima, de baixo, ...). O atraso entre elas encolhe quando há
  // muitas, para a animação não passar de uns 4 segundos.
  const lag = Math.min(0.2, 2.2 / n);
  const move = 0.8;
  const t0 = 0.6;

  const slices = [];
  for (let k = 0; k < half; k += 1) {
    // metade de cima: da esquerda (perto de 180°) para a direita
    const top0 = 180 - (k + 0.5) * alpha;
    // metade de baixo: também da esquerda para a direita
    const bottom0 = 180 + (k + 0.5) * alpha;
    const pBottom = stage(time, t0 + 2 * k * lag, t0 + 2 * k * lag + move);
    const pTop = stage(time, t0 + (2 * k + 1) * lag, t0 + (2 * k + 1) * lag + move);
    // destino da fatia de cima: ponta para baixo, borda curva em cima (90°)
    const topTarget = [XL + 2 * w * (k + 1), YB - y0];
    // destino da fatia de baixo: ponta para cima, borda curva embaixo (270°)
    const bottomTarget = [XL + w + 2 * w * k, YB - R];
    slices.push({key: `t${k}`, tone: 2, from: top0, to: 90, target: topTarget, p: pTop});
    slices.push({key: `b${k}`, tone: 1, from: bottom0, to: 270, target: bottomTarget, p: pBottom});
  }

  // Retângulo de referência: base πr, altura r, centrado na fileira.
  const x1 = XL + w / 2;
  const x2 = x1 + Math.PI * R;
  const yb = YB - y0 / 2;
  const yt = yb - R;
  const ref2 = stage(time, DURATION - 0.6, DURATION - 0.1);

  // Os números do painel usam um raio de 10 cm, para dar ordem de grandeza.
  const scale = RADIUS_CM / R;
  const tooth = y0 * scale;
  const slant = w * scale;

  return (
    <div className={shared.wrapper} data-explorer="circle-slices">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Círculo cortado em ${n} fatias, remontadas numa fileira parecida com um retângulo de base pi r e altura r.`}
        >
          {/* o círculo de onde as fatias saíram, tracejado */}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--mv-guide)" strokeWidth={1.25} strokeDasharray="5 4" />
          {n <= 36 &&
            Array.from({length: n}, (_, i) => {
              const a = rad(i * alpha);
              return (
                <line
                  key={i}
                  x1={CX}
                  y1={CY}
                  x2={CX + R * Math.cos(a)}
                  y2={CY - R * Math.sin(a)}
                  stroke="var(--mv-guide)"
                  strokeWidth={0.75}
                  opacity={0.6}
                />
              );
            })}

          {slices.map((slice) => {
            const x = CX + (slice.target[0] - CX) * slice.p;
            const y = CY + (slice.target[1] - CY) * slice.p;
            const mid = slice.from + (slice.to - slice.from) * slice.p;
            return (
              <path
                key={slice.key}
                d={sectorPath(x, y, mid - h, mid + h)}
                fill={`var(--mv-tone-${slice.tone})`}
                fillOpacity={0.35}
                stroke={`var(--mv-tone-${slice.tone})`}
                strokeWidth={n > 40 ? 0.6 : 1.25}
                strokeLinejoin="round"
              />
            );
          })}

          {ref2 > 0 && (
            <g opacity={ref2}>
              <rect
                x={x1}
                y={yt}
                width={x2 - x1}
                height={R}
                fill="none"
                stroke="var(--mv-tone-3)"
                strokeWidth={2}
                strokeDasharray="6 5"
              />
              <DimLine x1={x1} y1={YB + 14} x2={x2} y2={YB + 14} label="\pi r" side={18} />
              <DimLine x1={Math.max(x2, XL + (n + 1) * w) + 12} y1={yb} x2={Math.max(x2, XL + (n + 1) * w) + 12} y2={yt} label="r" />
            </g>
          )}
        </svg>
        <figcaption className={geo.caption}>
          As fatias de cima (laranja) ficam de ponta para baixo e as de baixo (azul), de ponta para
          cima. Cada borda da fileira é meia circunferência. O retângulo tracejado, de base πr e
          altura r, é a forma de que a fileira se aproxima.
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          <strong>{n} fatias</strong>: {half} da metade de cima e {half} da metade de baixo. As
          bordas curvas de cada lado somam meia circunferência. Por isso, cada lado mede{' '}
          <Formula math="\pi r" />, metade de <Formula math="2\pi r" />.
        </p>
        <p>
          Num círculo de raio 10 cm, cada dente do serrilhado tem{' '}
          <strong>{fmt(tooth, tooth < 0.01 ? 4 : tooth < 0.1 ? 3 : 2)} cm</strong> de altura, e a
          lateral inclinada avança <strong>{fmt(slant, 2)} cm</strong> para o lado.
        </p>
        <p>
          A área da fileira não muda com o número de fatias: as peças são sempre as do mesmo
          círculo. O que muda é a forma, que fica mais parecida com o retângulo. Com um número
          finito de fatias, ela nunca é um retângulo.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Número de fatias: {n}</span>
          <span className={shared.hint}>
            Arraste para a direita e acompanhe o serrilhado e a lateral inclinada.
          </span>
          <input
            type="range"
            min={min}
            max={max}
            step={2}
            value={n}
            onChange={(event) => {
              setN(Number(event.target.value));
              setFrozen(true);
            }}
            disabled={playing}
            aria-label="Número de fatias"
            aria-valuetext={`${n} fatias`}
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Remontar de novo
        </button>
      </div>
    </div>
  );
}
