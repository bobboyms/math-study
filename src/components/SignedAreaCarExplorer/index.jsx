import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const fmtPt = (v, d = 2) =>
  Number(v.toFixed(d)).toString().replace('-', '\u2212').replace('.', ',');

const fmtTex = (v, d = 2) =>
  typeof mathNumber === 'function'
    ? mathNumber(Number(v.toFixed(d)))
    : Number(v.toFixed(d)).toString().replace('.', '{,}');

function curvePoly(f, x0, x1, steps = 36) {
  if (Math.abs(x1 - x0) < 1e-6) return [];
  const pts = [[x0, 0]];
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    pts.push([x, f(x)]);
  }
  pts.push([x1, 0]);
  return pts;
}

const vCar = (t) => 6 - 2 * t;
const sCar = (t) => 6 * t - t * t;

export default function SignedAreaCarExplorer({
  mode = 'car',
  initialAbs = false,
  caption,
}) {
  const [endT, setEndT] = useState(5);
  const [absMode, setAbsMode] = useState(initialAbs);
  const [nRects, setNRects] = useState(10);
  const [avgPreset, setAvgPreset] = useState('quad');
  const [leveled, setLeveled] = useState(false);

  const duration = mode === 'car' ? 3.2 : 2.0;
  const {t: animT, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(animT, 0, duration);

  if (mode === 'average') {
    const isQuad = avgPreset === 'quad';
    const a = 0;
    const b = isQuad ? 3 : 5;
    const fn = isQuad ? (x) => x * x : vCar;
    const integralVal = isQuad ? 9 : 5;
    const fMed = integralVal / (b - a);
    const hitX = isQuad ? Math.sqrt(3) : 2.5;
    const p = playing ? k : leveled ? 1 : 0;
    const morphFn = (x) => (1 - p) * fn(x) + p * fMed;

    const polygons = isQuad
      ? [{points: curvePoly(morphFn, 0, 3, 48), tone: 1}]
      : [
          {points: curvePoly(morphFn, 0, 3 + 2 * p, 36), tone: 1},
          ...(p < 0.99
            ? [{points: curvePoly(morphFn, 3 + 2 * p, 5, 24), tone: 2}]
            : []),
        ];
    polygons.push({
      points: [[a, 0], [b, 0], [b, fMed], [a, fMed]],
      tone: 3,
      fill: false,
    });

    const defaultAvgCaption = isQuad
      ? 'Região sob f(x) = x² em [0, 3], de integral 9. Ao nivelar a curva, o pico acima de 3 preenche o vale abaixo de 3 e forma o retângulo de base 3 e altura média 3.'
      : 'Velocidade v(t) = 6 \u2212 2t em [0, 5], de saldo 9 \u2212 4 = 5. O retângulo de mesma base 5 e mesma área com sinal 5 tem altura média 1 m/s.';

    return (
      <div className={shared.wrapper} data-explorer="signed-area-average">
        <CartesianPlane
          xMin={-0.4}
          xMax={isQuad ? 3.7 : 5.6}
          yMin={isQuad ? -0.8 : -4.8}
          yMax={isQuad ? 9.8 : 6.8}
          xUnit={isQuad ? 74 : 62}
          yUnit={isQuad ? 19 : 19}
          yStep={isQuad ? 2 : 2}
          polygons={polygons}
          functions={[
            {f: fn, domain: [a, b], tone: 3, dashed: p > 0.02},
          ]}
          points={[
            {
              at: [hitX, fMed],
              tone: 3,
              label: isQuad ? '(\\sqrt{3},\\ 3)' : '(2{,}5;\\ 1)',
              dx: isQuad ? -44 : 36,
              dy: -14,
            },
          ]}
          labels={[
            {
              // Em x², acima da linha a parábola cruza o rótulo: ele desce para
              // dentro do retângulo, sob a linha da altura média.
              at: [b, fMed],
              math: `f_{\\text{méd}} = ${fmtTex(fMed)}`,
              tone: 3,
              dx: isQuad ? -44 : -38,
              dy: isQuad ? 20 : -14,
            },
          ]}
          axisLabels={isQuad ? ['x', 'y'] : ['t', 'v']}
          caption={caption ?? defaultAvgCaption}
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`f_{\\text{méd}} = \\frac{1}{${b} - ${a}} \\int_{${a}}^{${b}} ${
                isQuad ? 'x^2\\,dx' : '(6 - 2t)\\,dt'
              } = \\frac{${integralVal}}{${b - a}} = ${fmtTex(fMed)}`}
            />
          </p>
          <p>
            Área do retângulo equivalente: base <strong>{b - a}</strong> vezes altura{' '}
            <strong>{fmtPt(fMed)}</strong> igual a <strong>{integralVal}</strong>. A curva cruza a altura média em{' '}
            {isQuad ? 'x \u2248 1,73' : 't = 2,5 s'}.
          </p>
        </div>
        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            aria-pressed={isQuad}
            onClick={() => {
              setAvgPreset('quad');
              setLeveled(false);
            }}
          >
            Curva f(x) = x² em [0, 3]
          </button>
          <button
            type="button"
            disabled={playing}
            aria-pressed={!isQuad}
            onClick={() => {
              setAvgPreset('car');
              setLeveled(false);
            }}
          >
            Velocidade 6 − 2t em [0, 5]
          </button>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setLeveled(true);
              play();
            }}
          >
            {playing ? 'Nivelando...' : 'Nivelar curva no retângulo'}
          </button>
          {leveled && !playing && (
            <button type="button" onClick={() => setLeveled(false)}>
              Voltar à curva original
            </button>
          )}
        </div>
      </div>
    );
  }

  if (mode === 'riemann') {
    const dt = 5 / nRects;
    const fn = absMode ? (t) => Math.abs(vCar(t)) : vCar;
    const polygons = [];
    let posSum = 0;
    let negSum = 0;
    for (let i = 0; i < nRects; i += 1) {
      const x0 = i * dt;
      const x1 = (i + 1) * dt;
      const mid = 0.5 * (x0 + x1);
      const h = fn(mid);
      const areaParcel = h * dt;
      if (areaParcel >= 0) posSum += areaParcel;
      else negSum += areaParcel;
      polygons.push({
        points: [[x0, 0], [x0, h], [x1, h], [x1, 0]],
        tone: h >= 0 ? 1 : 2,
      });
    }
    const total = posSum + negSum;

    return (
      <div className={shared.wrapper} data-explorer="signed-area-riemann">
        <CartesianPlane
          xMin={-0.4}
          xMax={5.5}
          yMin={-4.8}
          yMax={6.8}
          xUnit={64}
          yUnit={21}
          yStep={2}
          polygons={polygons}
          functions={[{f: fn, domain: [0, 5], tone: 3}]}
          axisLabels={['t', absMode ? '\\lvert v \\rvert' : 'v']}
          caption={
            caption ??
            'Soma de Riemann pelo ponto médio em [0, 5]. Retângulos acima do eixo têm altura positiva (azul); retângulos abaixo têm altura negativa (laranja) e descontam da soma.'
          }
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`\\Delta t = \\frac{5}{${nRects}} = ${fmtTex(dt, 3)}, \\qquad \\sum_{i=1}^{${nRects}} ${
                absMode ? '\\lvert v(t_i) \\rvert' : 'v(t_i)'
              }\\,\\Delta t = ${fmtTex(posSum)} ${
                negSum < 0 ? `- ${fmtTex(Math.abs(negSum))}` : '+ 0'
              } = ${fmtTex(total)}`}
            />
          </p>
          <p>
            Parcelas positivas: <strong>+{fmtPt(posSum)}</strong>. Parcelas negativas:{' '}
            <strong>{fmtPt(negSum)}</strong>. Resultado: <strong>{fmtPt(total)} m</strong>.
          </p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Número de retângulos: <strong>n = {nRects}</strong>
            </span>
            <input
              type="range"
              min={5}
              max={40}
              step={5}
              value={nRects}
              onChange={(e) => setNRects(Number(e.target.value))}
              aria-label="Número de retângulos na soma de Riemann"
            />
          </label>
        </div>
        <div className={shared.buttons}>
          <button type="button" aria-pressed={!absMode} onClick={() => setAbsMode(false)}>
            Integrar v(t) = 6 − 2t (deslocamento)
          </button>
          <button type="button" aria-pressed={absMode} onClick={() => setAbsMode(true)}>
            Integrar |v(t)| (distância percorrida)
          </button>
        </div>
      </div>
    );
  }

  // mode === 'car'
  const curT = playing ? 5 * k : endT;
  const tFwd = Math.min(curT, 3);
  const areaPos = sCar(tFwd);
  const areaNeg = curT > 3 ? (curT - 3) * (curT - 3) : 0;
  const displacement = areaPos - areaNeg;
  const totalDist = areaPos + areaNeg;
  const trackX = (s) => (s / 9) * 5;

  const polygons = [];
  if (tFwd > 0.02) {
    polygons.push({
      points: [[0, 0], [0, 6], [tFwd, vCar(tFwd)], [tFwd, 0]],
      tone: 1,
    });
  }
  if (curT > 3.02) {
    polygons.push({
      points: [
        [3, 0],
        [curT, absMode ? Math.abs(vCar(curT)) : vCar(curT)],
        [curT, 0],
      ],
      tone: absMode ? 3 : 2,
    });
  }

  const segments = [
    {from: [0, 7.5], to: [5, 7.5], muted: true},
    ...(tFwd > 0.02 ? [{from: [0, 7.65], to: [trackX(areaPos), 7.65], tone: 1}] : []),
    ...(curT > 3.02
      ? [{from: [trackX(9), 7.3], to: [trackX(displacement), 7.3], tone: 2}]
      : []),
  ];

  const labels = [
    {at: [0.85, 8.25], math: '\\text{pista: }0\\text{ a }9\\text{ m}', fontSize: 12},
    ...(tFwd >= 2.2 ? [{at: [1.0, 1.9], math: `+${fmtTex(areaPos)}`, tone: 1}] : []),
    // Só com o triângulo da ré inteiro (T = 5): antes, “−3,06” encosta na
    // borda direita do triângulo.
    ...(curT >= 4.9
      ? [
          {
            at: [4.35, absMode ? 1.35 : -1.35],
            math: absMode ? `+${fmtTex(areaNeg)}` : `-${fmtTex(areaNeg)}`,
            tone: absMode ? 3 : 2,
          },
        ]
      : []),
  ];

  return (
    <div className={shared.wrapper} data-explorer="signed-area-car">
      <CartesianPlane
        xMin={-0.4}
        xMax={5.6}
        yMin={-4.8}
        yMax={8.8}
        xUnit={64}
        yUnit={20}
        yStep={2}
        yTicks={[-4, -2, 2, 4, 6].map((at) => ({at}))}
        polygons={polygons}
        segments={segments}
        functions={[
          {f: vCar, domain: [0, 5], tone: 3, dashed: absMode},
          ...(absMode ? [{f: (t) => Math.abs(vCar(t)), domain: [0, 5], tone: 3}] : []),
        ]}
        points={[
          // Com o módulo, |v| sobe à direita de (3, 0): o rótulo vai para o vão
          // entre as duas retas, acima do ponto.
          {at: [3, 0], tone: 3, label: '(3,\\ 0)', dx: absMode ? 0 : 20, dy: absMode ? -30 : -12},
          {
            at: [trackX(displacement), curT > 3 ? 7.3 : 7.65],
            tone: curT > 3 ? 2 : 1,
            r: 6,
            label: `s=${fmtTex(displacement, 1)}\\text{ m}`,
            // Abaixo da pista, para não apagar as linhas dela.
            dx: displacement > 7 ? -34 : displacement < 1 ? 40 : 26,
            dy: curT > 3 ? 16 : 19,
          },
        ]}
        labels={labels}
        axisLabels={['t', absMode ? '\\lvert v \\rvert' : 'v']}
        caption={
          caption ??
          'Velocidade v(t) = 6 \u2212 2t e posição do carro na pista superior. De 0 a 3 s o carro avança 9 m (azul); de 3 a 5 s ele dá ré por 4 m (laranja).'
        }
      />
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`\\text{deslocamento} = \\int_0^{${fmtTex(curT)}} (6 - 2t)\\,dt = ${fmtTex(areaPos)} - ${fmtTex(areaNeg)} = ${fmtTex(displacement)}\\text{ m}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\text{distância total} = \\int_0^{${fmtTex(curT)}} \\lvert 6 - 2t \\rvert\\,dt = ${fmtTex(areaPos)} + ${fmtTex(areaNeg)} = ${fmtTex(totalDist)}\\text{ m}`}
          />
        </p>
        <p>
          Em <strong>t = {fmtPt(curT)} s</strong>, a velocidade é{' '}
          <strong>{fmtPt(vCar(curT))} m/s</strong>:{' '}
          {curT < 2.99
            ? 'o carro avança para a direita.'
            : curT <= 3.01
              ? 'velocidade zero: instante exato da parada antes da ré.'
              : 'velocidade negativa: o carro recua, descontando do deslocamento mas somando no hodômetro.'}
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Instante final: <strong>T = {fmtPt(curT)} s</strong>
          </span>
          <input
            type="range"
            min={0}
            max={5}
            step={0.25}
            value={endT}
            disabled={playing}
            onChange={(e) => setEndT(Number(e.target.value))}
            aria-label="Instante final T em segundos"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            setEndT(5);
            play();
          }}
        >
          {playing ? 'Animando percurso...' : 'Animar percurso (0 a 5 s)'}
        </button>
        <button type="button" aria-pressed={!absMode} onClick={() => setAbsMode(false)}>
          Ver v(t) (área com sinal)
        </button>
        <button type="button" aria-pressed={absMode} onClick={() => setAbsMode(true)}>
          Rebater para |v(t)| (distância)
        </button>
      </div>
    </div>
  );
}
