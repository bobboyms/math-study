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

export default function IntegralPropertiesVisualizer({
  mode = 'split',
  caption,
}) {
  const [cutB, setCutB] = useState(1);
  const [reversed, setReversed] = useState(false);
  const [symKind, setSymKind] = useState('even');
  const [symA, setSymA] = useState(2);
  const [propTab, setPropTab] = useState('cota');
  const [scaleC, setScaleC] = useState(2);
  const [compEnd, setCompEnd] = useState(1);

  const {t, play, playing} = useAnimation({duration: 1.8, autoplay: false});
  const foldK = playing ? stage(t, 0, 1.8) : 0;

  if (mode === 'bounds') {
    const isCota = propTab === 'cota';
    const isScale = propTab === 'scale';
    let planeProps;
    let formulaMath;
    let noteText;

    if (isScale) {
      const fScaled = (x) => scaleC * x * x;
      const val = 9 * scaleC;
      planeProps = {
        xMin: -0.4,
        xMax: 3.5,
        yMin: -9.8,
        yMax: 18.8,
        xUnit: 72,
        yUnit: 9.5,
        yStep: 3,
        polygons:
          Math.abs(scaleC) > 0.01
            ? [{points: curvePoly(fScaled, 0, 3, 40), tone: scaleC >= 0 ? 1 : 2}]
            : [],
        functions: [
          {f: (x) => x * x, domain: [0, 3], tone: 3, dashed: true},
          {f: fScaled, domain: [0, 3], tone: scaleC >= 0 ? 1 : 2},
        ],
        axisLabels: ['x', 'y'],
        caption:
          caption ??
          'Multiplicar x² pela constante c estica todas as alturas pelo mesmo fator c (ou vira para baixo do eixo quando c é negativo).',
      };
      formulaMath = `\\int_0^3 ${fmtTex(scaleC)}\\,x^2\\,dx = ${fmtTex(scaleC)} \\times \\int_0^3 x^2\\,dx = ${fmtTex(scaleC)} \\times 9 = ${fmtTex(val)}`;
      noteText =
        scaleC < 0
          ? 'Com c negativo, cada altura fica negativa e a integral troca de sinal.'
          : 'A constante sai da integral porque multiplica todas as parcelas de Riemann pelo mesmo fator.';
    } else if (isCota) {
      const inv = (x) => 1 / x;
      const exact = Math.log(2);
      planeProps = {
        xMin: 0.4,
        xMax: 2.5,
        yMin: -0.15,
        yMax: 1.25,
        xUnit: 135,
        yUnit: 155,
        xStep: 0.5,
        yStep: 0.5,
        polygons: [
          {points: [[1, 0], [2, 0], [2, 1], [1, 1]], tone: 2, fill: false},
          {points: curvePoly(inv, 1, 2, 36), tone: 1},
          {points: [[1, 0], [2, 0], [2, 0.5], [1, 0.5]], tone: 3, fill: false},
        ],
        functions: [{f: inv, domain: [0.65, 2], tone: 1}],
        labels: [
          {at: [2.05, 0.5], math: 'm = 0{,}5', tone: 3, dx: 30},
          {at: [2.05, 1.0], math: 'M = 1', tone: 2, dx: 26},
        ],
        axisLabels: ['x', 'y'],
        caption:
          caption ??
          'Em [1, 2], a curva 1/x fica presa entre m = 0,5 e M = 1. A integral fica presa entre o retângulo menor (0,5) e o maior (1).',
      };
      formulaMath = `0{,}5 \\times (2 - 1) \\le \\int_1^2 \\frac{1}{x}\\,dx \\le 1 \\times (2 - 1) \\implies 0{,}5 \\le ${fmtTex(exact, 3)} \\le 1`;
      noteText =
        'Mesmo sem fórmula exata, os retângulos menor e maior garantem que a integral vale entre 0,5 e 1.';
    } else {
      const intSq = (compEnd ** 3) / 3;
      const intLin = (compEnd ** 2) / 2;
      planeProps = {
        xMin: -0.3,
        xMax: 2.4,
        yMin: -0.4,
        yMax: 4.4,
        xUnit: 105,
        yUnit: 46,
        polygons: [
          {points: curvePoly((x) => x, 0, compEnd, 24), tone: 2},
          {points: curvePoly((x) => x * x, 0, compEnd, 36), tone: 1},
        ],
        functions: [
          {f: (x) => x, domain: [0, 2.2], tone: 2},
          {f: (x) => x * x, domain: [0, 2.2], tone: 1},
        ],
        labels: [
          {at: [1.78, 3.6], math: 'x^2', tone: 1, anchor: 'end'},
          {at: [2.17, 1.72], math: 'x', tone: 2},
        ],
        axisLabels: ['x', 'y'],
        caption:
          caption ??
          'Em [0, 1] vale x² menor ou igual a x em todos os pontos. Em [0, 2] a parábola ultrapassa a reta após x = 1 e a desigualdade das integrais se inverte.',
      };
      formulaMath = `\\int_0^{${compEnd}} x^2\\,dx = ${fmtTex(intSq)}, \\qquad \\int_0^{${compEnd}} x\\,dx = ${fmtTex(intLin)}`;
      noteText =
        compEnd === 1
          ? 'Em todo [0, 1] vale x² menor ou igual a x, logo 0,33 é menor ou igual a 0,5.'
          : 'Contraexemplo em [0, 2]: como x² supera x no trecho [1, 2], a integral de x² (2,67) supera a de x (2).';
    }

    return (
      <div className={shared.wrapper} data-explorer="integral-bounds">
        <CartesianPlane {...planeProps} />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula math={formulaMath} />
          </p>
          <p>{noteText}</p>
        </div>
        {isScale && (
          <div className={shared.controls}>
            <label className={shared.control}>
              <span>
                Constante multiplicadora: <strong>c = {fmtPt(scaleC, 1)}</strong>
              </span>
              <input
                type="range"
                min={-1}
                max={2}
                step={0.5}
                value={scaleC}
                onChange={(e) => setScaleC(Number(e.target.value))}
                aria-label="Constante multiplicadora c"
              />
            </label>
          </div>
        )}
        <div className={shared.buttons}>
          <button type="button" aria-pressed={isCota} onClick={() => setPropTab('cota')}>
            Cotas de 1/x em [1, 2]
          </button>
          <button type="button" aria-pressed={isScale} onClick={() => setPropTab('scale')}>
            Constante c vezes x²
          </button>
          <button
            type="button"
            aria-pressed={!isCota && !isScale && compEnd === 1}
            onClick={() => {
              setPropTab('compare');
              setCompEnd(1);
            }}
          >
            Comparar em [0, 1] (vale)
          </button>
          <button
            type="button"
            aria-pressed={!isCota && !isScale && compEnd === 2}
            onClick={() => {
              setPropTab('compare');
              setCompEnd(2);
            }}
          >
            Contraexemplo em [0, 2]
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'symmetry') {
    const isEven = symKind === 'even';
    const isOdd = symKind === 'odd';
    const leftLim = symKind === 'asym' ? -1 : -symA;
    const rightLim = symA;
    const fn = isEven ? (x) => x * x : (x) => x * x * x;
    const intPart = (p, q) =>
      isEven ? (q ** 3 - p ** 3) / 3 : (q ** 4 - p ** 4) / 4;
    const leftVal = intPart(leftLim, 0);
    const rightVal = intPart(0, rightLim);
    const totalVal = leftVal + rightVal;

    const foldPoly =
      foldK > 0.01
        ? curvePoly(
            (x) => fn(-x * (1 - foldK) + x * foldK),
            0,
            Math.abs(leftLim) * foldK,
            24,
          )
        : [];

    return (
      <div className={shared.wrapper} data-explorer="integral-symmetry">
        <CartesianPlane
          xMin={-3.3}
          xMax={3.3}
          yMin={isEven ? -1.2 : -9.2}
          yMax={9.4}
          xUnit={48}
          yUnit={isEven ? 21 : 13}
          yStep={isEven ? 2 : 3}
          polygons={[
            {points: curvePoly(fn, leftLim, 0, 32), tone: isEven ? 1 : 2},
            {points: curvePoly(fn, 0, rightLim, 32), tone: 1},
            ...(foldPoly.length ? [{points: foldPoly, tone: 3, fill: false}] : []),
          ]}
          functions={[{f: fn, domain: [-2.2, 2.2].map((v) => (isEven ? v * 1.4 : v)), tone: 3}]}
          labels={[
            // Os pedaços entre a curva e o eixo são estreitos demais para o
            // rótulo. Em x², ele fica do lado de fora da borda vertical, sob a
            // curva (por dentro só quando a ≥ 2,5, que já cabe); em x³, no vão
            // entre a curva e o eixo y, acima (positivo) e abaixo (negativo).
            {
              ...(isEven
                ? symA >= 2.5
                  ? {at: [leftLim, 0.9], anchor: 'start', dx: 8}
                  : {at: [leftLim, 0.75], anchor: 'end', dx: -14}
                : {at: [-0.88, -4.5]}),
              math: leftVal >= 0 ? `+${fmtTex(leftVal)}` : fmtTex(leftVal),
              tone: isEven ? 1 : 2,
            },
            {
              ...(isEven
                ? symA >= 2.5
                  ? {at: [rightLim, 0.9], anchor: 'end', dx: -8}
                  : {at: [rightLim, 0.75], anchor: 'start', dx: 14}
                : {at: [0.88, 4.5]}),
              math: `+${fmtTex(rightVal)}`,
              tone: 1,
            },
          ]}
          axisLabels={['x', 'y']}
          caption={
            caption ??
            (isEven
              ? 'Função par x² em [\u2212a, a]: os dois lados têm a mesma área acima do eixo e a integral dobra.'
              : isOdd
                ? 'Função ímpar x³ em [\u2212a, a]: a área negativa à esquerda empata com a área positiva à direita e a soma dá zero.'
                : 'Contraexemplo em [\u22121, a]: sem intervalo simétrico, o trecho [\u22121, 1] se anula, mas sobra o trecho positivo de 1 até a.')
          }
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`\\int_{${fmtTex(leftLim)}}^{${fmtTex(rightLim)}} ${
                isEven ? 'x^2' : 'x^3'
              }\\,dx = \\int_{${fmtTex(leftLim)}}^{0} ${
                isEven ? 'x^2' : 'x^3'
              }\\,dx + \\int_{0}^{${fmtTex(rightLim)}} ${
                isEven ? 'x^2' : 'x^3'
              }\\,dx = ${fmtTex(leftVal)} + ${fmtTex(rightVal)} = ${fmtTex(totalVal)}`}
            />
          </p>
          <p>
            {isEven
              ? `Atalho da função par em [\u2212${fmtPt(symA)}, ${fmtPt(symA)}]: duas vezes a metade direita (${fmtPt(rightVal)}) dá ${fmtPt(totalVal)}.`
              : isOdd
                ? `Atalho da função ímpar em [\u2212${fmtPt(symA)}, ${fmtPt(symA)}]: sinais opostos e mesmo tamanho (${fmtPt(leftVal)} e +${fmtPt(rightVal)}) dão saldo 0.`
                : `Intervalo [\u22121, ${fmtPt(symA)}] descentrado: o atalho falha e sobra saldo ${fmtPt(totalVal)}.`}
          </p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Extremo direito: <strong>a = {fmtPt(symA, 1)}</strong>
            </span>
            <input
              type="range"
              min={1}
              max={isEven ? 3 : 2}
              step={0.5}
              value={Math.min(symA, isEven ? 3 : 2)}
              onChange={(e) => setSymA(Number(e.target.value))}
              aria-label="Extremo direito a do intervalo"
            />
          </label>
        </div>
        <div className={shared.buttons}>
          <button
            type="button"
            aria-pressed={isEven}
            onClick={() => {
              setSymKind('even');
              setSymA(3);
            }}
          >
            Par: x² em [−a, a]
          </button>
          <button
            type="button"
            aria-pressed={isOdd}
            onClick={() => {
              setSymKind('odd');
              setSymA(2);
            }}
          >
            Ímpar: x³ em [−a, a]
          </button>
          <button
            type="button"
            aria-pressed={symKind === 'asym'}
            onClick={() => {
              setSymKind('asym');
              setSymA(2);
            }}
          >
            Contraexemplo: x³ em [−1, 2]
          </button>
          <button type="button" disabled={playing} onClick={play}>
            Comparar metades
          </button>
        </div>
      </div>
    );
  }

  // mode === 'split'
  const f = (x) => x * x;
  const leftInt = (cutB ** 3) / 3;
  const rightInt = 9 - leftInt;
  const signedTotal = reversed ? -9 : 9;

  return (
    <div className={shared.wrapper} data-explorer="integral-split">
      <CartesianPlane
        xMin={-0.4}
        xMax={3.6}
        yMin={-1.0}
        yMax={9.8}
        xUnit={72}
        yUnit={19}
        yStep={2}
        polygons={[
          ...(cutB > 0.02
            ? [{points: curvePoly(f, 0, cutB, 32), tone: reversed ? 2 : 1}]
            : []),
          ...(cutB < 2.98
            ? [{points: curvePoly(f, cutB, 3, 32), tone: reversed ? 2 : 3}]
            : []),
        ]}
        functions={[{f, domain: [-0.2, 3.2], tone: 3}]}
        lines={[{x: cutB, dashed: true, tone: 0}]}
        points={[{at: [cutB, 0], tone: 1}]}
        labels={[
          {
            at: [cutB, 8.8],
            math: `b = ${fmtTex(cutB)}`,
            tone: 1,
            dx: cutB > 2.3 ? -10 : 10,
            anchor: cutB > 2.3 ? 'end' : 'start',
          },
          // O pedaço da esquerda só comporta o número a partir de b = 2; antes
          // disso o número fica logo acima da curva, à esquerda do corte. O da
          // direita não passa de x = 2, onde a parábola já está acima dele.
          ...(cutB >= 0.6
            ? [{
                at: cutB >= 2 ? [cutB - 0.4, 0.75] : [Math.max(cutB - 0.38, 0.3), cutB * cutB + 0.85],
                math: fmtTex(reversed ? -leftInt : leftInt),
                tone: reversed ? 2 : 1,
              }]
            : []),
          ...(cutB <= 2.5
            ? [{at: [Math.max(0.5 * (cutB + 3), 2.05), 2.2], math: fmtTex(reversed ? -rightInt : rightInt), tone: reversed ? 2 : 3}]
            : []),
        ]}
        axisLabels={['x', 'y']}
        caption={
          caption ??
          'A região sob x² de 0 a 3 cortada em x = b. Seja qual for o ponto de corte b, os dois pedaços somam 9; inverter os limites de 0 a 3 para 3 a 0 troca o sinal para \u22129.'
        }
      />
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {!reversed ? (
          <p className={shared.formula}>
            <Formula
              math={`\\int_0^{${fmtTex(cutB)}} x^2\\,dx + \\int_{${fmtTex(cutB)}}^3 x^2\\,dx = ${fmtTex(leftInt)} + ${fmtTex(rightInt)} = 9 = \\int_0^3 x^2\\,dx`}
            />
          </p>
        ) : (
          <p className={shared.formula}>
            <Formula
              math={`\\int_3^0 x^2\\,dx = -\\int_0^3 x^2\\,dx = -9 \\qquad \\big(\\text{pois } \\Delta x = \\frac{0 - 3}{n} < 0\\big)`}
            />
          </p>
        )}
        <p>
          {cutB === 0
            ? 'Em b = 0, o primeiro intervalo tem largura zero: a integral de 0 até 0 vale exatamente 0.'
            : reversed
              ? 'Com limites invertidos, somar a ida (+9) com a volta (\u22129) dá a integral de 0 até 0, que é 0.'
              : `Parte esquerda [0, ${fmtPt(cutB)}]: ${fmtPt(leftInt)}. Parte direita [${fmtPt(cutB)}, 3]: ${fmtPt(rightInt)}. Soma constante: 9.`}
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto de corte: <strong>b = {fmtPt(cutB)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.25}
            value={cutB}
            onChange={(e) => setCutB(Number(e.target.value))}
            aria-label="Ponto de corte b entre 0 e 3"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" aria-pressed={cutB === 1 && !reversed} onClick={() => { setCutB(1); setReversed(false); }}>
          Corte em b = 1 (1/3 + 26/3)
        </button>
        <button type="button" aria-pressed={cutB === 0 && !reversed} onClick={() => { setCutB(0); setReversed(false); }}>
          Largura zero (b = 0)
        </button>
        <button type="button" aria-pressed={reversed} onClick={() => setReversed((r) => !r)}>
          {reversed ? 'Voltar ao sentido 0 para 3 (+9)' : 'Inverter limites: 3 para 0 (−9)'}
        </button>
      </div>
    </div>
  );
}
