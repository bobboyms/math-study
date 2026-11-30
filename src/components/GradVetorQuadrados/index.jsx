import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// ‖x‖² = x₁² + x₂² como a soma das áreas de dois quadrados (lição 9.37).
//
// Esticar o lado de UM quadrado (uma coordenada, com a outra parada)
// acrescenta duas tiras de comprimento igual ao lado e um quadradinho no
// canto. Dividida por h, a área nova é 2 × lado + h; quando h encolhe, sobra
// 2 × lado, a derivada parcial. O outro quadrado não muda, e por isso a
// parcial dele não entra. Na entrada da figura, o lado cresce de 0 até h.

const SIDES = [3, 2];
const U = 40;
const W = 480;
const H = 270;
const BASE = 236;
const LEFTS = [40, 300];
const tone = (k) => `var(--mv-tone-${k})`;

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};

export default function GradVetorQuadrados({caption, initialH = 0.5}) {
  const [coord, setCoord] = useState(0);
  const [h, setH] = useState(initialH);
  const {ref, t, play, playing} = useAnimation({duration: 2.2});
  const hShown = h * stage(t, 0.3, 2.0);

  const s = SIDES[coord];

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-quadrados">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Dois quadrados de lados 3 e 2. O lado do quadrado ${coord + 1} cresce h = ${num(h, 1)}: aparecem duas tiras e um quadradinho no canto.`}
        >
          {SIDES.map((side, k) => {
            const grow = k === coord ? hShown : 0;
            const L = LEFTS[k];
            const sp = side * U;
            const gp = grow * U;
            const top = BASE - sp;
            return (
              <g key={k}>
                <rect x={L} y={top} width={sp} height={sp} fill={tone(1)} fillOpacity={0.16} stroke={tone(1)} strokeWidth={2} />
                <SvgMath x={L + sp / 2} y={top + sp / 2} math={`x_${k + 1}^2 = ${side * side}`} fontSize={15} />
                <SvgMath x={L + sp / 2} y={BASE + 16} math={`x_${k + 1} = ${side}`} fontSize={13} />
                {gp > 0.5 && (
                  <g>
                    {/* tira da direita e tira de cima: as duas têm comprimento igual ao lado */}
                    <rect x={L + sp} y={top} width={gp} height={sp} fill={tone(2)} fillOpacity={0.3} stroke={tone(2)} strokeWidth={1.5} />
                    <rect x={L} y={top - gp} width={sp} height={gp} fill={tone(2)} fillOpacity={0.3} stroke={tone(2)} strokeWidth={1.5} />
                    <rect x={L + sp} y={top - gp} width={gp} height={gp} fill={tone(3)} fillOpacity={0.45} stroke={tone(3)} strokeWidth={1.5} />
                    {gp > 10 && <SvgMath x={L + sp + gp + 6} y={top + sp / 2} anchor="start" math={`${side} \\times h`} fontSize={12} tone={2} space={80} />}
                    {gp > 10 && <SvgMath x={L + sp / 2} y={top - gp - 12} math={`${side} \\times h`} fontSize={12} tone={2} />}
                    {gp > 10 && <SvgMath x={L + sp + gp + 6} y={top - gp / 2} anchor="start" math={'h^2'} fontSize={12} tone={3} space={60} />}
                  </g>
                )}
              </g>
            );
          })}
          <SvgMath x={W / 2 + 10} y={18} math={'\\lVert \\vec{x} \\rVert^2 = x_1^2 + x_2^2'} fontSize={14} />
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Esticar o lado de um quadrado, com o outro parado, acrescenta duas tiras laranja, cada uma com o comprimento do lado, e um quadradinho verde no canto. O outro quadrado não muda. Diminua h e veja o quadradinho sumir mais depressa que as tiras.'}
        </figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{área nova} = 2 \\times ${s} \\times ${num(h, 1)} + ${num(h, 1)}^2 = ${num(2 * s * h + h * h, 2)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{dividida por } h\\text{: } \\ 2 \\times ${s} + ${num(h, 1)} = ${num(2 * s + h, 2)} \\quad \\xrightarrow{\\ h \\to 0\\ } \\quad 2 \\times ${s} = ${2 * s} = 2x_${coord + 1}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>h = {num(h, 1).replace('{,}', ',')}</span>
          <input type="range" min={0.1} max={1} step={0.1} value={h} onChange={(e) => setH(Number(e.target.value))} aria-label="quanto o lado cresce, h" />
        </label>
      </div>
      <div className={shared.buttons}>
        {SIDES.map((_, k) => (
          <button
            key={k}
            type="button"
            disabled={playing}
            aria-pressed={coord === k}
            onClick={() => {
              setCoord(k);
              play();
            }}
          >
            Esticar o lado {k + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
