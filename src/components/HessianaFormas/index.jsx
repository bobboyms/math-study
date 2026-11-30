import React, {useState} from 'react';
import Superficie3D from '../Superficie3D';
import MapaDeNivel from '../MapaDeNivel';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// Tigela, sela e calha (lição 9.39).
//
// As três superfícies têm gradiente nulo na origem e o mesmo plano tangente
// (z = 0). O que as separa é como as duas fatias pela origem se curvam: a
// fatia em x (laranja, y = 0) e a fatia em y (verde, x = 0). Os botões trocam
// a superfície; à direita, a mesma função vista de cima, pelas curvas de nível.
// As funções ficam fora do componente para não mudarem de identidade a cada
// renderização (a Superficie3D e o MapaDeNivel recalculam quando `f` muda).

const tigela = (x, y) => x * x + y * y;
const sela = (x, y) => x * x - y * y;
const calha = (x, y) => x * x;

const CASOS = {
  tigela: {
    botao: 'Tigela: z = x² + y²',
    tex: 'z = x^2 + y^2',
    f: tigela,
    z: [0, 4.5],
    levels: [0.25, 1, 2.25],
    fatiaX: 'z = x^2',
    fatiaY: 'z = y^2',
    fxx: '2',
    fyy: '2',
    leitura: 'As duas fatias curvam para cima.',
    view: [30, 24],
  },
  sela: {
    botao: 'Sela: z = x² − y²',
    tex: 'z = x^2 - y^2',
    f: sela,
    z: [-2.25, 2.25],
    levels: [-1, -0.25, 0.25, 1],
    fatiaX: 'z = x^2',
    fatiaY: 'z = -y^2',
    fxx: '2',
    fyy: '-2',
    leitura: 'A fatia em x curva para cima, e a fatia em y curva para baixo.',
    view: [30, 24],
  },
  calha: {
    botao: 'Calha: z = x²',
    tex: 'z = x^2',
    f: calha,
    z: [0, 2.25],
    levels: [0.25, 1, 2],
    fatiaX: 'z = x^2',
    fatiaY: 'z = 0',
    fxx: '2',
    fyy: '0',
    leitura: 'A fatia em x curva para cima, e a fatia em y é uma reta: ela não curva.',
    view: [55, 42],
  },
};

const R = 1.5;

export default function HessianaFormas({initial = 'tigela', caption}) {
  const [kind, setKind] = useState(initial);
  const c = CASOS[kind];
  return (
    <div className={shared.wrapper} data-explorer="hessiana-formas">
      <div className={shared.buttons} role="group" aria-label="Escolha a superfície" style={{marginTop: 0}}>
        {Object.entries(CASOS).map(([k, cs]) => (
          <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} style={k === kind ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}>
            {cs.botao}
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        <div className={styles.cell}>
          <Superficie3D
            key={kind}
            explorer={`hessiana-formas-3d-${kind}`}
            f={c.f}
            x={[-R, R]}
            y={[-R, R]}
            z={c.z}
            n={22}
            view={c.view}
            aspect={[1, 1, 0.7]}
            width={400}
            rotate={false}
            curves={[
              {x: (s) => s, y: () => 0, t: [-R, R], tone: 2, width: 3.2, label: c.fatiaX, labelAt: 0.06, dx: -6, dy: 14},
              {x: () => 0, y: (s) => s, t: [-R, R], tone: 3, width: 3.2, label: c.fatiaY, labelAt: 1, dx: 8, dy: -10},
            ]}
          />
        </div>
        <div className={styles.cell}>
          <MapaDeNivel
            key={kind}
            explorer={`hessiana-formas-mapa-${kind}`}
            f={c.f}
            x={[-R, R]}
            y={[-R, R]}
            levels={c.levels}
            width={300}
            step={1}
            segments={[
              {from: [-R, 0], to: [R, 0], tone: 2, width: 3},
              {from: [0, -R], to: [0, R], tone: 3, width: 3},
            ]}
          />
        </div>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${c.tex}:\\quad f_x(0, 0) = 0,\\quad f_y(0, 0) = 0`} />
        </p>
        <p className={shared.formula}>
          <span style={{color: 'var(--mv-tone-2)'}}>
            <Formula math={`f_{xx}(0, 0) = ${c.fxx}`} />
          </span>
          <span style={{display: 'inline-block', width: '2em'}} />
          <span style={{color: 'var(--mv-tone-3)'}}>
            <Formula math={`f_{yy}(0, 0) = ${c.fyy}`} />
          </span>
        </p>
        <p style={{margin: 0}}>{c.leitura}</p>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
