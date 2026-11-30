import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {HORAS, KWH, W_MELHOR, prever, perdas, risco, derivadaRisco, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// O risco empírico L(w) da lição 1.2: a média das cinco perdas, como função
// de w. Todos os números saem de aquecedor.js.
//
// mode="tracar": à esquerda, os usos, a reta y_chapeu = w x e os cinco erros
// (verdes); à direita, o gráfico de L(w). Ao aparecer, w varre de 0 a 2,5 e a
// curva vai sendo traçada ponto a ponto; no fim, o ponto volta ao valor do
// deslizante (1,2). Cada w dá um número L(w), e juntando esses números sai uma
// parábola.
//
// mode="tangente": só o gráfico de L(w), com a reta tangente no ponto
// (w, L(w)) e a inclinação L'(w) = 22w - 33 no painel. Ao aparecer, o ponto
// desliza de 0,6 até 1,5, onde a tangente fica horizontal: o quadro final é o
// fundo da parábola. Depois, o deslizante move o ponto.

const W_MIN = 0;
const W_MAX = 2.5;

function GraficoRisco({w, ate, tangente, yMax, xUnit, yUnit, yStep}) {
  const L = risco(w);
  const functions = [{f: risco, tone: 2, domain: [W_MIN, Math.max(W_MIN + 1e-6, ate)]}];
  const segments = [{from: [w, 0], to: [w, L], muted: true, dashed: true}];
  const labels = [];
  if (tangente) {
    const m = derivadaRisco(w);
    // a tangente vai até 0,45 para cada lado, mas para antes de sair da caixa
    // (os segmentos do CartesianPlane não são recortados): do lado em que ela
    // sobe, até a borda de cima; do lado em que desce, até o eixo
    const am = Math.max(1e-6, Math.abs(m));
    const sobe = Math.min(0.45, (yMax - 0.3 - L) / am);
    const desce = Math.min(0.45, L / am);
    const [hl, hr] = m < 0 ? [sobe, desce] : [desce, sobe];
    segments.push({from: [w - hl, L - m * hl], to: [w + hr, L + m * hr], tone: 3});
    // rótulo dentro da parábola, centrado no eixo de simetria, um pouco acima
    // do ponto: ali não passa nenhuma curva
    labels.push({at: [1.5, Math.min(yMax - 1, L + 1.8)], math: `L'(${tnum(w)}) = ${tnum(m, 2)}`, tone: 3});
  }
  labels.push({at: [0.55, risco(0.55)], math: 'L(w)', tone: 2, dx: 12, anchor: 'start'});
  return (
    <CartesianPlane
      xMin={W_MIN}
      xMax={W_MAX + 0.15}
      yMin={0}
      yMax={yMax}
      xUnit={xUnit}
      yUnit={yUnit}
      xStep={0.5}
      yStep={yStep}
      functions={functions}
      segments={segments}
      points={[{at: [w, L], tone: 2, r: 6}]}
      labels={labels}
      axisLabels={['w', 'L(w)']}
    />
  );
}

export default function ExemplosRisco({mode = 'tracar', initial, caption}) {
  const tangente = mode === 'tangente';
  const inicio = initial ?? (tangente ? W_MELHOR : 1.2);
  const [wState, setW] = useState(inicio);

  const duration = tangente ? 3 : 4.2;
  const {ref, t, play, playing} = useAnimation({duration});

  // posição do ponto e até onde a curva já foi traçada
  let w = wState;
  let ate = W_MAX + 0.15;
  if (playing) {
    if (tangente) {
      w = 0.6 + (inicio - 0.6) * stage(t, 0.2, 2.8);
    } else {
      const varre = stage(t, 0.2, 3.4);
      const volta = stage(t, 3.5, 4.2);
      w = varre < 1 ? W_MAX * varre : W_MAX + (wState - W_MAX) * volta;
      ate = varre < 1 ? w : W_MAX + 0.15;
    }
  }

  const L = risco(w);
  const ps = perdas(w);
  const m = derivadaRisco(w);

  const esquerda = (
    <CartesianPlane
      xMin={0}
      xMax={6}
      yMin={0}
      yMax={13}
      xUnit={44}
      yUnit={20}
      xStep={1}
      yStep={1}
      yLabelEvery={2}
      lines={[{m: w, n: 0, tone: 2}]}
      segments={HORAS.map((x, i) => ({from: [x, prever(w, x)], to: [x, KWH[i]], tone: 3}))}
      points={HORAS.map((x, i) => ({at: [x, KWH[i]], tone: 1, r: 4.5, label: String(i + 1), dx: -12, dy: -6, fontSize: 12}))}
      axisLabels={['\\text{h}', '\\text{kWh}']}
    />
  );

  const defaultCaption = tangente
    ? 'O gráfico do risco empírico L(w) e a reta tangente (verde) no ponto escolhido. Onde a tangente desce, L′(w) é negativa; onde sobe, positiva. No fundo da parábola, em w = 1,5, ela fica horizontal: L′(1,5) = 0.'
    : 'À esquerda, a reta escolhida e os cinco erros (verdes). À direita, o risco empírico: a média das cinco perdas, marcada no ponto de abscissa w. Ao varrer w de 0 a 2,5, os pontos (w, L(w)) desenham uma parábola.';

  return (
    <div className={shared.wrapper} data-explorer={`exemplos-risco-${mode}`}>
      <div ref={ref}>
        {tangente ? (
          <GraficoRisco w={w} ate={ate} tangente yMax={12.5} xUnit={170} yUnit={24} yStep={2} />
        ) : (
          <div className={shared.plots}>
            {esquerda}
            <GraficoRisco w={w} ate={ate} yMax={26} xUnit={120} yUnit={10} yStep={5} />
          </div>
        )}
      </div>
      <p className={shared.caption}>{caption ?? defaultCaption}</p>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {tangente ? (
          <>
            <p className={shared.formula}>
              <Formula math={`L(${tnum(w)}) = ${tnum(L, 3)}, \\qquad L'(${tnum(w)}) = 22 \\times ${tnum(w)} - 33 = ${tnum(m, 2)}`} />
            </p>
            <p>
              {Math.abs(m) < 0.05
                ? 'Derivada zero: a tangente é horizontal. Este é o fundo da parábola, o menor valor de L.'
                : m < 0
                  ? 'Derivada negativa: aqui L desce quando w aumenta. O fundo fica à direita.'
                  : 'Derivada positiva: aqui L sobe quando w aumenta. O fundo fica à esquerda.'}
            </p>
          </>
        ) : (
          <p className={shared.formula}>
            <Formula
              math={`L(${tnum(w)}) = \\frac{${ps.map((p) => tnum(p, 4)).join(' + ')}}{5} = ${tnum(L, 4)}`}
            />
          </p>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Parâmetro: <strong>w = {pnum(wState)}</strong> (kW)
          </span>
          <input
            type="range"
            min={tangente ? 0.5 : W_MIN}
            max={W_MAX}
            step={0.05}
            value={wState}
            disabled={playing}
            onChange={(e) => setW(Number(e.target.value))}
            aria-label="Parâmetro w do modelo, em kW"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
