import React from 'react';
import Superficie3D from '../Superficie3D';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Montagem do plano tangente (lição 9.33), em z = x²y no ponto P = (1, 2, 2).
// 1. a fatia y = 2 (a parábola 2x²) é desenhada, e depois a tangente a ela em
//    P, com inclinação f_x(1, 2) = 4;
// 2. a fatia x = 1 (a reta z = y) é desenhada, e depois a tangente a ela em
//    P, com inclinação f_y(1, 2) = 1;
// 3. o plano que contém as duas tangentes aparece:
//    z = 2 + 4(x − 1) + (y − 2).
// A cena termina no quadro 3, com tudo desenhado.

const f = (x, y) => x * x * y;
const grad = (x, y) => [2 * x * y, x * x];
const DURATION = 6;
const T1 = [0, 1.4];
const L1 = 1.6;
const T2 = [2.1, 3.3];
const L2 = 3.5;
const PL = [4.2, 5.4];

export default function PlanoTangenteMontagem({caption, explorer = 'plano-tangente-montagem'}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const k1 = stage(t, T1[0], T1[1]);
  const k2 = stage(t, T2[0], T2[1]);
  const kp = stage(t, PL[0], PL[1]);

  const curves = [];
  if (k1 > 0.01) curves.push({x: (s) => s, y: () => 2, t: [0, 2 * k1], tone: 2, width: 2.2});
  if (k2 > 0.01) curves.push({x: () => 1, y: (s) => s, t: [0, 3 * k2], tone: 1, width: 2.2});

  const segments = [];
  const labels = [];
  if (t >= L1) {
    segments.push({from: [0.45, 2, -0.2], to: [1.55, 2, 4.2], tone: 2, width: 3, dashed: true});
    labels.push({at: [1.55, 2, 4.2], math: '\\text{inclinação } f_x = 4', tone: 2, dx: 8, dy: -6, anchor: 'start', fontSize: 13});
  }
  if (t >= L2) {
    segments.push({from: [1, 0.9, 0.9], to: [1, 3, 3], tone: 1, width: 3, dashed: true});
    labels.push({at: [1, 3, 3], math: '\\text{inclinação } f_y = 1', tone: 1, dx: -8, dy: -8, anchor: 'end', fontSize: 13});
  }

  let step = 'Passo 1: a fatia y = 2 e a tangente a ela em P.';
  if (t >= T2[0]) step = 'Passo 2: a fatia x = 1 e a tangente a ela em P.';
  if (t >= PL[0]) step = 'Passo 3: o plano que contém as duas tangentes.';

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <Superficie3D
          f={f}
          grad={grad}
          x={[0, 2]}
          y={[0, 3]}
          z={[-1, 12]}
          floor={-1}
          n={20}
          rotate={false}
          view={[-120, 26]}
          ticks={{x: [1, 2], y: [1, 2, 3]}}
          width={460}
          curves={curves}
          segments={segments}
          labels={labels}
          tangentPlane={kp > 0.01 ? {at: [1, 2], size: 0.55, n: 4, opacity: 0.38 * kp, label: 'P', dx: 24, dy: 4} : undefined}
          points={kp > 0.01 ? [] : [{at: [1, 2], label: 'P', tone: 3, dx: 24, dy: 4}]}
          ariaLabel="A superfície z = x²y, as duas fatias que passam por P e as tangentes a elas, e o plano que contém as duas tangentes."
        />
      </figure>
      <p className={shared.hint} aria-live="polite" style={{margin: '0.5rem 0 0'}}>
        {step}
      </p>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
