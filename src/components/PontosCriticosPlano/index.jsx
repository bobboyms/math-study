import React, {useState} from 'react';
import Superficie3D from '../Superficie3D';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// O plano tangente num ponto crítico é horizontal (lição 9.40).
//
// O terreno do parque, h(x, y) = x³ − 3x + 3y − y³, tem quatro pontos de
// gradiente nulo: P(1, 1), Q(−1, 1), R(−1, −1) e S(1, −1). Os botões trocam o
// ponto. A figura mostra o terreno perto dele, o plano tangente (horizontal,
// porque o gradiente é nulo) e as duas fatias pelo ponto: a fatia em x
// (laranja, y fixo) e a fatia em y (verde, x fixo). O que separa os quatro
// casos é de que lado do plano a superfície fica.
// A função fica fora do componente para não mudar de identidade a cada
// renderização (a Superficie3D recalcula quando `f` muda).

const h = (x, y) => x * x * x - 3 * x + 3 * y - y * y * y;
const grad = (x, y) => [3 * x * x - 3, 3 - 3 * y * y];

const CASOS = {
  P: {
    at: [1, 1],
    botao: 'P(1, 1)',
    hxx: '6',
    hyy: '-6',
    leitura: 'A fatia em x curva para cima e a fatia em y curva para baixo: a superfície fica acima do plano numa direção e abaixo na outra. É uma passagem entre dois morros, uma sela.',
  },
  Q: {
    at: [-1, 1],
    botao: 'Q(−1, 1)',
    hxx: '-6',
    hyy: '-6',
    leitura: 'As duas fatias curvam para baixo, e a superfície fica abaixo do plano em volta de Q: é o cume do morro.',
  },
  R: {
    at: [-1, -1],
    botao: 'R(−1, −1)',
    hxx: '-6',
    hyy: '6',
    leitura: 'A fatia em x curva para baixo e a fatia em y curva para cima: outra sela, virada ao contrário da de P.',
  },
  S: {
    at: [1, -1],
    botao: 'S(1, −1)',
    hxx: '6',
    hyy: '6',
    leitura: 'As duas fatias curvam para cima, e a superfície fica acima do plano em volta de S: é o fundo do vale.',
  },
};

const R0 = 0.9;
const fmt = (v) => String(v).replace('-', '−');

export default function PontosCriticosPlano({initial = 'P', caption}) {
  const [kind, setKind] = useState(initial);
  const c = CASOS[kind];
  const [a, b] = c.at;
  const z0 = h(a, b);
  return (
    <div className={shared.wrapper} data-explorer="pontos-criticos-plano">
      <div className={shared.buttons} role="group" aria-label="Escolha o ponto de gradiente nulo" style={{marginTop: 0}}>
        {Object.entries(CASOS).map(([k, cs]) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} style={k === kind ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}>
            {cs.botao}
          </button>
        ))}
      </div>
      <div className={styles.cell}>
        <Superficie3D
          key={kind}
          explorer={`pontos-criticos-plano-${kind}`}
          f={h}
          grad={grad}
          x={[a - R0, a + R0]}
          y={[b - R0, b + R0]}
          z={[z0 - 2.6, z0 + 2.6]}
          n={22}
          view={[30, 24]}
          aspect={[1, 1, 0.7]}
          width={440}
          rotate={false}
          axes={false}
          tangentPlane={{at: [a, b], size: 0.75, opacity: 0.32, label: kind, dy: -20}}
          curves={[
            {x: (s) => s, y: () => b, t: [a - R0, a + R0], tone: 2, width: 3.2},
            {x: () => a, y: (s) => s, t: [b - R0, b + R0], tone: 3, width: 3.2},
          ]}
        />
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`h(${fmt(a)},\\ ${fmt(b)}) = ${fmt(z0)},\\qquad \\nabla h(${fmt(a)},\\ ${fmt(b)}) = (0,\\ 0)`} />
        </p>
        <p className={shared.formula}>
          <span style={{color: 'var(--mv-tone-2)'}}>
            <Formula math={`\\text{fatia em } x\\text{: } h_{xx} = ${c.hxx}`} />
          </span>
          <span style={{display: 'inline-block', width: '2em'}} />
          <span style={{color: 'var(--mv-tone-3)'}}>
            <Formula math={`\\text{fatia em } y\\text{: } h_{yy} = ${c.hyy}`} />
          </span>
        </p>
        <p style={{margin: 0}}>{c.leitura}</p>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
