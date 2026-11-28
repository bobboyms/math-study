import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage, arcPath, onCircle, fmt} from '../mathviz/useAnimation';

// A roda que rola uma volta e deixa o rastro: de onde vem o π.
//
// 1. A roda rola sem escorregar uma volta inteira. Cada pedaço da borda que
//    encosta no chão deixa ali um pedaço do mesmo tamanho (o rastro laranja),
//    então o rastro mede a volta da roda.
// 2. Cópias do diâmetro (ou do raio, com measure="r") são deitadas sobre o
//    rastro, uma depois da outra. Cabem 3 diâmetros inteiros e sobra um pedaço
//    de cerca de 0,14 diâmetro (6 raios e sobra cerca de 0,28 raio).
//
// Com `slider`, um deslizante muda o tamanho da roda: o rastro e as cópias
// mudam juntos, e a contagem (3 e um pedaço do mesmo tamanho relativo) não
// muda. Ao mexer no deslizante, a figura vai direto para o quadro final.
//
// Quadro final: a roda no fim do rastro, as cópias numeradas embaixo e a
// sobra destacada.

const W = 440;
const H = 210;
const R_MAX = 46; // raio desenhado da roda maior, em pixels
const X0 = R_MAX + 16; // ponto do chão onde a roda começa
const GROUND = 128;
const ROLL_START = 0.4;
const ROLL_END = 2.9;
const BARS_START = 3.1;
const DURATION = 5;

const D_MIN = 2;
const D_MAX = 10;
const PX_PER_CM = (2 * R_MAX) / D_MAX;

const tex = (value, digits) => fmt(value, digits).replace(',', '{,}');

export default function CircleRollPi({
  measure = 'd',
  slider = false,
  initialDiameter = 10,
  caption,
}) {
  const [diameter, setDiameter] = useState(initialDiameter);
  const [frozen, setFrozen] = useState(false);
  const {ref, t, play, playing} = useAnimation({
    duration: DURATION,
    onFrame: () => setFrozen(false),
  });
  const time = frozen ? DURATION : t;

  const R = (diameter * PX_PER_CM) / 2;
  const turn = 2 * Math.PI * R; // comprimento do rastro de uma volta, em px
  const byRadius = measure === 'r';
  const piece = byRadius ? R : 2 * R; // a régua: raio ou diâmetro
  const whole = byRadius ? 6 : 3;
  const ratio = byRadius ? 2 * Math.PI : Math.PI;
  const leftover = ratio - whole; // ≈ 0,14 (diâmetro) ou ≈ 0,28 (raio)
  const name = byRadius ? 'r' : 'd';

  const roll = stage(time, ROLL_START, ROLL_END);
  const s = roll * turn;
  const th = s / R;
  const cx = X0 + s;
  const cy = GROUND - R;

  // Rolando para a direita, a roda gira no sentido horário: o ponto da borda
  // que estava embaixo (ângulo −π/2) está agora no ângulo −π/2 − θ.
  const contact = onCircle(cx, cy, R, -Math.PI / 2 - th);
  const opposite = onCircle(cx, cy, R, Math.PI / 2 - th);
  const touched = Math.min(th, 2 * Math.PI);

  const step = 0.28; // intervalo entre uma cópia e a próxima
  const grow = 0.22;
  const bars = [];
  for (let k = 0; k <= whole; k += 1) {
    const length = k < whole ? piece : leftover * piece;
    const p = stage(time, BARS_START + k * step, BARS_START + k * step + grow);
    bars.push({k, x: X0 + k * piece, length: length * p, shown: p > 0, last: k === whole});
  }
  const done = stage(time, BARS_START + whole * step + grow, BARS_START + whole * step + grow + 0.4);
  const still = roll < 0.001 || roll > 0.999;
  const barY = GROUND + 16;

  const defaultCaption = byRadius
    ? 'A mesma volta, agora medida com o raio. Sobre o rastro cabem 6 raios inteiros e sobra um pedaço de cerca de 0,28 raio.'
    : 'A roda rola uma volta sem escorregar e deixa no chão um rastro do tamanho da volta. Sobre ele cabem 3 diâmetros inteiros e sobra um pedaço de cerca de 0,14 diâmetro.';

  return (
    <div className={shared.wrapper} data-explorer="circle-roll-pi">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={
            byRadius
              ? 'Roda que rola uma volta. O rastro mede 6 raios e um pedaço de cerca de 0,28 raio.'
              : 'Roda que rola uma volta. O rastro mede 3 diâmetros e um pedaço de cerca de 0,14 diâmetro.'
          }
        >
          <line x1={10} y1={GROUND} x2={W - 10} y2={GROUND} stroke="var(--ifm-font-color-base)" strokeWidth={1.5} />
          {s > 0 && (
            <line x1={X0} y1={GROUND} x2={cx} y2={GROUND} stroke="var(--mv-tone-2)" strokeWidth={6} strokeLinecap="round" />
          )}
          <line x1={X0} y1={GROUND - 7} x2={X0} y2={GROUND + 7} stroke="var(--ifm-font-color-base)" strokeWidth={1.25} />

          {/* a roda */}
          <circle cx={cx} cy={cy} r={R} fill="var(--mv-paper)" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
          {touched > 0.01 && touched < 2 * Math.PI - 1e-6 && (
            <path d={arcPath(cx, cy, R, -Math.PI / 2 - touched, -Math.PI / 2)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={5} />
          )}
          {touched >= 2 * Math.PI - 1e-6 && (
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--mv-tone-2)" strokeWidth={5} />
          )}
          {/* a régua dentro da roda: o diâmetro (ou o raio) gira junto */}
          <line
            x1={contact[0]}
            y1={contact[1]}
            x2={byRadius ? cx : opposite[0]}
            y2={byRadius ? cy : opposite[1]}
            stroke="var(--mv-tone-3)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={2.5} fill="var(--ifm-font-color-base)" />
          <circle cx={contact[0]} cy={contact[1]} r={4} fill="var(--mv-tone-3)" />
          {/* Rótulo da régua: dentro da roda grande; fora dela, à direita,
              quando a roda é pequena e o halo do rótulo cobriria a borda. */}
          {still && (
            <SvgMath
              x={R > 30 ? cx + 12 : cx + R + 6}
              y={R > 30 ? (byRadius ? cy + R / 2 : cy - R / 3) : cy - R - 4}
              math={name}
              anchor="start"
              tone={3}
              fontSize={15}
              halo
            />
          )}

          {/* cópias da régua deitadas sobre o rastro */}
          {bars.map((bar) =>
            bar.shown ? (
              <g key={bar.k}>
                <rect
                  x={bar.x}
                  y={barY}
                  width={Math.max(bar.length - (bar.last ? 0 : 2), 0.5)}
                  height={8}
                  rx={2}
                  fill={bar.last ? 'var(--mv-tone-2)' : 'var(--mv-tone-3)'}
                />
                {!bar.last && piece > 16 && (
                  <SvgMath x={bar.x + piece / 2} y={barY + 22} math={String(bar.k + 1)} fontSize={13} tone={3} />
                )}
              </g>
            ) : null,
          )}
          {done > 0 && (
            <g opacity={done}>
              <SvgMath
                x={X0 + ratio * piece + 6}
                y={barY + 4}
                math={`\\approx ${tex(leftover, 2)}\\,${name}`}
                anchor="start"
                tone={2}
                fontSize={14}
                space={W - (X0 + ratio * piece + 6)}
              />
              <SvgMath
                x={14}
                y={22}
                math={`\\text{volta} \\approx ${tex(ratio, 2)} \\times ${name}`}
                anchor="start"
                fontSize={16}
                space={260}
              />
            </g>
          )}
        </svg>
        <figcaption className={geo.caption}>{caption ?? defaultCaption}</figcaption>
      </figure>

      {slider && (
        <>
          <div className={shared.readout} aria-live="polite" aria-atomic="true">
            <p>
              Roda de <strong>{diameter} cm</strong> de diâmetro. A volta mede{' '}
              <Formula math={`\\pi \\times ${diameter} \\approx ${tex(Math.PI * diameter, 2)}\\text{ cm}`} />.
            </p>
            <p>
              Cabem <strong>3 diâmetros</strong> inteiros, que somam {3 * diameter} cm, e sobra um
              pedaço de <Formula math={`${tex((Math.PI - 3) * diameter, 2)}\\text{ cm}`} />. Em
              diâmetros, a sobra é sempre a mesma:{' '}
              <Formula math={`${tex((Math.PI - 3) * diameter, 2)} \\div ${diameter} \\approx 0{,}14`} />.
            </p>
          </div>
          <div className={shared.controls}>
            <label className={shared.control}>
              <span>Diâmetro da roda: {diameter} cm</span>
              <span className={shared.hint}>
                Mude o tamanho e conte as cópias do diâmetro sobre o rastro.
              </span>
              <input
                type="range"
                min={D_MIN}
                max={D_MAX}
                step={1}
                value={diameter}
                onChange={(event) => {
                  setDiameter(Number(event.target.value));
                  setFrozen(true);
                }}
                disabled={playing}
                aria-label="Diâmetro da roda em centímetros"
                aria-valuetext={`${diameter} centímetros`}
              />
            </label>
          </div>
        </>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Rolar de novo
        </button>
      </div>
    </div>
  );
}
