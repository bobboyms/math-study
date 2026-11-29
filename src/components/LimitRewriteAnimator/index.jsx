import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Animador das três reescritas que resolvem 0/0:
// Aba 0: Fatorar e cancelar (trinômio, diferença de quadrados, grau 3 com Briot-Ruffini).
// Aba 1: Multiplicar numerador e denominador pelo conjugado.
// Aba 2: Somar frações algébricas num denominador comum antes de cancelar.
// Destaca visualmente o fator que cancela com o selo explícito x != a / h != 0,
// e inclui controle deslizante de teste numérico perto do ponto.

const fmt = (v, digits = 5) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const FACTOR_SUBCASES = [
  {
    id: 'trinomio',
    label: 'Trinômio: (x² − x − 6)/(x − 3)',
    varName: 'x',
    target: 3,
    step1Title: '1. Escrita original',
    step1Tex: '\\frac{x^2 - x - 6}{x - 3}',
    step1Badge: '\\text{em } x = 3:\\ \\frac{0}{0}',
    step2Title: '2. Fatorar (soma −1, produto −6)',
    topCancelTex: 'x - 3',
    topKeepTex: 'x + 2',
    botCancelTex: 'x - 3',
    botKeepTex: null,
    sealTex: 'x \\neq 3 \\implies \\frac{x-3}{x-3} = 1',
    step3Title: '3. Forma limpa e limite em x → 3',
    rewrittenTex: 'x + 2',
    limitStepTex: '3 + 2 = 5',
    origFn: (x) => (x * x - x - 6) / (x - 3),
    cleanFn: (x) => x + 2,
  },
  {
    id: 'quadrados',
    label: 'Diferença de quadrados: (x² − 4)/(x − 2)',
    varName: 'x',
    target: 2,
    step1Title: '1. Escrita original',
    step1Tex: '\\frac{x^2 - 4}{x - 2}',
    step1Badge: '\\text{em } x = 2:\\ \\frac{0}{0}',
    step2Title: '2. Produto notável a² − b²',
    topCancelTex: 'x - 2',
    topKeepTex: 'x + 2',
    botCancelTex: 'x - 2',
    botKeepTex: null,
    sealTex: 'x \\neq 2 \\implies \\frac{x-2}{x-2} = 1',
    step3Title: '3. Forma limpa e limite em x → 2',
    rewrittenTex: 'x + 2',
    limitStepTex: '2 + 2 = 4',
    origFn: (x) => (x * x - 4) / (x - 2),
    cleanFn: (x) => x + 2,
  },
  {
    id: 'cubo',
    label: 'Grau 3 (Briot-Ruffini): (x³ − 8)/(x − 2)',
    varName: 'x',
    target: 2,
    step1Title: '1. Escrita original',
    step1Tex: '\\frac{x^3 - 8}{x - 2}',
    step1Badge: '\\text{em } x = 2:\\ \\frac{0}{0}',
    step2Title: '2. Dividir por (x − 2) em Briot-Ruffini',
    topCancelTex: 'x - 2',
    topKeepTex: 'x^2 + 2x + 4',
    botCancelTex: 'x - 2',
    botKeepTex: null,
    sealTex: 'x \\neq 2 \\implies \\frac{x-2}{x-2} = 1',
    step3Title: '3. Forma limpa e limite em x → 2',
    rewrittenTex: 'x^2 + 2x + 4',
    limitStepTex: '4 + 4 + 4 = 12',
    origFn: (x) => (x * x * x - 8) / (x - 2),
    cleanFn: (x) => x * x + 2 * x + 4,
  },
];

const OTHER_TABS = {
  1: {
    id: 'conjugado',
    varName: 'h',
    target: 0,
    step1Title: '1. Multiplicar em cima e embaixo pelo conjugado',
    step1Tex:
      '\\frac{\\sqrt{4+h}-2}{h} \\times \\frac{\\sqrt{4+h}+2}{\\sqrt{4+h}+2}',
    step1Badge: '\\text{vale } 1',
    step2Title: '2. Diferença de quadrados apaga a raiz: (4 + h) − 4 = h',
    topCancelTex: 'h',
    topKeepTex: '1',
    botCancelTex: 'h',
    botKeepTex: '\\sqrt{4+h} + 2',
    sealTex: 'h \\neq 0 \\implies \\frac{h}{h} = 1',
    step3Title: '3. Forma limpa e limite em h → 0',
    rewrittenTex: '\\frac{1}{\\sqrt{4+h} + 2}',
    limitStepTex: '\\frac{1}{\\sqrt{4} + 2} = \\frac{1}{4}',
    origFn: (h) => (Math.sqrt(4 + h) - 2) / h,
    cleanFn: (h) => 1 / (Math.sqrt(4 + h) + 2),
  },
  2: {
    id: 'fracoes',
    varName: 'h',
    target: 0,
    step1Title: '1. Denominador comum 2(2 + h) com parêntese na subtração',
    step1Tex:
      '\\frac{2 - (2+h)}{2(2+h)} \\times \\frac{1}{h}',
    step1Badge: '2 - (2+h) = -h',
    step2Title: '2. Fração única com o fator h exposto',
    topCancelTex: 'h',
    topKeepTex: '-1',
    botCancelTex: 'h',
    botKeepTex: '2(2+h)',
    sealTex: 'h \\neq 0 \\implies \\frac{h}{h} = 1',
    step3Title: '3. Forma limpa e limite em h → 0',
    rewrittenTex: '\\frac{-1}{2(2+h)}',
    limitStepTex: '\\frac{-1}{2 \\times 2} = -\\frac{1}{4}',
    origFn: (h) => (1 / (2 + h) - 0.5) / h,
    cleanFn: (h) => -1 / (2 * (2 + h)),
  },
};

const TAB_LABELS = [
  '1. Fatorar e cancelar',
  '2. Multiplicar pelo conjugado',
  '3. Somar frações internas',
];

export default function LimitRewriteAnimator({
  initialTab = 0,
  initialSub = 0,
  caption,
}) {
  const [tab, setTab] = useState(initialTab);
  const [sub, setSub] = useState(initialSub);
  const [delta, setDelta] = useState(0.05);
  const duration = 4.0;
  const {ref, t, play, playing} = useAnimation({duration});

  const item = tab === 0 ? FACTOR_SUBCASES[sub] : OTHER_TABS[tab];

  const s1 = stage(t, 0.05, 0.75);
  const s2 = stage(t, 0.9, 1.75);
  const cut = stage(t, 1.9, 2.75);
  const s3 = stage(t, 2.9, 3.85);

  const probe = item.target + delta;
  const atTarget = Math.abs(delta) < 1e-7;
  const valOrig = atTarget ? null : item.origFn(probe);
  const valClean = item.cleanFn(probe);

  const W = 520;
  const H = 296;

  return (
    <div className={shared.wrapper} data-explorer="limit-rewrite-animator">
      <div className={styles.tabs} role="tablist" aria-label="Escolha a reescrita">
        {TAB_LABELS.map((lbl, i) => (
          <button
            key={lbl}
            type="button"
            role="tab"
            aria-selected={tab === i}
            className={tab === i ? styles.activeBtn : undefined}
            onClick={() => {
              setTab(i);
              setDelta(0.05);
              play();
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      {tab === 0 && (
        <div className={styles.subTabs}>
          {FACTOR_SUBCASES.map((sc, j) => (
            <button
              key={sc.id}
              type="button"
              className={sub === j ? styles.activeBtn : undefined}
              aria-pressed={sub === j}
              onClick={() => {
                setSub(j);
                setDelta(0.05);
                play();
              }}
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}

      <figure ref={ref} className={styles.figure}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Passos algébricos animados da reescrita do limite"
        >
          {/* Faixa 1: Expressão inicial / preparação */}
          <g opacity={s1}>
            <rect
              x={12}
              y={10}
              width={496}
              height={74}
              rx={8}
              fill="var(--ifm-color-emphasis-100)"
              stroke="var(--ifm-color-emphasis-300)"
              strokeWidth={1.2}
            />
            <text
              x={24}
              y={27}
              fontSize="11.5"
              fontWeight="600"
              fill="var(--ifm-color-emphasis-800)"
            >
              {item.step1Title}
            </text>
            <SvgMath x={175} y={56} math={item.step1Tex} fontSize={14} />
            <rect
              x={354}
              y={38}
              width={142}
              height={34}
              rx={6}
              fill={tab === 1 ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              fillOpacity={0.13}
              stroke={tab === 1 ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              strokeWidth={1.4}
            />
            <SvgMath
              x={425}
              y={55}
              math={item.step1Badge}
              fontSize={12}
              tone={tab === 1 ? 3 : 2}
            />
          </g>

          {/* Faixa 2: Fator comum destacado e cancelado + selo x != a */}
          <g opacity={s2}>
            <rect
              x={12}
              y={96}
              width={496}
              height={102}
              rx={8}
              fill="var(--ifm-color-emphasis-100)"
              stroke="var(--ifm-color-emphasis-300)"
              strokeWidth={1.2}
            />
            <text
              x={24}
              y={114}
              fontSize="11.5"
              fontWeight="600"
              fill="var(--ifm-color-emphasis-800)"
            >
              {item.step2Title}
            </text>

            {/* Cartão do fator que cancela em cima */}
            <rect
              x={48}
              y={122}
              width={74}
              height={28}
              rx={5}
              fill="var(--mv-tone-2)"
              fillOpacity={0.14 + 0.14 * cut}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.6}
            />
            <SvgMath x={85} y={136} math={item.topCancelTex} fontSize={13} tone={2} />

            {/* Cartão do fator que fica em cima */}
            <SvgMath x={132} y={136} math={'\\times'} fontSize={12} />
            <rect
              x={144}
              y={122}
              width={136}
              height={28}
              rx={5}
              fill="var(--mv-tone-1)"
              fillOpacity={0.12}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.5}
            />
            <SvgMath x={212} y={136} math={item.topKeepTex} fontSize={13} tone={1} />

            {/* Barra de fração */}
            <line
              x1={42}
              y1={156}
              x2={286}
              y2={156}
              stroke="var(--ifm-color-emphasis-700)"
              strokeWidth={1.6}
            />

            {/* Cartão do fator que cancela embaixo */}
            {(() => {
              const botX = item.botKeepTex ? 48 : 127;
              return (
                <>
                  <rect
                    x={botX}
                    y={162}
                    width={74}
                    height={28}
                    rx={5}
                    fill="var(--mv-tone-2)"
                    fillOpacity={0.14 + 0.14 * cut}
                    stroke="var(--mv-tone-2)"
                    strokeWidth={1.6}
                  />
                  <SvgMath
                    x={botX + 37}
                    y={176}
                    math={item.botCancelTex}
                    fontSize={13}
                    tone={2}
                  />
                </>
              );
            })()}

            {item.botKeepTex && (
              <>
                <SvgMath x={132} y={176} math={'\\times'} fontSize={12} />
                <rect
                  x={144}
                  y={162}
                  width={136}
                  height={28}
                  rx={5}
                  fill="var(--mv-tone-1)"
                  fillOpacity={0.12}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={1.5}
                />
                <SvgMath x={212} y={176} math={item.botKeepTex} fontSize={13} tone={1} />
              </>
            )}

            {/* Traços diagonais de cancelamento + selo explícito x != a */}
            {cut > 0 && (
              <g opacity={cut}>
                {/* Traço de cancelamento claro, com o fator redesenhado por cima:
                    o traço quase paralelo ao sinal de menos o escondia, e
                    "x − 3" se lia "x 3" */}
                <line
                  x1={52}
                  y1={147}
                  x2={52 + 66 * cut}
                  y2={147 - 22 * cut}
                  stroke="var(--mv-tone-2)"
                  strokeOpacity={0.45}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                />
                <line
                  x1={(item.botKeepTex ? 52 : 131)}
                  y1={187}
                  x2={(item.botKeepTex ? 52 : 131) + 66 * cut}
                  y2={187 - 22 * cut}
                  stroke="var(--mv-tone-2)"
                  strokeOpacity={0.45}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                />
                <SvgMath x={85} y={136} math={item.topCancelTex} fontSize={13} tone={2} />
                <SvgMath
                  x={(item.botKeepTex ? 48 : 127) + 37}
                  y={176}
                  math={item.botCancelTex}
                  fontSize={13}
                  tone={2}
                />
                <rect
                  x={302}
                  y={132}
                  width={194}
                  height={48}
                  rx={7}
                  fill="var(--mv-tone-3)"
                  fillOpacity={0.14}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.6}
                />
                <SvgMath
                  x={399}
                  y={156}
                  math={item.sealTex}
                  fontSize={12}
                  tone={3}
                />
              </g>
            )}
          </g>

          {/* Faixa 3: Expressão simplificada e cálculo do limite */}
          <g opacity={s3}>
            <rect
              x={12}
              y={210}
              width={496}
              height={76}
              rx={8}
              fill="var(--mv-tone-3)"
              fillOpacity={0.09}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.5}
            />
            <text
              x={24}
              y={228}
              fontSize="11.5"
              fontWeight="600"
              fill="var(--ifm-color-emphasis-800)"
            >
              {item.step3Title}
            </text>
            <SvgMath
              x={132}
              y={258}
              math={item.rewrittenTex}
              fontSize={14}
              tone={1}
            />
            <SvgMath
              x={248}
              y={258}
              math={`\\xrightarrow{${item.varName} \\to ${item.target}}`}
              fontSize={13}
            />
            <rect
              x={312}
              y={238}
              width={182}
              height={38}
              rx={6}
              fill="var(--mv-tone-3)"
              fillOpacity={0.16}
              stroke="var(--mv-tone-3)"
              strokeWidth={1.6}
            />
            <SvgMath
              x={403}
              y={257}
              math={item.limitStepTex}
              fontSize={14}
              tone={3}
            />
          </g>
        </svg>

        {caption && tab === initialTab && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Conferir com número perto do ponto:{' '}
            <Formula math={`${item.varName} = ${fmt(probe, 3)}`} />
          </span>
          <input
            type="range"
            min={-0.25}
            max={0.25}
            step={0.025}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            aria-label={`Valor de ${item.varName} perto de ${item.target}`}
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <span className={styles.cardLabel}>Expressão original</span>
            {valOrig === null ? (
              <span className={styles.holeBadge}>não existe em {item.varName} = {item.target} (0/0)</span>
            ) : (
              <Formula math={fmt(valOrig, 5)} />
            )}
          </div>
          <div className={styles.compareCard}>
            <span className={styles.cardLabel}>Expressão reescrita</span>
            <Formula math={fmt(valClean, 5)} />{' '}
            {valOrig !== null && Math.abs(valOrig - valClean) < 1e-8 && (
              <span className={styles.sameBadge}>idêntica à original</span>
            )}
          </div>
        </div>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          className={atTarget ? styles.activeBtn : undefined}
          onClick={() => setDelta(0)}
        >
          Testar {item.varName} = {item.target} (no ponto)
        </button>
        <button
          type="button"
          className={Math.abs(delta - 0.025) < 1e-6 ? styles.activeBtn : undefined}
          onClick={() => setDelta(0.025)}
        >
          Vizinho +0,025
        </button>
        <button
          type="button"
          className={Math.abs(delta + 0.025) < 1e-6 ? styles.activeBtn : undefined}
          onClick={() => setDelta(-0.025)}
        >
          Vizinho −0,025
        </button>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
