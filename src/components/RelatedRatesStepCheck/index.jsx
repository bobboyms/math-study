import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';

// Compara os dois caminhos na escada x^2 + y^2 = 25 com x(t) = 0,5 t:
// 1) Derivar em t antes de substituir x = x0 preserva dx/dt e encontra a tangente real.
// 2) Substituir x = x0 antes de derivar congela y = y0 e produz a reta horizontal dy/dt = 0.

const VX = 0.5;
const DURATION = 3;

export default function RelatedRatesStepCheck({caption}) {
  const {ref, t, play, stop} = useAnimation({duration: DURATION});
  const [x0, setX0] = useState(3);
  const [manualStep, setManualStep] = useState(null);

  const stepShown =
    manualStep !== null ? manualStep : t < 0.9 ? 1 : t < 1.9 ? 2 : 3;

  const y0 = Math.sqrt(25 - x0 * x0);
  const t0 = x0 / VX;
  const dydt = -(x0 / y0) * VX;
  const x0Sq = Number((x0 * x0).toFixed(2));

  const pickInstant = (val) => {
    stop();
    setManualStep(3);
    setX0(val);
  };

  const replay = () => {
    setManualStep(null);
    play();
  };

  const cardStyle = (tone) => ({
    padding: '0.75rem',
    border: `1.5px solid var(--mv-tone-${tone})`,
    borderRadius: '6px',
  });

  return (
    <div className={shared.wrapper} data-explorer="related-rates-step-check">
      <div ref={ref}>
        <CartesianPlane
          xMin={0}
          xMax={10.2}
          yMin={0}
          yMax={5.6}
          xUnit={34}
          yUnit={34}
          xStep={2}
          yStep={1}
          xTicks={[{at: 2}, {at: 4}, {at: 6}, {at: 8}, {at: 10}]}
          yTicks={[{at: 1}, {at: 2}, {at: 3}, {at: 4}, {at: 5}]}
          axisLabels={['t\\text{ (s)}', 'y\\text{ (m)}']}
          functions={[
            {
              f: (time) => Math.sqrt(Math.max(0, 25 - (VX * time) ** 2)),
              domain: [0, 10],
              tone: 1,
            },
          ]}
          lines={
            stepShown >= 2
              ? [
                  {m: dydt, n: y0 - dydt * t0, tone: 3},
                  {m: 0, n: y0, tone: 2, dashed: true},
                ]
              : []
          }
          segments={[
            {from: [t0, 0], to: [t0, y0], tone: 1, dashed: true, muted: true},
          ]}
          points={[
            {
              at: [t0, y0],
              tone: 1,
              label: `t = ${mathNumber(t0, 1)}\\text{ s},\\ y = ${mathNumber(y0, 2)}\\text{ m}`,
              // A partir de t = 5 s, o rótulo vai para baixo e à esquerda do ponto,
              // onde não há curva nem reta, e para antes da tracejada vertical;
              // antes disso, cabe acima e à direita, alto o bastante para não
              // encostar na tangente, que sobe para a esquerda.
              dx: t0 >= 5 ? -80 : 36,
              dy: t0 >= 5 ? 22 : -20,
            },
          ]}
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Instante avaliado:{' '}
            <Formula
              math={`x = ${mathNumber(x0, 1)}\\text{ m}\\; (t = ${mathNumber(t0, 1)}\\text{ s},\\ y = ${mathNumber(y0, 2)}\\text{ m})`}
            />
          </span>
          <input
            type="range"
            min="1"
            max="4.5"
            step="0.5"
            value={x0}
            onChange={(e) => pickInstant(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.parameterGrid} style={{marginTop: '0.75rem'}}>
        <div style={cardStyle(3)}>
          <p style={{margin: '0 0 0.5rem', fontWeight: 600, color: 'var(--mv-tone-3)'}}>
            Ordem certa: derivar antes de substituir
          </p>
          <p className={shared.formula} style={{margin: '0.35rem 0'}}>
            1. Filme aberto: <Formula math="x(t)^2 + y(t)^2 = 25" />
          </p>
          {stepShown >= 2 && (
            <p className={shared.formula} style={{margin: '0.35rem 0'}}>
              2. Deriva em <Formula math="t" />:{' '}
              <Formula math="2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0" />
            </p>
          )}
          {stepShown >= 3 && (
            <p className={shared.formula} style={{margin: '0.35rem 0'}}>
              3. Entra <Formula math={`x = ${mathNumber(x0, 1)}`} />:{' '}
              <Formula
                math={`\\frac{dy}{dt} = -\\frac{${mathNumber(x0, 1)}}{${mathNumber(y0, 2)}}\\times 0{,}5 = ${mathNumber(dydt, 3)}\\text{ m/s}`}
              />
            </p>
          )}
        </div>

        <div style={cardStyle(2)}>
          <p style={{margin: '0 0 0.5rem', fontWeight: 600, color: 'var(--mv-tone-2)'}}>
            Erro comum: substituir antes de derivar
          </p>
          <p className={shared.formula} style={{margin: '0.35rem 0'}}>
            1. Congela a foto: <Formula math={`${mathNumber(x0Sq, 2)} + y^2 = 25`} />
          </p>
          {stepShown >= 2 && (
            <p className={shared.formula} style={{margin: '0.35rem 0'}}>
              2. Deriva em <Formula math="t" />:{' '}
              <Formula math="0 + 2y\frac{dy}{dt} = 0" />
            </p>
          )}
          {stepShown >= 3 && (
            <p className={shared.formula} style={{margin: '0.35rem 0'}}>
              3. Perdeu <Formula math="\tfrac{dx}{dt}" />:{' '}
              <Formula math="\frac{dy}{dt} = 0\text{ m/s (topo parado!)}" />
            </p>
          )}
        </div>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={replay}>
          Ver de novo
        </button>
        <button type="button" onClick={() => { stop(); setManualStep(1); }}>
          Passo 1: equação
        </button>
        <button type="button" onClick={() => { stop(); setManualStep(2); }}>
          Passo 2: derivar
        </button>
        <button type="button" onClick={() => { stop(); setManualStep(3); }}>
          Passo 3: substituir
        </button>
        <button type="button" onClick={() => pickInstant(3)}>
          Cravar x = 3 m
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
