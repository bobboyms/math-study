import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage} from '../mathviz/useAnimation';

const R = 5;
const DURATION = 3.2;
const THETA_DEFAULT = Math.atan2(4, 3); // ~0.9273 rad (53,13 graus), ponto (3, 4)

const PRESETS = [
  {id: 'p34', label: 'Ponto (3, 4)', theta: Math.atan2(4, 3), twin: false},
  {id: 'x3twins', label: 'Mesmo x = 3: (3, 4) e (3, -4)', theta: Math.atan2(4, 3), twin: true},
  {id: 'top', label: 'Topo (0, 5): horizontal', theta: Math.PI / 2, twin: false},
  {id: 'right', label: 'Borda (5, 0): vertical', theta: 0, twin: false},
];

export default function CircleEscapeTangent({
  mode = 'escape',
  caption,
}) {
  const [theta, setTheta] = useState(THETA_DEFAULT);
  const [showTwin, setShowTwin] = useState(mode === 'twins');
  const {ref, t, total, play} = useAnimation({duration: DURATION});

  const cx = 205;
  const cy = 195;
  const S = 28; // escala uniforme: 28 px por metro nos dois eixos
  const px = (x) => cx + x * S;
  const py = (y) => cy - y * S;

  // Progresso da animacao: em t === total (SSR e quadro final), spin = 1 e escape = 1.
  const isFinal = t >= total - 1e-4;
  const spinProg = isFinal ? 1 : stage(t, 0, 1.8);
  const escapeProg = isFinal ? 1 : stage(t, 1.8, DURATION);

  // Giro no sentido horario desde theta + 1.9 rad ate theta
  const startTheta = theta + 1.9;
  const curTheta = startTheta + (theta - startTheta) * spinProg;

  const xp = R * Math.cos(theta);
  const yp = R * Math.sin(theta);

  // Direcao unitaria do giro horario em theta: (sen theta, -cos theta)
  const dirX = Math.sin(theta);
  const dirY = -Math.cos(theta);

  // Posicao animada do carrinho: gira na borda e depois escapa pela tangente
  const escapeDist = 5.4 * escapeProg;
  const carX = spinProg < 1 ? R * Math.cos(curTheta) : xp + dirX * escapeDist;
  const carY = spinProg < 1 ? R * Math.sin(curTheta) : yp + dirY * escapeDist;

  const isVertical = Math.abs(yp) < 0.08;
  const isHorizontal = Math.abs(xp) < 0.08;
  const isExact34 = Math.abs(xp - 3) < 0.03 && Math.abs(Math.abs(yp) - 4) < 0.03;

  const slope = isVertical ? null : -xp / yp;
  const radSlope = Math.abs(xp) < 0.08 ? null : yp / xp;

  // Segmento longo da reta tangente em P = (xp, yp)
  const tanHalf = 8.5;
  const t1x = xp - dirX * tanHalf;
  const t1y = yp - dirY * tanHalf;
  const t2x = xp + dirX * tanHalf;
  const t2y = yp + dirY * tanHalf;

  // Quadrado de angulo reto em P entre o raio (para dentro) e a tangente (sentido do escape)
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  const sq = 0.38; // em metros (0.38 * 28 ~ 10.6 px)
  const ra1 = [xp - ux * sq, yp - uy * sq];
  const ra2 = [xp - ux * sq + dirX * sq, yp - uy * sq + dirY * sq];
  const ra3 = [xp + dirX * sq, yp + dirY * sq];

  // Ponto gemeo Q = (xp, -yp) com mesmo x
  const yq = -yp;
  const hasDistinctTwin = showTwin && Math.abs(yp) >= 0.18;
  // Vetor tangente em Q: perpendicular a (ux, -uy) -> (uy, ux)
  const qDirX = uy;
  const qDirY = ux;
  const qt1x = xp - qDirX * tanHalf;
  const qt1y = yq - qDirY * tanHalf;
  const qt2x = xp + qDirX * tanHalf;
  const qt2y = yq + qDirY * tanHalf;

  const qra1 = [xp - ux * sq, yq + uy * sq];
  const qra2 = [xp - ux * sq + qDirX * sq, yq + uy * sq + qDirY * sq];
  const qra3 = [xp + qDirX * sq, yq + qDirY * sq];

  // Intersecao com o eixo x positivo quando yp > 0.2 e xp > 0.2
  const xHit = !isVertical && Math.abs(xp) > 0.2 ? 25 / xp : null;
  const showWallHit = mode !== 'twins' && xHit !== null && xHit > 0 && xHit <= 9.2 && yp > 0.4;

  // Posicao do rotulo de P para fora do circulo (direcao radial externa, livre da tangente)
  const pLabelDist = R + 0.95;
  // Perto do topo, o rótulo de P cairia sobre o "y" e o "5" do eixo: afasta-se dele.
  const pLabelX =
    px(ux * pLabelDist) + (uy > 0 && Math.abs(ux) < 0.3 ? (ux < -0.01 ? -48 : 30) : 0);
  const pLabelY = py(uy * pLabelDist) + (Math.abs(yp) < 0.7 ? -16 : 0);

  const qLabelX = px(ux * pLabelDist);
  const qLabelY = py(-uy * pLabelDist) + (Math.abs(yp) < 0.7 ? 16 : 0);

  // Texto matematico de P e da derivada
  const pointLatex = isExact34
    ? `(${xp > 0 ? '3' : '-3'},\\ ${yp >= 0 ? '4' : '-4'})`
    : isVertical
      ? `(${xp > 0 ? '5' : '-5'},\\ 0)`
      : isHorizontal
        ? `(0,\\ ${yp > 0 ? '5' : '-5'})`
        : `(${mathNumber(xp, 2)};\\ ${mathNumber(yp, 2)})`;

  const slopeLatex = isVertical
    ? '\\text{não existe (divisão por zero)}'
    : isExact34
      ? yp > 0
        ? '-\\frac{3}{4} = -0{,}75'
        : '+\\frac{3}{4} = 0{,}75'
      : isHorizontal
        ? '0'
        : mathNumber(slope, 3);

  const twinSlopeLatex = isExact34
    ? yp > 0
      ? '+\\frac{3}{4} = 0{,}75'
      : '-\\frac{3}{4} = -0{,}75'
    : !isVertical
      ? mathNumber(-slope, 3)
      : '';

  const degValue = Math.round(((theta * 180) / Math.PI + 360) % 360);

  return (
    <div className={shared.wrapper} data-explorer="circle-escape-tangent">
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox="0 0 520 390"
          width="100%"
          style={{maxWidth: '560px', display: 'block', margin: '0 auto'}}
          role="img"
          aria-label="Pista circular de raio 5 metros com raio, ponto de escape e reta tangente"
        >
          <defs>
            <clipPath id="circle-escape-clip">
              <rect x="14" y="12" width="492" height="366" />
            </clipPath>
          </defs>

          {/* Grade leve */}
          {[-6, -4, -2, 0, 2, 4, 6, 8].map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={px(gx)}
              y1={14}
              x2={px(gx)}
              y2={376}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth="1"
            />
          ))}
          {[-6, -4, -2, 0, 2, 4, 6].map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={16}
              y1={py(gy)}
              x2={504}
              y2={py(gy)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth="1"
            />
          ))}

          {/* Eixos coordenados */}
          <line
            x1={16}
            y1={py(0)}
            x2={504}
            y2={py(0)}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth="1.4"
          />
          <line
            x1={px(0)}
            y1={376}
            x2={px(0)}
            y2={14}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth="1.4"
          />
          <SvgMath x={496} y={py(0) + 18} math="x" fontSize={14} anchor="end" halo />
          {/* Rótulo do eixo y à esquerda: a tangente em (3, 4) passa logo à direita do eixo, no alto */}
          <SvgMath x={px(0) - 12} y={24} math="y" fontSize={14} anchor="end" halo />
          <SvgMath x={px(5) - 6} y={py(0) + 18} math="5" fontSize={12} anchor="end" halo />
          <SvgMath x={px(-5) + 6} y={py(0) + 18} math="-5" fontSize={12} anchor="start" halo />
          {/* Acima da circunferência, que passa exatamente por (0, 5) */}
          <SvgMath x={px(0) - 8} y={py(5) - 12} math="5" fontSize={12} anchor="end" halo />

          {/* Reta vertical x = xp quando comparando os dois arcos */}
          {showTwin && (
            <line
              x1={px(xp)}
              y1={18}
              x2={px(xp)}
              y2={372}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth="1.3"
              strokeDasharray="5 4"
            />
          )}

          {/* Circunferencia x^2 + y^2 = 25 */}
          <circle
            cx={cx}
            cy={cy}
            r={R * S}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth="2.4"
          />

          <g clipPath="url(#circle-escape-clip)">
            {/* Tangente do ponto gemeo Q = (xp, -yp) quando ativo */}
            {hasDistinctTwin && escapeProg > 0.15 && (
              <>
                <line
                  x1={px(xp)}
                  y1={py(0)}
                  x2={px(xp)}
                  y2={py(yq)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity={escapeProg}
                />
                <line
                  x1={px(0)}
                  y1={py(0)}
                  x2={px(xp)}
                  y2={py(yq)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                  opacity={escapeProg}
                />
                <polyline
                  points={`${px(qra1[0])},${py(qra1[1])} ${px(qra2[0])},${py(qra2[1])} ${px(qra3[0])},${py(qra3[1])}`}
                  fill="none"
                  stroke="var(--mv-tone-2)"
                  strokeWidth="1.4"
                  opacity={escapeProg}
                />
                <line
                  x1={px(qt1x)}
                  y1={py(qt1y)}
                  x2={px(qt2x)}
                  y2={py(qt2y)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth="2.1"
                  opacity={escapeProg}
                />
              </>
            )}

            {/* Raio / cabo ate o ponto atual ou ate P */}
            <line
              x1={px(0)}
              y1={py(0)}
              x2={px(spinProg < 1 ? carX : xp)}
              y2={py(spinProg < 1 ? carY : yp)}
              stroke="var(--mv-tone-2)"
              strokeWidth="2.1"
            />

            {/* Quadrado de angulo reto e reta tangente em P */}
            {escapeProg > 0.05 && (
              <>
                <polyline
                  points={`${px(ra1[0])},${py(ra1[1])} ${px(ra2[0])},${py(ra2[1])} ${px(ra3[0])},${py(ra3[1])}`}
                  fill="none"
                  stroke="var(--mv-tone-3)"
                  strokeWidth="1.6"
                  opacity={escapeProg}
                />
                <line
                  x1={px(t1x)}
                  y1={py(t1y)}
                  x2={px(t2x)}
                  y2={py(t2y)}
                  stroke="var(--mv-tone-3)"
                  strokeWidth="2.4"
                  opacity={0.35 + 0.65 * escapeProg}
                />
                {/* Semirreta de escape destacada */}
                {mode !== 'twins' && (
                  <line
                    x1={px(xp)}
                    y1={py(yp)}
                    x2={px(carX)}
                    y2={py(carY)}
                    stroke="var(--mv-tone-3)"
                    strokeWidth="3.2"
                  />
                )}
              </>
            )}

            {/* Ponto de impacto no eixo x */}
            {showWallHit && escapeProg > 0.7 && (
              <>
                <circle
                  cx={px(xHit)}
                  cy={py(0)}
                  r="4.5"
                  fill="var(--mv-paper)"
                  stroke="var(--mv-tone-3)"
                  strokeWidth="2"
                />
                <SvgMath
                  x={Math.min(px(xHit), 455)}
                  y={py(0) + 22}
                  math={isExact34 ? '\\left(\\tfrac{25}{3},\\ 0\\right)' : `(${mathNumber(xHit, 1)};\\ 0)`}
                  fontSize={13}
                  tone={3}
                  halo
                />
              </>
            )}
          </g>

          {/* Ponto gemeo Q */}
          {hasDistinctTwin && escapeProg > 0.15 && (
            <>
              <circle
                cx={px(xp)}
                cy={py(yq)}
                r="5.5"
                fill="var(--mv-tone-2)"
                stroke="var(--mv-paper)"
                strokeWidth="1.5"
              />
              <SvgMath
                x={Math.max(46, Math.min(474, qLabelX))}
                y={Math.max(24, Math.min(368, qLabelY))}
                math={isExact34 ? (yq < 0 ? '(3,\\ -4)' : '(3,\\ 4)') : `(${mathNumber(xp, 2)};\\ ${mathNumber(yq, 2)})`}
                fontSize={13}
                tone={2}
                halo
              />
            </>
          )}

          {/* Ponto P na circunferencia */}
          <circle
            cx={px(xp)}
            cy={py(yp)}
            r="5.5"
            fill="var(--mv-tone-3)"
            stroke="var(--mv-paper)"
            strokeWidth="1.5"
          />
          <SvgMath
            x={Math.max(48, Math.min(472, pLabelX))}
            y={Math.max(24, Math.min(368, pLabelY))}
            math={pointLatex}
            fontSize={13}
            tone={3}
            halo
          />

          {/* Carrinho animado */}
          {mode !== 'twins' && (
            <circle
              cx={px(carX)}
              cy={py(carY)}
              r="6.5"
              fill="var(--mv-tone-3)"
              stroke="var(--mv-paper)"
              strokeWidth="2"
            />
          )}

          {/* Origem */}
          <circle cx={px(0)} cy={py(0)} r="3.5" fill="var(--ifm-font-color-base)" />
        </svg>

        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <div className={shared.control}>
          <label htmlFor="circle-escape-angle">
            Posição na pista circular ({degValue}°)
          </label>
          <input
            id="circle-escape-angle"
            type="range"
            min="0"
            max="360"
            step="1"
            value={degValue}
            onChange={(e) => {
              const deg = Number(e.target.value);
              setTheta((deg * Math.PI) / 180);
            }}
          />
        </div>

        <div className={shared.buttons}>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setTheta(preset.theta);
                setShowTwin(preset.twin || mode === 'twins');
              }}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowTwin((v) => !v)}
          >
            {showTwin ? 'Ocultar ponto espelhado' : 'Mostrar ponto com mesmo x'}
          </button>
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <strong>Ponto escolhido:</strong>{' '}
          <Formula math={`P = ${pointLatex}`} />{' '}
          sobre <Formula math="x^2 + y^2 = 25" />
        </p>
        <p className={shared.formula}>
          <strong>Inclinação da tangente:</strong>{' '}
          <Formula math={`y' = -\\frac{x}{y} = ${slopeLatex}`} />
          {!isVertical && radSlope !== null && !isHorizontal && (
            <>
              {' '}(raio com inclinação{' '}
              <Formula math={isExact34 ? (yp > 0 ? '\\frac{4}{3}' : '-\\frac{4}{3}') : mathNumber(radSlope, 3)} />,
              produto <Formula math="-1" />: ângulo reto)
            </>
          )}
        </p>
        {isVertical && (
          <p className={shared.hint}>
            Em <Formula math={`(${xp > 0 ? '5' : '-5'},\\ 0)`} />, temos <Formula math="y = 0" />: a fórmula <Formula math="-x/y" /> divide por zero, a tangente fica vertical (<Formula math={`x = ${xp > 0 ? '5' : '-5'}`} />) e a curva deixa de definir <Formula math="y" /> como uma única função de <Formula math="x" /> perto desse ponto.
          </p>
        )}
        {hasDistinctTwin && (
          <p className={shared.formula}>
            <strong>No outro arco, com o mesmo <Formula math={`x = ${isExact34 ? (xp > 0 ? '3' : '-3') : mathNumber(xp, 2)}`} />:</strong>{' '}
            o ponto <Formula math={isExact34 ? (yq < 0 ? '(3,\\ -4)' : '(3,\\ 4)') : `(${mathNumber(xp, 2)};\\ ${mathNumber(yq, 2)})`} /> tem{' '}
            <Formula math={`y' = ${twinSlopeLatex}`} />. A coordenada <Formula math="y" /> decide o sinal da inclinação.
          </p>
        )}
      </div>
    </div>
  );
}
