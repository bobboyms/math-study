import React, {useRef, useState} from 'react';
import Superficie3D from '../Superficie3D';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// A lupa sobre a superfície (lição 9.33). Dois quadros:
// - à esquerda, a superfície inteira, com o pedaço que está na lupa contornado;
// - à direita, só esse pedaço, ampliado: a janela em x e em y encolhe pelo
//   fator de zoom, e a escala da altura encolhe pelo mesmo fator. Assim um
//   plano aparece sempre com a mesma inclinação na tela, e o que muda é quanto
//   a superfície se afasta dele.
//
// preset="x2y": z = x²y em torno de (1, 2), com o plano tangente
//   z = 2 + 4(x − 1) + (y − 2). O painel mede a maior distância vertical entre
//   a superfície e o plano dentro da janela, e essa distância dividida pela
//   meia-largura da janela.
// preset="cone": z = √(x² + y²) em torno da origem. A ponta do cone não some
//   com o zoom: o pedaço ampliado é sempre o mesmo cone.

const ZOOMS = [1, 4, 16];
const DURATION = 3.2;

const PRESETS = {
  x2y: {
    f: (x, y) => x * x * y,
    grad: (x, y) => [2 * x * y, x * x],
    at: [1, 2],
    R: 1,
    // janela vertical: de f(P) − zDown·r até f(P) + zUp·r
    zDown: 5,
    zUp: 10.5,
    plane: true,
    view: [-135, 24],
    aspect: [1, 1, 0.9],
    label: 'P',
  },
  cone: {
    f: (x, y) => Math.sqrt(x * x + y * y),
    at: [0, 0],
    R: 1,
    zDown: 0.2,
    zUp: 1.45,
    plane: false,
    view: [-135, 24],
    aspect: [1, 1, 0.7],
    label: 'O',
  },
};


const txt = (v, d = 3) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−');
};

// maior |f − plano| na janela, numa grade 41 × 41 (o máximo de x²y − plano
// fica num canto, que está na grade)
function maxGap(p, r) {
  const [a, b] = p.at;
  const z0 = p.f(a, b);
  const [gx, gy] = p.grad(a, b);
  let m = 0;
  const N = 40;
  for (let i = 0; i <= N; i += 1) {
    for (let j = 0; j <= N; j += 1) {
      const x = a - r + (2 * r * i) / N;
      const y = b - r + (2 * r * j) / N;
      m = Math.max(m, Math.abs(p.f(x, y) - (z0 + gx * (x - a) + gy * (y - b))));
    }
  }
  return m;
}

export default function PlanoTangenteLupa({preset = 'x2y', caption, explorer}) {
  const p = PRESETS[preset];
  const [a, b] = p.at;
  const z0 = p.f(a, b);
  const [index, setIndex] = useState(ZOOMS.length - 1);
  const from = useRef(1);
  const {ref, t, total, play, playing} = useAnimation({duration: DURATION});

  const target = ZOOMS[index];
  const zoom = playing ? from.current * (target / from.current) ** ease(Math.min(1, t / total)) : target;

  const choose = (i) => {
    from.current = zoom;
    setIndex(i);
    play({duration: 1.4});
  };
  const replay = () => {
    from.current = 1;
    setIndex(ZOOMS.length - 1);
    play({duration: DURATION});
  };

  const r = p.R / zoom;
  const xr = [a - r, a + r];
  const yr = [b - r, b + r];
  const zr = [z0 - p.zDown * r, z0 + p.zUp * r];

  // contorno da janela sobre a superfície, no quadro geral
  const side = (k) => {
    // k de 0 a 4: percorre os quatro lados do quadrado
    const s = Math.min(3.999, Math.max(0, k));
    const q = Math.floor(s);
    const u = s - q;
    if (q === 0) return [a - r + 2 * r * u, b - r];
    if (q === 1) return [a + r, b - r + 2 * r * u];
    if (q === 2) return [a + r - 2 * r * u, b + r];
    return [a - r, b + r - 2 * r * u];
  };
  const square = {x: (s) => side(s)[0], y: (s) => side(s)[1], t: [0, 4], samples: 160, tone: 2, width: 2.6};

  const gap = p.plane ? maxGap(p, r) : 0;
  const shownZoom = Math.round(zoom);
  const R = p.R;

  return (
    <div className={shared.wrapper} data-explorer={explorer ?? `plano-tangente-lupa-${preset}`} ref={ref}>
      <div className={shared.plots}>
        <div>
          <p className={shared.hint} style={{textAlign: 'center', margin: '0 0 0.25rem'}}>
            A superfície inteira
          </p>
          <Superficie3D
            f={p.f}
            grad={p.grad}
            x={[a - R, a + R]}
            y={[b - R, b + R]}
            z={[z0 - p.zDown * R, z0 + p.zUp * R]}
            n={16}
            rotate={false}
            axes={false}
            box
            width={280}
            padding={16}
            view={p.view}
            aspect={p.aspect}
            curves={zoom > 1.05 ? [square] : []}
            points={[{at: p.at, tone: 3, r: 4}]}
            ariaLabel="A superfície inteira, com o pedaço que está na lupa contornado."
          />
        </div>
        <div>
          <p className={shared.hint} style={{textAlign: 'center', margin: '0 0 0.25rem'}}>
            Na lupa ({shownZoom}×)
          </p>
          <Superficie3D
            f={p.f}
            grad={p.grad}
            x={xr}
            y={yr}
            z={zr}
            n={16}
            rotate={false}
            axes={false}
            box
            width={360}
            padding={18}
            view={p.view}
            aspect={p.aspect}
            tangentPlane={p.plane ? {at: p.at, size: r, n: 4, label: p.label, dx: -14, dy: -12} : undefined}
            points={p.plane ? [] : [{at: p.at, tone: 3, label: p.label, dx: -14, dy: 10}]}
            ariaLabel={`O pedaço da superfície que está na lupa, ampliado ${shownZoom} vezes.`}
          />
        </div>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p>
          Janela: x de {txt(a - r, 4)} a {txt(a + r, 4)}; y de {txt(b - r, 4)} a {txt(b + r, 4)}.
        </p>
        {p.plane ? (
          <>
            <p>Maior distância entre a superfície e o plano na janela: {txt(gap, 4)}.</p>
            <p>
              Essa distância dividida pela meia-largura da janela ({txt(r, 4)}): <strong>{txt(gap / r, 3)}</strong>.
            </p>
          </>
        ) : (
          <p>O pedaço ampliado é o mesmo cone: a ponta não some.</p>
        )}
      </div>

      <div className={shared.buttons}>
        {ZOOMS.map((z, i) => (
          <button key={z} type="button" disabled={playing} aria-pressed={!playing && index === i} onClick={() => choose(i)}>
            Lupa {z}×
          </button>
        ))}
        <button type="button" disabled={playing} onClick={replay}>
          Ver de novo
        </button>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
