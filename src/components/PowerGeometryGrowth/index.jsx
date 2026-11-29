import React, {useEffect, useRef, useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt, prefersReducedMotion} from '../mathviz/useAnimation';

const activeStyle = {
  borderColor: 'var(--mv-tone-1)',
  fontWeight: 600,
  background: 'var(--ifm-color-emphasis-200)',
};

export default function PowerGeometryGrowth({
  initialTab = 'square',
  caption,
}) {
  const [tab, setTab] = useState(initialTab);
  const [xVal, setXVal] = useState(initialTab === 'fractional' ? 2 : 2.5);
  const [hVal, setHVal] = useState(0.5);
  const [nExp, setNExp] = useState(3);
  const [fracCase, setFracCase] = useState('inv'); // 'inv' | 'sqrt'
  const [shrinking, setShrinking] = useState(false);
  const shrinkRaf = useRef(0);

  const {ref, t, playing, play, stop} = useAnimation({duration: 3.2});

  useEffect(() => () => cancelAnimationFrame(shrinkRaf.current), []);

  const stopShrink = () => {
    cancelAnimationFrame(shrinkRaf.current);
    setShrinking(false);
  };

  const animateShrinkH = () => {
    stop();
    cancelAnimationFrame(shrinkRaf.current);
    if (prefersReducedMotion()) {
      setHVal(0.02);
      return;
    }
    const hStart = 0.85;
    const hEnd = 0.02;
    const dur = 2.2;
    let start = null;
    setShrinking(true);
    setHVal(hStart);
    const step = (now) => {
      if (start === null) start = now;
      const p = Math.min((now - start) / 1000 / dur, 1);
      const eased = p * p * (3 - 2 * p);
      setHVal(Number((hStart + (hEnd - hStart) * eased).toFixed(3)));
      if (p < 1) {
        shrinkRaf.current = requestAnimationFrame(step);
      } else {
        setShrinking(false);
      }
    };
    shrinkRaf.current = requestAnimationFrame(step);
  };

  const sGrow = stage(t, 0, 1.2);
  const sDiv = stage(t, 1.0, 2.6);

  // -------------------------------------------------------------------------
  // ABA 1: x^2 (quadrado ganhando duas tiras xh e um cantinho h^2)
  const renderSquareTab = () => {
    const x = xVal;
    const h = hVal;
    const scaleSq = 36;
    const wx = x * scaleSq;
    const wh = h * scaleSq * (0.2 + 0.8 * sGrow);
    const sx = 46;
    const sy = 36;

    // Barras de divisao por h (escala fixa para ver h encolher de verdade)
    const barScale = 28; // max 2*3.5 + 1.0 = 8 -> 224 px
    const bx0 = 56;
    const wSingleX = x * barScale;
    const wTwoX = 2 * x * barScale;
    const wH = h * barScale;

    return (
      <>
        <div className={shared.plots}>
          <svg
            viewBox="0 0 270 245"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Quadrado de lado x ganhando duas tiras de área x vezes h e um canto de área h ao quadrado"
          >
            {/* Quadrado original x^2 */}
            <rect
              x={sx}
              y={sy}
              width={wx}
              height={wx}
              fill="var(--mv-tone-1)"
              fillOpacity={0.12}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.6}
            />
            {/* Tira direita x * h */}
            <rect
              x={sx + wx}
              y={sy}
              width={wh}
              height={wx}
              fill="var(--mv-tone-3)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.5}
              opacity={sGrow}
            />
            {/* Tira inferior x * h */}
            <rect
              x={sx}
              y={sy + wx}
              width={wx}
              height={wh}
              fill="var(--mv-tone-3)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.5}
              opacity={sGrow}
            />
            {/* Cantinho h^2 */}
            <rect
              x={sx + wx}
              y={sy + wx}
              width={wh}
              height={wh}
              fill="var(--mv-tone-2)"
              fillOpacity={0.45}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
              opacity={sGrow}
            />

            {/* Rotulos das dimensoes */}
            <SvgMath x={sx + wx / 2} y={19} math="x" fontSize={14} />
            <SvgMath
              x={sx + wx + Math.max(wh / 2, 9)}
              y={19}
              math="h"
              tone={3}
              fontSize={14}
              space={40}
            />
            <SvgMath x={sx - 10} y={sy + wx / 2} math="x" anchor="end" fontSize={14} space={34} />
            <SvgMath
              x={sx - 10}
              y={sy + wx + Math.max(wh / 2, 9)}
              math="h"
              anchor="end"
              tone={3}
              fontSize={14}
              space={34}
            />

            {/* Rotulos internos das pecas */}
            <SvgMath x={sx + wx / 2} y={sy + wx / 2} math="x^2" tone={1} fontSize={15} />
            {wh >= 22 && (
              <>
                <SvgMath x={sx + wx + wh / 2} y={sy + wx / 2} math="xh" tone={3} fontSize={13} />
                <SvgMath x={sx + wx / 2} y={sy + wx + wh / 2} math="xh" tone={3} fontSize={13} />
              </>
            )}
            <SvgMath
              x={sx + wx + wh + 8}
              y={sy + wx + Math.max(wh / 2, 6)}
              math="h^2"
              anchor="start"
              tone={2}
              fontSize={13}
              space={50}
            />
          </svg>

          <svg
            viewBox="0 0 350 245"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Resultado da divisão do aumento de área por h: duas tiras fixas somam 2x e o cantinho vira h"
          >
            <g opacity={sDiv}>
              <SvgMath
                x={175}
                y={18}
                math="\text{Aumento de área dividido por } h"
                fontSize={13}
                space={320}
              />

              {/* Barra 1: tira 1 / h = x */}
              <SvgMath x={bx0 - 8} y={58} math="\frac{xh}{h}" anchor="end" tone={3} fontSize={13} space={46} />
              <rect
                x={bx0}
                y={46}
                width={wSingleX}
                height={24}
                rx={3}
                fill="var(--mv-tone-3)"
                fillOpacity={0.28}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
              />
              <SvgMath x={bx0 + wSingleX / 2} y={58} math={`x = ${mathNumber(x, 2)}`} tone={3} fontSize={12.5} />

              {/* Barra 2: tira 2 / h = x */}
              <SvgMath x={bx0 - 8} y={96} math="\frac{xh}{h}" anchor="end" tone={3} fontSize={13} space={46} />
              <rect
                x={bx0}
                y={84}
                width={wSingleX}
                height={24}
                rx={3}
                fill="var(--mv-tone-3)"
                fillOpacity={0.28}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
              />
              <SvgMath x={bx0 + wSingleX / 2} y={96} math={`x = ${mathNumber(x, 2)}`} tone={3} fontSize={12.5} />

              {/* Barra 3: cantinho h^2 / h = h */}
              <SvgMath x={bx0 - 8} y={134} math="\frac{h^2}{h}" anchor="end" tone={2} fontSize={13} space={46} />
              <rect
                x={bx0}
                y={122}
                width={Math.max(wH, 2)}
                height={24}
                rx={2}
                fill="var(--mv-tone-2)"
                fillOpacity={0.45}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.5}
              />
              <SvgMath
                x={bx0 + Math.max(wH, 2) + 8}
                y={134}
                math={`h = ${mathNumber(h, 2)}`}
                anchor="start"
                tone={2}
                fontSize={12.5}
                space={120}
              />

              {/* Total: 2x + h e marca limite 2x */}
              <line
                x1={bx0 + wTwoX}
                y1={164}
                x2={bx0 + wTwoX}
                y2={213}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <rect
                x={bx0}
                y={174}
                width={wTwoX}
                height={26}
                fill="var(--mv-tone-3)"
                fillOpacity={0.32}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.6}
              />
              <rect
                x={bx0 + wTwoX}
                y={174}
                width={Math.max(wH, 1.5)}
                height={26}
                fill="var(--mv-tone-2)"
                fillOpacity={0.48}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.5}
              />
              <SvgMath x={bx0 + wTwoX / 2} y={187} math={`2x = ${mathNumber(2 * x, 2)}`} tone={3} fontSize={13} />
              <SvgMath
                x={bx0 + wTwoX}
                y={228}
                math={`\\text{limite } (h \\to 0):\\ 2x = ${mathNumber(2 * x, 2)}`}
                tone={3}
                fontSize={12.5}
                space={250}
              />
            </g>
          </svg>
        </div>

        <div className={shared.controls}>
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>
                Lado original: <strong>x = {fmt(x, 2)}</strong>
              </span>
              <input
                type="range"
                min="1"
                max="3.4"
                step="0.1"
                value={x}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setXVal(Number(e.target.value));
                }}
              />
            </label>
            <label className={shared.control}>
              <span>
                Acréscimo: <strong>h = {fmt(h, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.02"
                max="1.0"
                step="0.02"
                value={h}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setHVal(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>

        <div className={shared.readout}>
          <div className={shared.formula}>
            <Formula
              math={`\\frac{(x+h)^2 - x^2}{h} = \\frac{2xh + h^2}{h} = 2x + h = ${mathNumber(2 * x, 2)} + ${mathNumber(h, 2)} = ${mathNumber(2 * x + h, 2)}`}
            />
          </div>
          <p className={shared.hint}>
            As duas tiras <Formula math="xh" /> viram <Formula math="2x" /> e não dependem mais de <Formula math="h" />. O cantinho <Formula math="h^2" /> perde só um <Formula math="h" /> na divisão, sobra <Formula math="h" />, e some quando <Formula math="h \to 0" />.
          </p>
        </div>
      </>
    );
  };

  // -------------------------------------------------------------------------
  // ABA 2: x^3 (3 placas do cubo) e x^n para n = 2, 3, 4
  const renderCubeTab = () => {
    const x = Math.min(xVal, 2.6);
    const h = Math.min(hVal, 0.8);
    const n = nExp;
    const surv = n * Math.pow(x, n - 1);
    const totalDiffQuot = (Math.pow(x + h, n) - Math.pow(x, n)) / h;
    const rest = Math.max(0, totalDiffQuot - surv);

    // Escala fixa usando hMax = 0.8 para a barra laranja encolher sem reescalar
    const maxQuotAt08 = (Math.pow(x + 0.8, n) - Math.pow(x, n)) / 0.8;
    const barScale = 215 / Math.max(maxQuotAt08, 1);
    const bx0 = 64;
    const wSurv = surv * barScale;
    const wRest = rest * barScale;

    const survTermTex =
      n === 2 ? '2xh' : n === 3 ? '3x^2h' : '4x^3h';
    const survDivTex =
      n === 2 ? '2x' : n === 3 ? '3x^2' : '4x^3';
    const restTermTex =
      n === 2 ? 'h^2' : n === 3 ? '3xh^2 + h^3' : '6x^2h^2 + 4xh^3 + h^4';
    const restDivTex =
      n === 2 ? 'h' : n === 3 ? '3xh + h^2' : '6x^2h + 4xh^2 + h^3';

    // Desenho do cubo com 3 placas destacadas para n = 3
    const renderCubeSvg = () => {
      const a = 78;
      const dx = 30;
      const dy = -20;
      const th = Math.max(7, 24 * (h / 0.8)) * sGrow;
      const gap = 8 * sGrow;
      const cx0 = 68;
      const cy0 = 188;

      const poly = (pts) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

      // Cubo base x^3
      const f0 = [cx0, cy0];
      const f1 = [cx0 + a, cy0];
      const f2 = [cx0 + a, cy0 - a];
      const f3 = [cx0, cy0 - a];
      const b1 = [cx0 + a + dx, cy0 + dy];
      const b2 = [cx0 + a + dx, cy0 - a + dy];
      const b3 = [cx0 + dx, cy0 - a + dy];

      // Placa superior (sobe por gap)
      const topShift = -gap;
      const tp0 = [f3[0], f3[1] + topShift];
      const tp1 = [f2[0], f2[1] + topShift];
      const tp2 = [b2[0], b2[1] + topShift];
      const tp3 = [b3[0], b3[1] + topShift];

      // Placa direita (desloca para a direita por gap)
      const rShift = gap;
      const rp0 = [f1[0] + rShift, f1[1]];
      const rp1 = [f1[0] + rShift + th, f1[1]];
      const rp2 = [f2[0] + rShift + th, f2[1]];
      const rp3 = [f2[0] + rShift, f2[1]];
      const rpBack1 = [b1[0] + rShift + th, b1[1]];
      const rpBack2 = [b2[0] + rShift + th, b2[1]];
      const rpBack3 = [b2[0] + rShift, b2[1]];

      // Placa frontal (desloca para frente-baixo-esq)
      const fxS = -gap * 0.6;
      const fyS = gap * 0.5;
      const fp0 = [f0[0] + fxS, f0[1] + fyS + th * 0.35];
      const fp1 = [f1[0] + fxS, f1[1] + fyS + th * 0.35];
      const fp2 = [f2[0] + fxS, f2[1] + fyS + th * 0.35];
      const fp3 = [f3[0] + fxS, f3[1] + fyS + th * 0.35];

      return (
        <svg
          viewBox="0 0 280 245"
          style={{width: '100%', height: 'auto', display: 'block'}}
          role="img"
          aria-label="Cubo de aresta x ganhando três placas rasas de volume x ao quadrado vezes h, além de barras com h ao quadrado e um cubinho h ao cubo"
        >
          {/* Cubo base x^3 */}
          <polygon
            points={poly([f3, f2, b2, b3])}
            fill="var(--mv-tone-1)"
            fillOpacity={0.12}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.3}
          />
          <polygon
            points={poly([f1, b1, b2, f2])}
            fill="var(--mv-tone-1)"
            fillOpacity={0.18}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.3}
          />
          <polygon
            points={poly([f0, f1, f2, f3])}
            fill="var(--mv-tone-1)"
            fillOpacity={0.1}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.4}
          />
          <SvgMath x={cx0 + a / 2} y={cy0 - a / 2} math="x^3" tone={1} fontSize={14} />

          {/* Placa de topo x^2 h (tom 3) */}
          <g opacity={sGrow}>
            <polygon
              points={poly([tp0, tp1, [tp1[0], tp1[1] - th], [tp0[0], tp0[1] - th]])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.32}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />
            <polygon
              points={poly([tp1, tp2, [tp2[0], tp2[1] - th], [tp1[0], tp1[1] - th]])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.42}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />
            <polygon
              points={poly([
                [tp0[0], tp0[1] - th],
                [tp1[0], tp1[1] - th],
                [tp2[0], tp2[1] - th],
                [tp3[0], tp3[1] - th],
              ])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.25}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />

            {/* Placa direita x^2 h (tom 3) */}
            <polygon
              points={poly([rp0, rp1, rp2, rp3])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.32}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />
            <polygon
              points={poly([rp1, rpBack1, rpBack2, rp2])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.42}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />
            <polygon
              points={poly([rp3, rp2, rpBack2, rpBack3])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.25}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
            />

            {/* Placa frontal x^2 h (tom 3) */}
            <polygon
              points={poly([fp0, fp1, fp2, fp3])}
              fill="var(--mv-tone-3)"
              fillOpacity={0.22}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.4}
              strokeDasharray="4 2"
            />

            {/* Cubinho canto superior direito traseiro h^3 + barras (tom 2) */}
            <rect
              x={rpBack2[0] + 4}
              y={tp2[1] - th - 14}
              width={Math.max(th * 0.85, 7)}
              height={Math.max(th * 0.85, 7)}
              fill="var(--mv-tone-2)"
              fillOpacity={0.5}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.3}
            />
          </g>

          <SvgMath
            x={140}
            y={22}
            math="3\text{ placas rasas: } 3x^2h"
            tone={3}
            fontSize={13}
            space={260}
          />
          <SvgMath
            x={140}
            y={226}
            math="\text{sobras finas: } 3xh^2 + h^3"
            tone={2}
            fontSize={12.5}
            space={260}
          />
        </svg>
      );
    };

    // Desenho dos n cartoes de escolha de um unico h entre os n fatores (x + h)
    const renderFactorChoicesSvg = () => {
      const rowH = 38;
      const startY = n === 2 ? 78 : 48;
      const cardW = 36;
      const startX = n === 2 ? 52 : 24;

      return (
        <svg
          viewBox="0 0 280 245"
          style={{width: '100%', height: 'auto', display: 'block'}}
          role="img"
          aria-label={`Contagem das ${n} escolhas de um único fator h entre ${n} parênteses (x + h)`}
        >
          <SvgMath
            x={140}
            y={20}
            math={`\\text{Escolhendo um só } h \\text{ em } (x+h)^{${n}}`}
            fontSize={13}
            space={270}
          />
          {Array.from({length: n}, (_, rowIdx) => {
            const cy = startY + rowIdx * rowH;
            return (
              <g key={rowIdx} opacity={sGrow}>
                {Array.from({length: n}, (__, colIdx) => {
                  const isH = colIdx === rowIdx;
                  const cx = startX + colIdx * (cardW + 6);
                  return (
                    <g key={colIdx}>
                      <rect
                        x={cx}
                        y={cy}
                        width={cardW}
                        height={26}
                        rx={4}
                        fill={isH ? 'var(--mv-tone-3)' : 'var(--mv-tone-1)'}
                        fillOpacity={isH ? 0.32 : 0.1}
                        stroke={isH ? 'var(--mv-tone-3)' : 'var(--mv-tone-1)'}
                        strokeWidth={1.4}
                      />
                      <SvgMath
                        x={cx + cardW / 2}
                        y={cy + 13}
                        math={isH ? 'h' : 'x'}
                        tone={isH ? 3 : 1}
                        fontSize={13}
                      />
                    </g>
                  );
                })}
                <SvgMath
                  x={startX + n * (cardW + 6) + 6}
                  y={cy + 13}
                  math={`= x^{${n - 1}}h`}
                  anchor="start"
                  tone={3}
                  fontSize={13}
                  space={85}
                />
              </g>
            );
          })}
          <SvgMath
            x={140}
            y={222}
            math={`${n}\\text{ escolhas iguais } \\implies ${survTermTex}`}
            tone={3}
            fontSize={13}
            space={265}
          />
        </svg>
      );
    };

    return (
      <>
        <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
          {[2, 3, 4].map((val) => (
            <button
              key={val}
              type="button"
              style={n === val ? activeStyle : undefined}
              onClick={() => {
                stop();
                stopShrink();
                setNExp(val);
              }}
            >
              {val === 3 ? 'n = 3 (cubo)' : `n = ${val}`}
            </button>
          ))}
        </div>

        <div className={shared.plots}>
          {n === 3 ? renderCubeSvg() : renderFactorChoicesSvg()}

          <svg
            viewBox="0 0 340 245"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Comparação entre a parcela fixa que perdeu seu único h e as parcelas com sobras de h"
          >
            <g opacity={sDiv}>
              <SvgMath
                x={170}
                y={20}
                math={`\\text{Parcelas de } \\frac{(x+h)^{${n}} - x^{${n}}}{h}`}
                fontSize={13}
                space={320}
              />

              {/* Parcela sobrevivente */}
              <SvgMath x={bx0 - 8} y={76} math={survDivTex} anchor="end" tone={3} fontSize={13.5} space={56} />
              <rect
                x={bx0}
                y={62}
                width={Math.max(wSurv, 3)}
                height={28}
                rx={3}
                fill="var(--mv-tone-3)"
                fillOpacity={0.32}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.6}
              />
              <SvgMath
                x={bx0 + Math.max(wSurv, 3) + 7}
                y={76}
                math={`${mathNumber(surv, 2)}\\text{ (fixo)}`}
                anchor="start"
                tone={3}
                fontSize={12.5}
                space={110}
              />

              {/* Parcelas com h que somem */}
              <SvgMath x={bx0 - 8} y={128} math="\text{resto}" anchor="end" tone={2} fontSize={12.5} space={56} />
              <rect
                x={bx0}
                y={114}
                width={Math.max(wRest, 2)}
                height={28}
                rx={3}
                fill="var(--mv-tone-2)"
                fillOpacity={0.45}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.5}
              />
              <SvgMath
                x={bx0 + Math.max(wRest, 2) + 7}
                y={128}
                math={`+${mathNumber(rest, 3)}`}
                anchor="start"
                tone={2}
                fontSize={12.5}
                space={110}
              />

              {/* Soma total */}
              <line
                x1={bx0 + wSurv}
                y1={162}
                x2={bx0 + wSurv}
                y2={216}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <rect
                x={bx0}
                y={170}
                width={Math.max(wSurv, 3)}
                height={26}
                fill="var(--mv-tone-3)"
                fillOpacity={0.32}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
              />
              <rect
                x={bx0 + Math.max(wSurv, 3)}
                y={170}
                width={Math.max(wRest, 1.5)}
                height={26}
                fill="var(--mv-tone-2)"
                fillOpacity={0.48}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.4}
              />
              <SvgMath
                x={170}
                y={228}
                math={`\\text{em } h \\to 0\\text{ sobra só } ${survDivTex} = ${mathNumber(surv, 2)}`}
                tone={3}
                fontSize={12.5}
                space={310}
              />
            </g>
          </svg>
        </div>

        <div className={shared.controls}>
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>
                Valor de base: <strong>x = {fmt(x, 2)}</strong>
              </span>
              <input
                type="range"
                min="1"
                max="2.6"
                step="0.1"
                value={x}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setXVal(Number(e.target.value));
                }}
              />
            </label>
            <label className={shared.control}>
              <span>
                Acréscimo: <strong>h = {fmt(h, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.02"
                max="0.8"
                step="0.02"
                value={h}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setHVal(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>

        <div className={shared.readout}>
          <div className={shared.formula}>
            <Formula
              math={`\\frac{(x+h)^{${n}} - x^{${n}}}{h} = \\frac{${survTermTex} + (${restTermTex})}{h} = \\underbrace{${survDivTex}}_{\\text{sem } h} + \\underbrace{(${restDivTex})}_{\\text{tem } h \\to 0}`}
            />
          </div>
        </div>
      </>
    );
  };

  // -------------------------------------------------------------------------
  // ABA 3: Expoentes negativos e fracionarios (1/x = x^-1 e sqrt(x) = x^(1/2))
  const renderFractionalTab = () => {
    const x = Math.max(0.6, Math.min(xVal, 3.4));
    const h = Math.min(hVal, 0.8);
    const isInv = fracCase === 'inv';

    const fn = (u) => (isInv ? 1 / u : Math.sqrt(u));
    const dfn = (u) => (isInv ? -1 / (u * u) : 1 / (2 * Math.sqrt(u)));

    const y0 = fn(x);
    const y1 = fn(x + h);
    const secSlope = (y1 - y0) / h;
    const tanSlope = dfn(x);

    const padL = 44;
    const padR = 16;
    const padT = 18;
    const padB = 32;
    const plotW = 340 - padL - padR; // 280
    const plotH = 240 - padT - padB; // 190
    const xMax = 4.5;
    const yMax = 2.4;

    const px = (u) => padL + (u / xMax) * plotW;
    const py = (v) => padT + ((yMax - v) / yMax) * plotH;

    const uStart = isInv ? 0.42 : 0;
    const pts = [];
    for (let i = 0; i <= 80; i += 1) {
      const u = uStart + ((xMax - uStart) * i) / 80;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px(u).toFixed(2)} ${py(fn(u)).toFixed(2)}`);
    }

    const span = 1.25;
    const uA = Math.max(0.25, x - span);
    const uB = Math.min(4.4, x + span);

    return (
      <>
        <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
          <button
            type="button"
            style={isInv ? activeStyle : undefined}
            onClick={() => {
              stop();
              stopShrink();
              setFracCase('inv');
            }}
          >
            Inverso: 1/x = x⁻¹
          </button>
          <button
            type="button"
            style={!isInv ? activeStyle : undefined}
            onClick={() => {
              stop();
              stopShrink();
              setFracCase('sqrt');
            }}
          >
            Raiz: √x = x¹/²
          </button>
        </div>

        <div className={shared.plots}>
          <svg
            viewBox="0 0 280 240"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Três passos mostrando que reescrever como potência e aplicar r vezes x elevado a r menos 1 produz o mesmo resultado da lição 9.7"
          >
            {/* Cartao 1 */}
            <rect
              x={16}
              y={18}
              width={248}
              height={52}
              rx={6}
              fill="var(--mv-tone-1)"
              fillOpacity={0.1}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.4}
            />
            <SvgMath
              x={140}
              y={44}
              math={
                isInv
                  ? '1.\\ \\frac{1}{x} = x^{-1}\\quad (r = -1)'
                  : '1.\\ \\sqrt{x} = x^{1/2}\\quad \\left(r = \\tfrac{1}{2}\\right)'
              }
              fontSize={13.5}
              space={236}
            />

            {/* Cartao 2 */}
            <g opacity={sGrow}>
              <rect
                x={16}
                y={92}
                width={248}
                height={56}
                rx={6}
                fill="var(--mv-tone-3)"
                fillOpacity={0.16}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.5}
              />
              <SvgMath
                x={140}
                y={120}
                math={
                  isInv
                    ? '2.\\ (-1)x^{-1-1} = -1x^{-2}'
                    : '2.\\ \\tfrac{1}{2}x^{1/2 - 1} = \\tfrac{1}{2}x^{-1/2}'
                }
                tone={3}
                fontSize={13.5}
                space={236}
              />
            </g>

            {/* Cartao 3 */}
            <g opacity={sDiv}>
              <rect
                x={16}
                y={170}
                width={248}
                height={54}
                rx={6}
                fill="var(--mv-tone-1)"
                fillOpacity={0.14}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.5}
              />
              <SvgMath
                x={140}
                y={197}
                math={
                  isInv
                    ? '3.\\ -\\frac{1}{x^2}\\text{ (bate com 9.7!)}'
                    : '3.\\ \\frac{1}{2\\sqrt{x}}\\text{ (bate com 9.7!)}'
                }
                tone={1}
                fontSize={13.5}
                space={236}
              />
            </g>
          </svg>

          <svg
            viewBox="0 0 340 240"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Gráfico comparando a reta secante com a reta tangente dada pela regra da potência"
          >
            {[0.5, 1, 1.5, 2].map((gv) => (
              <line
                key={gv}
                x1={padL}
                y1={py(gv)}
                x2={340 - padR}
                y2={py(gv)}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}
            {[1, 2, 3, 4].map((gx) => (
              <line
                key={gx}
                x1={px(gx)}
                y1={padT}
                x2={px(gx)}
                y2={py(0)}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}

            <line
              x1={padL}
              y1={py(0)}
              x2={340 - padR}
              y2={py(0)}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />
            <line
              x1={padL}
              y1={py(0)}
              x2={padL}
              y2={padT}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />

            {[1, 2, 3, 4].map((gx) => (
              <SvgMath key={gx} x={px(gx)} y={py(0) + 16} math={String(gx)} fontSize={12} />
            ))}
            {[1, 2].map((gv) => (
              <SvgMath key={gv} x={padL - 6} y={py(gv)} math={String(gv)} anchor="end" fontSize={12} space={34} />
            ))}

            <path d={pts.join(' ')} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2.4} />

            {/* Secante (tom 2) */}
            <line
              x1={px(uA)}
              y1={py(y0 + secSlope * (uA - x))}
              x2={px(uB)}
              y2={py(y0 + secSlope * (uB - x))}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.8}
              strokeDasharray="5 3"
              opacity={sGrow}
            />

            {/* Tangente da regra r x^(r-1) (tom 3) */}
            <line
              x1={px(uA)}
              y1={py(y0 + tanSlope * (uA - x))}
              x2={px(uB)}
              y2={py(y0 + tanSlope * (uB - x))}
              stroke="var(--mv-tone-3)"
              strokeWidth={2.2}
              opacity={sDiv}
            />

            <circle cx={px(x)} cy={py(y0)} r={4.5} fill="var(--mv-tone-3)" />
            <circle cx={px(x + h)} cy={py(y1)} r={4} fill="var(--mv-tone-2)" opacity={sGrow} />

            {/* Na raiz, a curva sobe para o canto de cima: os rótulos descem para não cobri-la */}
            <SvgMath
              x={326}
              y={isInv ? 34 : 172}
              math={`r x^{r-1} = ${mathNumber(tanSlope, 3)}`}
              anchor="end"
              tone={3}
              fontSize={12.5}
              space={180}
              halo
            />
            <SvgMath
              x={326}
              y={isInv ? 56 : 194}
              math={`\\text{secante} = ${mathNumber(secSlope, 3)}`}
              anchor="end"
              tone={2}
              fontSize={12.5}
              space={180}
              halo
            />
          </svg>
        </div>

        <div className={shared.controls}>
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>
                Ponto: <strong>x = {fmt(x, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.6"
                max="3.4"
                step="0.1"
                value={x}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setXVal(Number(e.target.value));
                }}
              />
            </label>
            <label className={shared.control}>
              <span>
                Passo da secante: <strong>h = {fmt(h, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.02"
                max="0.8"
                step="0.02"
                value={h}
                onChange={(e) => {
                  stop();
                  stopShrink();
                  setHVal(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>

        <div className={shared.readout}>
          <div className={shared.formula}>
            <Formula
              math={
                isInv
                  ? `\\left(x^{-1}\\right)' = -1x^{-2} = -\\frac{1}{x^2} \\implies f'(${mathNumber(x, 2)}) = ${mathNumber(tanSlope, 4)}`
                  : `\\left(x^{1/2}\\right)' = \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}} \\implies f'(${mathNumber(x, 2)}) = ${mathNumber(tanSlope, 4)}`
              }
            />
          </div>
        </div>
      </>
    );
  };

  return (
    <div className={shared.wrapper} data-explorer="power-geometry-growth">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.85rem'}}>
        <button
          type="button"
          style={tab === 'square' ? activeStyle : undefined}
          onClick={() => {
            stop();
            stopShrink();
            setTab('square');
          }}
        >
          1. Quadrado (x²)
        </button>
        <button
          type="button"
          style={tab === 'cube' ? activeStyle : undefined}
          onClick={() => {
            stop();
            stopShrink();
            setTab('cube');
          }}
        >
          2. Cubo (x³) e potência xⁿ
        </button>
        <button
          type="button"
          style={tab === 'fractional' ? activeStyle : undefined}
          onClick={() => {
            stop();
            stopShrink();
            setTab('fractional');
          }}
        >
          3. Negativos e raízes
        </button>
      </div>

      <figure ref={ref} style={{margin: 0}}>
        {tab === 'square' && renderSquareTab()}
        {tab === 'cube' && renderCubeTab()}
        {tab === 'fractional' && renderFractionalTab()}
      </figure>

      <div className={shared.buttons}>
        <button type="button" onClick={animateShrinkH} disabled={shrinking}>
          Encolher h → 0
        </button>
        <button
          type="button"
          onClick={() => {
            stopShrink();
            setHVal(0.5);
            play();
          }}
          disabled={playing}
        >
          Ver de novo
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
