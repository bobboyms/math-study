import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const P0 = 20;
const DP_RATE = 2;
const Q0 = 300;
const DQ_RATE = 30;

export default function SubscriptionRevenueMotivator({
  initialMonths = 1,
  caption,
}) {
  const [months, setMonths] = useState(initialMonths);
  const [naiveFocus, setNaiveFocus] = useState(false);
  const {ref, t, play} = useAnimation({duration: 3.2});

  const grow = stage(t, 0.2, 2.0);
  const barsProg = stage(t, 1.5, 3.0);

  const dp = DP_RATE * months;
  const dq = DQ_RATE * months;
  const baseRev = P0 * Q0;
  const stripNewSubs = P0 * dq;
  const stripPriceUp = dp * Q0;
  const corner = dp * dq;
  const trueGain = stripNewSubs + stripPriceUp + corner;
  const avgRate = trueGain / months;
  const missedGain = stripNewSubs + stripPriceUp;

  // Geometria do retângulo p × q
  const x0 = 106;
  const y0 = 46;
  const w0 = 216;
  const h0 = 138;

  const dwFull = Math.max(10, (dq / Q0) * w0);
  const dhFull = Math.max(9, (dp / P0) * h0);
  const dw = dwFull * grow;
  const dh = dhFull * grow;

  // Barras comparativas na mesma escala para o intervalo escolhido
  const barX = 180;
  const barMaxW = 236;
  const wStrip1 = (stripNewSubs / trueGain) * barMaxW * barsProg;
  const wStrip2 = (stripPriceUp / trueGain) * barMaxW * barsProg;
  const wCorner = Math.max(2.5, (corner / trueGain) * barMaxW * barsProg);
  const wTrueTotal = wStrip1 + wStrip2 + wCorner;
  const wNaive = Math.max(2.5, (corner / trueGain) * barMaxW * barsProg);

  const rightCalloutX = x0 + w0 + dwFull + 14;
  const bottomCalloutY = y0 + h0 + dhFull + 24;
  const cornerCalloutY = y0 + h0 + Math.max(dhFull / 2, 8) + 8;

  return (
    <div
      className={shared.wrapper}
      data-explorer="subscription-revenue-motivator"
    >
      <figure ref={ref}>
        <svg
          viewBox="0 0 564 374"
          width="100%"
          style={{
            maxWidth: '564px',
            height: 'auto',
            display: 'block',
            margin: '0 auto',
          }}
          role="img"
          aria-label="Retângulo do faturamento p vezes q crescendo nos dois lados e comparando o ganho verdadeiro com o palpite ingênuo da multiplicação das variações"
        >
          {/* Rótulos dos lados originais */}
          <SvgMath
            x={x0 + w0 / 2}
            y={22}
            math="q = 300"
            fontSize={13}
            space={140}
          />
          {grow > 0.15 && (
            <g opacity={grow}>
              <SvgMath
                x={x0 + w0 + 4}
                y={22}
                anchor="start"
                math={`+\\Delta q = ${mathNumber(dq, 1)}`}
                fontSize={13}
                tone={2}
                space={150}
              />
            </g>
          )}

          <SvgMath
            x={x0 - 10}
            y={y0 + h0 / 2}
            anchor="end"
            math="p = 20"
            fontSize={13}
            space={92}
          />
          {grow > 0.15 && (
            <g opacity={grow}>
              <SvgMath
                x={x0 - 10}
                y={y0 + h0 + Math.max(dh / 2, 12)}
                anchor="end"
                math={`+\\Delta p = ${mathNumber(dp, 1)}`}
                fontSize={13}
                tone={2}
                space={92}
              />
            </g>
          )}

          {/* Retângulo base 20 × 300 = 6000 */}
          <rect
            x={x0}
            y={y0}
            width={w0}
            height={h0}
            fill="var(--mv-tone-1)"
            fillOpacity={0.16}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.6}
          />
          <SvgMath
            x={x0 + w0 / 2}
            y={y0 + h0 / 2 - 12}
            math="20 \times 300"
            fontSize={13}
            space={180}
          />
          <SvgMath
            x={x0 + w0 / 2}
            y={y0 + h0 / 2 + 12}
            math="6000"
            fontSize={16}
            tone={1}
            space={160}
          />

          {/* Faixa direita: novos assinantes pagando a mensalidade atual */}
          {dw > 0.4 && (
            <rect
              x={x0 + w0}
              y={y0}
              width={dw}
              height={h0}
              fill="var(--mv-tone-2)"
              fillOpacity={naiveFocus ? 0.05 : 0.28}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
              strokeDasharray={naiveFocus ? '4 3' : undefined}
            />
          )}

          {/* Faixa inferior: assinantes atuais pagando o reajuste */}
          {dh > 0.4 && (
            <rect
              x={x0}
              y={y0 + h0}
              width={w0}
              height={dh}
              fill="var(--mv-tone-2)"
              fillOpacity={naiveFocus ? 0.05 : 0.28}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
              strokeDasharray={naiveFocus ? '4 3' : undefined}
            />
          )}

          {/* Cantinho: novos assinantes pagando o reajuste */}
          {dw > 0.4 && dh > 0.4 && (
            <rect
              x={x0 + w0}
              y={y0 + h0}
              width={dw}
              height={dh}
              fill="var(--mv-tone-3)"
              fillOpacity={naiveFocus ? 0.56 : 0.42}
              stroke="var(--mv-tone-3)"
              strokeWidth={naiveFocus ? 2.2 : 1.6}
            />
          )}

          {/* Chamadas das duas faixas e do cantinho */}
          {grow > 0.25 && (
            <g opacity={grow}>
              <line
                x1={x0 + w0 + dw}
                y1={y0 + h0 / 2}
                x2={rightCalloutX - 4}
                y2={y0 + h0 / 2}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.1}
                opacity={naiveFocus ? 0.45 : 0.9}
              />
              <g opacity={naiveFocus ? 0.45 : 1}>
                <SvgMath
                  x={rightCalloutX}
                  y={y0 + h0 / 2}
                  anchor="start"
                  math={`20 \\times ${mathNumber(dq, 1)} = ${mathNumber(stripNewSubs, 0)}`}
                  fontSize={13}
                  tone={2}
                  space={180}
                />
              </g>

              <line
                x1={x0 + w0 / 2}
                y1={y0 + h0 + dh}
                x2={x0 + w0 / 2}
                y2={bottomCalloutY - 12}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.1}
                opacity={naiveFocus ? 0.45 : 0.9}
              />
              <g opacity={naiveFocus ? 0.45 : 1}>
                <SvgMath
                  x={x0 + w0 / 2}
                  y={bottomCalloutY}
                  anchor="middle"
                  math={`${mathNumber(dp, 1)} \\times 300 = ${mathNumber(stripPriceUp, 0)}`}
                  fontSize={13}
                  tone={2}
                  space={200}
                />
              </g>

              <line
                x1={x0 + w0 + dw}
                y1={y0 + h0 + dh / 2}
                x2={rightCalloutX - 4}
                y2={cornerCalloutY}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.2}
              />
              <SvgMath
                x={rightCalloutX}
                y={cornerCalloutY}
                anchor="start"
                math={`${mathNumber(dp, 1)} \\times ${mathNumber(dq, 1)} = ${mathNumber(corner, 1)}`}
                fontSize={13}
                tone={3}
                space={180}
              />
            </g>
          )}

          {/* Separador */}
          <line
            x1={24}
            y1={264}
            x2={540}
            y2={264}
            stroke="var(--ifm-color-emphasis-300)"
            strokeWidth={1}
          />

          {/* Comparação em escala: aumento verdadeiro vs palpite ingênuo */}
          <SvgMath
            x={barX - 10}
            y={296}
            anchor="end"
            math="\text{Aumento real }\Delta R"
            fontSize={13}
            space={162}
          />
          <rect
            x={barX}
            y={285}
            width={wStrip1}
            height={22}
            fill="var(--mv-tone-2)"
            fillOpacity={naiveFocus ? 0.16 : 0.38}
            stroke="var(--mv-tone-2)"
            strokeWidth={1}
          />
          <rect
            x={barX + wStrip1}
            y={285}
            width={wStrip2}
            height={22}
            fill="var(--mv-tone-2)"
            fillOpacity={naiveFocus ? 0.16 : 0.26}
            stroke="var(--mv-tone-2)"
            strokeWidth={1}
          />
          <rect
            x={barX + wStrip1 + wStrip2}
            y={285}
            width={wCorner}
            height={22}
            fill="var(--mv-tone-3)"
            fillOpacity={0.55}
            stroke="var(--mv-tone-3)"
            strokeWidth={1.2}
          />
          {barsProg > 0.2 && (
            <SvgMath
              x={barX + wTrueTotal + 10}
              y={296}
              anchor="start"
              math={`+${mathNumber(trueGain, 1)}\\text{ reais}`}
              fontSize={13}
              space={130}
            />
          )}

          <SvgMath
            x={barX - 10}
            y={338}
            anchor="end"
            math="\text{Palpite }\Delta p \times \Delta q"
            fontSize={13}
            tone={3}
            space={162}
          />
          <rect
            x={barX}
            y={327}
            width={wNaive}
            height={22}
            fill="var(--mv-tone-3)"
            fillOpacity={0.58}
            stroke="var(--mv-tone-3)"
            strokeWidth={1.4}
          />
          {barsProg > 0.2 && (
            <SvgMath
              x={barX + wNaive + 10}
              y={338}
              anchor="start"
              math={`+${mathNumber(corner, 1)}\\text{ reais (só o canto)}`}
              fontSize={13}
              tone={3}
              space={240}
            />
          )}
        </svg>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Intervalo de tempo observado:{' '}
            <strong>{fmt(months, 1)}</strong>{' '}
            {months === 1 ? 'mês' : 'meses'}
          </span>
          <input
            type="range"
            min="0.2"
            max="2.0"
            step="0.1"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={`\\Delta R = \\underbrace{${mathNumber(stripNewSubs, 0)}}_{p_0 \\times \\Delta q} + \\underbrace{${mathNumber(stripPriceUp, 0)}}_{\\Delta p \\times q_0} + \\underbrace{${mathNumber(corner, 1)}}_{\\Delta p \\times \\Delta q} = ${mathNumber(trueGain, 1)}\\text{ reais}`}
          />
        </div>
        <p className={shared.hint}>
          Taxa média neste intervalo:{' '}
          <Formula
            math={`\\frac{\\Delta R}{\\Delta t} = ${mathNumber(avgRate, 1)}\\text{ reais/mês}`}
          />
          . O palpite ingênuo{' '}
          <Formula
            math={`\\Delta p \\times \\Delta q = ${mathNumber(corner, 1)}`}
          />{' '}
          mede só o cantinho verde e esquece R$ {fmt(missedGain, 0)} das duas
          faixas laranjas.
        </p>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
        <button
          type="button"
          onClick={() => setNaiveFocus((v) => !v)}
          style={{
            borderColor: naiveFocus ? 'var(--mv-tone-3)' : undefined,
            fontWeight: naiveFocus ? 600 : 400,
          }}
        >
          {naiveFocus
            ? 'Mostrar as duas faixas inteiras'
            : 'Destacar o que o palpite esquece'}
        </button>
        {months !== 1 && (
          <button type="button" onClick={() => setMonths(1)}>
            Voltar para 1,0 mês
          </button>
        )}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
