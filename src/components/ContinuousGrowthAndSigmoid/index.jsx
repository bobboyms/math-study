import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

const GROWTH_PRESETS = [
  {label: 'Investimento (+5%/ano)', m0: 1, k: 0.05, t: 10},
  {label: 'Cultura (+12%/h)', m0: 0.8, k: 0.12, t: 8},
  {label: 'Meia-vida (-11,6%/h)', m0: 3.2, k: -0.1155, t: 6},
];

const SIGMOID_PRESETS = [
  {label: 'Centro (x = 0)', x: 0},
  {label: 'Transição (x = 2)', x: 2},
  {label: 'Saturação (x = 5)', x: 5},
  {label: 'Saturação (x = -5)', x: -5},
];

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

export default function ContinuousGrowthAndSigmoid({initialTab = 'growth'}) {
  const [tab, setTab] = useState(initialTab);
  const [m0, setM0] = useState(1);
  const [kRate, setKRate] = useState(0.05);
  const [tPos, setTPos] = useState(10);
  const [xSig, setXSig] = useState(0);

  const mVal = m0 * Math.exp(kRate * tPos);
  const dmVal = kRate * mVal;

  const sVal = sigmoid(xSig);
  const dsVal = sVal * (1 - sVal);

  return (
    <div className={shared.wrapper} data-explorer="continuous-growth-sigmoid">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.8rem'}}>
        <button
          type="button"
          onClick={() => setTab('growth')}
          style={
            tab === 'growth'
              ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
              : undefined
          }
        >
          1. Modelo contínuo M₀ e^(kt)
        </button>
        <button
          type="button"
          onClick={() => setTab('sigmoid')}
          style={
            tab === 'sigmoid'
              ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
              : undefined
          }
        >
          2. Sigmoide logística σ(x)
        </button>
      </div>

      {tab === 'growth' ? (
        <>
          <CartesianPlane
            xMin={-2}
            xMax={20}
            yMin={-0.5}
            yMax={4.5}
            xUnit={18}
            yUnit={56}
            xStep={5}
            yStep={1}
            axisLabels={['t', 'M']}
            functions={[
              {f: (t) => m0 * Math.exp(kRate * t), domain: [0, 20], tone: 1},
            ]}
            lines={[{m: dmVal, n: mVal - dmVal * tPos, tone: 2, dashed: true}]}
            segments={[
              {from: [tPos, 0], to: [tPos, mVal], tone: 1, dashed: true},
            ]}
            points={[
              {at: [0, m0], tone: 3, r: 4.5},
              {
                at: [tPos, mVal],
                tone: 1,
                r: 5.5,
                label: `(${mathNumber(tPos, 1)},\\ ${mathNumber(mVal, 2)})`,
                dx: 8,
                dy: -16,
              },
            ]}
            labels={[
              {
                at: [15.5, Math.min(4.1, Math.max(0.45, m0 * Math.exp(kRate * 15.5)))],
                math: 'M(t) = M_0 e^{kt}',
                tone: 1,
                dy: -16,
              },
            ]}
          />

          <div className={shared.controls}>
            <div className={shared.buttons}>
              {GROWTH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setM0(p.m0);
                    setKRate(p.k);
                    setTPos(p.t);
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className={shared.parameterGrid}>
              <label className={shared.control}>
                <span>
                  Taxa relativa <Formula math={`k = ${mathNumber(kRate, 3)}`} />
                </span>
                <input
                  type="range"
                  min="-0.15"
                  max="0.15"
                  step="0.005"
                  value={kRate}
                  onChange={(e) => setKRate(Number(e.target.value))}
                />
              </label>

              <label className={shared.control}>
                <span>
                  Instante <Formula math={`t = ${mathNumber(tPos, 1)}`} />
                </span>
                <input
                  type="range"
                  min="0"
                  max="18"
                  step="0.5"
                  value={tPos}
                  onChange={(e) => setTPos(Number(e.target.value))}
                />
              </label>
            </div>
          </div>

          <div className={shared.readout}>
            <div className={shared.formula}>
              <Formula
                math={`M(${mathNumber(tPos, 1)}) = ${mathNumber(m0, 2)}\\,e^{${mathNumber(kRate, 3)} \\times ${mathNumber(tPos, 1)}} \\approx ${mathNumber(mVal, 3)} \\qquad M'(${mathNumber(tPos, 1)}) = k\\,M(t) \\approx ${mathNumber(dmVal, 4)} \\qquad \\frac{M'(t)}{M(t)} = ${mathNumber(kRate, 3)}`}
              />
            </div>
            <p className={shared.hint}>
              {Math.abs(m0 - 1) < 0.01 && Math.abs(kRate - 0.05) < 0.001 && Math.abs(tPos - 10) < 0.01
                ? 'Em milhares de reais, M(10) = 1,649 corresponde a R$ 1.648,72 e M\'(10) = 0,0824 corresponde a R$ 82,44 por ano (5% do saldo atual).'
                : 'Mude o instante t e repare: a quantidade M(t) e a inclinação M\'(t) mudam juntas, mas a taxa relativa M\'(t)/M(t) permanece igual a k.'}
            </p>
          </div>

          <p className={shared.caption}>
            A barra tracejada azul mede a quantidade acumulada M(t) e a reta laranja mostra o ritmo instantâneo M&apos;(t) = k M(t), proporcional ao valor atual.
          </p>
        </>
      ) : (
        <>
          <CartesianPlane
            xMin={-6}
            xMax={6}
            yMin={-0.15}
            yMax={1.18}
            xUnit={33}
            yUnit={210}
            xStep={2}
            yStep={0.25}
            padding={40}
            yTicks={[
              {at: 0.25, label: '0{,}25'},
              {at: 0.5, label: '0{,}5'},
              {at: 1, label: '1'},
            ]}
            axisLabels={['x', 'y']}
            functions={[
              {f: sigmoid, domain: [-6, 6], tone: 1},
              {f: (x) => sigmoid(x) * (1 - sigmoid(x)), domain: [-6, 6], tone: 2},
            ]}
            lines={[
              {m: 0, n: 1, muted: true, dashed: true},
              {m: dsVal, n: sVal - dsVal * xSig, tone: 3, dashed: true},
            ]}
            segments={[{from: [xSig, 0], to: [xSig, sVal], muted: true, dashed: true}]}
            points={[
              {
                at: [xSig, sVal],
                tone: 1,
                r: 5,
                label: `\\sigma = ${mathNumber(sVal, 3)}`,
                dx: xSig > 2.5 ? -44 : 38,
                dy: -14,
              },
              {
                at: [xSig, dsVal],
                tone: 2,
                r: 5,
                label: `\\sigma' = ${mathNumber(dsVal, 3)}`,
                dx: xSig > 2.5 ? -46 : 42,
                dy: -14,
              },
            ]}
            labels={[
              {at: [-3.8, 0.88], math: '\\sigma(x) = \\frac{1}{1+e^{-x}}', tone: 1},
              {at: [-3.4, 0.28], math: "\\sigma'(x) = \\sigma(1-\\sigma)", tone: 2},
            ]}
          />

          <div className={shared.controls}>
            <div className={shared.buttons}>
              {SIGMOID_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setXSig(p.x)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className={shared.control}>
              <span>
                Entrada <Formula math={`x = ${mathNumber(xSig, 1)}`} />
              </span>
              <input
                type="range"
                min="-5.5"
                max="5.5"
                step="0.1"
                value={xSig}
                onChange={(e) => setXSig(Number(e.target.value))}
              />
            </label>
          </div>

          <div className={shared.readout}>
            <div className={shared.formula}>
              <Formula
                math={`\\sigma(${mathNumber(xSig, 1)}) \\approx ${mathNumber(sVal, 4)} \\qquad 1 - \\sigma(${mathNumber(xSig, 1)}) \\approx ${mathNumber(1 - sVal, 4)} \\qquad \\sigma'(${mathNumber(xSig, 1)}) = \\sigma(1 - \\sigma) \\approx ${mathNumber(dsVal, 4)}`}
              />
            </div>
            <p className={shared.hint}>
              {Math.abs(xSig) >= 4
                ? 'Região de saturação: σ(x) está colada em 0 ou em 1, então σ(1 - σ) fica perto de zero e a tangente verde fica quase horizontal.'
                : 'Perto de x = 0, os dois fatores σ e (1 - σ) ficam equilibrados perto de 0,5, levando a inclinação ao valor máximo 0,25.'}
            </p>
          </div>

          <p className={shared.caption}>
            A curva azul é a sigmoide σ(x), a curva laranja é a derivada σ&apos;(x) = σ(x)(1 - σ(x)) e a reta tracejada verde mostra a tangente no ponto escolhido.
          </p>
        </>
      )}
    </div>
  );
}
