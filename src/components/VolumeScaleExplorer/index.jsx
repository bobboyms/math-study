import React, {useState} from 'react';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Ampliar um cubo: todas as arestas vezes k.
//
// À esquerda, o cubo de aresta 1 (o original); à direita, o ampliado, com a
// grade de cubinhos de aresta 1 nas três faces visíveis. Numa face cabem
// k × k quadradinhos; no cubo inteiro, k × k × k cubinhos. O painel escreve
// os dois fatores: a superfície multiplica por k², o volume por k³.
//
// Anima de k = 1 até k = 2 quando aparece; depois o deslizante controla (de
// 0,5 em 0,5, até 3). Com k não inteiro, a grade mostra cubinhos cortados:
// 1,5³ = 3,375 é mesmo "três cubinhos e uma fração".

const U = 36;
const DEPTH = 0.5;
const K_MAX = 3;
const GAP = 34;
const PAD = 18;
const W = Math.round(PAD * 2 + 1.5 * U + GAP + (1 + DEPTH) * K_MAX * U);
const H = Math.round(PAD * 2 + (1 + DEPTH) * K_MAX * U + 18);
const BASE = H - PAD - 18;
const DURATION = 2.6;

function Cube({x0, k, tone, grid}) {
  const P = (x, y, z) => [x0 + (x + DEPTH * z) * U, BASE - (y + DEPTH * z) * U];
  const pts = (list) => list.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
  const color = `var(--mv-tone-${tone})`;
  const faces = [
    {p: [[0, 0, 0], [k, 0, 0], [k, k, 0], [0, k, 0]], o: 0.24},
    {p: [[0, k, 0], [k, k, 0], [k, k, k], [0, k, k]], o: 0.38},
    {p: [[k, 0, 0], [k, 0, k], [k, k, k], [k, k, 0]], o: 0.12},
  ];
  const lines = [];
  if (grid) {
    for (let i = 1; i < k - 1e-6; i += 1) {
      lines.push([[i, 0, 0], [i, k, 0]], [[i, k, 0], [i, k, k]]);
      lines.push([[0, i, 0], [k, i, 0]], [[k, i, 0], [k, i, k]]);
      lines.push([[0, k, i], [k, k, i]], [[k, 0, i], [k, k, i]]);
    }
  }
  return (
    <g>
      {faces.map((f, i) => (
        <polygon key={i} points={pts(f.p)} fill={color} fillOpacity={f.o} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      ))}
      {lines.map(([p, q], i) => {
        const [x1, y1] = P(...p);
        const [x2, y2] = P(...q);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={0.9} opacity={0.75} />;
      })}
    </g>
  );
}

export default function VolumeScaleExplorer() {
  const [manual, setManual] = useState(null);
  const {ref, t, play, playing} = useAnimation({duration: DURATION, onFrame: () => setManual(null)});
  const k = manual ?? 1 + stage(t, 0.3, 2.3);
  const kShown = Math.round(k * 100) / 100;
  // A superfície sai da área já arredondada que o painel mostra, para a conta
  // escrita (6 × área) bater com o resultado escrito.
  const area = Math.round(kShown * kShown * 1000) / 1000;
  const vol = kShown * kShown * kShown;
  const n = (v, d = 3) => mathNumber(v, d);
  // Durante a animação, k tem duas casas e k² ou k³ pode ter mais de três:
  // nesse caso o painel escreve ≈, e não =, antes do valor arredondado.
  const rel = (exact) => (Math.abs(Number(exact.toFixed(3)) - exact) < 1e-9 ? '=' : '\\approx');
  const eqArea = rel(kShown * kShown);
  const eqVol = rel(vol);

  return (
    <div className={shared.wrapper} data-explorer="volume-scale">
      <figure ref={ref} className={geo.figure}>
        <svg className={geo.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label={`Cubo de aresta 1 e cubo ampliado de aresta ${n(kShown).replace('{,}', ',')}.`}>
          <Cube x0={PAD} k={1} tone={2} />
          <Cube x0={PAD + 1.5 * U + GAP} k={k} tone={1} grid />
          <text x={PAD + 0.5 * U} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--ifm-font-color-base)">
            aresta 1
          </text>
          <text x={PAD + 1.5 * U + GAP + (k * U) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--ifm-font-color-base)">
            aresta {n(kShown, 2).replace('{,}', ',')}
          </text>
        </svg>
        <figcaption className={geo.caption}>
          O cubo laranja tem aresta 1. O azul é ele ampliado: todas as arestas vezes k. A grade mostra quantos quadradinhos cabem numa face e quantos cubinhos de aresta 1 cabem no cubo inteiro.
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <div className={shared.formula}>
          <Formula math={`\\text{aresta: } 1 \\to ${n(kShown)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`\\text{área de uma face: } 1 \\to ${n(kShown)} \\times ${n(kShown)} ${eqArea} ${n(area)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`\\text{superfície: } 6 \\to 6 \\times ${n(area)} = ${n(6 * area)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`\\text{volume: } 1 \\to ${n(kShown)} \\times ${n(kShown)} \\times ${n(kShown)} ${eqVol} ${n(vol)}`} />
        </div>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Fator de ampliação k: {n(kShown, 2).replace('{,}', ',')}</span>
          <input
            type="range"
            min={1}
            max={K_MAX}
            step={0.5}
            value={Math.round(k * 2) / 2}
            onChange={(event) => setManual(Number(event.target.value))}
            disabled={playing}
            aria-label="Fator de ampliação k"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ampliar de novo
        </button>
      </div>
    </div>
  );
}
