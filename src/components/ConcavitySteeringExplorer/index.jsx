import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

// Explorador da segunda derivada em dois modos:
// 1. mode="vans": anima as duas vans na pista reta e no gráfico posição x tempo,
//    ambas avançando (velocidade positiva), mas uma acelerando (s'' = +2) e a
//    outra freando (s'' = -2).
// 2. mode="tangent": desliza e anima x sobre x^3, x^2 ou 4 - x^2 mostrando a
//    inclinação f'(x), a posição da curva em relação às tangentes e o ponto de
//    inflexão onde a concavidade vira.

const CURVES = {
  cubic: {
    button: 'f(x) = x³ (inflexão em 0)',
    tex: 'f(x) = x^3',
    d1Tex: "f'(x) = 3x^2",
    d2Tex: "f''(x) = 6x",
    f: (x) => x * x * x,
    d1: (x) => 3 * x * x,
    d2: (x) => 6 * x,
    xMin: -2.2,
    xMax: 2.2,
    yMin: -4.5,
    yMax: 4.5,
    xUnit: 68,
    yUnit: 34,
    slider: [-1.6, 1.6, 0.1],
    anim: [-1.5, 1.1],
    ghosts: [-1, 0],
    inflection: [0, 0],
  },
  up: {
    button: 'f(x) = x² (sempre para cima)',
    tex: 'f(x) = x^2',
    d1Tex: "f'(x) = 2x",
    d2Tex: "f''(x) = 2",
    f: (x) => x * x,
    d1: (x) => 2 * x,
    d2: () => 2,
    xMin: -2.6,
    xMax: 2.6,
    yMin: -2.5,
    yMax: 5.5,
    xUnit: 58,
    yUnit: 36,
    slider: [-2, 2, 0.1],
    anim: [-1.8, 1.4],
    ghosts: [-1.5, 0],
    inflection: null,
  },
  down: {
    button: 'f(x) = 4 − x² (sempre para baixo)',
    tex: 'f(x) = 4 - x^2',
    d1Tex: "f'(x) = -2x",
    d2Tex: "f''(x) = -2",
    f: (x) => 4 - x * x,
    d1: (x) => -2 * x,
    d2: () => -2,
    xMin: -2.6,
    xMax: 2.6,
    yMin: -1.5,
    yMax: 6.5,
    xUnit: 58,
    yUnit: 36,
    slider: [-2, 2, 0.1],
    anim: [-1.8, 1.4],
    ghosts: [-1.5, 0],
    inflection: null,
  },
};

const sA = (t) => t * t;
const sB = (t) => 20 * t - t * t;
const vA = (t) => 2 * t;
const vB = (t) => 20 - 2 * t;

export default function ConcavitySteeringExplorer({
  mode = 'tangent',
  initialCurve = 'cubic',
  caption,
}) {
  const [curveKey, setCurveKey] = useState(initialCurve);
  const [manual, setManual] = useState(null);
  const duration = mode === 'vans' ? 3.8 : 3.4;
  const {ref, t, playing, play, stop} = useAnimation({duration, autoplay: true});
  const p = stage(t, 0, duration);

  if (mode === 'vans') {
    const tau = !playing && manual !== null ? manual : 5 * p;
    const posA = sA(tau);
    const posB = sB(tau);
    const trackX = (meters) => 148 + meters * 4.75;
    const wholeSeconds = [0, 1, 2, 3, 4, 5].filter((s) => s <= tau + 0.02);

    const points = [
      ...wholeSeconds.map((s) => ({at: [s, sA(s)], tone: 1, r: s === Math.round(tau) ? 5 : 3.5})),
      ...wholeSeconds.map((s) => ({at: [s, sB(s)], tone: 2, r: s === Math.round(tau) ? 5 : 3.5})),
      {at: [tau, posA], tone: 1, r: 6, label: 'A', dx: 12, dy: 12},
      {at: [tau, posB], tone: 2, r: 6, label: 'B', dx: 12, dy: -12},
    ];

    const lines =
      tau > 0.15
        ? [
            {m: vA(tau), n: posA - vA(tau) * tau, dashed: true, tone: 1},
            {m: vB(tau), n: posB - vB(tau) * tau, dashed: true, tone: 2},
          ]
        : [];

    const defaultCaption =
      'Pista reta acima (marcas a cada segundo) e gráfico posição por tempo abaixo. A van A (azul) espaça cada vez mais as marcas e curva para cima; a van B (laranja) aproxima as marcas e curva para baixo.';

    return (
      <div ref={ref} className={shared.wrapper} data-explorer="concavity-vans">
        <svg
          viewBox="0 0 556 116"
          style={{width: '100%', height: 'auto', display: 'block', marginBottom: '0.6rem'}}
          role="img"
          aria-label="Pista reta comparando o avanço por segundo das vans A e B"
        >
          <SvgMath x={8} y={32} anchor="start" space={136} fontSize={13} tone={1} math="\text{Van A }(s''=+2)" />
          <SvgMath x={8} y={74} anchor="start" space={136} fontSize={13} tone={2} math="\text{Van B }(s''=-2)" />
          <line x1={148} y1={32} x2={528} y2={32} stroke="var(--mv-guide)" strokeWidth="2" />
          <line x1={148} y1={74} x2={528} y2={74} stroke="var(--mv-guide)" strokeWidth="2" />
          {[0, 25, 50, 75].map((m) => (
            <g key={m}>
              <line x1={trackX(m)} y1={24} x2={trackX(m)} y2={82} stroke="var(--mv-guide)" strokeDasharray="3 3" />
              <SvgMath x={trackX(m)} y={100} fontSize={12} math={`${m}\\text{ m}`} />
            </g>
          ))}
          {wholeSeconds.map((s) => (
            <g key={`crumb-${s}`}>
              <circle cx={trackX(sA(s))} cy={32} r={3.5} fill="var(--mv-tone-1)" opacity="0.55" />
              <circle cx={trackX(sB(s))} cy={74} r={3.5} fill="var(--mv-tone-2)" opacity="0.55" />
            </g>
          ))}
          <rect x={trackX(posA) - 9} y={24} width={18} height={16} rx={4} fill="var(--mv-tone-1)" />
          <rect x={trackX(posB) - 9} y={66} width={18} height={16} rx={4} fill="var(--mv-tone-2)" />
        </svg>

        <CartesianPlane
          xMin={0}
          xMax={5.4}
          yMin={-5}
          yMax={82}
          xUnit={66}
          yUnit={2.5}
          xStep={1}
          yStep={15}
          functions={[
            {f: sA, domain: [0, 5], muted: true},
            {f: sB, domain: [0, 5], muted: true},
            {f: sA, domain: [0, Math.max(0.02, tau)], tone: 1},
            {f: sB, domain: [0, Math.max(0.02, tau)], tone: 2},
          ]}
          lines={lines}
          points={points}
          axisLabels={['t\\text{ (s)}', 's\\text{ (m)}']}
          caption={caption ?? defaultCaption}
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`t = ${mathNumber(tau, 1)}\\text{ s}: \\quad s_A = ${mathNumber(posA, 1)}\\text{ m},\\ v_A = ${mathNumber(vA(tau), 1)}\\text{ m/s},\\ a_A = +2\\text{ m/s}^2`}
            />
          </p>
          <p className={shared.formula}>
            <Formula
              math={`t = ${mathNumber(tau, 1)}\\text{ s}: \\quad s_B = ${mathNumber(posB, 1)}\\text{ m},\\ v_B = ${mathNumber(vB(tau), 1)}\\text{ m/s},\\ a_B = -2\\text{ m/s}^2`}
            />
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Instante: <strong>t = {fmt(tau, 1)} s</strong>
            </span>
            <input
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={Number(tau.toFixed(1))}
              onChange={(e) => {
                stop();
                setManual(Number(e.target.value));
              }}
              aria-label="Instante t em segundos"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          <button
            type="button"
            onClick={() => {
              setManual(null);
              play();
            }}
          >
            {playing ? 'Animando...' : 'Animar viagem (0 a 5 s)'}
          </button>
        </div>
      </div>
    );
  }

  const c = CURVES[curveKey] ?? CURVES.cubic;
  const xAnim = c.anim[0] + (c.anim[1] - c.anim[0]) * p;
  const x = !playing && manual !== null ? manual : xAnim;
  const y = c.f(x);
  const slope = c.d1(x);
  const curv = c.d2(x);
  const angle = Math.atan(slope);

  const ghostLines = c.ghosts.map((gx) => ({
    m: c.d1(gx),
    n: c.f(gx) - c.d1(gx) * gx,
    dashed: true,
    muted: true,
  }));
  const liveLine = {m: slope, n: y - slope * x, dashed: true, tone: 2};

  const points = [
    ...(c.inflection
      ? [{at: c.inflection, tone: 3, r: 5.5, label: '\\text{inflexão }(0,\\ 0)', dx: -62, dy: -85}]
      : []),
    {at: [x, y], tone: 2, r: 6},
  ];

  const turnLabel =
    Math.abs(curv) < 1e-6
      ? '\\text{troca de concavidade (inflexão)}'
      : curv > 0
        ? "f''(x) > 0:\\ \\text{gira para cima (curva acima da tangente)}"
        : "f''(x) < 0:\\ \\text{gira para baixo (curva abaixo da tangente)}";

  const defaultCaption =
    curveKey === 'cubic'
      ? 'Arraste x da esquerda para a direita em f(x) = x³. Antes de 0, a curva fica abaixo da tangente (f\'\' negativa); depois de 0, fica acima (f\'\' positiva); em (0, 0) a tangente atravessa a curva.'
      : 'Arraste x e acompanhe a reta tangente tracejada: em x² a inclinação aumenta sempre e a curva fica acima das tangentes; em 4 − x² a inclinação diminui sempre e a curva fica abaixo.';

  return (
    <div ref={ref} className={shared.wrapper} data-explorer={`concavity-tangent-${curveKey}`}>
      <svg
        viewBox="0 0 540 48"
        style={{width: '100%', height: 'auto', display: 'block', marginBottom: '0.4rem'}}
        role="img"
        aria-label="Indicador de inclinação e giro da tangente"
      >
        <circle cx={34} cy={24} r={18} fill="none" stroke="var(--mv-guide)" strokeWidth="1.5" />
        <line
          x1={34 - 15 * Math.cos(angle)}
          y1={24 + 15 * Math.sin(angle)}
          x2={34 + 15 * Math.cos(angle)}
          y2={24 - 15 * Math.sin(angle)}
          stroke="var(--mv-tone-2)"
          strokeWidth="2.6"
        />
        <SvgMath x={66} y={24} anchor="start" space={464} fontSize={13.5} tone={curv === 0 ? 3 : 1} math={turnLabel} />
      </svg>

      <CartesianPlane
        xMin={c.xMin}
        xMax={c.xMax}
        yMin={c.yMin}
        yMax={c.yMax}
        xUnit={c.xUnit}
        yUnit={c.yUnit}
        functions={[{f: c.f, tone: 1}]}
        lines={[...ghostLines, liveLine]}
        points={points}
        axisLabels={['x', 'y']}
        caption={caption ?? defaultCaption}
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`${c.tex}, \\quad ${c.d1Tex}, \\quad ${c.d2Tex}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`x = ${mathNumber(x, 1)}: \\quad f(x) = ${mathNumber(y, 2)}, \\quad f'(x) = ${mathNumber(slope, 2)}, \\quad f''(x) = ${mathNumber(curv, 2)}`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto na curva: <strong>x = {fmt(x, 1)}</strong>
          </span>
          <input
            type="range"
            min={c.slider[0]}
            max={c.slider[1]}
            step={c.slider[2]}
            value={Number(x.toFixed(1))}
            onChange={(e) => {
              stop();
              setManual(Number(e.target.value));
            }}
            aria-label="Posição x na curva"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {Object.entries(CURVES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            aria-pressed={curveKey === key}
            onClick={() => {
              stop();
              setCurveKey(key);
              setManual(null);
              play();
            }}
          >
            {item.button}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setManual(null);
            play();
          }}
        >
          {playing ? 'Animando...' : 'Varrer da esquerda para a direita'}
        </button>
      </div>
    </div>
  );
}
