import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador de cruzamentos e de fatiamento horizontal para a lição 9.27:
// - mode="crossing": compara a integral com sinal de f - g contra a área |f - g|
//   quando as curvas trocam de posição no meio do intervalo;
// - mode="horizontal": compara 1 integral em dy (faixas deitadas) contra 2 integrais
//   em dx (faixas verticais que trocam de borda inferior em x = 1) para x = y^2 e x = y + 2.

const tnum = (v, d = 2) => {
  const rounded = Number(v.toFixed(d));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', '{,}');
};

const pnum = (v, d = 2) => {
  const rounded = Number(v.toFixed(d));
  const clean = Object.is(rounded, -0) ? 0 : rounded;
  return String(clean).replace('.', ',');
};

const bandX = (a, b, topFn, botFn, steps = 36) => {
  if (b <= a + 1e-6) return null;
  const top = Array.from({length: steps + 1}, (_, i) => {
    const x = a + ((b - a) * i) / steps;
    return [x, topFn(x)];
  });
  const bot = Array.from({length: steps + 1}, (_, i) => {
    const x = b - ((b - a) * i) / steps;
    return [x, botFn(x)];
  });
  return [...top, ...bot];
};

const bandY = (c, d, rightFn, leftFn, steps = 36) => {
  if (d <= c + 1e-6) return null;
  const right = Array.from({length: steps + 1}, (_, i) => {
    const y = c + ((d - c) * i) / steps;
    return [rightFn(y), y];
  });
  const left = Array.from({length: steps + 1}, (_, i) => {
    const y = d - ((d - c) * i) / steps;
    return [leftFn(y), y];
  });
  return [...right, ...left];
};

export default function CrossingAndHorizontalSlices({
  mode = 'crossing',
  caption,
}) {
  const [pair, setPair] = useState('poly'); // 'poly' | 'trig'
  const [reading, setReading] = useState('area'); // 'area' | 'signed'
  const [bEnd, setBEnd] = useState(2);

  const [sliceDir, setSliceDir] = useState('dy'); // 'dy' | 'dx'
  const [y0, setY0] = useState(0.5);
  const [x0, setX0] = useState(0.6);

  const duration = 2.2;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const prog = stage(t, 0, duration);

  if (mode === 'crossing') {
    const isPoly = pair === 'poly';
    const f = isPoly ? (x) => x : (x) => Math.cos(x);
    const g = isPoly ? (x) => x * x : (x) => Math.sin(x);
    const cross = isPoly ? 1 : Math.PI / 4;
    const maxEnd = isPoly ? bEnd : Math.PI;
    const curEnd = playing ? maxEnd * prog : maxEnd;

    const end1 = Math.min(curEnd, cross);
    const polygons = [];
    const p1 = bandX(0, end1, f, g, 28);
    if (p1) polygons.push({points: p1, tone: 1});
    if (curEnd > cross) {
      const p2 = bandX(cross, curEnd, g, f, 32);
      if (p2) polygons.push({points: p2, tone: reading === 'area' ? 3 : 2});
    }

    const a1 = isPoly
      ? 0.5 * end1 * end1 - (end1 * end1 * end1) / 3
      : Math.sin(end1) + Math.cos(end1) - 1;
    const a2 = curEnd > cross
      ? isPoly
        ? ((curEnd * curEnd * curEnd) / 3 - 0.5 * curEnd * curEnd) - (1 / 3 - 0.5)
        : (-Math.cos(curEnd) - Math.sin(curEnd)) - (-Math.SQRT2)
      : 0;
    const signedVal = a1 - a2;
    const areaVal = a1 + a2;

    const defaultCaption = isPoly
      ? 'Reta f(x) = x e parábola g(x) = x². Elas trocam de posição em x = 1: a integral direta subtrai o segundo trecho, enquanto a área separa em x = 1 para somar ambos.'
      : 'Cosseno e seno em [0, π], com cruzamento em π/4. Separar no cruzamento soma as duas regiões; integrar direto desconta uma da outra.';

    return (
      <div className={shared.wrapper} data-explorer="crossing-slices">
        {isPoly ? (
          <CartesianPlane
            xMin={-0.3}
            xMax={2.3}
            yMin={-0.4}
            yMax={4.4}
            xUnit={140}
            yUnit={62}
            polygons={polygons}
            functions={[
              {f, domain: [-0.2, 2.15], tone: 1},
              {f: g, domain: [-0.2, 2.08], tone: 3},
            ]}
            points={[{at: [1, 1], label: '(1,\\ 1)', tone: 2, dx: 30, dy: 16}]}
            labels={[
              {at: [0.52, 0.85], math: 'f(x) = x', tone: 1, dy: -12},
              {at: [1.55, 3.1], math: 'g(x) = x^2', tone: 3, dx: -34},
            ]}
            axisLabels={['x', 'y']}
            caption={caption ?? defaultCaption}
          />
        ) : (
          <CartesianPlane
            xMin={-0.25}
            xMax={3.45}
            yMin={-1.3}
            yMax={1.35}
            xUnit={115}
            yUnit={82}
            xTicks={[
              {at: Math.PI / 4, label: '\\frac{\\pi}{4}'},
              {at: Math.PI / 2, label: '\\frac{\\pi}{2}'},
            ]}
            segments={[
              // Em x = π, o número embaixo do eixo apagava a borda laranja da
              // região (de 0 a −1): o traço vira um segmento e o π sobe para
              // cima do eixo, à direita, onde não passa curva.
              {from: [Math.PI, -5 / 82], to: [Math.PI, 5 / 82], muted: true}]}
            yStep={0.5}
            polygons={polygons}
            functions={[
              {f, domain: [-0.15, 3.35], tone: 1},
              {f: g, domain: [-0.15, 3.35], tone: 3},
            ]}
            points={[{at: [Math.PI / 4, Math.SQRT1_2], tone: 2}]}
            labels={[
              {at: [0.3, 1.21], math: '\\cos x', tone: 1},
              {at: [2.15, 1.15], math: '\\sen x', tone: 3},
              {at: [Math.PI, 0], math: '\\pi', fontSize: 13, dx: 12, dy: -14},
            ]}
            axisLabels={['x', 'y']}
            caption={caption ?? defaultCaption}
          />
        )}

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={
                reading === 'area'
                  ? `A = A_1 + A_2 = ${tnum(a1, 3)} + ${tnum(a2, 3)} = ${tnum(areaVal, 3)}`
                  : `\\int (f - g)\\,dx = A_1 - A_2 = ${tnum(a1, 3)} - ${tnum(a2, 3)} = ${tnum(signedVal, 3)}`
              }
            />
          </p>
          <p>
            {curEnd <= cross + 1e-6
              ? 'Ainda antes do cruzamento: f(x) permanece por cima em todo o trecho e as duas contas coincidem.'
              : reading === 'area'
                ? `Com corte no cruzamento: invertemos para g(x) - f(x) no segundo trecho e somamos ${pnum(a1, 3)} + ${pnum(a2, 3)} = ${pnum(areaVal, 3)}.`
                : `Sem cortar no cruzamento: o segundo trecho entra negativo (-${pnum(a2, 3)}) e o resultado ${pnum(signedVal, 3)} mede saldo líquido, não área.`}
          </p>
        </div>

        {isPoly && (
          <div className={shared.controls}>
            <label className={shared.control}>
              <span>
                Limite direito do intervalo: <strong>b = {pnum(bEnd, 1)}</strong>
              </span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={bEnd}
                disabled={playing}
                onChange={(e) => setBEnd(Number(e.target.value))}
                aria-label="Limite direito b do intervalo"
              />
            </label>
          </div>
        )}

        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            aria-pressed={reading === 'area'}
            onClick={() => setReading('area')}
          >
            Área geométrica (somar trechos)
          </button>
          <button
            type="button"
            disabled={playing}
            aria-pressed={reading === 'signed'}
            onClick={() => setReading('signed')}
          >
            Integral direta de f - g (saldo)
          </button>
          <button
            type="button"
            disabled={playing}
            aria-pressed={isPoly}
            onClick={() => setPair('poly')}
          >
            Exemplo: x e x²
          </button>
          <button
            type="button"
            disabled={playing}
            aria-pressed={!isPoly}
            onClick={() => setPair('trig')}
          >
            Exemplo: cos x e sen x
          </button>
          <button type="button" disabled={playing} onClick={play}>
            Animar varredura
          </button>
        </div>
      </div>
    );
  }

  // mode === 'horizontal'
  const isDy = sliceDir === 'dy';
  const curY = playing && isDy ? -1 + 3 * prog : y0;
  const curX = playing && !isDy ? 4 * prog : x0;

  const polygons = isDy
    ? [{points: bandY(-1, 2, (y) => y + 2, (y) => y * y, 42), tone: 1}]
    : [
        {points: bandX(0, 1, (x) => Math.sqrt(x), (x) => -Math.sqrt(x), 28), tone: 2},
        {points: bandX(1, 4, (x) => Math.sqrt(x), (x) => x - 2, 32), tone: 3},
      ];

  const xLeft = curY * curY;
  const xRight = curY + 2;
  const yTop = Math.sqrt(Math.max(0, curX));
  const yBot = curX <= 1 ? -Math.sqrt(Math.max(0, curX)) : curX - 2;

  const segments = isDy
    ? [{from: [xLeft, curY], to: [xRight, curY], tone: 2}]
    : [
        {from: [1, -1.6], to: [1, 2.3], muted: true, dashed: true},
        {from: [curX, yBot], to: [curX, yTop], tone: 1},
      ];

  const defaultCaption =
    'Região limitada pela parábola deitada x = y² e pela reta x = y + 2. Com faixas horizontais (em y), a mesma regra vale do começo ao fim; com faixas verticais (em x), o piso troca de fórmula em x = 1.';

  return (
    <div className={shared.wrapper} data-explorer="horizontal-slices">
      <CartesianPlane
        xMin={-0.6}
        xMax={4.8}
        yMin={-1.8}
        yMax={2.6}
        xUnit={72}
        yUnit={62}
        polygons={polygons}
        segments={segments}
        functions={[
          {f: (x) => Math.sqrt(x), domain: [0, 4.6], tone: 1},
          {f: (x) => -Math.sqrt(x), domain: [0, 2.9], tone: 1},
        ]}
        lines={[{m: 1, n: -2, tone: 3}]}
        points={[
          {at: [1, -1], label: '(1,\\ -1)', tone: 1, dx: 56, dy: -10},
          {at: [4, 2], label: '(4,\\ 2)', tone: 1, dx: -32, dy: -12},
        ]}
        labels={[
          {at: [0.45, 1.25], math: 'x = y^2', tone: 1},
          {at: [3.4, 0.85], math: 'x = y + 2', tone: 3, dx: 24},
        ]}
        axisLabels={['x', 'y']}
        caption={caption ?? defaultCaption}
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {isDy ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`\\text{em } y = ${tnum(curY)}: \\quad x_{\\text{dir}} - x_{\\text{esq}} = (${tnum(curY)} + 2) - (${tnum(curY)})^2 = ${tnum(xRight - xLeft)}`}
              />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`A = \\int_{-1}^{2} \\big[(y + 2) - y^2\\big]\\,dy = \\frac{9}{2} = 4{,}5 \\quad \\text{(1 única integral)}`}
              />
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula
                math={
                  curX <= 1
                    ? `\\text{em } x = ${tnum(curX)} \\le 1: \\quad \\sqrt{x} - (-\\sqrt{x}) = 2\\sqrt{x} = ${tnum(yTop - yBot)}`
                    : `\\text{em } x = ${tnum(curX)} > 1: \\quad \\sqrt{x} - (x - 2) = ${tnum(yTop - yBot)}`
                }
              />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`A = \\int_0^1 2\\sqrt{x}\\,dx + \\int_1^4 \\big[\\sqrt{x} - (x - 2)\\big]\\,dx = \\frac{4}{3} + \\frac{19}{6} = \\frac{9}{2} = 4{,}5`}
              />
            </p>
          </>
        )}
      </div>

      <div className={shared.controls}>
        {isDy ? (
          <label className={shared.control}>
            <span>
              Altura da faixa horizontal: <strong>y = {pnum(curY)}</strong>
            </span>
            <input
              type="range"
              min={-1}
              max={2}
              step={0.1}
              value={y0}
              disabled={playing}
              onChange={(e) => setY0(Number(e.target.value))}
              aria-label="Altura y da faixa horizontal"
            />
          </label>
        ) : (
          <label className={shared.control}>
            <span>
              Posição da faixa vertical: <strong>x = {pnum(curX)}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={4}
              step={0.1}
              value={x0}
              disabled={playing}
              onChange={(e) => setX0(Number(e.target.value))}
              aria-label="Posição x da faixa vertical"
            />
          </label>
        )}
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          disabled={playing}
          aria-pressed={isDy}
          onClick={() => setSliceDir('dy')}
        >
          Faixas horizontais (integrar em y)
        </button>
        <button
          type="button"
          disabled={playing}
          aria-pressed={!isDy}
          onClick={() => setSliceDir('dx')}
        >
          Faixas verticais (cortar em x = 1)
        </button>
        <button type="button" disabled={playing} onClick={play}>
          {isDy ? 'Animar varredura em y' : 'Animar varredura em x'}
        </button>
      </div>
    </div>
  );
}
