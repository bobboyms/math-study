import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador da família de primitivas F(x) + C e da barra de avaliação
// F(b) - F(a) da Segunda Parte do TFC (lição 9.25).
//
// Modos:
// - 'motivator': compara ao vivo a área sob v(t) = t^2 em [0, b] com o salto
//   s(b) - s(0) = b^3/3 na curva da primitiva, para qualquer b em [0, 3].
// - 'family': exibe a pilha vertical F(x) + C e a reta tangente em x_0,
//   mostrando que mudar C desloca o gráfico sem alterar a inclinação F'(x_0).
// - 'evaluation': mostra a Segunda Parte do TFC: quando C varia em [-4, 4],
//   a curva F(x) + C sobe ou desce em bloco, mas a barra vertical F(b) - F(a)
//   mantém sempre o mesmo comprimento.

const tnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const pnum = (v, d = 2) => v.toFixed(d).replace('.', ',');
const signedC = (c) => (Math.abs(c) < 1e-9 ? '' : c > 0 ? ` + ${tnum(c, 1)}` : ` - ${tnum(Math.abs(c), 1)}`);

const EXAMPLES = {
  t2: {
    id: 't2',
    button: '∫₀³ t² dt = 9',
    f: (x) => x * x,
    F: (x) => (x * x * x) / 3,
    a: 0,
    b: 3,
    dom: [-0.25, 3.15],
    intTex: '\\int_0^3 t^2\\,dt',
    FTex: '\\frac{x^3}{3}',
    fTex: 'x^2',
    resTex: '9',
    box: {xMin: -0.4, xMax: 4.0, yMin: -5, yMax: 14, xUnit: 82, yUnit: 11.5, yStep: 3},
  },
  sqrt: {
    id: 'sqrt',
    button: '∫₁⁴ √x dx = 14/3',
    f: (x) => Math.sqrt(Math.max(0, x)),
    F: (x) => (2 / 3) * Math.pow(Math.max(0, x), 1.5),
    a: 1,
    b: 4,
    dom: [0, 4.15],
    intTex: '\\int_1^4 \\sqrt{x}\\,dx',
    FTex: '\\frac{2}{3}x^{3/2}',
    fTex: '\\sqrt{x}',
    resTex: '\\frac{14}{3} \\approx 4{,}67',
    box: {xMin: -0.3, xMax: 5.0, yMin: -4.5, yMax: 10.5, xUnit: 68, yUnit: 14, yStep: 3},
  },
  sen: {
    id: 'sen',
    button: '∫ sen x dx de 0 a π = 2',
    f: (x) => Math.sin(x),
    F: (x) => -Math.cos(x),
    a: 0,
    b: Math.PI,
    dom: [-0.25, 3.3],
    intTex: '\\int_0^{\\pi} \\sen x\\,dx',
    FTex: '-\\cos x',
    fTex: '\\sen x',
    resTex: '2',
    box: {xMin: -0.4, xMax: 4.2, yMin: -6, yMax: 6, xUnit: 78, yUnit: 18, yStep: 2},
  },
};

function samplePoly(fn, a, b, n = 32) {
  if (b - a < 0.01) return [];
  const pts = [[a, 0]];
  for (let i = 0; i <= n; i += 1) {
    const x = a + ((b - a) * i) / n;
    pts.push([x, fn(x)]);
  }
  pts.push([b, 0]);
  return pts;
}

export default function FundamentalEvaluationBar({
  mode = 'evaluation',
  initialExample = 't2',
  caption,
}) {
  const [exKey, setExKey] = useState(initialExample);
  const ex = EXAMPLES[exKey] ?? EXAMPLES.t2;
  const [cVal, setCVal] = useState(mode === 'family' ? 1.5 : 0);
  const [bVal, setBVal] = useState(3);
  const [x0Val, setX0Val] = useState(1.5);

  const duration = 3.0;
  const {ref, t, play, playing, stop} = useAnimation({
    duration,
    autoplay: mode === 'motivator',
  });
  const k = stage(t, 0, duration);

  if (mode === 'motivator') {
    const b = playing ? 3 * k : bVal;
    const val = (b * b * b) / 3;
    const poly = samplePoly((u) => u * u, 0, b);

    return (
      <div ref={ref} className={shared.wrapper} data-explorer="ftc-motivator">
        <div className={shared.parameterGrid}>
          <CartesianPlane
            xMin={-0.3}
            xMax={3.4}
            yMin={-1}
            yMax={10}
            xUnit={66}
            yUnit={17}
            xStep={1}
            yStep={3}
            polygons={poly.length ? [{points: poly, tone: 2}] : []}
            functions={[{f: (u) => u * u, domain: [0, 3.1], tone: 1}]}
            points={[{at: [b, b * b], tone: 1}]}
            labels={[{at: [1.15, 8.3], math: 'v(t) = t^2', tone: 1}]}
            axisLabels={['t', 'v']}
          />
          <CartesianPlane
            xMin={-0.3}
            xMax={3.4}
            yMin={-1}
            yMax={10}
            xUnit={66}
            yUnit={17}
            xStep={1}
            yStep={3}
            functions={[{f: (u) => (u * u * u) / 3, domain: [0, 3.05], tone: 2}]}
            segments={b > 0.05 ? [{from: [b, 0], to: [b, val], tone: 3}] : []}
            points={[{at: [0, 0], tone: 3, open: true}, {at: [b, val], tone: 3}]}
            labels={[{at: [1.2, 8.3], math: 's(t) = \\frac{t^3}{3}', tone: 2}]}
            axisLabels={['t', 's']}
          />
        </div>
        <p className={shared.caption}>
          {caption ??
            'À esquerda, a área acumulada sob a velocidade v(t) = t². À direita, a subida da primitiva s(t) = t³/3 desde t = 0 até t = b. Mova b: os dois números coincidem em todos os instantes.'}
        </p>

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`\\int_0^{${tnum(b, 1)}} t^2\\,dt = ${tnum(val, 3)} \\quad \\text{e} \\quad s(${tnum(b, 1)}) - s(0) = \\frac{${tnum(b, 1)}^3}{3} - 0 = ${tnum(val, 3)}\\text{ m}`}
            />
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Instante final: <strong>b = {pnum(b, 1)} s</strong>
            </span>
            <input
              type="range"
              min={0}
              max={3}
              step={0.1}
              value={b}
              onChange={(e) => {
                stop();
                setBVal(Number(e.target.value));
              }}
              aria-label="Instante final b em segundos"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setBVal(3);
              play();
            }}
          >
            Acumular de 0 a 3 s
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'family') {
    const fam = exKey === 'sen' ? EXAMPLES.sen : EXAMPLES.t2;
    const y0 = fam.F(x0Val) + cVal;
    const slope = fam.f(x0Val);
    const dx = 0.5;

    return (
      <div className={shared.wrapper} data-explorer="ftc-family">
        <CartesianPlane
          xMin={fam.box.xMin}
          xMax={fam.box.xMax}
          yMin={fam.box.yMin}
          yMax={fam.box.yMax}
          xUnit={fam.box.xUnit}
          yUnit={fam.box.yUnit}
          xStep={1}
          yStep={fam.box.yStep}
          functions={[
            ...[-3, 0, 3].map((ghostC) => ({
              f: (x) => fam.F(x) + ghostC,
              domain: fam.dom,
              muted: true,
              dashed: true,
            })),
            {f: (x) => fam.F(x) + cVal, domain: fam.dom, tone: 1},
          ]}
          segments={[
            {
              from: [x0Val - dx, y0 - slope * dx],
              to: [x0Val + dx, y0 + slope * dx],
              tone: 3,
            },
          ]}
          points={[{at: [x0Val, y0], tone: 1}]}
          labels={[
            // À direita do eixo y (centrado, cobria o eixo); no seno, acima de
            // todas as curvas, que chegam a 5 com C = 4.
            {at: [0, fam.id === 'sen' ? 5.5 : fam.box.yMax - 1.4], math: `F(x) = ${fam.FTex}${signedC(cVal)}`, tone: 1, anchor: 'start', dx: 10}]}
          axisLabels={['x', 'y']}
          caption={
            caption ??
            'A pilha de primitivas F(x) + C. Deslize C: a curva azul sobe ou desce inteira, mas a inclinação do segmento tangente verde em x₀ permanece cravada em f(x₀).'
          }
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`x_0 = ${tnum(x0Val, 1)}:\\quad F(x_0) + C = ${tnum(y0, 2)}, \\quad \\text{mas } (F + C)'(${tnum(x0Val, 1)}) = f(${tnum(x0Val, 1)}) = ${tnum(slope, 2)}`}
            />
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Constante somada: <strong>C = {pnum(cVal, 1)}</strong>
            </span>
            <input
              type="range"
              min={-4}
              max={4}
              step={0.5}
              value={cVal}
              onChange={(e) => setCVal(Number(e.target.value))}
              aria-label="Constante C da família de primitivas"
            />
          </label>
          <label className={shared.control}>
            <span>
              Ponto onde medimos a inclinação: <strong>x₀ = {pnum(x0Val, 1)}</strong>
            </span>
            <input
              type="range"
              min={0.2}
              max={2.8}
              step={0.2}
              value={x0Val}
              onChange={(e) => setX0Val(Number(e.target.value))}
              aria-label="Ponto x0 da reta tangente"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          {['t2', 'sen'].map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={exKey === key}
              onClick={() => setExKey(key)}
            >
              Primitivas de {key === 't2' ? 'x²' : 'sen x'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const C = playing ? Number((4 * Math.sin(2 * Math.PI * k)).toFixed(2)) : cVal;
  const FaC = ex.F(ex.a) + C;
  const FbC = ex.F(ex.b) + C;
  const diff = ex.F(ex.b) - ex.F(ex.a);
  // O número da barra fica na altura do meio dela, salvo quando o eixo x passa
  // por ali: então ele sobe (ou desce) para a ponta da barra.
  const midY = (FaC + FbC) / 2;
  const barLabelY = Math.abs(midY) * ex.box.yUnit < 20 ? (midY >= 0 ? FbC : FaC) : midY;

  return (
    <div ref={ref} className={shared.wrapper} data-explorer="ftc-evaluation">
      <CartesianPlane
        xMin={ex.box.xMin}
        xMax={ex.box.xMax}
        yMin={ex.box.yMin}
        yMax={ex.box.yMax}
        xUnit={ex.box.xUnit}
        yUnit={ex.box.yUnit}
        xStep={1}
        yStep={ex.box.yStep}
        functions={[
          ...(Math.abs(C) > 0.05 ? [{f: ex.F, domain: ex.dom, muted: true, dashed: true}] : []),
          {f: (x) => ex.F(x) + C, domain: ex.dom, tone: 1},
        ]}
        segments={[
          {from: [ex.a, FaC], to: [ex.b, FaC], muted: true, dashed: true},
          {from: [ex.b, FaC], to: [ex.b, FbC], tone: 3},
        ]}
        points={[
          {at: [ex.a, FaC], tone: 1},
          {at: [ex.b, FbC], tone: 1},
          {at: [ex.b, FaC], tone: 3, open: true},
        ]}
        labels={[
          {at: [0, ex.id === 'sen' ? 5.4 : ex.box.yMax - 1.3], math: `F(x) + C = ${ex.FTex}${signedC(C)}`, tone: 1, anchor: 'start', dx: 10},
          {at: [ex.b + 0.45, barLabelY], math: `${tnum(diff, 2)}`, tone: 3},
        ]}
        axisLabels={['x', 'F(x) + C']}
        caption={
          caption ??
          'A Segunda Parte do TFC no gráfico da primitiva. Mude a constante C: a curva azul inteira sobe ou desce, mas a barra vertical verde entre F(a) + C e F(b) + C conserva sempre o mesmo comprimento.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`${ex.intTex} = \\big(F(b) + C\\big) - \\big(F(a) + C\\big) = (${tnum(FbC, 2)}) - (${tnum(FaC, 2)}) = ${ex.resTex}`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Constante escolhida na primitiva: <strong>C = {pnum(C, 1)}</strong>
          </span>
          <input
            type="range"
            min={-4}
            max={4}
            step={0.5}
            value={C}
            onChange={(e) => {
              stop();
              setCVal(Number(e.target.value));
            }}
            aria-label="Constante C da primitiva"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {Object.values(EXAMPLES).map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={exKey === item.id}
            onClick={() => {
              stop();
              setExKey(item.id);
            }}
          >
            {item.button}
          </button>
        ))}
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            setCVal(0);
            play();
          }}
        >
          Mover constante C
        </button>
      </div>
    </div>
  );
}
