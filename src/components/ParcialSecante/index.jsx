import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Derivada parcial pela definição (9.31). A figura é a fatia de f(x, y) com
// uma das entradas congelada: um controle deslizante para h move o ponto B
// ao longo da fatia, e o painel escreve o quociente
// (f(a + h, b) - f(a, b)) / h com os números, calculados da própria função,
// mostrando que só a entrada que anda recebe o h.

// Número em LaTeX, com vírgula decimal e sem zeros sobrando.
function num(value, digits = 3) {
  const r = Number(Number(value).toFixed(digits));
  const s = String(Object.is(r, -0) ? 0 : r);
  return s.replace('.', '{,}');
}

// Par ordenado na notação da casa: (3,\ 4) ou, com decimal, (0{,}6;\ 0{,}8).
function pair(p, digits = 3) {
  const a = num(p[0], digits);
  const b = num(p[1], digits);
  const sep = a.includes('{,}') || b.includes('{,}') ? ';' : ',';
  return `(${a}${sep}\\ ${b})`;
}

// Mesmo par, mas com uma coordenada escrita como expressão (ex.: 1 + h).
function pairExpr(first, second) {
  const sep = `${first}${second}`.includes('{,}') ? ';' : ',';
  return `(${first}${sep}\\ ${second})`;
}

export default function ParcialSecante({
  f,
  at = [1, 2],
  along = 'x',
  names = ['x', 'y'],
  fname = 'f',
  slope,
  hMin = -1,
  hMax = 1.5,
  hStep = 0.05,
  hInitial = 1,
  digits = 3,
  xMin = -0.5,
  xMax = 3,
  yMin = -0.5,
  yMax = 10,
  xUnit = 90,
  yUnit = 26,
  xStep = 0.5,
  yStep = 1,
  xLabelEvery = 2,
  yLabelEvery = 2,
  caption,
  explorer = 'parcial-secante',
}) {
  const [h, setH] = useState(hInitial);
  const [a, b] = at;
  const moving = along === 'x' ? 0 : 1;
  const u0 = at[moving];
  const g = (u) => (moving === 0 ? f(u, b) : f(a, u));
  const isZero = Math.abs(h) < 1e-9;
  const gA = g(u0);
  const gB = g(u0 + h);
  const secant = isZero ? null : (gB - gA) / h;
  const eps = 1e-6;
  const tangentSlope = slope ?? (g(u0 + eps) - g(u0 - eps)) / (2 * eps);

  const movName = names[moving];
  const fixName = names[1 - moving];
  const fixVal = num(at[1 - moving]);

  const aBelowRight = h <= -0.25 * (xMax - xMin) / 10;
  const points = [
    {at: [u0, gA], label: 'A', tone: 3, dx: aBelowRight ? 16 : -16, dy: aBelowRight ? 16 : -14},
  ];
  const lines = [{m: tangentSlope, n: gA - tangentSlope * u0, dashed: true, tone: 3}];
  const segments = [];
  const labels = [];

  if (!isZero) {
    const close = Math.abs(h) * xUnit < 24;
    const tangentAbove = gA + tangentSlope * h > gB;
    const lowRight = close || tangentAbove;
    points.push({at: [u0 + h, gB], label: 'B', tone: 2, dx: lowRight ? 16 : -16, dy: lowRight ? 16 : -14});
    lines.push({through: [[u0, gA], [u0 + h, gB]], tone: 2});
    segments.push({from: [u0, gA], to: [u0 + h, gA], dashed: true, tone: 2});
    segments.push({from: [u0 + h, gA], to: [u0 + h, gB], dashed: true, tone: 2});
    if (!close) {
      labels.push({at: [u0 + h / 2, gA], math: 'h', tone: 2, dy: h < 0 ? -14 : 16});
    }
  }

  // Ponto com a coordenada que anda escrita como expressão.
  const withH = (expr) => (moving === 0 ? pairExpr(expr, fixVal) : pairExpr(fixVal, expr));
  const P0 = moving === 0 ? [u0, b] : [a, u0];
  const P1 = moving === 0 ? [u0 + h, b] : [a, u0 + h];
  const head = `${fname}${withH(`${num(u0)} + h`)}`;
  const quot = `\\frac{${head} - ${fname}${pair(P0)}}{h}`;
  // Duas linhas, cada uma sem quebra (no celular, a linha rola de lado em vez
  // de partir a fração no meio).
  const readout = isZero ? null : `\\displaystyle ${quot}`;
  const readout2 = isZero
    ? null
    : `\\displaystyle = \\frac{${fname}${pair(P1)} - ${fname}${pair(P0)}}{${num(h, 2)}} = \\frac{${num(gB)} - ${num(gA)}}{${num(h, 2)}} = ${num(secant)}`;
  const nowrap = {whiteSpace: 'nowrap'};

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <CartesianPlane
        xMin={xMin}
        xMax={xMax}
        yMin={yMin}
        yMax={yMax}
        xUnit={xUnit}
        yUnit={yUnit}
        xStep={xStep}
        yStep={yStep}
        xLabelEvery={xLabelEvery}
        yLabelEvery={yLabelEvery}
        functions={[{f: g, tone: 1}]}
        lines={lines}
        segments={segments}
        points={points}
        labels={labels}
        axisLabels={[movName, `${fname}${moving === 0 ? pairExpr(movName, fixVal) : pairExpr(fixVal, movName)}`]}
      />

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={nowrap}>
          <Formula math={`${fixName} = ${fixVal}\\ \\text{fica parado;}`} />
        </p>
        <p className={shared.formula} style={nowrap}>
          <Formula math={`\\text{só}\\ ${movName}\\ \\text{anda: de}\\ ${num(u0)}\\ \\text{para}\\ ${num(u0)} + h = ${num(u0 + h, 2)}`} />
        </p>
        {isZero ? (
          <p className={shared.hint}>
            Com <Formula math="h = 0" /> os pontos A e B coincidem, e a divisão por{' '}
            <Formula math="h" /> não existe. A reta tracejada é a posição de que as
            secantes se aproximam.
          </p>
        ) : (
          <>
            <p className={shared.formula} style={nowrap}>
              <Formula math={readout} />
            </p>
            <p className={shared.formula} style={nowrap}>
              <Formula math={readout2} />
            </p>
          </>
        )}
        <p className={shared.formula} style={nowrap}>
          <Formula math={`\\text{inclinação da tangente tracejada: } ${num(tangentSlope)}`} />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Passo: <strong><Formula math={`h = ${num(h, 2)}`} /></strong>{' '}
            <span className={shared.hint}>(arraste para aproximar B de A)</span>
          </span>
          <input
            type="range"
            min={hMin}
            max={hMax}
            step={hStep}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            aria-label="Valor do passo h"
          />
        </label>
      </div>

      {caption && (
        <p className={shared.hint} style={{marginTop: '0.75rem', textAlign: 'center'}}>
          {caption}
        </p>
      )}
    </div>
  );
}
