import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

const CASES = [
  {
    id: 'quad',
    button: 'u = 3x + 1 e y = u²',
    g: (x) => 3 * x + 1,
    dg: () => 3,
    f: (u) => u * u,
    df: (u) => 2 * u,
    gTex: 'u = 3x + 1',
    fTex: 'y = u^2',
    compTex: 'y = (3x + 1)^2',
    yMax2: 45,
    yStep2: 10,
    yUnit2: 4.1,
  },
  {
    id: 'sqrt',
    button: 'u = x² + 3 e y = √u',
    g: (x) => x * x + 3,
    dg: (x) => 2 * x,
    f: (u) => Math.sqrt(u),
    df: (u) => 1 / (2 * Math.sqrt(u)),
    gTex: 'u = x^2 + 3',
    fTex: 'y = \\sqrt{u}',
    compTex: 'y = \\sqrt{x^2 + 3}',
    yMax2: 3,
    yStep2: 1,
    yUnit2: 61.5,
  },
];

export default function ChainThreeScales({initialCase = 0, initialH = 0.2}) {
  const [caseIdx, setCaseIdx] = useState(initialCase);
  const [x0, setX0] = useState(1);
  const [h, setH] = useState(initialH);

  const cur = CASES[caseIdx];
  const u0 = cur.g(x0);
  const u1 = cur.g(x0 + h);
  const du = u1 - u0;
  const y0 = cur.f(u0);
  const y1 = cur.f(u1);
  const dy = y1 - y0;

  const duDx = du / h;
  const dyDu = dy / du;
  const dyDx = dy / h;

  const exactGu = cur.dg(x0);
  const exactFy = cur.df(u0);
  const exactTotal = exactFy * exactGu;

  return (
    <div className={shared.wrapper} data-explorer="chain-three-scales">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {CASES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCaseIdx(idx)}
            style={idx === caseIdx ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}
          >
            {item.button}
          </button>
        ))}
      </div>

      <div className={shared.parameterGrid}>
        <CartesianPlane
          xMin={0}
          xMax={2}
          yMin={0}
          yMax={7}
          xStep={0.5}
          yStep={1}
          xUnit={92}
          yUnit={26.3}
          axisLabels={['x', 'u']}
          functions={[{f: cur.g, domain: [0, 2], tone: 1}]}
          lines={[{m: exactGu, n: u0 - exactGu * x0, tone: 1, dashed: true}]}
          segments={[
            {from: [x0, u0], to: [x0 + h, u0], tone: 2, dashed: true},
            {from: [x0 + h, u0], to: [x0 + h, u1], tone: 2},
            {from: [x0, u0], to: [x0 + h, u1], tone: 2},
          ]}
          points={[
            {at: [x0, u0], tone: 1, r: 4.5},
            {at: [x0 + h, u1], tone: 2, r: 4},
          ]}
          labels={[{at: [0.65, 6.2], math: cur.gTex, tone: 1, fontSize: 13}]}
          caption="Etapa 1 (de dentro): o passo h no eixo x vira a variação vertical Δu."
        />

        <CartesianPlane
          xMin={0}
          xMax={7}
          yMin={0}
          yMax={cur.yMax2}
          xStep={1}
          yStep={cur.yStep2}
          xUnit={26.3}
          yUnit={cur.yUnit2}
          axisLabels={['u', 'y']}
          functions={[{f: cur.f, domain: [0, 7], tone: 2}]}
          lines={[{m: exactFy, n: y0 - exactFy * u0, tone: 2, dashed: true}]}
          segments={[
            {from: [u0, y0], to: [u1, y0], tone: 2, dashed: true},
            {from: [u1, y0], to: [u1, y1], tone: 3},
            {from: [u0, y0], to: [u1, y1], tone: 3},
          ]}
          points={[
            {at: [u0, y0], tone: 2, r: 4.5},
            {at: [u1, y1], tone: 3, r: 4},
          ]}
          labels={[{at: [2.1, cur.yMax2 * 0.88], math: cur.fTex, tone: 2, fontSize: 13}]}
          caption="Etapa 2 (de fora): a variação Δu entra na horizontal em u = g(x) e produz Δy."
        />
      </div>

      <div className={shared.controls} style={{marginTop: '0.85rem'}}>
        <div className={shared.parameterGrid}>
          <label className={shared.control}>
            <span>
              Ponto <Formula math={`x = ${mathNumber(x0, 2)}`} /> (saída interna{' '}
              <Formula math={`u = ${mathNumber(u0, 2)}`} />)
            </span>
            <input
              type="range"
              min="0.2"
              max="1.4"
              step="0.1"
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
            />
          </label>

          <label className={shared.control}>
            <span>
              Passo <Formula math={`h = \\Delta x = ${mathNumber(h, 3)}`} />
            </span>
            <input
              type="range"
              min="0.001"
              max="0.4"
              step="0.001"
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
            />
          </label>
        </div>

        <div className={shared.buttons} style={{marginTop: 0}}>
          {[0.4, 0.1, 0.01, 0.001].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setH(val)}
              style={Math.abs(h - val) < 1e-6 ? {fontWeight: 700, borderColor: 'var(--mv-tone-2)'} : undefined}
            >
              h = {String(val).replace('.', ',')}
            </button>
          ))}
        </div>

        <div className={shared.readout} style={{margin: '0.4rem 0 0'}}>
          <div className={shared.formula}>
            <Formula
              math={`\\frac{\\Delta y}{\\Delta x} = \\frac{\\Delta y}{\\Delta u} \\times \\frac{\\Delta u}{\\Delta x} = ${mathNumber(dyDu, 4)} \\times ${mathNumber(duDx, 4)} = ${mathNumber(dyDx, 4)}`}
            />
          </div>
          <div className={shared.formula}>
            <Formula
              math={`h \\to 0:\\quad f'(g(x)) \\times g'(x) = ${mathNumber(exactFy, 4)} \\times ${mathNumber(exactGu, 4)} = ${mathNumber(exactTotal, 4)}`}
            />
          </div>
          <p className={shared.hint}>
            Clique nos botões de h da esquerda para a direita: cada quociente encosta na derivada da
            sua camada, e o produto encosta na derivada de <Formula math={cur.compTex} />.
          </p>
        </div>
      </div>
    </div>
  );
}
