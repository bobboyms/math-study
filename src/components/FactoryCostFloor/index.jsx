import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Custo medio por peca na fabrica: C(x) = 2400/x + 18 (licao 9.4).
// A esquerda, o grafico de C(x) se aproximando da assintota horizontal y = 18.
// A direita, uma peca decomposta em duas barras empilhadas: R$ 18 fixos de
// material (base verde) mais a fatia 2400/x do custo fixo diluido (laranja),
// que murcha conforme o lote x cresce.

const PRESETS = [10, 50, 200, 1000, 10000];
const FIXED_LOT = 2400;
const MAT_UNIT = 18;

const costOf = (x) => FIXED_LOT / x + MAT_UNIT;

const fmtInt = (n) => {
  const s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

const fmtIntTex = (n) => {
  const s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
};

const fmtMoney = (v) => v.toFixed(2).replace('.', ',');
const fmtMoneyTex = (v) => v.toFixed(2).replace('.', '{,}');

export default function FactoryCostFloor({
  mode = 'motivate',
  initialX,
  caption,
}) {
  const defaultX = initialX ?? (mode === 'solved' ? 1000 : 200);
  const [xSel, setXSel] = useState(defaultX);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.4;
  const {ref, t, play, playing} = useAnimation({duration});

  // Na animacao, x cresce em escala logaritmica de 10 ate o alvo.
  const targetX = xSel <= 10 ? 1000 : xSel;
  const k = playing ? ease(Math.max(0, t - 0.15) / (duration - 0.15)) : 1;
  const xRaw = playing ? 10 * (targetX / 10) ** k : xSel;
  const xNow = Math.max(10, Math.round(xRaw));

  const sliceNow = FIXED_LOT / xNow;
  const totalNow = MAT_UNIT + sliceNow;

  // Slider logaritmico: s em [0, 1000] mapeia 10 .. 10000
  const sliderVal = Math.round((Math.log10(xNow / 10) / 3) * 1000);
  const onSlider = (e) => {
    const s = Number(e.target.value);
    const val = Math.round(10 * 1000 ** (s / 1000));
    setXSel(val);
  };

  // -------------------------------------------------------------------------
  // Grafico esquerdo
  const GW = 345;
  const GH = 232;
  const padL = 48;
  const padR = 22;
  const padT = 26;
  const padB = 34;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;

  const xMax = xNow <= 220 ? 250 : xNow <= 1100 ? 1150 : 10800;
  const yMax = Math.max(72, totalNow * 1.12);

  const X = (x) => padL + (x / xMax) * plotW;
  const Y = (y) => padT + ((yMax - y) / yMax) * plotH;

  // Amostragem densa perto de x = 0 para a curva subir suave ate o topo
  const curvePts = [];
  const xStart = Math.max(0.5, FIXED_LOT / (yMax * 1.15));
  const N = 140;
  for (let i = 0; i <= N; i += 1) {
    const u = i / N;
    // Concentra pontos no inicio com u^2
    const xv = xStart + (xMax - xStart) * (u * u);
    const yv = Math.min(yMax * 1.08, costOf(xv));
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${X(xv).toFixed(1)} ${Y(yv).toFixed(1)}`);
  }
  const curvePath = curvePts.join(' ');

  const xTicks =
    xMax <= 260
      ? [50, 100, 150, 200]
      : xMax <= 1200
        ? [250, 500, 750, 1000]
        : [2500, 5000, 7500, 10000];

  const yTicks = yMax <= 90 ? [18, 40, 60] : yMax <= 160 ? [18, 60, 120] : [18, 100, 200];

  // -------------------------------------------------------------------------
  // Barra empilhada direita (1 peca)
  const BW = 255;
  const BH = 232;
  const bTop = 30;
  const bBot = BH - 34;
  const bAvail = bBot - bTop;
  const barMax = Math.max(40, totalNow * 1.12);

  const hMat = (MAT_UNIT / barMax) * bAvail;
  const hSliceRaw = (sliceNow / barMax) * bAvail;
  const hSlice = sliceNow > 0 ? Math.max(2.2, hSliceRaw) : 0;

  const barX = 24;
  const barW = 68;
  const yBase = bBot;
  const yMatTop = yBase - hMat;
  const ySliceTop = Math.max(bTop, yMatTop - hSlice);

  // Posicoes verticais dos rotulos da direita sem colisao
  const labelMatY = Math.min(bBot - 10, yBase - hMat / 2);
  const rawSliceLabelY = (ySliceTop + yMatTop) / 2;
  const labelSliceY = Math.min(rawSliceLabelY, labelMatY - 28);

  return (
    <div className={shared.wrapper} data-explorer="factory-cost-floor">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Custo médio por peça na fábrica: gráfico e composição por peça"
      >
        <div className={styles.row}>
          <svg
            className={styles.plotSvg}
            viewBox={`0 0 ${GW} ${GH}`}
            role="img"
            aria-label="Gráfico do custo médio C(x) aproximando-se da reta horizontal y = 18"
          >
            <defs>
              <clipPath id={`fc-clip-${uid}`}>
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {xTicks.map((xt) => (
              <line
                key={`gx-${xt}`}
                x1={X(xt)}
                y1={padT}
                x2={X(xt)}
                y2={padT + plotH}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {yTicks.map((yt) => (
              <line
                key={`gy-${yt}`}
                x1={padL}
                y1={Y(yt)}
                x2={padL + plotW}
                y2={Y(yt)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            {/* Assintota horizontal y = 18 */}
            <line
              x1={padL}
              y1={Y(MAT_UNIT)}
              x2={padL + plotW}
              y2={Y(MAT_UNIT)}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.8}
              strokeDasharray="6 4"
            />

            {mode === 'solved' && (
              <line
                x1={padL}
                y1={padT}
                x2={padL}
                y2={padT + plotH}
                stroke="var(--mv-tone-2)"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
            )}

            {/* Eixos */}
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL + plotW + 6}
              y2={padT + plotH}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL}
              y2={padT - 6}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />

            {xTicks.map((xt) => (
              <SvgMath
                key={`tx-${xt}`}
                x={X(xt)}
                y={padT + plotH + 16}
                math={xt >= 1000 ? `${xt / 1000}\\text{k}` : String(xt)}
                fontSize={11}
              />
            ))}
            {yTicks.map((yt) => (
              <SvgMath
                key={`ty-${yt}`}
                x={padL - 7}
                y={Y(yt)}
                math={String(yt)}
                fontSize={11}
                anchor="end"
                tone={yt === MAT_UNIT ? 3 : undefined}
              />
            ))}

            <SvgMath x={padL + plotW + 2} y={padT + plotH - 12} math="x" fontSize={13} anchor="end" halo />
            <SvgMath x={padL + 8} y={13} math="C(x)" fontSize={12} anchor="start" />

            <g clipPath={`url(#fc-clip-${uid})`}>
              <path
                d={curvePath}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {/* Segmento da fatia 2400/x acima do piso 18 */}
              <line
                x1={X(xNow)}
                y1={Y(MAT_UNIT)}
                x2={X(xNow)}
                y2={Y(totalNow)}
                stroke="var(--mv-tone-2)"
                strokeWidth={2.4}
              />
            </g>

            <circle
              cx={X(xNow)}
              cy={Y(totalNow)}
              r={5}
              fill="var(--mv-tone-1)"
              stroke="var(--mv-paper)"
              strokeWidth={1.5}
            />

            {yMax <= 120 && (
              <SvgMath
                x={padL + plotW - 6}
                y={Y(MAT_UNIT) + 14}
                math={'\\text{piso } y = 18'}
                fontSize={11}
                tone={3}
                anchor="end"
                halo
              />
            )}
          </svg>

          <svg
            className={styles.barSvg}
            viewBox={`0 0 ${BW} ${BH}`}
            role="img"
            aria-label="Composição do custo de 1 peça: 18 reais de material mais a fatia do custo fixo"
          >
            <SvgMath
              x={BW / 2}
              y={13}
              math={`\\text{1 peça no lote de } ${fmtIntTex(xNow)}`}
              fontSize={12}
            />

            {/* Linha de base */}
            <line
              x1={barX - 8}
              y1={yBase}
              x2={barX + barW + 12}
              y2={yBase}
              stroke="var(--ifm-color-emphasis-500)"
              strokeWidth={1.3}
            />

            {/* Linha tracejada do piso 18 */}
            <line
              x1={barX - 6}
              y1={yMatTop}
              x2={barX + barW + 14}
              y2={yMatTop}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />

            {/* Bloco fixo: material R$ 18 */}
            <rect
              x={barX}
              y={yMatTop}
              width={barW}
              height={hMat}
              rx={3}
              fill="var(--mv-tone-3)"
              fillOpacity={0.22}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.6}
            />

            {/* Fatia que murcha: 2400/x */}
            <rect
              x={barX}
              y={ySliceTop}
              width={barW}
              height={yMatTop - ySliceTop}
              rx={2}
              fill="var(--mv-tone-2)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.6}
            />

            {/* Total acima da barra */}
            <SvgMath
              x={barX + barW / 2}
              y={Math.max(28, ySliceTop - 11)}
              math={`\\text{R\\$ } ${fmtMoneyTex(totalNow)}`}
              fontSize={12}
              tone={1}
              halo
            />

            {/* Rotulos laterais com linhas-guia discretas */}
            <line
              x1={barX + barW + 3}
              y1={(ySliceTop + yMatTop) / 2}
              x2={barX + barW + 14}
              y2={labelSliceY}
              stroke="var(--mv-tone-2)"
              strokeWidth={1}
            />
            <SvgMath
              x={barX + barW + 18}
              y={labelSliceY}
              math={`+\\text{R\\$ } ${fmtMoneyTex(sliceNow)}\\text{ (fixo)}`}
              fontSize={11.5}
              tone={2}
              anchor="start"
              space={BW - (barX + barW + 18)}
            />

            <line
              x1={barX + barW + 3}
              y1={yBase - hMat / 2}
              x2={barX + barW + 14}
              y2={labelMatY}
              stroke="var(--mv-tone-3)"
              strokeWidth={1}
            />
            <SvgMath
              x={barX + barW + 18}
              y={labelMatY}
              math={'\\text{R\\$ } 18{,}00\\text{ (material)}'}
              fontSize={11.5}
              tone={3}
              anchor="start"
              space={BW - (barX + barW + 18)}
            />
          </svg>
        </div>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Produção do lote: <strong>x = {fmtInt(xNow)} peças</strong>
          </span>
          <input
            type="range"
            min={0}
            max={1000}
            step={1}
            value={sliderVal}
            disabled={playing}
            onChange={onSlider}
            aria-label="Tamanho do lote x"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`C(${fmtIntTex(xNow)}) = \\frac{2400}{${fmtIntTex(xNow)}} + 18 = ${fmtMoneyTex(sliceNow)} + 18 = \\text{R\\$ } ${fmtMoneyTex(totalNow)}`}
          />
        </p>
        {mode === 'solved' ? (
          <p>
            <span className={styles.tone3}>Piso (assíntota horizontal):</span>{' '}
            <Formula math={'\\lim_{x \\to +\\infty} \\left(\\frac{2400}{x} + 18\\right) = 0 + 18 = 18'} />. A fatia{' '}
            <span className={styles.tone2}>R$ {fmtMoney(sliceNow)}</span> fica tão pequena quanto se queira, mas é
            sempre positiva: o custo por peça nunca desce a exatamente R$ 18,00.
          </p>
        ) : (
          <p>
            Com <strong>{fmtInt(xNow)} peças</strong>, os R$ 2.400 fixos viram{' '}
            <span className={styles.tone2}>R$ {fmtMoney(sliceNow)} por peça</span>, somados aos{' '}
            <span className={styles.tone3}>R$ 18,00 de material</span>. Quanto maior o lote, mais fina fica a fatia
            laranja, sem nunca zerar.
          </p>
        )}
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            className={!playing && xNow === p ? styles.active : undefined}
            aria-pressed={!playing && xNow === p}
            disabled={playing}
            onClick={() => setXSel(p)}
          >
            {fmtInt(p)} peças
          </button>
        ))}
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            if (xSel <= 10) setXSel(1000);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
