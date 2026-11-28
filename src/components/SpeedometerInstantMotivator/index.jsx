import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Motivador da derivada: pista do veículo s(t) = t² em t = 2 s no topo e curva
// posição-tempo embaixo. A secante entre t = 2 e t = 2 + h gira até encostar na
// tangente de inclinação 4 m/s enquanto a janela de tempo encolhe.

const DURATION = 3.2;
const W = 560;
const H = 334;

const T_MIN = 0;
const T_MAX = 3.7;
const S_MAX = 14;

const GX0 = 58;
const GX1 = 508;
const GY0 = 294;
const GY1 = 104;

const gt = (tVal) => GX0 + ((tVal - T_MIN) / (T_MAX - T_MIN)) * (GX1 - GX0);
const gs = (sVal) => GY0 - (sVal / S_MAX) * (GY0 - GY1);

const TRACK_Y = 50;
const tx = (sVal) => GX0 + (sVal / S_MAX) * (GX1 - GX0);

function clipLine(m, n) {
  const candidates = [];
  const addIfInside = (tVal, sVal) => {
    if (
      tVal >= T_MIN - 1e-6 &&
      tVal <= T_MAX + 1e-6 &&
      sVal >= -0.4 - 1e-6 &&
      sVal <= S_MAX + 1e-6
    ) {
      candidates.push([tVal, sVal]);
    }
  };
  addIfInside(T_MIN, m * T_MIN + n);
  addIfInside(T_MAX, m * T_MAX + n);
  if (Math.abs(m) > 1e-9) {
    addIfInside((-0.4 - n) / m, -0.4);
    addIfInside((S_MAX - n) / m, S_MAX);
  }
  if (candidates.length < 2) return null;
  let best = [candidates[0], candidates[1]];
  let bestDist = 0;
  for (let i = 0; i < candidates.length; i += 1) {
    for (let j = i + 1; j < candidates.length; j += 1) {
      const d =
        (candidates[i][0] - candidates[j][0]) ** 2 +
        (candidates[i][1] - candidates[j][1]) ** 2;
      if (d > bestDist) {
        bestDist = d;
        best = [candidates[i], candidates[j]];
      }
    }
  }
  return best;
}

function buildParabolaPath() {
  const parts = [];
  const maxT = Math.sqrt(S_MAX);
  const steps = 70;
  for (let i = 0; i <= steps; i += 1) {
    const tVal = (i / steps) * maxT;
    const x = gt(tVal).toFixed(2);
    const y = gs(tVal * tVal).toFixed(2);
    parts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
  }
  return parts.join(' ');
}

const PARABOLA_PATH = buildParabolaPath();
const PRESETS = [
  {h: 1, label: 'h = 1'},
  {h: 0.2, label: 'h = 0,2'},
  {h: 0.05, label: 'h = 0,05'},
  {h: 0, label: 'h = 0'},
  {h: -0.5, label: 'h = -0,5'},
];

export default function SpeedometerInstantMotivator({
  initialH = 0.5,
  caption,
}) {
  const [h, setH] = useState(initialH);
  const {ref, t, play, playing} = useAnimation({duration: DURATION});

  // Na animação, h parte de 1,5 s, passa perto de zero e pousa no valor do controle.
  let shownH = h;
  if (playing) {
    const u = t / DURATION;
    if (u < 0.72) {
      const k = ease(u / 0.72);
      shownH = 1.5 * (1 - k) + 0.06 * k;
    } else {
      const k = ease((u - 0.72) / 0.28);
      shownH = 0.06 * (1 - k) + h * k;
    }
  }

  const isZero = Math.abs(shownH) < 1e-4;
  const tB = 2 + shownH;
  const sA = 4;
  const sB = tB * tB;
  const avgSpeed = isZero ? null : 4 + shownH;

  const tanSeg = clipLine(4, -4);
  const secSeg = isZero ? null : clipLine(avgSpeed, sA - avgSpeed * 2);

  const xA = gt(2);
  const yA = gs(sA);
  const xB = gt(tB);
  const yB = gs(sB);

  const trackXA = tx(sA);
  const trackXB = tx(Math.min(S_MAX, Math.max(0, sB)));

  const defaultCaption =
    'Na pista e no gráfico, encolher o intervalo h faz a velocidade média 4 + h se aproximar de 4 m/s, que é a inclinação da reta tangente em t = 2 s.';

  return (
    <div className={shared.wrapper} data-explorer="speedometer-instant-motivator">
      <figure ref={ref} style={{margin: '0 0 0.75rem'}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: `${W}px`,
            height: 'auto',
            margin: '0 auto',
          }}
          role="img"
          aria-label="Pista do veículo e gráfico posição por tempo mostrando a secante girando até a tangente em t igual a 2 segundos."
        >
          {/* Faixa superior: pista retilínea do carro */}
          <SvgMath
            x={GX1 + 10}
            y={18}
            math="\text{Pista do veículo: posição } s\text{ (m)}"
            anchor="end"
            fontSize={12}
            space={250}
          />
          <line
            x1={GX0}
            y1={TRACK_Y}
            x2={GX1 + 14}
            y2={TRACK_Y}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={2}
          />
          <path
            d={`M ${GX1 + 14} ${TRACK_Y} l -7 -4 v 8 z`}
            fill="var(--ifm-color-emphasis-600)"
          />

          {[0, 4, 9, 14].map((mark) => (
            <g key={mark}>
              <line
                x1={tx(mark)}
                y1={TRACK_Y - 5}
                x2={tx(mark)}
                y2={TRACK_Y + 5}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.3}
              />
              <SvgMath
                x={tx(mark)}
                y={TRACK_Y + 18}
                math={`${mark}`}
                fontSize={11}
                halo
              />
            </g>
          ))}

          {!isZero && (
            <line
              x1={trackXA}
              y1={TRACK_Y}
              x2={trackXB}
              y2={TRACK_Y}
              stroke="var(--mv-tone-2)"
              strokeWidth={5}
              strokeLinecap="round"
              strokeOpacity={0.75}
            />
          )}

          {/* Carro em s(2) = 4 m */}
          <rect
            x={trackXA - 11}
            y={TRACK_Y - 17}
            width={22}
            height={11}
            rx={3}
            fill="var(--mv-tone-3)"
          />
          <circle cx={trackXA} cy={TRACK_Y} r={5} fill="var(--mv-tone-3)" />
          <SvgMath
            x={trackXA}
            y={TRACK_Y - 28}
            math="t=2\text{ s}"
            tone={3}
            fontSize={11}
            halo
          />

          {!isZero && (
            <circle
              cx={trackXB}
              cy={TRACK_Y}
              r={4.5}
              fill="var(--mv-tone-2)"
              stroke="var(--mv-paper)"
              strokeWidth={1.2}
            />
          )}

          {/* Malha do gráfico posição-tempo */}
          {[1, 2, 3].map((tk) => (
            <g key={`tx-${tk}`}>
              <line
                x1={gt(tk)}
                y1={GY1}
                x2={gt(tk)}
                y2={GY0}
                stroke="var(--mv-guide)"
                strokeWidth={0.85}
                strokeDasharray="2 5"
              />
              <line
                x1={gt(tk)}
                y1={GY0 - 4}
                x2={gt(tk)}
                y2={GY0 + 4}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.25}
              />
              <SvgMath
                x={gt(tk)}
                y={GY0 + 17}
                math={`${tk}`}
                fontSize={12}
                halo
              />
            </g>
          ))}

          {[4, 8, 12].map((sk) => (
            <g key={`sy-${sk}`}>
              <line
                x1={GX0}
                y1={gs(sk)}
                x2={GX1}
                y2={gs(sk)}
                stroke="var(--mv-guide)"
                strokeWidth={0.85}
                strokeDasharray="2 5"
              />
              <line
                x1={GX0 - 4}
                y1={gs(sk)}
                x2={GX0 + 4}
                y2={gs(sk)}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.25}
              />
              <SvgMath
                x={GX0 - 8}
                y={gs(sk)}
                math={`${sk}`}
                anchor="end"
                fontSize={12}
                space={40}
                halo
              />
            </g>
          ))}

          {/* Eixos do gráfico */}
          <line
            x1={GX0}
            y1={GY0}
            x2={GX1 + 16}
            y2={GY0}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.5}
          />
          <path
            d={`M ${GX1 + 16} ${GY0} l -7 -4 v 8 z`}
            fill="var(--ifm-color-emphasis-700)"
          />
          <line
            x1={GX0}
            y1={GY0 + 6}
            x2={GX0}
            y2={GY1 - 12}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.5}
          />
          <path
            d={`M ${GX0} ${GY1 - 12} l -4 7 h 8 z`}
            fill="var(--ifm-color-emphasis-700)"
          />
          <SvgMath
            x={GX1 + 14}
            y={GY0 + 18}
            math="t\text{ (s)}"
            anchor="end"
            fontSize={12}
            space={60}
          />
          <SvgMath
            x={GX0 + 8}
            y={GY1 - 12}
            math="s(t) = t^2\text{ (m)}"
            anchor="start"
            tone={1}
            fontSize={12}
            space={140}
            halo
          />

          {/* Reta tangente em t = 2: inclinação 4 m/s */}
          {tanSeg && (
            <line
              x1={gt(tanSeg[0][0])}
              y1={gs(tanSeg[0][1])}
              x2={gt(tanSeg[1][0])}
              y2={gs(tanSeg[1][1])}
              stroke="var(--mv-tone-3)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
          )}
          <SvgMath
            x={gt(3.02)}
            y={gs(7.2)}
            math="\text{tangente: } 4\text{ m/s}"
            anchor="start"
            tone={3}
            fontSize={12}
            space={135}
            halo
          />

          {/* Curva s(t) = t² */}
          <path
            d={PARABOLA_PATH}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.5}
          />

          {/* Secante ativa e triângulo de diferenças */}
          {!isZero && secSeg && (
            <>
              <line
                x1={xA}
                y1={yA}
                x2={xB}
                y2={yA}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.4}
                strokeDasharray="3 3"
              />
              <line
                x1={xB}
                y1={yA}
                x2={xB}
                y2={yB}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.4}
                strokeDasharray="3 3"
              />
              <line
                x1={gt(secSeg[0][0])}
                y1={gs(secSeg[0][1])}
                x2={gt(secSeg[1][0])}
                y2={gs(secSeg[1][1])}
                stroke="var(--mv-tone-2)"
                strokeWidth={2.2}
              />
              <circle
                cx={xB}
                cy={yB}
                r={4.8}
                fill="var(--mv-tone-2)"
                stroke="var(--mv-paper)"
                strokeWidth={1.3}
              />
              <SvgMath
                x={xB + (Math.abs(shownH) < 0.35 ? 12 : -10)}
                y={yB + (Math.abs(shownH) < 0.35 ? 13 : -13)}
                math="B"
                anchor={Math.abs(shownH) < 0.35 ? 'start' : 'end'}
                tone={2}
                fontSize={13}
                halo
              />
            </>
          )}

          {/* Ponto fixo A = (2, 4) */}
          <circle
            cx={xA}
            cy={yA}
            r={5.2}
            fill="var(--mv-tone-3)"
            stroke="var(--mv-paper)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={xA - 10}
            y={yA - 12}
            math="A(2,\ 4)"
            anchor="end"
            tone={3}
            fontSize={12}
            space={80}
            halo
          />
        </svg>
        <figcaption className={shared.caption}>
          {caption ?? defaultCaption}
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {isZero ? (
          <p>
            Com <Formula math="h = 0" />, o intervalo tem largura zero e a conta{' '}
            <Formula math="\frac{s(2) - s(2)}{0} = \frac{0}{0}" /> não existe. O
            ponteiro do velocímetro marca o limite de que as médias se aproximam:{' '}
            <Formula math="s'(2) = 4\text{ m/s}" />.
          </p>
        ) : (
          <p>
            Trecho de <Formula math="2\text{ s}" /> até{' '}
            <Formula math={`${mathNumber(tB, 2)}\\text{ s}`} /> (
            <Formula math={`h = ${mathNumber(shownH, 2)}\\text{ s}`} />
            ): velocidade média{' '}
            <Formula
              math={`\\frac{s(2+h)-s(2)}{h} = 4 + (${mathNumber(shownH, 2)}) = ${mathNumber(avgSpeed, 2)}\\text{ m/s}`}
            />
            . Velocímetro no instante <Formula math="t = 2\text{ s}" />:{' '}
            <Formula math="\lim_{h \to 0}(4 + h) = 4\text{ m/s}" />.
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Intervalo <Formula math={`h = ${mathNumber(h, 2)}\\text{ s}`} />
          </span>
          <input
            type="range"
            min={-1.5}
            max={1.5}
            step={0.05}
            value={h}
            disabled={playing}
            onChange={(e) => setH(Number(e.target.value))}
            aria-label="Intervalo de tempo h em segundos"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setH(p.h)}
            disabled={playing}
            aria-pressed={!playing && Math.abs(h - p.h) < 1e-6}
          >
            {p.label}
          </button>
        ))}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
