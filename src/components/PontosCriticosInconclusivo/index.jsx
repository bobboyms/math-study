import React, {useState} from 'react';
import Superficie3D from '../Superficie3D';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../PontosCriticosPlano/styles.module.css';

// Com D = 0, o teste da segunda derivada não decide (lição 9.40).
//
// Quatro funções com gradiente nulo e D = 0 na origem. Nas três primeiras a
// hessiana inteira é zero; na quarta, x² + y³, ela só é zero na direção do
// eixo y. Mesmo assim, a primeira tem mínimo, a segunda máximo, e as duas
// últimas nem uma coisa nem outra. As fatias pelos eixos: laranja (y = 0) e
// verde (x = 0). As funções ficam fora do componente (identidade fixa).

const CASOS = {
  min: {
    botao: 'x⁴ + y⁴',
    f: (x, y) => x ** 4 + y ** 4,
    z: [0, 2.2],
    tex: 'f = x^4 + y^4',
    H: '\\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}',
    leitura: 'Mínimo: x⁴ + y⁴ nunca é negativo, e só vale 0 na origem.',
  },
  max: {
    botao: '−x⁴ − y⁴',
    f: (x, y) => -(x ** 4) - y ** 4,
    z: [-2.2, 0],
    tex: 'f = -x^4 - y^4',
    H: '\\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}',
    leitura: 'Máximo: −x⁴ − y⁴ nunca é positivo, e só vale 0 na origem.',
  },
  sela: {
    botao: 'x⁴ − y⁴',
    f: (x, y) => x ** 4 - y ** 4,
    z: [-1.2, 1.2],
    tex: 'f = x^4 - y^4',
    H: '\\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}',
    leitura: 'Sela: no eixo x, f(t, 0) = t⁴ fica acima de 0; no eixo y, f(0, t) = −t⁴ fica abaixo.',
  },
  cubo: {
    botao: 'x² + y³',
    f: (x, y) => x * x + y ** 3,
    z: [-1.2, 2.2],
    tex: 'f = x^2 + y^3',
    H: '\\begin{bmatrix} 2 & 0 \\\\ 0 & 0 \\end{bmatrix}',
    leitura: 'Nem mínimo nem máximo: no eixo y, f(0, t) = t³ fica abaixo de 0 para t negativo e acima para t positivo.',
  },
};

const R = 1.05;

export default function PontosCriticosInconclusivo({initial = 'min', caption}) {
  const [kind, setKind] = useState(initial);
  const c = CASOS[kind];
  return (
    <div className={shared.wrapper} data-explorer="pontos-criticos-inconclusivo">
      <div className={shared.buttons} role="group" aria-label="Escolha a função" style={{marginTop: 0}}>
        {Object.entries(CASOS).map(([k, cs]) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} style={k === kind ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}>
            {cs.botao}
          </button>
        ))}
      </div>
      <div className={styles.cell}>
        <Superficie3D
          key={kind}
          explorer={`pontos-criticos-inconclusivo-${kind}`}
          f={c.f}
          x={[-R, R]}
          y={[-R, R]}
          z={c.z}
          n={24}
          view={[30, 24]}
          aspect={[1, 1, 0.7]}
          width={420}
          rotate={false}
          curves={[
            {x: (s) => s, y: () => 0, t: [-R, R], tone: 2, width: 3.2},
            {x: () => 0, y: (s) => s, t: [-R, R], tone: 3, width: 3.2},
          ]}
          points={[{at: [0, 0], tone: 0, r: 3.5}]}
        />
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${c.tex}:\\quad \\nabla f(0, 0) = (0,\\ 0),\\quad H(0, 0) = ${c.H},\\quad D = 0`} />
        </p>
        <p style={{margin: 0}}>{c.leitura}</p>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
