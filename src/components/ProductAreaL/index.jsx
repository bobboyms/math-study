import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const CASES = {
  power: {
    id: 'power',
    buttonLabel: 'x² × x³ em x = 2',
    x0: 2,
    f: (x) => x * x,
    g: (x) => x * x * x,
    fp: (x) => 2 * x,
    gp: (x) => 3 * x * x,
    maxRateBar: 86,
    ruleSymbol: "(x^2 \\times x^3)' = 2x \\times x^3 + x^2 \\times 3x^2 = 5x^4",
    checkSymbol: "5 \\times 2^4 = 80\\text{ (de }(x^5)' = 5x^4\\text{)}",
    wrongSymbol: "f'(2) \\times g'(2) = 4 \\times 12 = 48\\text{ (de }6x^3\\text{)}",
  },
  square: {
    id: 'square',
    buttonLabel: 'x × x em x = 3',
    x0: 3,
    f: (x) => x,
    g: (x) => x,
    fp: () => 1,
    gp: () => 1,
    maxRateBar: 4.2,
    ruleSymbol: "(x \\times x)' = 1 \\times x + x \\times 1 = 2x",
    checkSymbol: "2 \\times 3 = 6\\text{ (de }(x^2)' = 2x\\text{)}",
    wrongSymbol: "f'(3) \\times g'(3) = 1 \\times 1 = 1",
  },
  revenue: {
    id: 'revenue',
    buttonLabel: 'p(t) × q(t) em t = 0',
    x0: 0,
    f: (t) => 20 + 2 * t,
    g: (t) => 300 + 30 * t,
    fp: () => 2,
    gp: () => 30,
    maxRateBar: 680,
    ruleSymbol: "R'(0) = p'(0)q(0) + p(0)q'(0) = 600 + 600 = 1200",
    checkSymbol: "1200 + 120 \\times 0 = 1200",
    wrongSymbol: "p'(0) \\times q'(0) = 2 \\times 30 = 60",
  },
};

export default function ProductAreaL({
  mode = 'limit',
  initialCase = 'power',
  initialH = 0.25,
  caption,
}) {
  const [caseKey, setCaseKey] = useState(
    CASES[initialCase] ? initialCase : 'power',
  );
  const [h, setH] = useState(initialH);
  const {ref, t, playing, play} = useAnimation({duration: 3.6});

  const c = CASES[caseKey];
  const x0 = c.x0;

  // Em mode="limit", a animação abre o L com passo maior e depois encolhe até h
  const appear = stage(t, 0.1, 1.1);
  const shrink = stage(t, 1.1, 3.5);
  const hStart = Math.max(h, 0.65);
  const hEff =
    mode === 'limit' && playing ? hStart + (h - hStart) * shrink : h;

  const growRight = mode === 'finite' ? stage(t, 0.2, 1.3) : appear;
  const growTop = mode === 'finite' ? stage(t, 1.0, 2.1) : appear;
  const growCorner = mode === 'finite' ? stage(t, 1.8, 2.9) : appear;

  const fx = c.f(x0);
  const gx = c.g(x0);
  const df = c.f(x0 + hEff) - fx;
  const dg = c.g(x0 + hEff) - gx;
  const fpx = c.fp(x0);
  const gpx = c.gp(x0);

  const areaBase = fx * gx;
  const areaRight = df * gx;
  const areaTop = fx * dg;
  const areaCorner = df * dg;
  const areaDelta = areaRight + areaTop + areaCorner;

  const rateRight = (df / hEff) * gx;
  const rateTop = fx * (dg / hEff);
  const rateCorner = df * (dg / hEff);
  const rateSum = rateRight + rateTop + rateCorner;

  const targetRight = fpx * gx;
  const targetTop = fx * gpx;
  const exactDeriv = targetRight + targetTop;

  // Geometria 2×2: base f(x) horizontal (direita), altura g(x) vertical (cima)
  const bx = 76;
  const by = 122;
  const bw = 136;
  const bh = 136;

  const dwFull = bw * Math.min(0.45, Math.max(0.05, df / fx));
  const dhFull = bh * Math.min(0.45, Math.max(0.05, dg / gx));
  const dw = dwFull * growRight;
  const dh = dhFull * growTop;
  const dwCorner = dwFull * growCorner;
  const dhCorner = dhFull * growCorner;

  const rightLabelX = bx + bw + dwFull + 12;
  const barOriginX = 384;
  const barMaxPx = 114;

  const pxForRate = (val) =>
    Math.min(barMaxPx, Math.max(0, (val / c.maxRateBar) * barMaxPx));

  const maxFiniteBar = Math.max(areaRight, areaTop, 1e-6) * 1.15;
  const pxForArea = (val) =>
    Math.min(barMaxPx, Math.max(0, (val / maxFiniteBar) * barMaxPx));

  return (
    <div className={shared.wrapper} data-explorer="product-area-l">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {Object.values(CASES).map((item) => {
          const active = item.id === caseKey;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCaseKey(item.id)}
              style={{
                borderColor: active ? 'var(--mv-tone-1)' : undefined,
                fontWeight: active ? 600 : 400,
              }}
            >
              {item.buttonLabel}
            </button>
          );
        })}
      </div>

      <figure ref={ref}>
        <svg
          viewBox="0 0 592 316"
          width="100%"
          style={{
            maxWidth: '592px',
            height: 'auto',
            display: 'block',
            margin: '0 auto',
          }}
          role="img"
          aria-label="Modelo de área 2 por 2 mostrando o retângulo f vezes g e o L formado pelas duas faixas e pelo cantinho conforme h encolhe"
        >
          {/* Rótulos externos dos lados f(x), Δf, g(x), Δg */}
          <SvgMath
            x={bx + bw / 2}
            y={by + bh + 22}
            math="f(x)"
            fontSize={13}
            space={110}
          />
          {growRight > 0.2 && (
            <g opacity={growRight}>
              <SvgMath
                x={bx + bw + 4}
                y={by + bh + 22}
                anchor="start"
                math="+\Delta f"
                fontSize={13}
                tone={2}
                space={90}
              />
            </g>
          )}

          <SvgMath
            x={bx - 10}
            y={by + bh / 2}
            anchor="end"
            math="g(x)"
            fontSize={13}
            space={62}
          />
          {growTop > 0.2 && (
            <g opacity={growTop}>
              <SvgMath
                x={bx - 10}
                y={Math.min(by - 16, by - dhFull / 2)}
                anchor="end"
                math="+\Delta g"
                fontSize={13}
                tone={2}
                space={62}
              />
            </g>
          )}

          {/* Retângulo base f(x) × g(x) */}
          <rect
            x={bx}
            y={by}
            width={bw}
            height={bh}
            fill="var(--mv-tone-1)"
            fillOpacity={0.16}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.6}
          />
          <SvgMath
            x={bx + bw / 2}
            y={by + bh / 2 - 10}
            math="f(x)\,g(x)"
            fontSize={14}
            tone={1}
            space={124}
          />
          <SvgMath
            x={bx + bw / 2}
            y={by + bh / 2 + 13}
            math={mathNumber(areaBase, 1)}
            fontSize={13}
            space={124}
          />

          {/* Faixa direita: Δf × g(x) */}
          {dw > 0.3 && (
            <rect
              x={bx + bw}
              y={by}
              width={dw}
              height={bh}
              fill="var(--mv-tone-2)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
            />
          )}

          {/* Faixa superior: f(x) × Δg */}
          {dh > 0.3 && (
            <rect
              x={bx}
              y={by - dh}
              width={bw}
              height={dh}
              fill="var(--mv-tone-2)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
            />
          )}

          {/* Cantinho superior direito: Δf × Δg */}
          {dwCorner > 0.3 && dhCorner > 0.3 && (
            <rect
              x={bx + bw}
              y={by - dhCorner}
              width={dwCorner}
              height={dhCorner}
              fill="var(--mv-tone-3)"
              fillOpacity={0.46}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.6}
            />
          )}

          {/* Rótulos das três peças do L com chamadas seguras */}
          {growTop > 0.25 && (
            <g opacity={growTop}>
              <SvgMath
                x={bx + bw / 2}
                y={by - dhFull - 16}
                math="f(x)\,\Delta g"
                fontSize={13}
                tone={2}
                space={136}
              />
            </g>
          )}

          {growRight > 0.25 && (
            <g opacity={growRight}>
              <line
                x1={bx + bw + dw}
                y1={by + bh / 2}
                x2={rightLabelX - 4}
                y2={by + bh / 2}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.1}
              />
              <SvgMath
                x={rightLabelX}
                y={by + bh / 2}
                anchor="start"
                math="\Delta f\,g(x)"
                fontSize={13}
                tone={2}
                space={96}
              />
            </g>
          )}

          {growCorner > 0.25 && (
            <g opacity={growCorner}>
              <line
                x1={bx + bw + dwCorner}
                y1={by - dhCorner / 2}
                x2={rightLabelX - 4}
                y2={Math.min(by - 12, by - dhFull / 2)}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.1}
              />
              <SvgMath
                x={rightLabelX}
                y={Math.min(by - 12, by - dhFull / 2)}
                anchor="start"
                math="\Delta f\,\Delta g"
                fontSize={13}
                tone={3}
                space={96}
              />
            </g>
          )}

          {/* Divisória vertical entre o L geométrico e o painel de barras */}
          <line
            x1={368}
            y1={20}
            x2={368}
            y2={296}
            stroke="var(--ifm-color-emphasis-300)"
            strokeWidth={1}
          />

          {mode === 'limit' ? (
            <g>
              <SvgMath
                x={478}
                y={30}
                math={`\\text{Cada pedaço} \\div h\\ (h = ${mathNumber(hEff, 2)})`}
                fontSize={12.5}
                space={208}
              />

              {/* Barra 1: (Δf / h) g(x) -> f'(x)g(x) */}
              <SvgMath
                x={barOriginX}
                y={68}
                anchor="start"
                math="\frac{\Delta f}{h}\,g(x) \to f'(x)g(x)"
                fontSize={12.5}
                tone={2}
                space={196}
              />
              <rect
                x={barOriginX}
                y={84}
                width={pxForRate(rateRight)}
                height={18}
                fill="var(--mv-tone-2)"
                fillOpacity={0.34}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
              />
              <line
                x1={barOriginX + pxForRate(targetRight)}
                y1={80}
                x2={barOriginX + pxForRate(targetRight)}
                y2={106}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.4}
                strokeDasharray="3 2"
              />
              <SvgMath
                x={barOriginX + pxForRate(rateRight) + 8}
                y={93}
                anchor="start"
                math={mathNumber(rateRight, 2)}
                fontSize={12.5}
                space={80}
              />

              {/* Barra 2: f(x) (Δg / h) -> f(x)g'(x) */}
              <SvgMath
                x={barOriginX}
                y={138}
                anchor="start"
                math="f(x)\,\frac{\Delta g}{h} \to f(x)g'(x)"
                fontSize={12.5}
                tone={2}
                space={196}
              />
              <rect
                x={barOriginX}
                y={154}
                width={pxForRate(rateTop)}
                height={18}
                fill="var(--mv-tone-2)"
                fillOpacity={0.34}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
              />
              <line
                x1={barOriginX + pxForRate(targetTop)}
                y1={150}
                x2={barOriginX + pxForRate(targetTop)}
                y2={176}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.4}
                strokeDasharray="3 2"
              />
              <SvgMath
                x={barOriginX + pxForRate(rateTop) + 8}
                y={163}
                anchor="start"
                math={mathNumber(rateTop, 2)}
                fontSize={12.5}
                space={80}
              />

              {/* Barra 3: cantinho (Δf / h) Δg -> 0, no mesmo agrupamento da lição */}
              <SvgMath
                x={barOriginX}
                y={208}
                anchor="start"
                math="\frac{\Delta f}{h} \times \Delta g \to 0"
                fontSize={12.5}
                tone={3}
                space={196}
              />
              <rect
                x={barOriginX}
                y={224}
                width={Math.max(1.5, pxForRate(rateCorner))}
                height={18}
                fill="var(--mv-tone-3)"
                fillOpacity={0.5}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.3}
              />
              <line
                x1={barOriginX}
                y1={220}
                x2={barOriginX}
                y2={246}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.4}
              />
              <SvgMath
                x={barOriginX + Math.max(2, pxForRate(rateCorner)) + 8}
                y={233}
                anchor="start"
                math={mathNumber(rateCorner, 2)}
                fontSize={12.5}
                tone={3}
                space={86}
              />

              <SvgMath
                x={478}
                y={280}
                math={`\\text{Soma} = ${mathNumber(rateSum, 2)} \\to ${mathNumber(exactDeriv, 0)}`}
                fontSize={13}
                space={206}
              />
            </g>
          ) : (
            <g>
              <SvgMath
                x={478}
                y={30}
                math={`\\text{Áreas do L}\\ (h = ${mathNumber(hEff, 2)})`}
                fontSize={13}
                space={206}
              />

              <SvgMath
                x={barOriginX}
                y={68}
                anchor="start"
                math="\text{Faixa direita }\Delta f\,g(x)"
                fontSize={12.5}
                tone={2}
                space={196}
              />
              <rect
                x={barOriginX}
                y={84}
                width={pxForArea(areaRight) * growRight}
                height={18}
                fill="var(--mv-tone-2)"
                fillOpacity={0.34}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
              />
              <SvgMath
                x={barOriginX + pxForArea(areaRight) * growRight + 8}
                y={93}
                anchor="start"
                math={mathNumber(areaRight, 2)}
                fontSize={12.5}
                space={82}
              />

              <SvgMath
                x={barOriginX}
                y={138}
                anchor="start"
                math="\text{Faixa superior }f(x)\,\Delta g"
                fontSize={12.5}
                tone={2}
                space={196}
              />
              <rect
                x={barOriginX}
                y={154}
                width={pxForArea(areaTop) * growTop}
                height={18}
                fill="var(--mv-tone-2)"
                fillOpacity={0.34}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
              />
              <SvgMath
                x={barOriginX + pxForArea(areaTop) * growTop + 8}
                y={163}
                anchor="start"
                math={mathNumber(areaTop, 2)}
                fontSize={12.5}
                space={82}
              />

              <SvgMath
                x={barOriginX}
                y={208}
                anchor="start"
                math="\text{Cantinho }\Delta f\,\Delta g"
                fontSize={12.5}
                tone={3}
                space={196}
              />
              <rect
                x={barOriginX}
                y={224}
                width={Math.max(2, pxForArea(areaCorner) * growCorner)}
                height={18}
                fill="var(--mv-tone-3)"
                fillOpacity={0.5}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.3}
              />
              <SvgMath
                x={barOriginX + Math.max(2, pxForArea(areaCorner) * growCorner) + 8}
                y={233}
                anchor="start"
                math={mathNumber(areaCorner, 3)}
                fontSize={12.5}
                tone={3}
                space={86}
              />

              <SvgMath
                x={478}
                y={280}
                math={`\\Delta(fg) = ${mathNumber(areaDelta, 2)}`}
                fontSize={13}
                space={206}
              />
            </g>
          )}
        </svg>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Largura do passo <em>h</em>: <strong>{fmt(h, 2)}</strong> (arraste
            para perto de 0,01)
          </span>
          <input
            type="range"
            min="0.01"
            max="0.80"
            step="0.01"
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        {mode === 'limit' ? (
          <>
            <div className={shared.formula}>
              <Formula
                math={`\\frac{\\Delta(fg)}{h} = \\underbrace{${mathNumber(rateRight, 2)}}_{\\to\\, ${mathNumber(targetRight, 0)}} + \\underbrace{${mathNumber(rateTop, 2)}}_{\\to\\, ${mathNumber(targetTop, 0)}} + \\underbrace{${mathNumber(rateCorner, 2)}}_{\\to\\, 0} = ${mathNumber(rateSum, 2)}`}
              />
            </div>
            <p className={shared.hint}>
              Regra certa: <Formula math={c.ruleSymbol} />, que no ponto vale{' '}
              <Formula math={c.checkSymbol} />. O erro comum{' '}
              <Formula math={c.wrongSymbol} /> falha porque descarta as duas
              faixas.
            </p>
          </>
        ) : (
          <>
            <div className={shared.formula}>
              <Formula
                math={`\\Delta(fg) = \\underbrace{${mathNumber(areaRight, 2)}}_{\\Delta f \\times g(x)} + \\underbrace{${mathNumber(areaTop, 2)}}_{f(x) \\times \\Delta g} + \\underbrace{${mathNumber(areaCorner, 3)}}_{\\Delta f \\times \\Delta g} = ${mathNumber(areaDelta, 2)}`}
              />
            </div>
            <p className={shared.hint}>
              Conferência direta: área nova{' '}
              <Formula math={`${mathNumber(fx + df, 2)} \\times ${mathNumber(gx + dg, 2)} = ${mathNumber((fx + df) * (gx + dg), 2)}`} />{' '}
              menos área antiga <Formula math={mathNumber(areaBase, 2)} /> dá os
              mesmos <Formula math={mathNumber(areaDelta, 2)} />.
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
        {mode === 'limit' && h !== 0.01 && (
          <button type="button" onClick={() => setH(0.01)}>
            Encolher h para 0,01
          </button>
        )}
        {h !== initialH && (
          <button type="button" onClick={() => setH(initialH)}>
            Restaurar passo inicial
          </button>
        )}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
