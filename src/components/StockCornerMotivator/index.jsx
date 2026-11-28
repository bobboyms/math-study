import React, {useRef, useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const META = 500;
const X_MIN = 450;
const X_MAX = 550;
const Y_MAX = 160;

const W = 560;
const H = 300;
const PAD_L = 62;
const PAD_R = 34;
const PAD_T = 28;
const PAD_B = 54;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

const sx = (x) => PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
const sy = (y) => PAD_T + PLOT_H - (y / Y_MAX) * PLOT_H;
const cost = (x) => 3 * Math.abs(x - META);

export default function StockCornerMotivator({caption}) {
  const {ref, t, play, stop} = useAnimation({duration: 3.6});
  const [manualX, setManualX] = useState(null);
  const svgRef = useRef(null);
  const dragging = useRef(false);

  const xFromPointer = (clientX) => {
    const el = svgRef.current;
    if (!el) return META;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    const svgX = ratio * W;
    const rawX = X_MIN + ((svgX - PAD_L) / PLOT_W) * (X_MAX - X_MIN);
    return Math.max(X_MIN, Math.min(X_MAX, Math.round(rawX)));
  };

  const handlePointerDown = (e) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    stop();
    setManualX(xFromPointer(e.clientX));
  };

  const handlePointerMove = (e) => {
    if (!dragging.current) return;
    setManualX(xFromPointer(e.clientX));
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  // Durante a animacao automatica (manualX === null):
  // 0..1.4s: ponto da esquerda caminha de 456 ate 482
  // 1.4..2.8s: ponto da direita caminha de 544 ate 518
  // 2.8..3.6s (e quadro final): mostra os dois lados apontando para o bico em 500
  const isManual = manualX !== null;
  const pLeft = stage(t, 0, 1.4);
  const pRight = stage(t, 1.4, 2.8);
  const pMeet = stage(t, 2.7, 3.5);

  const animXLeft = 456 + 26 * pLeft;
  const animXRight = 544 - 26 * pRight;
  const showAnimRight = !isManual && t >= 1.35;

  const activeX = isManual ? manualX : META;
  const activeCost = cost(activeX);
  const hVal = activeX - META;

  const metaPx = sx(META);
  const metaPy = sy(0);

  return (
    <div className={shared.wrapper} data-explorer="stock-corner-motivator">
      <figure ref={ref}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            touchAction: 'none',
            cursor: 'ew-resize',
          }}
          role="img"
          aria-label="Gráfico em V do custo mensal de desvio de estoque C(x) = 3|x - 500|, com bico na meta x = 500."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <defs>
            <marker
              id="scm-arrow-left"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--mv-tone-3)" />
            </marker>
            <marker
              id="scm-arrow-right"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--mv-tone-2)" />
            </marker>
          </defs>

          {/* Linhas horizontais de grade */}
          {[60, 90, 150].map((yv) => (
            <g key={yv}>
              <line
                x1={PAD_L}
                y1={sy(yv)}
                x2={W - PAD_R}
                y2={sy(yv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeDasharray="3 3"
              />
              <SvgMath
                x={PAD_L - 8}
                y={sy(yv)}
                math={String(yv)}
                anchor="end"
                fontSize={13}
                space={52}
              />
            </g>
          ))}

          {/* Eixos */}
          <line
            x1={PAD_L}
            y1={sy(0)}
            x2={W - PAD_R}
            y2={sy(0)}
            stroke="var(--ifm-color-emphasis-500)"
            strokeWidth={1.5}
          />
          <line
            x1={PAD_L}
            y1={PAD_T - 6}
            x2={PAD_L}
            y2={sy(0)}
            stroke="var(--ifm-color-emphasis-500)"
            strokeWidth={1.5}
          />
          <SvgMath
            x={PAD_L - 8}
            y={sy(0)}
            math="0"
            anchor="end"
            fontSize={13}
            space={52}
          />
          <SvgMath
            x={PAD_L}
            y={14}
            math="C(x)\text{ (reais)}"
            anchor="start"
            fontSize={13}
            space={140}
          />

          {/* Marcas do eixo x */}
          {[450, 470, 500, 520, 550].map((xv) => (
            <g key={xv}>
              <line
                x1={sx(xv)}
                y1={sy(0)}
                x2={sx(xv)}
                y2={sy(0) + 5}
                stroke="var(--ifm-color-emphasis-500)"
              />
              <SvgMath
                x={sx(xv)}
                y={sy(0) + 19}
                math={String(xv)}
                anchor="middle"
                fontSize={13}
                space={60}
              />
            </g>
          ))}
          <SvgMath
            x={W - PAD_R}
            y={H - 12}
            math="\text{estoque } x\text{ (unidades)}"
            anchor="end"
            fontSize={13}
            space={220}
          />

          {/* Guia vertical da meta */}
          <line
            x1={metaPx}
            y1={PAD_T + 12}
            x2={metaPx}
            y2={metaPy}
            stroke="var(--ifm-color-emphasis-300)"
            strokeDasharray="4 4"
          />

          {/* Ramo esquerdo: falta de estoque (inclinacao -3) */}
          <line
            x1={sx(X_MIN)}
            y1={sy(cost(X_MIN))}
            x2={metaPx}
            y2={metaPy}
            stroke="var(--mv-tone-3)"
            strokeWidth={3}
          />

          {/* Ramo direito: sobra de estoque (inclinacao +3) */}
          <line
            x1={metaPx}
            y1={metaPy}
            x2={sx(X_MAX)}
            y2={sy(cost(X_MAX))}
            stroke="var(--mv-tone-2)"
            strokeWidth={3}
          />

          {/* Rotulos das duas taxas laterais */}
          <SvgMath
            x={sx(468)}
            y={sy(34)}
            math="\text{falta: taxa } {-3}"
            tone={3}
            fontSize={14}
            halo
            space={150}
          />
          <SvgMath
            x={sx(532)}
            y={sy(34)}
            math="\text{sobra: taxa } {+3}"
            tone={2}
            fontSize={14}
            halo
            space={150}
          />

          {/* Modo animado: os dois lados caminhando em direcao a meta */}
          {!isManual && (
            <>
              <line
                x1={sx(animXLeft)}
                y1={sy(cost(animXLeft))}
                x2={sx(Math.min(497, animXLeft + 12))}
                y2={sy(cost(Math.min(497, animXLeft + 12)))}
                stroke="var(--mv-tone-3)"
                strokeWidth={2.5}
                markerEnd="url(#scm-arrow-left)"
              />
              <circle
                cx={sx(animXLeft)}
                cy={sy(cost(animXLeft))}
                r={5.5}
                fill="var(--mv-tone-3)"
              />
              {showAnimRight && (
                <>
                  <line
                    x1={sx(animXRight)}
                    y1={sy(cost(animXRight))}
                    x2={sx(Math.max(503, animXRight - 12))}
                    y2={sy(cost(Math.max(503, animXRight - 12)))}
                    stroke="var(--mv-tone-2)"
                    strokeWidth={2.5}
                    markerEnd="url(#scm-arrow-right)"
                  />
                  <circle
                    cx={sx(animXRight)}
                    cy={sy(cost(animXRight))}
                    r={5.5}
                    fill="var(--mv-tone-2)"
                  />
                </>
              )}
              {pMeet > 0.05 && (
                <g opacity={pMeet}>
                  <SvgMath
                    x={metaPx}
                    y={sy(108)}
                    math="\text{bico na meta } (500,\ 0)"
                    tone={1}
                    fontSize={14}
                    halo
                    space={200}
                  />
                  <SvgMath
                    x={metaPx}
                    y={sy(86)}
                    math="{-3} \neq {+3}"
                    tone={1}
                    fontSize={14}
                    halo
                    space={140}
                  />
                </g>
              )}
            </>
          )}

          {/* Ponto da meta */}
          <circle
            cx={metaPx}
            cy={metaPy}
            r={isManual && activeX === META ? 7 : 5.5}
            fill="var(--mv-tone-1)"
            stroke="var(--mv-paper)"
            strokeWidth={2}
          />

          {/* Modo interativo manual: ponto escolhido pelo aluno */}
          {isManual && (
            <g>
              <line
                x1={sx(activeX)}
                y1={sy(0)}
                x2={sx(activeX)}
                y2={sy(activeCost)}
                stroke="var(--ifm-color-emphasis-400)"
                strokeDasharray="3 3"
              />
              <line
                x1={PAD_L}
                y1={sy(activeCost)}
                x2={sx(activeX)}
                y2={sy(activeCost)}
                stroke="var(--ifm-color-emphasis-400)"
                strokeDasharray="3 3"
              />
              {activeX < META && (
                <line
                  x1={sx(activeX)}
                  y1={sy(activeCost)}
                  x2={sx(Math.min(META, activeX + 12))}
                  y2={sy(cost(Math.min(META, activeX + 12)))}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={3}
                  markerEnd="url(#scm-arrow-left)"
                />
              )}
              {activeX > META && (
                <line
                  x1={sx(activeX)}
                  y1={sy(activeCost)}
                  x2={sx(Math.min(X_MAX, activeX + 10))}
                  y2={sy(cost(Math.min(X_MAX, activeX + 10)))}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={3}
                  markerEnd="url(#scm-arrow-right)"
                />
              )}
              {activeX === META && (
                <>
                  <SvgMath
                    x={metaPx}
                    y={sy(108)}
                    math="\text{na meta: duas inclinações diferentes}"
                    tone={1}
                    fontSize={14}
                    halo
                    space={260}
                  />
                  <SvgMath
                    x={metaPx}
                    y={sy(86)}
                    math="{-3} \neq {+3}"
                    tone={1}
                    fontSize={14}
                    halo
                    space={140}
                  />
                </>
              )}
              <circle
                cx={sx(activeX)}
                cy={sy(activeCost)}
                r={7}
                fill={
                  activeX < META
                    ? 'var(--mv-tone-3)'
                    : activeX > META
                      ? 'var(--mv-tone-2)'
                      : 'var(--mv-tone-1)'
                }
                stroke="var(--mv-paper)"
                strokeWidth={2}
              />
              <SvgMath
                x={Math.max(PAD_L + 55, Math.min(W - PAD_R - 55, sx(activeX)))}
                y={Math.max(PAD_T + 14, sy(activeCost) - 18)}
                math={`(${activeX},\\ ${activeCost})`}
                tone={activeX < META ? 3 : activeX > META ? 2 : 1}
                fontSize={14}
                halo
                space={120}
              />
            </g>
          )}
        </svg>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Estoque atual <Formula math={`x = ${activeX}`} /> unidades (arraste o
            controle ou o próprio gráfico)
          </span>
          <input
            type="range"
            min={X_MIN}
            max={X_MAX}
            step={1}
            value={activeX}
            onChange={(e) => {
              stop();
              setManualX(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          onClick={() => {
            stop();
            setManualX(470);
          }}
        >
          Falta (x = 470)
        </button>
        <button
          type="button"
          onClick={() => {
            stop();
            setManualX(500);
          }}
        >
          Na meta (x = 500)
        </button>
        <button
          type="button"
          onClick={() => {
            stop();
            setManualX(520);
          }}
        >
          Sobra (x = 520)
        </button>
        <button
          type="button"
          onClick={() => {
            setManualX(null);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>

      <div className={shared.readout}>
        <p>
          <strong>Custo do desvio:</strong>{' '}
          <Formula
            math={`C(${activeX}) = 3\\,\\lvert ${activeX} - 500 \\rvert = ${activeCost}`}
          />{' '}
          (R$ {fmt(activeCost, 0)} por mês)
        </p>
        {hVal < 0 && (
          <p>
            <strong>Abaixo da meta (falta):</strong> acrescentar 1 unidade reduz
            o desvio em 1 e muda o custo à taxa{' '}
            <Formula
              math={`\\frac{C(500 + (${mathNumber(hVal, 0)})) - C(500)}{${mathNumber(hVal, 0)}} = -3`}
            />{' '}
            reais por unidade.
          </p>
        )}
        {hVal > 0 && (
          <p>
            <strong>Acima da meta (sobra):</strong> acrescentar 1 unidade aumenta
            o desvio em 1 e muda o custo à taxa{' '}
            <Formula
              math={`\\frac{C(500 + ${mathNumber(hVal, 0)}) - C(500)}{${mathNumber(hVal, 0)}} = +3`}
            />{' '}
            reais por unidade.
          </p>
        )}
        {hVal === 0 && (
          <p>
            <strong>Exatamente na meta:</strong> pela esquerda a taxa vale{' '}
            <Formula math="-3" />; pela direita vale <Formula math="+3" />. Os
            dois lados não concordam: <strong>não existe uma inclinação única</strong>{' '}
            em <Formula math="x = 500" />.
          </p>
        )}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
