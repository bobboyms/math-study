import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador de famílias de primitivas F(x) + C, bomba de irrigação e tabela
// lida ao contrário (com destaque para a exceção n = -1 -> ln|x| + C).

const pnum = (v, d = 2) =>
  Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');
const mnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('.', '{,}');

const PUMP_PRESETS = [
  {label: 'Tanque vazio: Q(0) = 0 L', t0: 0, y0: 0, c: 0},
  {label: 'Reserva inicial: Q(0) = 120 L', t0: 0, y0: 120, c: 120},
  {label: 'Leitura em 1 min: Q(1) = 200 L', t0: 1, y0: 200, c: 200 - 100 * Math.LN2},
];

const FAMILY_PRESETS = [
  {label: 'F(0) = 0', x0: 0, y0: 0, c: 0},
  {label: 'F(1) = 4', x0: 1, y0: 4, c: 3},
  {label: 'F(1) = −2', x0: 1, y0: -2, c: -3},
  {label: 'F(−1) = 3', x0: -1, y0: 3, c: 2},
];

const TABLE_ROWS = [
  {
    id: 'pow2',
    label: 'n = 2 : x²',
    isPower: true,
    n: 2,
    fTex: 'x^2',
    FTex: '\\dfrac{x^3}{3} + C',
    checkTex: '\\left(\\dfrac{x^3}{3}\\right)^{\\prime} = x^2',
    funcs: [
      {f: (x) => x * x, domain: [-2.3, 2.3], tone: 2, dashed: true},
      {f: (x) => (x * x * x) / 3, domain: [-2.4, 2.4], tone: 1},
    ],
    sampleX: 1.5,
    fAt: (x) => x * x,
    FAt: (x) => (x * x * x) / 3,
  },
  {
    id: 'pow1',
    label: 'n = 1 : x',
    isPower: true,
    n: 1,
    fTex: 'x',
    FTex: '\\dfrac{x^2}{2} + C',
    checkTex: '\\left(\\dfrac{x^2}{2}\\right)^{\\prime} = x',
    funcs: [
      {f: (x) => x, domain: [-3.2, 3.2], tone: 2, dashed: true},
      {f: (x) => (x * x) / 2, domain: [-3.0, 3.0], tone: 1},
    ],
    sampleX: 2,
    fAt: (x) => x,
    FAt: (x) => (x * x) / 2,
  },
  {
    id: 'pow_neg1',
    label: 'n = −1 : 1/x (exceção!)',
    isPower: true,
    n: -1,
    fTex: 'x^{-1}\\,dx = \\int \\dfrac{1}{x}',
    FTex: '\\ln\\lvert x \\rvert + C',
    checkTex: '(\\ln\\lvert x \\rvert)^{\\prime} = \\dfrac{1}{x}',
    funcs: [
      {f: (x) => 1 / x, domain: [-3.6, -0.26], tone: 2, dashed: true},
      {f: (x) => 1 / x, domain: [0.26, 3.6], tone: 2, dashed: true},
      {f: (x) => Math.log(Math.abs(x)), domain: [-3.6, -0.05], tone: 1},
      {f: (x) => Math.log(Math.abs(x)), domain: [0.05, 3.6], tone: 1},
    ],
    sampleX: -2,
    fAt: (x) => 1 / x,
    FAt: (x) => Math.log(Math.abs(x)),
  },
  {
    id: 'pow_neg2',
    label: 'n = −2 : 1/x²',
    isPower: true,
    n: -2,
    fTex: 'x^{-2}\\,dx = \\int \\dfrac{1}{x^2}',
    FTex: '\\dfrac{x^{-1}}{-1} + C = -\\dfrac{1}{x} + C',
    checkTex: '\\left(-\\dfrac{1}{x}\\right)^{\\prime} = \\dfrac{1}{x^2}',
    funcs: [
      {f: (x) => 1 / (x * x), domain: [-3.6, -0.48], tone: 2, dashed: true},
      {f: (x) => 1 / (x * x), domain: [0.48, 3.6], tone: 2, dashed: true},
      {f: (x) => -1 / x, domain: [-3.6, -0.26], tone: 1},
      {f: (x) => -1 / x, domain: [0.26, 3.6], tone: 1},
    ],
    sampleX: 1.5,
    fAt: (x) => 1 / (x * x),
    FAt: (x) => -1 / x,
  },
  {
    id: 'sin',
    label: 'sen x',
    isPower: false,
    fTex: '\\sen x',
    FTex: '-\\cos x + C',
    checkTex: '(-\\cos x)^{\\prime} = \\sen x',
    funcs: [
      {f: (x) => Math.sin(x), domain: [-3.6, 3.6], tone: 2, dashed: true},
      {f: (x) => -Math.cos(x), domain: [-3.6, 3.6], tone: 1},
    ],
    sampleX: 1,
    fAt: (x) => Math.sin(x),
    FAt: (x) => -Math.cos(x),
  },
  {
    id: 'arctg',
    label: '1/(1 + x²)',
    isPower: false,
    fTex: '\\dfrac{1}{1 + x^2}',
    FTex: '\\arctg x + C',
    checkTex: '(\\arctg x)^{\\prime} = \\dfrac{1}{1 + x^2}',
    funcs: [
      {f: (x) => 1 / (1 + x * x), domain: [-3.6, 3.6], tone: 2, dashed: true},
      {f: (x) => Math.atan(x), domain: [-3.6, 3.6], tone: 1},
    ],
    sampleX: 1,
    fAt: (x) => 1 / (1 + x * x),
    FAt: (x) => Math.atan(x),
  },
];

// Centro dos rótulos F(x) e f(x) de cada linha da tabela, escolhido por conta:
// de 5 a 12 px da própria curva e a pelo menos 9 px da outra curva, da
// tangente, dos pontos, dos eixos e dos números dos eixos.
const TABLE_LABELS = {
  pow2: {F: [-2.74, -3.43], f: [-2.69, 4.07]},
  pow1: {F: [-3.39, 3.92], f: [-2.54, -3.43]},
  pow_neg1: {F: [3.41, 1.92], f: [1.16, 2.02]},
  pow_neg2: {F: [1.11, -2.33], f: [1.31, 2.17]},
  sin: {F: [-2.49, 1.62], f: [-1.89, -1.63]},
  arctg: {F: [3.41, 1.97], f: [-1.44, 1.12]},
};

export default function AntiderivativeFamilyExplorer({
  mode = 'family',
  preset = 'parabola',
  caption,
}) {
  const isPump = mode === 'pump' || (mode === 'family' && preset === 'pump');
  const [cTarget, setCTarget] = useState(0);
  const [cFrom, setCFrom] = useState(0);
  const [condPoint, setCondPoint] = useState(isPump ? [0, 0] : [0, 0]);
  const [x0, setX0] = useState(isPump ? 1 : 1);
  const [rowIdx, setRowIdx] = useState(2);

  const duration = 1.6;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(t, 0, duration);
  const cVal = playing ? cFrom + (cTarget - cFrom) * k : cTarget;

  const pickCondition = (ptX, ptY, newC) => {
    setCFrom(cVal);
    setCTarget(newC);
    setCondPoint([ptX, ptY]);
    play();
  };

  if (mode === 'table') {
    const row = TABLE_ROWS[rowIdx];
    const sx = row.sampleX;
    const sy = row.FAt(sx);
    const slope = row.fAt(sx);
    const dxSeg = 0.55;
    return (
      <div className={shared.wrapper} data-explorer="antiderivative-table">
        <CartesianPlane
          xMin={-3.8}
          xMax={3.8}
          yMin={-3.8}
          yMax={4.4}
          xUnit={50}
          yUnit={34}
          xStep={1}
          yStep={1}
          yLabelEvery={2}
          functions={row.funcs}
          segments={[
            {
              from: [sx - dxSeg, sy - slope * dxSeg],
              to: [sx + dxSeg, sy + slope * dxSeg],
              tone: 3,
              dashed: true,
            },
          ]}
          points={[
            {at: [sx, sy], tone: 1},
            {at: [sx, slope], tone: 2, open: true},
          ]}
          labels={[
            {at: TABLE_LABELS[row.id].F, math: 'F(x)', tone: 1},
            {at: TABLE_LABELS[row.id].f, math: 'f(x)', tone: 2},
          ]}
          axisLabels={['x', 'y']}
          caption={
            caption ??
            'Curva contínua F(x) (uma primitiva, com C = 0) e curva tracejada f(x) (o integrando). A inclinação de F(x) no ponto destacado coincide com a altura de f(x) no mesmo x.'
          }
        />
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula}>
            <Formula math={`\\int ${row.fTex}\\,dx = ${row.FTex} \\qquad \\Longleftrightarrow \\qquad ${row.checkTex}`} />
          </p>
          {row.n === -1 ? (
            <p>
              <strong>Por que a regra da potência falha em n = −1:</strong> aplicar{' '}
              <Formula math={'\\frac{x^{n+1}}{n+1}'} /> produz{' '}
              <Formula math={'\\frac{x^{-1+1}}{-1+1} = \\frac{x^0}{0}'} />, uma divisão por zero.
              Quem ocupa esse lugar é <Formula math={'\\ln\\lvert x \\rvert + C'} />, válida tanto
              para <Formula math={'x > 0'} /> quanto para <Formula math={'x < 0'} /> (no ponto{' '}
              <Formula math={'x = -2'} />, a inclinação de <Formula math={'\\ln\\lvert x \\rvert'} /> é{' '}
              <Formula math={'\\frac{1}{-2} = -0{,}5'} />).
            </p>
          ) : (
            <p>
              Conferência em <Formula math={`x = ${mnum(sx, 1)}`} />: a altura de{' '}
              <Formula math="f(x)" /> vale <strong>{pnum(slope, 2)}</strong>, que é exatamente a
              inclinação da tangente tracejada em <Formula math="F(x)" />.
            </p>
          )}
        </div>
        <div className={shared.controls}>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.4rem'}}>
            {TABLE_ROWS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRowIdx(idx)}
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: 6,
                  border: '1px solid var(--ifm-color-emphasis-300)',
                  background: idx === rowIdx ? 'var(--ifm-color-primary)' : 'transparent',
                  color: idx === rowIdx ? '#fff' : 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isPump) {
    const q = (tt) => (200 * tt) / (tt * tt + 1);
    const Q0 = (tt) => 100 * Math.log(tt * tt + 1);
    const bgCs = [0, 120];
    const slope = q(x0);
    const dtSeg = 0.55;
    const yAtX0 = Q0(x0) + cVal;
    const delivered = Q0(5);

    return (
      <div className={shared.wrapper} data-explorer="antiderivative-pump">
        <CartesianPlane
          xMin={0}
          xMax={5.3}
          yMin={0}
          yMax={520}
          xUnit={68}
          yUnit={0.48}
          xStep={1}
          yStep={100}
          padding={52}
          functions={[
            ...bgCs.map((cc) => ({
              f: (tt) => Q0(tt) + cc,
              domain: [0, 5],
              muted: true,
              dashed: true,
            })),
            {f: (tt) => Q0(tt) + cVal, domain: [0, 5], tone: 1},
          ]}
          segments={[
            {
              from: [Math.max(0, x0 - dtSeg), yAtX0 - slope * dtSeg],
              to: [Math.min(5.2, x0 + dtSeg), yAtX0 + slope * dtSeg],
              tone: 2,
              dashed: true,
            },
          ]}
          points={[
            {at: [x0, yAtX0], tone: 2},
            {at: condPoint, tone: 3, r: 5},
          ]}
          labels={[
            // A fórmula vale para a família inteira: fica no canto livre, acima
            // de todas as curvas (antes, cobria a curva cheia).
            {at: [0.3, 470], math: 'Q(t) = F(t) + C', tone: 1, anchor: 'start'},
          ]}
          axisLabels={['t\\text{ (min)}', 'Q\\text{ (L)}']}
          caption={
            caption ??
            'Curvas de volume acumulado Q(t) no reservatório para diferentes volumes iniciais C. Em cada instante t, todas as curvas têm a mesma inclinação q(t), que é a vazão da bomba.'
          }
        />
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula}>
            <Formula
              math={`q(${mnum(x0, 1)}) = \\frac{200 \\times ${mnum(x0, 1)}}{${mnum(x0, 1)}^2 + 1} = ${mnum(slope, 1)}\\text{ L/min}, \\qquad Q(5) - Q(0) = 100\\ln 26 \\approx ${mnum(delivered, 1)}\\text{ L}`}
            />
          </p>
          <p>
            Com <Formula math={`C = ${mnum(cVal, 1)}`} /> L iniciais no tanque, o volume vai de{' '}
            <strong>{pnum(cVal, 1)} L</strong> em <Formula math="t = 0" /> até{' '}
            <strong>{pnum(delivered + cVal, 1)} L</strong> em <Formula math="t = 5" />. A água
            entregue pela bomba é sempre <strong>{pnum(delivered, 1)} L</strong>: a constante{' '}
            <Formula math="C" /> desaparece na subtração <Formula math="Q(5) - Q(0)" />.
          </p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Instante inspecionado: <strong>t = {pnum(x0, 1)} min</strong> (vazão = {pnum(slope, 1)} L/min)
            </span>
            <input
              type="range"
              min={0}
              max={5}
              step={0.5}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
            />
          </label>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.4rem'}}>
            {PUMP_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => pickCondition(p.t0, p.y0, p.c)}
                style={{
                  padding: '0.35rem 0.65rem',
                  borderRadius: 6,
                  border: '1px solid var(--ifm-color-emphasis-300)',
                  background: Math.abs(cTarget - p.c) < 0.2 ? 'var(--ifm-color-primary)' : 'transparent',
                  color: Math.abs(cTarget - p.c) < 0.2 ? '#fff' : 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.86rem',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const bgCs = [-3, 0, 3];
  const slope = 2 * x0;
  const dxSeg = 0.55;
  const yChosen = x0 * x0 + cVal;

  return (
    <div className={shared.wrapper} data-explorer="antiderivative-family">
      <CartesianPlane
        xMin={-2.6}
        xMax={3.1}
        yMin={-4}
        yMax={8}
        xUnit={66}
        yUnit={22}
        xStep={1}
        yStep={2}
        functions={[
          ...bgCs.map((cc) => ({
            f: (x) => x * x + cc,
            domain: [-2.3, 2.3],
            muted: true,
            dashed: true,
          })),
          {f: (x) => x * x + cVal, domain: [-2.3, 2.3], tone: 1},
        ]}
        segments={[
          ...bgCs.map((cc) => ({
            from: [x0 - dxSeg, x0 * x0 + cc - slope * dxSeg],
            to: [x0 + dxSeg, x0 * x0 + cc + slope * dxSeg],
            muted: true,
            dashed: true,
          })),
          {
            from: [x0 - dxSeg, yChosen - slope * dxSeg],
            to: [x0 + dxSeg, yChosen + slope * dxSeg],
            tone: 2,
            dashed: true,
          },
        ]}
        points={[
          {at: [x0, yChosen], tone: 2},
          {at: condPoint, tone: 3, r: 5},
        ]}
        labels={[
          {
            // À direita da ponta da curva (x = 2,3), onde nenhuma curva passa
            // (xMax = 3,1 deixa lugar para o rótulo inteiro);
            // com C ≥ 3 a ponta sai do quadro e o rótulo vai para dentro do U,
            // acima e à esquerda do ponto onde a curva cruza y = 7,4.
            ...(cVal < 3
              ? {at: [2.3, 2.3 * 2.3 + cVal], anchor: 'start', dx: 8}
              : {at: [Math.sqrt(7.4 - cVal), 7.4], anchor: 'end', dx: -16}),
            math: cVal === 0 ? 'x^2' : cVal > 0 ? `x^2 + ${mnum(cVal, 1)}` : `x^2 - ${mnum(Math.abs(cVal), 1)}`,
            tone: 1,
          },
        ]}
        axisLabels={['x', 'y']}
        caption={
          caption ??
          'Família de primitivas F(x) = x² + C de f(x) = 2x. No mesmo valor de x, todas as curvas têm retas tangentes paralelas com inclinação 2x; fixar uma condição inicial escolhe um único valor de C.'
        }
      />
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`F(x) = x^2 ${cVal >= 0 ? `+ ${mnum(cVal, 1)}` : `- ${mnum(Math.abs(cVal), 1)}`}, \\qquad F^{\\prime}(${mnum(x0, 1)}) = 2 \\times (${mnum(x0, 1)}) = ${mnum(slope, 1)}`}
          />
        </p>
        <p>
          Em <Formula math={`x = ${mnum(x0, 1)}`} />, todas as parábolas da família têm inclinação{' '}
          <strong>{pnum(slope, 1)}</strong>. Clique numa condição inicial <Formula math="F(x_0) = y_0" />{' '}
          abaixo para travar a única curva da família que passa por aquele ponto.
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Constante vertical: <strong>C = {pnum(cTarget, 1)}</strong>
          </span>
          <input
            type="range"
            min={-3.5}
            max={3.5}
            step={0.5}
            value={cTarget}
            disabled={playing}
            onChange={(e) => {
              const v = Number(e.target.value);
              setCTarget(v);
              setCondPoint([0, v]);
            }}
          />
        </label>
        <label className={shared.control}>
          <span>
            Ponto das tangentes: <strong>x = {pnum(x0, 1)}</strong> (inclinação 2x = {pnum(slope, 1)})
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.5}
            value={x0}
            onChange={(e) => setX0(Number(e.target.value))}
          />
        </label>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.4rem'}}>
          {FAMILY_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => pickCondition(p.x0, p.y0, p.c)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: 6,
                border: '1px solid var(--ifm-color-emphasis-300)',
                background: Math.abs(cTarget - p.c) < 1e-6 ? 'var(--ifm-color-primary)' : 'transparent',
                color: Math.abs(cTarget - p.c) < 1e-6 ? '#fff' : 'inherit',
                cursor: 'pointer',
                fontSize: '0.86rem',
              }}
            >
              Condição {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
