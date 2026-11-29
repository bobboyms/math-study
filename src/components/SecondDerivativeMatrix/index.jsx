import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

// Explorador em dois modos:
// 1. mode="quadrants": separa crescimento (sinal de f') de concavidade (sinal
//    de f'') nos quatro cruzamentos possíveis: e^x, ln x, e^{-x} e -x^2 (x > 0).
// 2. mode="test": aplica o Teste da Segunda Derivada em pontos críticos com
//    f'(c) = 0 e confronta x^4, -x^4 e x^3 em x = 0, onde f''(0) = 0 não decide
//    nem garante inflexão.

const QUADRANTS = {
  pp: {
    button: 'Sobe acelerando: eˣ',
    badge: "f'(x) > 0 \\text{ e } f''(x) > 0",
    summary: 'Crescente e côncava para cima: a inclinação é positiva e aumenta ao avançar.',
    tex: "f(x) = e^x, \\quad f'(x) = e^x, \\quad f''(x) = e^x",
    f: (x) => Math.exp(x),
    d1: (x) => Math.exp(x),
    d2: (x) => Math.exp(x),
    xMin: -2.2,
    xMax: 2,
    yMin: -0.6,
    yMax: 6.5,
    xUnit: 68,
    yUnit: 34,
    slider: [-1.6, 1.5, 0.1],
    anim: [-1.4, 0.8],
  },
  pn: {
    button: 'Sobe freando: ln x',
    badge: "f'(x) > 0 \\text{ e } f''(x) < 0",
    summary: 'Crescente e côncava para baixo: continua subindo, porém com tangente cada vez mais deitada.',
    tex: "f(x) = \\ln x, \\quad f'(x) = \\frac{1}{x}, \\quad f''(x) = -\\frac{1}{x^2}",
    f: (x) => Math.log(x),
    d1: (x) => 1 / x,
    d2: (x) => -1 / (x * x),
    domain: [0.12, 5.4],
    xMin: -0.4,
    xMax: 5.4,
    yMin: -2.2,
    yMax: 2.3,
    xUnit: 52,
    yUnit: 52,
    slider: [0.4, 4.8, 0.2],
    anim: [0.5, 2.4],
  },
  np: {
    button: 'Desce freando: e⁻ˣ',
    badge: "f'(x) < 0 \\text{ e } f''(x) > 0",
    summary: 'Decrescente e côncava para cima: a curva desce, mas fica acima das tangentes e suaviza a queda.',
    tex: "f(x) = e^{-x}, \\quad f'(x) = -e^{-x}, \\quad f''(x) = e^{-x}",
    f: (x) => Math.exp(-x),
    d1: (x) => -Math.exp(-x),
    d2: (x) => Math.exp(-x),
    xMin: -1.6,
    xMax: 2.8,
    yMin: -0.6,
    yMax: 5.2,
    xUnit: 66,
    yUnit: 40,
    slider: [-1.2, 2.4, 0.1],
    anim: [-1, 1],
  },
  nn: {
    button: 'Desce acelerando: −x² (x > 0)',
    badge: "f'(x) < 0 \\text{ e } f''(x) < 0",
    summary: 'Decrescente e côncava para baixo: a inclinação já é negativa e fica ainda mais negativa.',
    tex: "f(x) = -x^2\\ (x > 0), \\quad f'(x) = -2x, \\quad f''(x) = -2",
    f: (x) => -x * x,
    d1: (x) => -2 * x,
    d2: () => -2,
    domain: [0, 2.5],
    xMin: -0.3,
    xMax: 2.5,
    yMin: -5.6,
    yMax: 0.8,
    xUnit: 96,
    yUnit: 38,
    slider: [0.2, 2.2, 0.1],
    anim: [0.3, 1.5],
  },
};

const TEST_CASES = {
  cubicCrit: {
    button: 'x³ − 3x (teste decide)',
    badge: "f'(-1)=0,\\ f''(-1)=-6 \\text{ (máx)} \\quad ; \\quad f'(1)=0,\\ f''(1)=+6 \\text{ (mín)}",
    verdict: 'Nos dois pontos críticos f\'\' não é zero: negativa em −1 dá máximo local; positiva em 1 dá mínimo local.',
    tex: "f(x) = x^3 - 3x, \\quad f'(x) = 3x^2 - 3, \\quad f''(x) = 6x",
    f: (x) => x * x * x - 3 * x,
    d1: (x) => 3 * x * x - 3,
    d2: (x) => 6 * x,
    xMin: -2.3,
    xMax: 2.3,
    yMin: -3.5,
    yMax: 3.5,
    xUnit: 64,
    yUnit: 36,
    slider: [-2, 2, 0.1],
    anim: [-1.6, 1],
    critPoints: [
      {at: [-1, 2], tone: 3, r: 5.5, label: '\\text{máx}', dx: 0, dy: -16},
      {at: [1, -2], tone: 3, r: 5.5, label: '\\text{mín}', dx: 0, dy: 20},
    ],
    critLines: [
      {m: 0, n: 2, dashed: true, muted: true},
      {m: 0, n: -2, dashed: true, muted: true},
    ],
  },
  x4vsx3: {
    button: 'x⁴ contra x³ em x = 0',
    badge: "x^4:\\ f'(0)=0,\\ f''(0)=0 \\text{ (mínimo, sem inflexão!)}",
    verdict: 'Em x = 0, x⁴ tem f\'\'(0) = 0, mas f\'\'(x) = 12x² é positiva dos dois lados: a concavidade não troca (sem inflexão) e 0 é mínimo local. A curva cinza é x³, que troca de sinal.',
    tex: "f(x) = x^4, \\quad f'(x) = 4x^3, \\quad f''(x) = 12x^2",
    f: (x) => x ** 4,
    compare: (x) => x ** 3,
    d1: (x) => 4 * x ** 3,
    d2: (x) => 12 * x * x,
    xMin: -1.8,
    xMax: 1.8,
    yMin: -2.6,
    yMax: 3.4,
    xUnit: 82,
    yUnit: 40,
    slider: [-1.3, 1.3, 0.1],
    anim: [-1.1, 0.9],
    critPoints: [{at: [0, 0], tone: 3, r: 5.5, label: '\\text{mín}', dx: -26, dy: -18}],
    critLines: [{m: 0, n: 0, dashed: true, muted: true}],
  },
  x3crit: {
    button: 'x³ em x = 0 (inflexão)',
    badge: "x^3:\\ f'(0)=0,\\ f''(0)=0 \\text{ (inflexão, nem máx nem mín)}",
    verdict: 'Mesmo par f\'(0) = 0 e f\'\'(0) = 0 de x⁴, mas aqui f\'\'(x) = 6x muda de negativa para positiva: (0, 0) é inflexão e não extremo. A curva cinza é x⁴.',
    tex: "f(x) = x^3, \\quad f'(x) = 3x^2, \\quad f''(x) = 6x",
    f: (x) => x ** 3,
    compare: (x) => x ** 4,
    d1: (x) => 3 * x * x,
    d2: (x) => 6 * x,
    xMin: -1.8,
    xMax: 1.8,
    yMin: -2.6,
    yMax: 3.4,
    xUnit: 82,
    yUnit: 40,
    slider: [-1.3, 1.3, 0.1],
    anim: [-1.1, 0.9],
    critPoints: [{at: [0, 0], tone: 3, r: 5.5, label: '\\text{inflexão}', dx: -34, dy: -25}],
    critLines: [{m: 0, n: 0, dashed: true, muted: true}],
  },
  negX4: {
    button: '−x⁴ em x = 0 (máximo)',
    badge: "-x^4:\\ f'(0)=0,\\ f''(0)=0 \\text{ (máximo, sem inflexão)}",
    verdict: 'Terceiro desfecho para f\'(0) = 0 e f\'\'(0) = 0: agora f\'\'(x) = −12x² é negativa dos dois lados, dando máximo local sem inflexão.',
    tex: "f(x) = -x^4, \\quad f'(x) = -4x^3, \\quad f''(x) = -12x^2",
    f: (x) => -(x ** 4),
    d1: (x) => -4 * x ** 3,
    d2: (x) => -12 * x * x,
    xMin: -1.8,
    xMax: 1.8,
    yMin: -3.4,
    yMax: 1.4,
    xUnit: 82,
    yUnit: 46,
    slider: [-1.3, 1.3, 0.1],
    anim: [-1.1, 0.9],
    critPoints: [{at: [0, 0], tone: 3, r: 5.5, label: '\\text{máx (sem inflexão)}', dx: -74, dy: -18}],
    critLines: [{m: 0, n: 0, dashed: true, muted: true}],
  },
};

export default function SecondDerivativeMatrix({
  mode = 'quadrants',
  caption,
}) {
  const isQuad = mode === 'quadrants';
  const catalog = isQuad ? QUADRANTS : TEST_CASES;
  const firstKey = isQuad ? 'pn' : 'cubicCrit';
  const [selected, setSelected] = useState(firstKey);
  const [manual, setManual] = useState(null);
  const duration = 3.2;
  const {ref, t, playing, play, stop} = useAnimation({duration, autoplay: true});
  const p = stage(t, 0, duration);

  const item = catalog[selected] ?? catalog[firstKey];
  const xAnim = item.anim[0] + (item.anim[1] - item.anim[0]) * p;
  const x = !playing && manual !== null ? manual : xAnim;
  const y = item.f(x);
  const d1 = item.d1(x);
  const d2 = item.d2(x);

  const functions = [
    // tone 0 é o cinza neutro do CartesianPlane; `muted` não vale para
    // funções, e a curva de comparação saía azul como a principal, embora o
    // texto a chame de "curva cinza".
    ...(item.compare ? [{f: item.compare, tone: 0}] : []),
    {f: item.f, domain: item.domain, tone: 1},
  ];
  const lines = [
    ...(item.critLines ?? []),
    {m: d1, n: y - d1 * x, dashed: true, tone: 2},
  ];
  const points = [
    ...(item.critPoints ?? []),
    {at: [x, y], tone: 2, r: 6},
  ];

  const defaultCaption = isQuad
    ? 'Escolha um dos quatro comportamentos e deslize x: o sinal de f\' diz se a curva sobe ou desce; o sinal de f\'\' diz para que lado ela entorta.'
    : 'Compare onde f\'\'(c) decide o extremo (x³ − 3x) com os três casos em que f\'(0) = 0 e f\'\'(0) = 0: em cinza aparece a curva vizinha para confrontar x⁴ e x³.';

  return (
    <div ref={ref} className={shared.wrapper} data-explorer={`second-derivative-${mode}`}>
      {/* Caixa em HTML, e não em SVG: o rótulo do SvgMath tem no máximo 260 px
          de largura, e os resumos mais longos quebravam a linha por cima da
          borda da caixa. Aqui o texto quebra dentro dela. */}
      <div
        role="note"
        aria-label="Resumo algébrico do caso selecionado"
        style={{
          border: '1px solid var(--mv-guide)',
          borderRadius: '6px',
          padding: '0.45rem 0.75rem',
          marginBottom: '0.35rem',
          textAlign: 'center',
          fontSize: '1.05rem',
          color: 'var(--mv-tone-1)',
        }}
      >
        <Formula math={item.badge} />
      </div>

      <CartesianPlane
        xMin={item.xMin}
        xMax={item.xMax}
        yMin={item.yMin}
        yMax={item.yMax}
        xUnit={item.xUnit}
        yUnit={item.yUnit}
        functions={functions}
        lines={lines}
        points={points}
        axisLabels={['x', 'y']}
        caption={caption ?? defaultCaption}
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={item.tex} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`x = ${mathNumber(x, 1)}: \\quad f(x) = ${mathNumber(y, 2)}, \\quad f'(x) = ${mathNumber(d1, 2)}, \\quad f''(x) = ${mathNumber(d2, 2)}`}
          />
        </p>
        <p>{isQuad ? item.summary : item.verdict}</p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto de inspeção: <strong>x = {fmt(x, 1)}</strong>
          </span>
          <input
            type="range"
            min={item.slider[0]}
            max={item.slider[1]}
            step={item.slider[2]}
            value={Number(x.toFixed(1))}
            onChange={(e) => {
              stop();
              setManual(Number(e.target.value));
            }}
            aria-label="Ponto de inspeção x"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {Object.entries(catalog).map(([key, entry]) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            onClick={() => {
              stop();
              setSelected(key);
              setManual(null);
              play();
            }}
          >
            {entry.button}
          </button>
        ))}
      </div>
    </div>
  );
}
