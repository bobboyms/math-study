import React, {useState} from 'react';
import RiemannSum from '../RiemannSum';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Refinador de somas de Riemann sobre v(t) = t² em [0, 3]:
// - 'methods': compara onde ler a altura em cada pedaço (esquerda, direita ou
//   ponto médio) e mostra por que uma falta, a outra sobra e o meio compensa;
// - 'refine': refina n em {4, 10, 30, 100} (ou anima de 4 até 100) exibindo ao
//   vivo as três somas e o intervalo entre esquerda e direita fechando em 9.

const A = 0;
const B = 3;
const EXACT = 9;
const f = (t) => t * t;

const METHODS = [
  {id: 'left', label: 'Pela esquerda'},
  {id: 'right', label: 'Pela direita'},
  {id: 'mid', label: 'Pelo ponto médio'},
];

function computeSum(n, method) {
  const w = (B - A) / n;
  let total = 0;
  for (let i = 0; i < n; i += 1) {
    const x0 = A + i * w;
    const x1 = x0 + w;
    const sample = method === 'right' ? x1 : method === 'mid' ? (x0 + x1) / 2 : x0;
    total += f(sample) * w;
  }
  return total;
}

const texNum = (v, digits = 4) =>
  Number(v).toFixed(digits).replace(/\.?0+$/, '').replace('.', '{,}');

const ptNum = (v, digits = 4) =>
  Number(v).toFixed(digits).replace(/\.?0+$/, '').replace('.', ',');

export default function RiemannRefiner({
  mode = 'refine',
  initialN = 10,
  initialMethod = 'left',
  caption,
}) {
  const [nChoice, setNChoice] = useState(initialN);
  const [method, setMethod] = useState(initialMethod);

  const duration = 2.6;
  const {ref, t, play, playing} = useAnimation({duration, autoplay: false});
  const prog = stage(t, 0, duration);

  const n = playing ? Math.max(4, Math.round(4 + 96 * prog)) : nChoice;
  const dt = (B - A) / n;
  const leftSum = computeSum(n, 'left');
  const rightSum = computeSum(n, 'right');
  const midSum = computeSum(n, 'mid');
  const gap = rightSum - leftSum;

  const activeValue =
    method === 'right' ? rightSum : method === 'mid' ? midSum : leftSum;
  const signedErr = activeValue - EXACT;

  // Escala [5, 13] para visualizar a faixa [esquerda, direita] fechando sobre 9.
  const barX = (val) => 28 + ((Math.max(5, Math.min(13, val)) - 5) / 8) * 464;

  const methodExplanation = {
    left: `Na leitura pela esquerda, cada retângulo usa o início do pedaço. Como t² cresce em [0, 3], todos ficam abaixo da curva: faltam ${ptNum(EXACT - leftSum, 4)} para chegar a 9.`,
    right: `Na leitura pela direita, cada retângulo usa o fim do pedaço. Todos passam acima da curva (faixas em destaque): sobram ${ptNum(rightSum - EXACT, 4)} além de 9.`,
    mid: `No ponto médio, metade de cada topo passa acima da curva e metade fica abaixo. Os dois erros quase se anulam: a diferença para 9 cai para ${ptNum(Math.abs(signedErr), 4)}.`,
  }[method];

  const defaultCaption =
    mode === 'methods'
      ? 'Os mesmos pedaços em [0, 3] sob v(t) = t², mudando onde a altura é lida: início (esquerda), fim (direita) ou centro (ponto médio) de cada fatia.'
      : 'Refinamento de n em [0, 3] sob v(t) = t². Ao crescer n, a soma pela esquerda sobe, a soma pela direita desce e o intervalo entre as duas fecha sobre o valor exato 9.';

  const nOptions = mode === 'methods' ? [4, 10] : [4, 10, 30, 100];

  return (
    <div className={shared.wrapper} ref={ref} data-explorer={`riemann-refiner-${mode}`}>
      <RiemannSum
        f={f}
        a={A}
        b={B}
        n={n}
        method={method}
        digits={4}
        xMin={-0.35}
        xMax={3.45}
        yMin={-0.9}
        yMax={9.8}
        xUnit={88}
        yUnit={22}
        xStep={1}
        yStep={3}
        axisLabels={['t\\text{ (s)}', 'v\\text{ (m/s)}']}
        caption={caption ?? defaultCaption}
      />

      {mode === 'refine' && (
        <svg
          viewBox="0 0 520 54"
          role="img"
          aria-label="Intervalo entre soma pela esquerda e soma pela direita fechando em 9"
          style={{width: '100%', height: 'auto', display: 'block', marginTop: '0.4rem'}}
        >
          <line x1="28" y1="24" x2="492" y2="24" stroke="var(--mv-guide)" strokeWidth="3" />
          <line
            x1={barX(leftSum)}
            y1="24"
            x2={barX(rightSum)}
            y2="24"
            stroke="var(--mv-tone-2)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx={barX(leftSum)} cy="24" r="4.5" fill="var(--mv-tone-2)" />
          <circle cx={barX(rightSum)} cy="24" r="4.5" fill="var(--mv-tone-3)" />
          <line
            x1={barX(EXACT)}
            y1="10"
            x2={barX(EXACT)}
            y2="38"
            stroke="var(--mv-tone-1)"
            strokeWidth="2.5"
          />
          <text
            x={barX(EXACT)}
            y="49"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="var(--mv-tone-1)"
          >
            exato: 9
          </text>
          <text x="28" y="13" fontSize="11.5" fill="var(--ifm-color-emphasis-800)">
            {`Faixa garantida com n = ${n}: [${ptNum(leftSum, 3)}; ${ptNum(rightSum, 3)}] (largura ${ptNum(gap, 3)})`}
          </text>
        </svg>
      )}

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`n = ${n}, \\quad \\Delta t = \\frac{3}{${n}} = ${texNum(dt, 4)} \\implies S_{\\text{esq}} = ${texNum(leftSum, 4)} \\;\\le\\; 9 \\;\\le\\; S_{\\text{dir}} = ${texNum(rightSum, 4)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`S_{\\text{meio}} = ${texNum(midSum, 4)}, \\qquad S_{\\text{dir}} - S_{\\text{esq}} = 9 \\times \\Delta t = ${texNum(gap, 4)}`}
          />
        </p>
        <p>{methodExplanation}</p>
      </div>

      <div className={shared.buttons}>
        {METHODS.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={method === m.id}
            onClick={() => setMethod(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className={shared.buttons}>
        {nOptions.map((count) => (
          <button
            key={count}
            type="button"
            disabled={playing}
            aria-pressed={!playing && nChoice === count}
            onClick={() => setNChoice(count)}
          >
            n = {count}
          </button>
        ))}
        {mode === 'refine' && (
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setNChoice(100);
              play();
            }}
          >
            Animar aperto até n = 100
          </button>
        )}
      </div>
    </div>
  );
}
