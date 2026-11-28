import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const activeStyle = {
  borderColor: 'var(--mv-tone-1)',
  fontWeight: 600,
  background: 'var(--ifm-color-emphasis-200)',
};

export default function ConstantAndSumRules({
  initialTab = 'constant',
  caption,
}) {
  const [tab, setTab] = useState(initialTab);
  const [cVal, setCVal] = useState(2);
  const [aVal, setAVal] = useState(1);
  const [sumOp, setSumOp] = useState('add'); // 'add' | 'sub'
  const [hStep, setHStep] = useState(0.5);

  const {ref, t, playing, play, stop} = useAnimation({duration: 3.0});

  const sMorph = stage(t, 0.2, 2.5);

  // -------------------------------------------------------------------------
  // ABA 1: Constante multiplicativa (c * f)' = c * f' e constante (c = 0)
  const renderConstantTab = () => {
    const cEff = playing ? 1 + (cVal - 1) * sMorph : cVal;
    const a = aVal;
    const dx = 0.45;
    const f = (u) => u * u;
    const df = (u) => 2 * u;

    const fa = f(a);
    const fNext = f(a + dx);
    const deltaF = fNext - fa;
    const ga = cEff * fa;
    const gNext = cEff * fNext;
    const deltaG = gNext - ga;

    const slopeF = df(a);
    const slopeG = cEff * slopeF;

    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const plotW = 350 - padL - padR; // 292
    const plotH = 248 - padT - padB; // 200
    const xMin = -0.3;
    const xMax = 2.35;
    const yMin = -7.5;
    const yMax = 12.5;

    const px = (u) => padL + ((u - xMin) / (xMax - xMin)) * plotW;
    const py = (v) => padT + ((yMax - v) / (yMax - yMin)) * plotH;

    const buildCurve = (mult) => {
      const pts = [];
      for (let i = 0; i <= 70; i += 1) {
        const u = xMin + ((xMax - xMin) * i) / 70;
        const val = Math.max(yMin - 0.5, Math.min(yMax + 0.5, mult * f(u)));
        pts.push(`${i === 0 ? 'M' : 'L'} ${px(u).toFixed(2)} ${py(val).toFixed(2)}`);
      }
      return pts.join(' ');
    };

    const gTone = Math.abs(cEff) < 1e-6 ? 2 : 3;
    const uT1 = Math.max(xMin, a - 0.65);
    const uT2 = Math.min(xMax, a + 0.65);

    // Barras de inclinacao no SVG direito
    const zeroY = 148;
    const barScale = 10.5; // max |slopeG| = 3 * 2 * 1.6 = 9.6 -> ~100px

    const renderBar = (cx, val, tone, topMath) => {
      const hPx = Math.abs(val) * barScale;
      const yTop = val >= 0 ? zeroY - hPx : zeroY;
      return (
        <g>
          <rect
            x={cx - 24}
            y={yTop}
            width={48}
            height={Math.max(hPx, 2)}
            rx={3}
            fill={`var(--mv-tone-${tone})`}
            fillOpacity={0.32}
            stroke={`var(--mv-tone-${tone})`}
            strokeWidth={1.6}
          />
          <SvgMath
            x={cx}
            y={val >= 0 ? yTop - 13 : yTop + hPx + 15}
            math={topMath}
            tone={tone}
            fontSize={12.5}
            space={115}
          />
        </g>
      );
    };

    return (
      <>
        <div className={shared.plots}>
          <svg
            viewBox="0 0 350 248"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Gráfico comparando f(x) igual a x ao quadrado com c vezes f(x), mostrando que o cateto vertical e a inclinação ficam multiplicados por c"
          >
            {[-4, 0, 4, 8, 12].map((gv) => (
              <line
                key={gv}
                x1={padL}
                y1={py(gv)}
                x2={350 - padR}
                y2={py(gv)}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}
            {[0, 1, 2].map((gx) => (
              <line
                key={gx}
                x1={px(gx)}
                y1={padT}
                x2={px(gx)}
                y2={248 - padB}
                stroke="var(--mv-guide, var(--ifm-color-emphasis-200))"
                strokeWidth={1}
              />
            ))}

            {/* Eixos */}
            <line
              x1={padL}
              y1={py(0)}
              x2={350 - padR}
              y2={py(0)}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />
            <line
              x1={px(0)}
              y1={padT}
              x2={px(0)}
              y2={248 - padB}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />

            {[1, 2].map((gx) => (
              <SvgMath key={gx} x={px(gx)} y={py(0) + 15} math={String(gx)} fontSize={12} halo />
            ))}
            {[-4, 4, 8, 12].map((gv) => (
              <SvgMath key={gv} x={padL - 5} y={py(gv)} math={String(gv)} anchor="end" fontSize={11.5} space={34} />
            ))}

            {/* Curva referencia f(x) = x^2 */}
            <path
              d={buildCurve(1)}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={1.8}
              strokeDasharray="4 3"
              opacity={0.55}
            />

            {/* Triangulo de variacao de f */}
            <line
              x1={px(a)}
              y1={py(fa)}
              x2={px(a + dx)}
              y2={py(fa)}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.3}
              opacity={0.6}
            />
            <line
              x1={px(a + dx)}
              y1={py(fa)}
              x2={px(a + dx)}
              y2={py(fNext)}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.8}
              opacity={0.65}
            />

            {/* Curva esticada c * f(x) */}
            <path
              d={buildCurve(cEff)}
              fill="none"
              stroke={`var(--mv-tone-${gTone})`}
              strokeWidth={2.5}
            />

            {/* Triangulo de variacao de c * f */}
            <line
              x1={px(a)}
              y1={py(ga)}
              x2={px(a + dx)}
              y2={py(ga)}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.5}
            />
            <line
              x1={px(a + dx)}
              y1={py(ga)}
              x2={px(a + dx)}
              y2={py(gNext)}
              stroke={`var(--mv-tone-${gTone})`}
              strokeWidth={2.8}
            />

            {/* Tangente em c * f */}
            <line
              x1={px(uT1)}
              y1={py(ga + slopeG * (uT1 - a))}
              x2={px(uT2)}
              y2={py(ga + slopeG * (uT2 - a))}
              stroke={`var(--mv-tone-${gTone})`}
              strokeWidth={1.9}
              strokeDasharray="6 3"
            />

            <circle cx={px(a)} cy={py(fa)} r={3.5} fill="var(--mv-tone-1)" opacity={0.7} />
            <circle cx={px(a)} cy={py(ga)} r={4.5} fill={`var(--mv-tone-${gTone})`} />

            <SvgMath
              x={px(a + dx) + 6}
              y={py((ga + gNext) / 2)}
              math={`c\\,\\Delta f = ${mathNumber(deltaG, 2)}`}
              anchor="start"
              tone={gTone}
              fontSize={12}
              space={115}
              halo
            />
          </svg>

          <svg
            viewBox="0 0 270 248"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Comparação entre a inclinação original f linha de a e a inclinação multiplicada c vezes f linha de a"
          >
            <SvgMath
              x={135}
              y={20}
              math="\text{Inclinação da tangente em } x = a"
              fontSize={12.5}
              space={255}
            />
            <line
              x1={28}
              y1={zeroY}
              x2={242}
              y2={zeroY}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.3}
            />
            {renderBar(82, slopeF, 1, `f'(a) = ${mathNumber(slopeF, 2)}`)}
            {renderBar(188, slopeG, gTone, `c\\,f'(a) = ${mathNumber(slopeG, 2)}`)}

            <SvgMath x={82} y={230} math="x^2" tone={1} fontSize={13} />
            <SvgMath
              x={188}
              y={230}
              math={`${mathNumber(cEff, 2)}x^2`}
              tone={gTone}
              fontSize={13}
            />
          </svg>
        </div>

        <div className={shared.controls}>
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>
                Constante multiplicando: <strong>c = {fmt(cVal, 2)}</strong>
              </span>
              <input
                type="range"
                min="-2"
                max="3"
                step="0.25"
                value={cVal}
                onChange={(e) => {
                  stop();
                  setCVal(Number(e.target.value));
                }}
              />
            </label>
            <label className={shared.control}>
              <span>
                Ponto analisado: <strong>a = {fmt(aVal, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.5"
                max="1.6"
                step="0.1"
                value={aVal}
                onChange={(e) => {
                  stop();
                  setAVal(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>

        <div className={shared.buttons}>
          {[
            [3, 'c = 3 (triplica)'],
            [2, 'c = 2 (dobra)'],
            [0, 'c = 0 (vira constante 0!)'],
            [-1, 'c = -1 (espelha)'],
          ].map(([val, label]) => (
            <button
              key={val}
              type="button"
              style={Math.abs(cVal - val) < 0.01 ? activeStyle : undefined}
              onClick={() => {
                stop();
                setCVal(val);
              }}
            >
              {label}
            </button>
          ))}
          <button type="button" onClick={() => play()} disabled={playing}>
            Ver de novo
          </button>
        </div>

        <div className={shared.readout}>
          <div className={shared.formula}>
            <Formula
              math={`\\left(${mathNumber(cVal, 2)}x^2\\right)' = ${mathNumber(cVal, 2)} \\times (2x) \\implies g'(${mathNumber(a, 2)}) = ${mathNumber(cVal, 2)} \\times ${mathNumber(slopeF, 2)} = ${mathNumber(cVal * slopeF, 2)}`}
            />
          </div>
          <p className={shared.hint}>
            {Math.abs(cVal) < 1e-6
              ? 'Com c = 0, toda a função vira a constante y = 0: uma reta horizontal sem subida nenhuma, portanto com derivada zero em todo ponto.'
              : 'Esticar o gráfico por c multiplica todas as subidas verticais Δy por c mantendo o mesmo passo horizontal Δx: por isso a inclinação fica multiplicada por c.'}
          </p>
        </div>
      </>
    );
  };

  // -------------------------------------------------------------------------
  // ABA 2: Soma e diferenca (f +- g)' = f' +- g' com f(x) = x^2 e g(x) = x
  const renderSumTab = () => {
    const a = aVal;
    const h = hStep;
    const sign = sumOp === 'add' ? 1 : -1;

    const f = (u) => u * u;
    const g = (u) => u;
    const s = (u) => f(u) + sign * g(u);

    const qF = (f(a + h) - f(a)) / h; // 2a + h
    const qG = (g(a + h) - g(a)) / h; // 1
    const qS = qF + sign * qG;

    const dfA = 2 * a;
    const dgA = 1;
    const dsA = dfA + sign * dgA;

    const padL = 40;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const plotW = 340 - padL - padR; // 284
    const plotH = 248 - padT - padB; // 200
    const xMax = 2.3;
    const yMin = -1.0;
    const yMax = 8.0;

    const px = (u) => padL + (u / xMax) * plotW;
    const py = (v) => padT + ((yMax - v) / (yMax - yMin)) * plotH;

    const buildPath = (fn) => {
      const pts = [];
      for (let i = 0; i <= 60; i += 1) {
        const u = (xMax * i) / 60;
        pts.push(`${i === 0 ? 'M' : 'L'} ${px(u).toFixed(2)} ${py(fn(u)).toFixed(2)}`);
      }
      return pts.join(' ');
    };

    const uA = Math.max(0, a - 0.55);
    const uB = Math.min(xMax, a + 0.55);

    // Colunas empilhadas de variacao dividida por h
    const baseY = 204;
    const scaleCol = 32; // max qS = 2*1.6 + 0.7 + 1 = 4.9 -> 156 px
    const hBarF = qF * scaleCol;
    const hBarG = qG * scaleCol;

    // Animacao do bloco G indo empilhar sobre F
    const xColF = 56;
    const xColG = 136;
    const xColS = 220;

    const stackProgress = sMorph;
    const movingGX = xColG + (xColS - xColG) * stackProgress;
    const movingGY =
      sign > 0
        ? baseY - hBarG - hBarF * stackProgress
        : baseY - hBarG - (hBarF - hBarG) * stackProgress;

    return (
      <>
        <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
          <button
            type="button"
            style={sumOp === 'add' ? activeStyle : undefined}
            onClick={() => {
              stop();
              setSumOp('add');
            }}
          >
            Soma: f(x) + g(x) = x² + x
          </button>
          <button
            type="button"
            style={sumOp === 'sub' ? activeStyle : undefined}
            onClick={() => {
              stop();
              setSumOp('sub');
            }}
          >
            Diferença: f(x) - g(x) = x² - x
          </button>
        </div>

        <div className={shared.plots}>
          <svg
            viewBox="0 0 340 248"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Gráficos de f(x) igual a x ao quadrado, g(x) igual a x e do resultado da soma ou diferença com suas tangentes"
          >
            {[0, 2, 4, 6, 8].map((gv) => (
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
            {[1, 2].map((gx) => (
              <line
                key={gx}
                x1={px(gx)}
                y1={padT}
                x2={px(gx)}
                y2={248 - padB}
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
              x1={px(0)}
              y1={padT}
              x2={px(0)}
              y2={248 - padB}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.4}
            />

            {[1, 2].map((gx) => (
              <SvgMath key={gx} x={px(gx)} y={py(0) + 15} math={String(gx)} fontSize={12} halo />
            ))}
            {[2, 4, 6, 8].map((gv) => (
              <SvgMath key={gv} x={padL - 5} y={py(gv)} math={String(gv)} anchor="end" fontSize={11.5} space={32} />
            ))}

            {/* f(x) = x^2 (tom 1) */}
            <path d={buildPath(f)} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2} />
            {/* g(x) = x (tom 3) */}
            <path d={buildPath(g)} fill="none" stroke="var(--mv-tone-3)" strokeWidth={2} />
            {/* s(x) = x^2 +- x (tom 2) */}
            <path d={buildPath(s)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={2.5} />

            {/* Tangente em s(a) */}
            <line
              x1={px(uA)}
              y1={py(s(a) + dsA * (uA - a))}
              x2={px(uB)}
              y2={py(s(a) + dsA * (uB - a))}
              stroke="var(--mv-tone-2)"
              strokeWidth={2}
              strokeDasharray="6 3"
            />

            <circle cx={px(a)} cy={py(f(a))} r={4} fill="var(--mv-tone-1)" />
            <circle cx={px(a)} cy={py(g(a))} r={4} fill="var(--mv-tone-3)" />
            <circle cx={px(a)} cy={py(s(a))} r={4.5} fill="var(--mv-tone-2)" />

            <SvgMath x={52} y={32} math="f=x^2" anchor="start" tone={1} fontSize={12.5} space={70} halo />
            <SvgMath x={52} y={52} math="g=x" anchor="start" tone={3} fontSize={12.5} space={70} halo />
            <SvgMath
              x={52}
              y={72}
              math={sign > 0 ? 'f+g' : 'f-g'}
              anchor="start"
              tone={2}
              fontSize={12.5}
              space={70}
              halo
            />
          </svg>

          <svg
            viewBox="0 0 280 248"
            style={{width: '100%', height: 'auto', display: 'block'}}
            role="img"
            aria-label="Colunas das taxas médias empilhando a variação de f com a variação de g"
          >
            <SvgMath
              x={140}
              y={18}
              math={sign > 0 ? '\\text{Taxas somadas no trecho } h' : '\\text{Taxas subtraídas no trecho } h'}
              fontSize={12.5}
              space={265}
            />

            <line
              x1={22}
              y1={baseY}
              x2={262}
              y2={baseY}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.3}
            />

            {/* Coluna 1: taxa de f */}
            <rect
              x={xColF - 20}
              y={baseY - hBarF}
              width={40}
              height={hBarF}
              rx={3}
              fill="var(--mv-tone-1)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.5}
            />
            <SvgMath x={xColF} y={baseY - hBarF - 12} math={mathNumber(qF, 2)} tone={1} fontSize={12} />
            <SvgMath x={xColF} y={baseY + 20} math="\frac{\Delta f}{h}" tone={1} fontSize={13} />

            {/* Coluna 2: taxa de g */}
            <rect
              x={xColG - 20}
              y={baseY - hBarG}
              width={40}
              height={hBarG}
              rx={3}
              fill="var(--mv-tone-3)"
              fillOpacity={0.28}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.5}
            />
            <SvgMath x={xColG} y={baseY - hBarG - 12} math={mathNumber(qG, 2)} tone={3} fontSize={12} />
            <SvgMath x={xColG} y={baseY + 20} math="\frac{\Delta g}{h}" tone={3} fontSize={13} />

            {/* Coluna 3: pilha f +- g */}
            {sign > 0 ? (
              <>
                <rect
                  x={xColS - 20}
                  y={baseY - hBarF}
                  width={40}
                  height={hBarF}
                  rx={2}
                  fill="var(--mv-tone-1)"
                  fillOpacity={0.28}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={1.4}
                />
                <rect
                  x={movingGX - 20}
                  y={movingGY}
                  width={40}
                  height={hBarG}
                  rx={2}
                  fill="var(--mv-tone-3)"
                  fillOpacity={0.35}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.5}
                />
                <SvgMath
                  x={xColS}
                  y={baseY - hBarF - hBarG - 12}
                  math={mathNumber(qS, 2)}
                  tone={2}
                  fontSize={12.5}
                />
              </>
            ) : (
              <>
                {/* Na diferenca, mostra f inteiro tracejado e o saldo liquido em tom 2 */}
                <rect
                  x={xColS - 20}
                  y={baseY - hBarF}
                  width={40}
                  height={hBarF}
                  fill="var(--mv-tone-1)"
                  fillOpacity={0.12}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={1.2}
                  strokeDasharray="3 2"
                />
                <rect
                  x={xColS - 20}
                  y={baseY - Math.max(0, qS * scaleCol)}
                  width={40}
                  height={Math.max(2, qS * scaleCol)}
                  rx={2}
                  fill="var(--mv-tone-2)"
                  fillOpacity={0.34}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={1.5}
                />
                <rect
                  x={movingGX - 20}
                  y={baseY - hBarF}
                  width={40}
                  height={hBarG}
                  fill="var(--mv-tone-3)"
                  fillOpacity={0.26}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.3}
                  strokeDasharray="3 2"
                />
                <SvgMath
                  x={xColS}
                  y={baseY - hBarF - 12}
                  math={mathNumber(qS, 2)}
                  tone={2}
                  fontSize={12.5}
                />
              </>
            )}
            <SvgMath
              x={xColS}
              y={baseY + 20}
              math={sign > 0 ? '\\frac{\\Delta(f+g)}{h}' : '\\frac{\\Delta(f-g)}{h}'}
              tone={2}
              fontSize={13}
              space={90}
            />
          </svg>
        </div>

        <div className={shared.controls}>
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>
                Ponto: <strong>a = {fmt(a, 2)}</strong>
              </span>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={a}
                onChange={(e) => {
                  stop();
                  setAVal(Number(e.target.value));
                }}
              />
            </label>
            <label className={shared.control}>
              <span>
                Passo: <strong>h = {fmt(h, 2)}</strong> (puxe para perto de 0)
              </span>
              <input
                type="range"
                min="0.02"
                max="0.7"
                step="0.02"
                value={h}
                onChange={(e) => {
                  stop();
                  setHStep(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>

        <div className={shared.buttons}>
          <button
            type="button"
            onClick={() => {
              stop();
              setHStep(0.02);
            }}
          >
            h = 0,02 (perto do limite)
          </button>
          <button
            type="button"
            onClick={() => {
              setHStep(0.5);
              play();
            }}
            disabled={playing}
          >
            Ver de novo
          </button>
        </div>

        <div className={shared.readout}>
          <div className={shared.formula}>
            <Formula
              math={
                sign > 0
                  ? `(x^2 + x)' = 2x + 1 \\implies s'(${mathNumber(a, 2)}) = ${mathNumber(dfA, 2)} + 1 = ${mathNumber(dsA, 2)}`
                  : `(x^2 - x)' = 2x - 1 \\implies s'(${mathNumber(a, 2)}) = ${mathNumber(dfA, 2)} - 1 = ${mathNumber(dsA, 2)}`
              }
            />
          </div>
        </div>
      </>
    );
  };

  return (
    <div className={shared.wrapper} data-explorer="constant-and-sum-rules">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.85rem'}}>
        <button
          type="button"
          style={tab === 'constant' ? activeStyle : undefined}
          onClick={() => {
            stop();
            setTab('constant');
          }}
        >
          1. Constante: (cf)&apos; = cf&apos; e (c)&apos; = 0
        </button>
        <button
          type="button"
          style={tab === 'sum' ? activeStyle : undefined}
          onClick={() => {
            stop();
            setTab('sum');
          }}
        >
          2. Soma e diferença: (f ± g)&apos; = f&apos; ± g&apos;
        </button>
      </div>

      <figure ref={ref} style={{margin: 0}}>
        {tab === 'constant' ? renderConstantTab() : renderSumTab()}
      </figure>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
