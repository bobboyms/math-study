import React from 'react';
import Superficie3D from '../Superficie3D';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A escada do teste das parciais contínuas (lição 9.33), em z = x²y.
// O passo de P = (1, 2) até C = (1,6; 2,8) é feito em dois degraus:
// 1. só em x, de P até B = (1,6; 2), sobre a fatia y = 2 (tom 2);
// 2. só em y, de B até C, sobre a fatia x = 1,6 (tom 1).
// As sombras dos degraus aparecem no chão. A variação total é a soma das
// variações dos dois degraus, sem aproximação nenhuma.

const f = (x, y) => x * x * y;
const grad = (x, y) => [2 * x * y, x * x];
const H = 0.6;
const K = 0.8;
const DURATION = 4;

export default function PlanoTangenteEscada({caption, explorer = 'plano-tangente-escada'}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const k1 = stage(t, 0.3, 1.8);
  const k2 = stage(t, 2.1, 3.6);

  const curves = [];
  if (k1 > 0.01) {
    curves.push({x: (s) => 1 + s, y: () => 2, t: [0, H * k1], tone: 2, width: 3.2, arrow: k1 > 0.98, label: k1 > 0.98 ? '\\text{degrau em } x' : undefined, labelAt: 0.5, dx: 62, dy: 32});
  }
  if (k2 > 0.01) {
    curves.push({x: () => 1 + H, y: (s) => 2 + s, t: [0, K * k2], tone: 1, width: 3.2, arrow: k2 > 0.98, label: k2 > 0.98 ? '\\text{degrau em } y' : undefined, labelAt: 0.5, dx: 75, dy: 6});
  }
  const points = [{at: [1, 2], label: 'P', tone: 3, dx: -16, dy: 4}];
  if (k1 > 0.98) points.push({at: [1 + H, 2], label: 'B', tone: 2, dx: 0, dy: 20});
  if (k2 > 0.98) points.push({at: [1 + H, 2 + K], label: 'C', tone: 1, dx: 14, dy: -8});

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <Superficie3D
          f={f}
          grad={grad}
          x={[0, 2]}
          y={[1, 3]}
          z={[0, 12]}
          floor={-1}
          n={20}
          rotate={false}
          view={[-120, 26]}
          ticks={{x: [1, 2], y: [2, 3]}}
          width={460}
          curves={curves}
          points={points}
          ariaLabel="A superfície z = x²y e o caminho de P até C em dois degraus: primeiro só em x, depois só em y."
        />
      </figure>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
