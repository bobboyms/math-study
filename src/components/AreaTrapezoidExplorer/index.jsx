import React, {useState} from 'react';
import GeoFigure from '../GeoFigure';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// A base menor do trapézio num controle deslizante.
//
// A base maior B = 6 e a altura h = 3 ficam fixas; o aluno muda a base menor b
// de 0 até 6. O desenho mostra a linha do meio (na metade da altura), que mede
// a média das bases, e o retângulo tracejado de mesma altura que tem essa
// linha como largura. Em cada lado inclinado, o triângulo que sobra do
// trapézio de um lado da linha do meio é igual ao vão que falta do outro: por
// isso o retângulo tem a mesma área.
//
// Nos extremos, a fórmula do trapézio vira as outras duas: com b = 0 a figura
// é um triângulo, com b = B é um paralelogramo. O topo não fica centrado (o
// trapézio não é simétrico), para a figura não ensinar um caso especial.

const BIG = 6;
const H = 3;

export default function AreaTrapezoidExplorer({initial = 2}) {
  const [b, setB] = useState(initial);
  // Canto de cima à esquerda: anda para a esquerda quando b cresce.
  const x0 = 1 + 0.3 * (BIG - b);
  const top = [[x0, H], [x0 + b, H]];
  const shape = b > 0
    ? [[0, 0], [BIG, 0], top[1], top[0]]
    : [[0, 0], [BIG, 0], top[0]];
  const midL = [x0 / 2, H / 2];
  const midR = [(BIG + x0 + b) / 2, H / 2];
  const mean = (BIG + b) / 2;
  const area = mean * H;

  const labels = [
    {at: [BIG / 2, 0], math: `B = ${mathNumber(BIG)}`, tone: 1, dy: 18},
    {at: [(midL[0] + midR[0]) / 2, H / 2], math: `\\tfrac{B + b}{2} = ${mathNumber(mean)}`, tone: 2, dy: -14, fontSize: 13},
    {at: [x0, H / 2 - 0.6], math: `h = ${H}`, tone: 3, dx: 22, fontSize: 13},
  ];
  if (b > 0) labels.push({at: [x0 + b / 2, H], math: `b = ${mathNumber(b)}`, tone: 1, dy: -16});

  const note =
    b === 0
      ? 'Com b = 0, a base menor virou um ponto: a figura é um triângulo, e a fórmula dá B × h ÷ 2.'
      : b === BIG
        ? 'Com b = B, as duas bases são iguais e paralelas: a figura é um paralelogramo, e a fórmula dá B × h.'
        : `A área fica entre a do retângulo de base b (${mathNumber(b * H).replace('{,}', ',')}) e a do retângulo de base B (${BIG * H}).`;

  return (
    <div className={shared.wrapper} data-explorer="area-trapezoid">
      <GeoFigure
        unit={40}
        padding={36}
        bounds={[-0.2, -0.3, 7.2, H + 0.3]}
        polygons={[{points: shape, tone: 1}]}
        segments={[
          // o retângulo da média das bases, tracejado
          {from: [midL[0], 0], to: [midR[0], 0], tone: 2, dashed: true},
          {from: [midR[0], 0], to: [midR[0], H], tone: 2, dashed: true},
          {from: [midR[0], H], to: [midL[0], H], tone: 2, dashed: true},
          {from: [midL[0], H], to: [midL[0], 0], tone: 2, dashed: true},
          {from: midL, to: midR, tone: 2},
          {from: [x0, H], to: [x0, 0], tone: 3, dashed: true},
        ]}
        angles={[{at: [x0, 0], from: [x0 + 1, 0], to: [x0, H], right: true, tone: 3}]}
        labels={labels}
      />
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <div className={shared.formula}>
          <Formula
            math={`A = \\frac{B + b}{2} \\times h = \\frac{${BIG} + ${mathNumber(b)}}{2} \\times ${H} = ${mathNumber(mean)} \\times ${H} = ${mathNumber(area)}`}
          />
        </div>
        <p className={shared.hint}>{note}</p>
      </div>
      <label className={shared.control}>
        <span>Base menor b</span>
        <span className={shared.hint}>A base maior (6) e a altura (3) não mudam.</span>
        <input
          type="range"
          min={0}
          max={BIG}
          step={0.5}
          value={b}
          onChange={(event) => setB(Number(event.target.value))}
          aria-label="Base menor"
          aria-valuetext={`b = ${String(b).replace('.', ',')}; área ${String(area).replace('.', ',')}`}
        />
      </label>
    </div>
  );
}
